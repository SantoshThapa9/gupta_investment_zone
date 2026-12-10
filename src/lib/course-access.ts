import { createHmac, timingSafeEqual } from "node:crypto";

export const COURSE_ACCESS_COOKIE = "course_access";

interface CourseAccessClaim {
  userId: string;
  orderId: string;
  planId: "basic" | "advanced";
  paymentSessionId: string;
  orderExpiresAt: number;
  expiresAt: number;
}

function getSigningSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("NEXTAUTH_SECRET or AUTH_SECRET is required");
  }
  return secret;
}

export function getCourseAccessClaim(
  token: string | undefined,
  userId: string,
): CourseAccessClaim | null {
  if (!token) return null;

  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return null;

  const expectedSignature = createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest();
  const receivedSignature = Buffer.from(signature, "base64url");
  if (
    receivedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(expectedSignature, receivedSignature)
  ) {
    return null;
  }

  let value: unknown;
  try {
    value = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  if (!value || typeof value !== "object") return null;
  const claim = value as Partial<CourseAccessClaim>;
  if (
    claim.userId !== userId ||
    typeof claim.orderId !== "string" ||
    !/^course_[\da-f]{32}$/i.test(claim.orderId) ||
    (claim.planId !== "basic" && claim.planId !== "advanced") ||
    typeof claim.paymentSessionId !== "string" ||
    !claim.paymentSessionId ||
    typeof claim.orderExpiresAt !== "number" ||
    typeof claim.expiresAt !== "number" ||
    claim.expiresAt <= Date.now()
  ) {
    return null;
  }

  return claim as CourseAccessClaim;
}
