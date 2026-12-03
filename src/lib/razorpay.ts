import { createHmac, timingSafeEqual } from "node:crypto";

export interface RazorpayCredentials {
  keyId: string;
  keySecret: string;
}

interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
}

interface RazorpayPayment {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
}

function parseRazorpayPayment(value: unknown): RazorpayPayment | null {
  if (
    !value ||
    typeof value !== "object" ||
    !("id" in value) ||
    typeof value.id !== "string" ||
    !("order_id" in value) ||
    typeof value.order_id !== "string" ||
    !("amount" in value) ||
    typeof value.amount !== "number" ||
    !("currency" in value) ||
    typeof value.currency !== "string" ||
    !("status" in value) ||
    typeof value.status !== "string"
  ) {
    return null;
  }

  return {
    id: value.id,
    order_id: value.order_id,
    amount: value.amount,
    currency: value.currency,
    status: value.status,
  };
}

export function getRazorpayCredentials(): RazorpayCredentials | null {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  return keyId && keySecret ? { keyId, keySecret } : null;
}

function razorpayAuthorization(credentials: RazorpayCredentials): string {
  return `Basic ${Buffer.from(
    `${credentials.keyId}:${credentials.keySecret}`,
  ).toString("base64")}`;
}

export function isValidHmac(
  secret: string,
  value: string,
  signature: string,
): boolean {
  if (!/^[\da-f]{64}$/i.test(signature)) {
    return false;
  }

  const expected = createHmac("sha256", secret).update(value).digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && timingSafeEqual(expected, received);
}

export async function createRazorpayOrder(
  credentials: RazorpayCredentials,
  input: {
    amountPaise: number;
    planId: string;
    receipt: string;
    expiresAt: Date;
  },
): Promise<RazorpayOrder> {
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: razorpayAuthorization(credentials),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: input.amountPaise,
      currency: "INR",
      receipt: input.receipt,
      expire_by: Math.floor(input.expiresAt.getTime() / 1000),
      notes: { planId: input.planId },
    }),
    cache: "no-store",
  });

  const result: unknown = await response.json();
  if (
    !response.ok ||
    !result ||
    typeof result !== "object" ||
    !("id" in result) ||
    typeof result.id !== "string" ||
    !("amount" in result) ||
    typeof result.amount !== "number" ||
    !("currency" in result) ||
    typeof result.currency !== "string"
  ) {
    throw new Error(`Razorpay order creation failed (${response.status})`);
  }

  return { id: result.id, amount: result.amount, currency: result.currency };
}

export async function fetchRazorpayPayment(
  credentials: RazorpayCredentials,
  paymentId: string,
): Promise<RazorpayPayment> {
  const response = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: { Authorization: razorpayAuthorization(credentials) },
      cache: "no-store",
    },
  );

  const result: unknown = await response.json();
  const payment = parseRazorpayPayment(result);
  if (!response.ok || !payment) {
    throw new Error(`Razorpay payment lookup failed (${response.status})`);
  }

  return payment;
}

export async function fetchRazorpayOrderPayments(
  credentials: RazorpayCredentials,
  orderId: string,
): Promise<RazorpayPayment[]> {
  const response = await fetch(
    `https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}/payments`,
    {
      headers: { Authorization: razorpayAuthorization(credentials) },
      cache: "no-store",
    },
  );
  const result: unknown = await response.json();
  if (
    !response.ok ||
    !result ||
    typeof result !== "object" ||
    !("items" in result) ||
    !Array.isArray(result.items)
  ) {
    throw new Error(`Razorpay order payment lookup failed (${response.status})`);
  }

  const payments: RazorpayPayment[] = [];
  for (const item of result.items) {
    const payment = parseRazorpayPayment(item);
    if (!payment) {
      throw new Error("Razorpay returned an invalid order payment");
    }
    payments.push(payment);
  }

  return payments;
}
