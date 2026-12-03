import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";

interface RateLimitEntry {
  count: number;
  expiresAt: number;
}

interface RateLimitRule {
  scope: "visitor" | "ip";
  limit: number;
  windowMs: number;
}

const RATE_LIMIT_RULES: RateLimitRule[] = [
  { scope: "visitor", limit: 5, windowMs: 60_000 },
  { scope: "visitor", limit: 40, windowMs: 24 * 60 * 60_000 },
  { scope: "ip", limit: 20, windowMs: 60_000 },
  { scope: "ip", limit: 100, windowMs: 24 * 60 * 60_000 },
];

const globalForChatRateLimit = globalThis as typeof globalThis & {
  chatRateLimitEntries?: Map<string, RateLimitEntry>;
  chatRateLimitLastCleanupAt?: number;
};

function getClientIp(request: NextRequest): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwardedFor = request.headers.get("x-forwarded-for");
  const forwardedIp = forwardedFor?.split(",").pop()?.trim();
  return forwardedIp || "unknown";
}

function getRateLimitEntries(): Map<string, RateLimitEntry> {
  if (!globalForChatRateLimit.chatRateLimitEntries) {
    globalForChatRateLimit.chatRateLimitEntries = new Map();
  }
  return globalForChatRateLimit.chatRateLimitEntries;
}

export function checkChatRateLimit(
  request: NextRequest,
  visitorId: string,
): { allowed: boolean; retryAfterSeconds: number } {
  const entries = getRateLimitEntries();
  const identities = {
    visitor: visitorId,
    ip: getClientIp(request),
  };
  const now = Date.now();
  let retryAfterSeconds = 0;

  if (now - (globalForChatRateLimit.chatRateLimitLastCleanupAt || 0) >= 60_000) {
    for (const [key, entry] of entries) {
      if (entry.expiresAt <= now) entries.delete(key);
    }
    globalForChatRateLimit.chatRateLimitLastCleanupAt = now;
  }

  for (const rule of RATE_LIMIT_RULES) {
    const bucket = Math.floor(now / rule.windowMs);
    const key = createHash("sha256")
      .update(`${rule.scope}:${identities[rule.scope]}:${bucket}`)
      .digest("hex");

    const entry = entries.get(key) || {
      count: 0,
      expiresAt: (bucket + 2) * rule.windowMs,
    };
    entry.count += 1;
    entries.set(key, entry);

    if (entry.count > rule.limit) {
      retryAfterSeconds = Math.max(
        retryAfterSeconds,
        Math.ceil(((bucket + 1) * rule.windowMs - now) / 1000),
      );
    }
  }

  return { allowed: retryAfterSeconds === 0, retryAfterSeconds };
}
