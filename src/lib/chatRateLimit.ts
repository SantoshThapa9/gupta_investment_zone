import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import type { Collection } from "mongodb";
import { getDatabase } from "@/lib/mongodb";

interface RateLimitEntry {
  _id: string;
  count: number;
  expiresAt: Date;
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
  chatRateLimitIndexPromise?: Promise<string>;
};

function getClientIp(request: NextRequest): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwardedFor = request.headers.get("x-forwarded-for");
  const forwardedIp = forwardedFor?.split(",").pop()?.trim();
  return forwardedIp || "unknown";
}

async function getRateLimitEntries(): Promise<Collection<RateLimitEntry>> {
  const database = await getDatabase();
  const collection = database.collection<RateLimitEntry>("chat_rate_limits");
  if (!globalForChatRateLimit.chatRateLimitIndexPromise) {
    globalForChatRateLimit.chatRateLimitIndexPromise = collection.createIndex(
      { expiresAt: 1 },
      { expireAfterSeconds: 0 },
    );
  }
  await globalForChatRateLimit.chatRateLimitIndexPromise;
  return collection;
}

export async function checkChatRateLimit(
  request: NextRequest,
  visitorId: string,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const collection = await getRateLimitEntries();
  const identities = {
    visitor: visitorId,
    ip: getClientIp(request),
  };
  const now = Date.now();
  let retryAfterSeconds = 0;

  for (const rule of RATE_LIMIT_RULES) {
    const bucket = Math.floor(now / rule.windowMs);
    const key = createHash("sha256")
      .update(`${rule.scope}:${identities[rule.scope]}:${bucket}`)
      .digest("hex");

    const entry = await collection.findOneAndUpdate(
      { _id: key },
      {
        $inc: { count: 1 },
        $setOnInsert: {
          expiresAt: new Date((bucket + 2) * rule.windowMs),
        },
      },
      { upsert: true, returnDocument: "after" },
    );

    if (!entry || entry.count > rule.limit) {
      retryAfterSeconds = Math.max(
        retryAfterSeconds,
        Math.ceil(((bucket + 1) * rule.windowMs - now) / 1000),
      );
    }
  }

  return { allowed: retryAfterSeconds === 0, retryAfterSeconds };
}
