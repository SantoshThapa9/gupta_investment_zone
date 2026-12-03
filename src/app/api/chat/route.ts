import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { checkChatRateLimit } from "@/lib/chatRateLimit";
import { getVisitorId, setVisitorCookie } from "@/lib/activity";
import { siteConfig } from "@/data/siteConfig";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const MAX_MESSAGES = 7;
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
      NextResponse.json({ error: "Invalid chat messages" }, { status: 400 }),
      visitor,
    );
  }

  try {
    const chatMessages = messages as ChatMessage[];
    const openai = new OpenAI({ apiKey, maxRetries: 0, timeout: 15_000 });
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      max_completion_tokens: 300,
      messages: [
        {
          role: "system",
          content: `
You are Gupta Investment Zone's website assistant.

RULES:
- Reply in 1-2 short sentences maximum.
- Use simple, direct language.
- Answer from the business facts and siteConfig only.
- If information is missing, make a reasonable guess using phrases like "It should be..." or "Maybe...", clearly indicate uncertainty, and ask visitors to confirm through Gupta Investment Zone's contact form.
- Never invent facts, prices, links, or guarantees.
- Never provide personalized financial, investment, tax, or legal advice.

BUSINESS FACTS:
- Gupta Investment Zone is owned by Deepak Kumar Gupta, with 10+ years of experience.
- Location: Dimna, Mango, Jamshedpur, Jharkhand.
- Authorized Angel One partner.
- Services: Stock market courses, trading education, live trading, trading guidance, and 24x7 client support.
- Angel One Demat account opening assistance through digital KYC.
- Free Demat account and ₹20 options brokerage, subject to applicable Angel One terms and charges.
- Daily market updates on YouTube, Instagram, Telegram, and other social platforms.
- Provides educational information, not personalized financial advice.

SITE CONFIGURATION:
${JSON.stringify(siteConfig, null, 2)}

Keep answers concise, accurate, and helpful.
`,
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
