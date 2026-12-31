type RedisCommandValue = string | number;

interface UpstashResponse {
  result?: unknown;
  error?: string;
}

export async function executeRedisCommand<T>(
  command: readonly RedisCommandValue[],
): Promise<T> {
  const endpoint = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!endpoint || !token) {
    throw new Error("Upstash Redis is not configured");
  }

  const url = new URL(endpoint);
  if (url.protocol !== "https:") {
    throw new Error("Upstash Redis REST URL must use HTTPS");
  }

  const response = await fetch(url.href.replace(/\/+$/, ""), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
    signal: AbortSignal.timeout(3_000),
  });

  let rawPayload: unknown;
  try {
    rawPayload = await response.json();
  } catch {
    throw new Error("Upstash Redis returned an invalid response");
  }

  if (typeof rawPayload !== "object" || rawPayload === null) {
    throw new Error("Upstash Redis returned an invalid response");
  }
  const payload = rawPayload as UpstashResponse;
  if (!response.ok || payload.error || !("result" in payload)) {
    throw new Error(`Upstash Redis request failed (${response.status})`);
  }

  return payload.result as T;
}
