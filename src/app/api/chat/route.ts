import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { siteKnowledge } from "@/data/siteKnowledge";
import { checkChatRateLimit } from "@/lib/chatRateLimit";
import { getVisitorId, setVisitorCookie } from "@/lib/activity";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const MAX_MESSAGES = 8;
const MAX_MESSAGE_LENGTH = 1200;
const MAX_REQUEST_BYTES = 16 * 1024;

async function readJsonBody(
  request: NextRequest,
): Promise<{ payload?: unknown; response?: NextResponse }> {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim();
  if (contentType !== "application/json") {
    return {
      response: NextResponse.json(
        { error: "Content-Type must be application/json" },
        { status: 415 },
      ),
    };
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    return {
      response: NextResponse.json(
        { error: "Request body is too large" },
        { status: 413 },
      ),
    };
  }

  const reader = request.body?.getReader();
  if (!reader) {
    return {
      response: NextResponse.json(
        { error: "Request body is required" },
        { status: 400 },
      ),
    };
  }

  const chunks: Uint8Array[] = [];
  let bytesRead = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytesRead += value.byteLength;
      if (bytesRead > MAX_REQUEST_BYTES) {
        await reader.cancel();
        return {
          response: NextResponse.json(
            { error: "Request body is too large" },
            { status: 413 },
          ),
        };
      }
      chunks.push(value);
    }

    const body = new Uint8Array(bytesRead);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return { payload: JSON.parse(new TextDecoder().decode(body)) };
  } catch {
    return {
      response: NextResponse.json(
        { error: "Invalid JSON request" },
        { status: 400 },
      ),
    };
  }
}

function withVisitorCookie(
  response: NextResponse,
  visitor: ReturnType<typeof getVisitorId>,
): NextResponse {
  if (visitor.isNew) setVisitorCookie(response, visitor.id);
  return response;
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  let isSameOrigin = false;
  try {
    isSameOrigin = Boolean(
      origin && new URL(origin).origin === request.nextUrl.origin,
    );
  } catch {
    isSameOrigin = false;
  }
  if (!isSameOrigin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Chat service is not configured" },
      { status: 503 },
    );
  }

  const visitor = getVisitorId(request);
  try {
    const rateLimit = await checkChatRateLimit(request, visitor.id);
    if (!rateLimit.allowed) {
      const response = NextResponse.json(
        { error: "Too many chat requests. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
        },
      );
      return withVisitorCookie(response, visitor);
    }
  } catch (error) {
    console.error("Chat rate-limit check failed", error);
    return NextResponse.json(
      { error: "Chat service is temporarily unavailable" },
      { status: 503 },
    );
  }

  const { payload, response: bodyError } = await readJsonBody(request);
  if (bodyError) return withVisitorCookie(bodyError, visitor);

  const messages = (payload as { messages?: unknown } | null)?.messages;
  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    messages.length > MAX_MESSAGES ||
    messages.some(
      (message) =>
        !message ||
        typeof message !== "object" ||
        !["user", "assistant"].includes((message as ChatMessage).role) ||
        typeof (message as ChatMessage).content !== "string" ||
        !(message as ChatMessage).content.trim() ||
        (message as ChatMessage).content.length > MAX_MESSAGE_LENGTH,
    ) ||
    !messages.some((message) => (message as ChatMessage).role === "user") ||
    (messages[messages.length - 1] as ChatMessage)?.role !== "user" ||
    messages.some(
      (message, index) =>
        index > 0 &&
        (message as ChatMessage).role ===
          (messages[index - 1] as ChatMessage).role,
    )
  ) {
    return withVisitorCookie(
      NextResponse.json(
        { error: "Invalid chat messages" },
        { status: 400 },
      ),
      visitor,
    );
  }

  try {
    const chatMessages = messages as ChatMessage[];
    const openai = new OpenAI({ apiKey, maxRetries: 0, timeout: 15_000 });
    const knowledge = siteKnowledge
      .map((entry) => `${entry.topic}: ${entry.content}`)
      .join("\n");
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      max_completion_tokens: 300,
      messages: [
        {
          role: "system",
          content: `You are the Gupta Investment Zone website assistant. Answer all questions as concisely as possible (1–2 short sentences max) using only the business facts below. If the facts do not answer a question, say you don't have that information and direct the visitor to the contact form. Never give individualized investment, tax, or legal advice, promise returns, or invent prices/fees. 

Business Facts:
- Brand: Gupta Investment Zone, an Authorized Partner of Angel One.
- Founder: Deepak Kumar Gupta (10+ years of experience).
- Services: Live trading, trading guidance, CRM, and all types of client support.
- Content: Daily market updates shared on YouTube, Instagram, Telegram, and other social media.
- Office Location: Dimna, Mango, Jamshedpur.
- Disclaimer: All information provided is general and educational, not financial advice.\n\n${knowledge}`,
        },
        ...chatMessages,
      ],
    });

    const answer = completion.choices[0]?.message.content?.trim();
    if (!answer) {
      throw new Error("OpenAI returned an empty chat response");
    }
    return withVisitorCookie(NextResponse.json({ answer }), visitor);
  } catch (error) {
    console.error("Chat request failed", error);
    return withVisitorCookie(
      NextResponse.json(
        { error: "Unable to process your message right now" },
        { status: 502 },
      ),
      visitor,
    );
  }
}
