import "server-only";

import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export type CoursePlanId = "basic" | "advanced";

export interface PaidCourseSubscription {
  planId: CoursePlanId;
  orderId: string;
  paymentId: string | null;
}

export async function getPaidCourseSubscription(
  userId: string,
): Promise<PaidCourseSubscription | null> {
  const { data, error } = await getSupabaseAdminClient()
    .from("course_subscriptions")
    .select("order_id, plan_id, payment_id")
    .eq("user_id", userId)
    .eq("status", "paid");

  if (error) {
    throw new Error(`Supabase paid subscription lookup failed: ${error.message}`);
  }

  const subscriptions = data ?? [];
  const advanced = subscriptions.find(
    (subscription) => subscription.plan_id === "advanced",
  );
  const subscription = advanced ?? subscriptions[0];
  if (!subscription) return null;

  return {
    planId: subscription.plan_id as CoursePlanId,
    orderId: subscription.order_id,
    paymentId: subscription.payment_id,
  };
}
