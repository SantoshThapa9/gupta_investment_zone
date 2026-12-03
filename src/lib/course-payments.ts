import type { Collection } from "mongodb";
import { getDatabase } from "@/lib/mongodb";
import type { CoursePlanId } from "@/lib/course-plans";

export interface CoursePaymentDocument {
  userId: string;
  orderId: string;
  planId: CoursePlanId;
  amountPaise: number;
  currency: "INR";
  status: "pending" | "paid" | "expired";
  createdAt: Date;
  expiresAt: Date;
  paymentId?: string;
  paidAt?: Date;
}

let indexesReady: Promise<void> | undefined;

export async function getCoursePaymentsCollection(): Promise<
  Collection<CoursePaymentDocument>
> {
  const payments = (await getDatabase()).collection<CoursePaymentDocument>(
    "course_payments",
  );

  if (!indexesReady) {
    indexesReady = Promise.all([
      payments.createIndex({ orderId: 1 }, { unique: true, name: "order_id_unique" }),
      payments.createIndex(
        { paymentId: 1 },
        { unique: true, sparse: true, name: "payment_id_unique" },
      ),
      payments.createIndex(
        { userId: 1 },
        {
          unique: true,
          partialFilterExpression: { status: "pending" },
          name: "one_pending_course_payment_per_user",
        },
      ),
      payments.createIndex(
        { userId: 1 },
        {
          unique: true,
          partialFilterExpression: { status: "paid" },
          name: "one_paid_course_payment_per_user",
        },
      ),
    ]).then(() => undefined);
  }

  try {
    await indexesReady;
  } catch (error) {
    indexesReady = undefined;
    throw error;
  }

  return payments;
}
