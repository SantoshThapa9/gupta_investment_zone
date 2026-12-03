import { NextRequest, NextResponse } from "next/server";
import { getCoursePaymentsCollection } from "@/lib/course-payments";
import { isValidHmac } from "@/lib/razorpay";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Payment webhooks are not configured" },
      { status: 503 },
    );
  }

  const signature = request.headers.get("x-razorpay-signature");
  const body = await request.text();
  if (!signature || !isValidHmac(webhookSecret, body, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let event: unknown;
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid webhook JSON" }, { status: 400 });
  }

  if (!isRecord(event) || event.event !== "payment.captured") {
    return NextResponse.json({ received: true });
  }

  const payload = event.payload;
  const paymentEntity =
    isRecord(payload) && isRecord(payload.payment) && isRecord(payload.payment.entity)
      ? payload.payment.entity
      : null;
  if (
    !paymentEntity ||
    typeof paymentEntity.id !== "string" ||
    typeof paymentEntity.order_id !== "string" ||
    typeof paymentEntity.amount !== "number" ||
    paymentEntity.currency !== "INR" ||
    paymentEntity.status !== "captured"
  ) {
    return NextResponse.json({ error: "Invalid captured payment event" }, { status: 400 });
  }

  try {
    const payments = await getCoursePaymentsCollection();
    const updateResult = await payments.updateOne(
      {
        orderId: paymentEntity.order_id,
        amountPaise: paymentEntity.amount,
        currency: "INR",
        status: "pending",
      },
      {
        $set: {
          status: "paid",
          paymentId: paymentEntity.id,
          paidAt: new Date(),
        },
      },
    );

    if (updateResult.modifiedCount !== 1) {
      const alreadyProcessed = await payments.findOne({
        orderId: paymentEntity.order_id,
        status: "paid",
        paymentId: paymentEntity.id,
      });
      if (!alreadyProcessed) {
        console.error(
          "Captured Razorpay payment did not match a pending course order",
        );
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Course payment webhook processing failed", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 503 },
    );
  }
}
