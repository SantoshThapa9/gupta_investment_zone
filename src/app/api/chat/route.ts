import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { siteKnowledge } from "@/data/siteKnowledge";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const MAX_MESSAGES = 12;
const MAX_MESSAGE_LENGTH = 2000;

export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request" },
      { status: 400 },
    );
  }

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
    )
  ) {
    return NextResponse.json(
      { error: "Invalid chat messages" },
      { status: 400 },
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Chat service is not configured" },
      { status: 503 },
    );
  }

  try {
    const chatMessages = messages as ChatMessage[];
    const openai = new OpenAI({ apiKey });
    const knowledge = siteKnowledge
      .map((entry) => `${entry.topic}: ${entry.content}`)
      .join("\n");
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      max_completion_tokens: 400,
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
    return NextResponse.json({ answer });
  } catch (error) {
    console.error("Chat request failed", error);
    return NextResponse.json(
      { error: "Unable to process your message right now" },
      { status: 502 },
    );
  }
}
