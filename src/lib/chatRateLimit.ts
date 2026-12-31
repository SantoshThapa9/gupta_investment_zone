import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { executeRedisCommand } from "@/lib/upstashRedis";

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

const RATE_LIMIT_SCRIPT = `
local retry_after = 0
for i, key in ipairs(KEYS) do
  local count = redis.call("INCR", key)
  local arg_index = (i - 1) * 2
  if count == 1 then
    redis.call("PEXPIRE", key, tonumber(ARGV[arg_index + 2]))
  end
  if count > tonumber(ARGV[arg_index + 1]) then
    local remaining = redis.call("PTTL", key)
    if remaining > retry_after then
      retry_after = remaining
    end
  end
end
return retry_after
`;

function getClientIp(request: NextRequest): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwardedFor = request.headers.get("x-forwarded-for");
  const forwardedIp = forwardedFor?.split(",").pop()?.trim();
  return forwardedIp || "unknown";
}

export async function checkChatRateLimit(
  request: NextRequest,
  visitorId: string,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const identities = {
    visitor: visitorId,
    ip: getClientIp(request),
  };
  const now = Date.now();
  const keys: string[] = [];
  const args: number[] = [];

  for (const rule of RATE_LIMIT_RULES) {
    const bucket = Math.floor(now / rule.windowMs);
    const identityHash = createHash("sha256")
      .update(identities[rule.scope])
      .digest("hex");
    keys.push(`chat:rate:v1:${rule.scope}:${identityHash}:${bucket}`);
    args.push(rule.limit, Math.max(1, (bucket + 1) * rule.windowMs - now));
  }

  const retryAfterMs = await executeRedisCommand<unknown>([
    "EVAL",
    RATE_LIMIT_SCRIPT,
    keys.length,
    ...keys,
    ...args,
  ]);
  if (typeof retryAfterMs !== "number" || !Number.isFinite(retryAfterMs)) {
    throw new Error("Upstash Redis returned an invalid rate-limit result");
  }

  return {
    allowed: retryAfterMs <= 0,
    retryAfterSeconds: Math.ceil(Math.max(0, retryAfterMs) / 1000),
  };
}
