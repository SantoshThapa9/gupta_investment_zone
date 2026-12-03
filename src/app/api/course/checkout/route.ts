import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  getCoursePaymentsCollection,
  type CoursePaymentDocument,
} from "@/lib/course-payments";
import { getCoursePlan } from "@/lib/course-plans";
import {
  createRazorpayOrder,
  fetchRazorpayOrderPayments,
  getRazorpayCredentials,
} from "@/lib/razorpay";

const ORDER_LIFETIME_MS = 20 * 60 * 1000;

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    return new URL(origin).origin === request.nextUrl.origin;
  } catch {
    return false;
  }
}

function checkoutResponse(
  orderId: string,
  amountPaise: number,
  planId: string,
  keyId: string,
) {
  return NextResponse.json({
    orderId,
    amount: amountPaise,
    currency: "INR",
    planId,
    keyId,
  });
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Request origin is not allowed" }, { status: 403 });
  }

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in to purchase course access" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request" }, { status: 400 });
  }

  const planId =
    payload && typeof payload === "object" && "planId" in payload
      ? payload.planId
      : undefined;
  const plan = getCoursePlan(planId);
  if (!plan) {
    return NextResponse.json({ error: "Choose a valid course plan" }, { status: 400 });
  }

  const credentials = getRazorpayCredentials();
  if (!credentials) {
    return NextResponse.json(
      { error: "Payments are not configured yet" },
      { status: 503 },
    );
  }

  try {
    const payments = await getCoursePaymentsCollection();
    const paidPayment = await payments.findOne({
      userId: session.user.id,
      status: "paid",
    });
    if (paidPayment) {
      return NextResponse.json(
        { error: "Course access is already active" },
        { status: 409 },
      );
    }

    const now = new Date();
    const pendingPayment = await payments.findOne({
      userId: session.user.id,
      status: "pending",
    });
    if (pendingPayment && pendingPayment.expiresAt > now) {
      if (pendingPayment.planId !== plan.id) {
        return NextResponse.json(
          {
            error:
              "Another plan has an active checkout. Finish it or try again after it expires.",
          },
          { status: 409 },
        );
      }

      return checkoutResponse(
        pendingPayment.orderId,
        pendingPayment.amountPaise,
        pendingPayment.planId,
        credentials.keyId,
      );
    }

    if (pendingPayment) {
      const previousAttempts = await fetchRazorpayOrderPayments(
        credentials,
        pendingPayment.orderId,
      );
      const capturedPayment = previousAttempts.find(
        (attempt) =>
          attempt.order_id === pendingPayment.orderId &&
          attempt.amount === pendingPayment.amountPaise &&
          attempt.currency === pendingPayment.currency &&
          attempt.status === "captured",
      );
      if (capturedPayment) {
        await payments.updateOne(
          {
            orderId: pendingPayment.orderId,
            status: "pending",
            amountPaise: capturedPayment.amount,
            currency: "INR",
          },
          {
            $set: {
              status: "paid",
              paymentId: capturedPayment.id,
              paidAt: new Date(),
            },
          },
        );
        return NextResponse.json(
          {
            error:
              "Your payment is confirmed. Refresh this page to open your course.",
          },
          { status: 409 },
        );
      }

      await payments.updateOne(
        { orderId: pendingPayment.orderId, status: "pending" },
        { $set: { status: "expired" } },
      );
    }

    const expiresAt = new Date(now.getTime() + ORDER_LIFETIME_MS);
    const order = await createRazorpayOrder(credentials, {
      amountPaise: plan.amountPaise,
      planId: plan.id,
      receipt: `course_${randomUUID().replace(/-/g, "")}`,
      expiresAt,
    });
    if (
      order.amount !== plan.amountPaise ||
      order.currency !== "INR" ||
      !order.id.startsWith("order_")
    ) {
      throw new Error("Razorpay returned an unexpected order");
    }

    const payment: CoursePaymentDocument = {
      userId: session.user.id,
      orderId: order.id,
      planId: plan.id,
      amountPaise: plan.amountPaise,
      currency: "INR",
      status: "pending",
      createdAt: now,
      expiresAt,
    };

    try {
      await payments.insertOne(payment);
    } catch (error) {
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === 11000
      ) {
        const existingPayment = await payments.findOne({
          userId: session.user.id,
          status: "pending",
        });
        if (existingPayment?.planId === plan.id) {
          return checkoutResponse(
            existingPayment.orderId,
            existingPayment.amountPaise,
            existingPayment.planId,
            credentials.keyId,
          );
        }

        return NextResponse.json(
          { error: "A course checkout is already in progress" },
          { status: 409 },
        );
      }

      throw error;
    }

    return checkoutResponse(order.id, plan.amountPaise, plan.id, credentials.keyId);
  } catch (error) {
    console.error("Course checkout order creation failed", error);
    return NextResponse.json(
      { error: "Checkout could not be started. Please try again later." },
      { status: 503 },
    );
  }
}
