import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getCoursePaymentsCollection } from "@/lib/course-payments";
import { getCoursePath } from "@/lib/course-plans";
import {
  fetchRazorpayPayment,
  getRazorpayCredentials,
  isValidHmac,
} from "@/lib/razorpay";

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    return new URL(origin).origin === request.nextUrl.origin;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Request origin is not allowed" }, { status: 403 });
  }

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in to verify your payment" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request" }, { status: 400 });
  }

  if (!payload || typeof payload !== "object") {
    return NextResponse.json({ error: "Invalid payment details" }, { status: 400 });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = payload as Record<
    string,
    unknown
  >;
  if (
    typeof razorpay_order_id !== "string" ||
    !/^order_[\da-z]+$/i.test(razorpay_order_id) ||
    typeof razorpay_payment_id !== "string" ||
    !/^pay_[\da-z]+$/i.test(razorpay_payment_id) ||
    typeof razorpay_signature !== "string"
  ) {
    return NextResponse.json({ error: "Invalid payment details" }, { status: 400 });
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
    const paymentRecord = await payments.findOne({
      orderId: razorpay_order_id,
      userId: session.user.id,
    });
    if (!paymentRecord) {
      return NextResponse.json({ error: "Course order was not found" }, { status: 404 });
    }
    if (
      paymentRecord.status === "paid" &&
      paymentRecord.paymentId === razorpay_payment_id
    ) {
      return NextResponse.json({
        success: true,
        redirectUrl: getCoursePath(paymentRecord.planId),
      });
    }
    if (paymentRecord.status !== "pending") {
      return NextResponse.json({ error: "This checkout has expired" }, { status: 409 });
    }

    const signatureIsValid = isValidHmac(
      credentials.keySecret,
      `${razorpay_order_id}|${razorpay_payment_id}`,
      razorpay_signature,
    );
    if (!signatureIsValid) {
      return NextResponse.json({ error: "Payment signature is invalid" }, { status: 400 });
    }

    const razorpayPayment = await fetchRazorpayPayment(
      credentials,
      razorpay_payment_id,
    );
    if (
      razorpayPayment.id !== razorpay_payment_id ||
      razorpayPayment.order_id !== paymentRecord.orderId ||
      razorpayPayment.amount !== paymentRecord.amountPaise ||
      razorpayPayment.currency !== paymentRecord.currency ||
      razorpayPayment.status !== "captured"
    ) {
      return NextResponse.json(
        { error: "Razorpay has not confirmed a captured payment" },
        { status: 409 },
      );
    }

    const updateResult = await payments.updateOne(
      {
        orderId: paymentRecord.orderId,
        userId: session.user.id,
        status: "pending",
      },
      {
        $set: {
          status: "paid",
          paymentId: razorpayPayment.id,
          paidAt: new Date(),
        },
      },
    );

    if (updateResult.modifiedCount !== 1) {
      const currentPayment = await payments.findOne({
        orderId: paymentRecord.orderId,
        userId: session.user.id,
        status: "paid",
        paymentId: razorpayPayment.id,
      });
      if (!currentPayment) {
        return NextResponse.json(
          { error: "Payment could not be confirmed for this account" },
          { status: 409 },
        );
      }
    }

    return NextResponse.json({
      success: true,
      redirectUrl: getCoursePath(paymentRecord.planId),
    });
  } catch (error) {
    console.error("Course payment verification failed", error);
    return NextResponse.json(
      { error: "Payment verification is unavailable. Please try again." },
      { status: 503 },
    );
  }
}
