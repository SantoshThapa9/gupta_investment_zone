import { createHash } from "node:crypto";
import { executeRedisCommand } from "@/lib/upstashRedis";

const CACHE_VERSION = "chat-answer-v1";
const CACHE_TTL_SECONDS = 24 * 60 * 60;

function getCacheKey(question: string, model: string): string {
  const normalizedQuestion = question
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  const hash = createHash("sha256")
    .update(`${CACHE_VERSION}:${model}:${normalizedQuestion}`)
    .digest("hex");
  return `chat:answer:${hash}`;
}

export async function getCachedChatAnswer(
  question: string,
  model: string,
): Promise<string | null> {
  const answer = await executeRedisCommand<unknown>([
    "GET",
    getCacheKey(question, model),
  ]);
  if (answer === null) return null;
  if (typeof answer !== "string") {
    throw new Error("Upstash Redis returned an invalid cached chat answer");
  }
  return answer;
}

export async function cacheChatAnswer(
  question: string,
  model: string,
  answer: string,
): Promise<void> {
  const result = await executeRedisCommand<unknown>([
    "SET",
    getCacheKey(question, model),
    answer,
    "EX",
    CACHE_TTL_SECONDS,
  ]);
  if (result !== "OK") {
    throw new Error("Upstash Redis did not save the chat answer");
  }
}
