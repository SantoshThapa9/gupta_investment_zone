import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { checkChatRateLimit } from "@/lib/chatRateLimit";
import { cacheChatAnswer, getCachedChatAnswer } from "@/lib/chatResponseCache";
import { getVisitorId, setVisitorCookie } from "@/lib/activity";
import { siteConfig } from "@/data/siteConfig";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const MAX_MESSAGES = 7;
const MAX_MESSAGE_LENGTH = 1200;
const MAX_REQUEST_BYTES = 16 * 1024;

interface PredefinedAnswerIntent {
  answer: string;
  keywordGroups: string[][];
  requiredGroups: string[][];
  minimumScore: number;
}

const PREDEFINED_ANSWER_INTENTS: PredefinedAnswerIntent[] = [
  {
    answer:
      "I am the Gupta Investment Zone Assistant. I can help you with our stock-market courses, opening an Angel One Demat account, brokerage rates, and contact details.",
    keywordGroups: [
      [
        "who",
        "name",
        "introduce",
        "what are you",
        "what is the assistant",
        "what are you called",
      ],
      ["you", "yourself", "bot", "assistant", "ai"],
    ],
    requiredGroups: [
      [
        "who",
        "name",
        "introduce",
        "what are you",
        "what is the assistant",
        "what are you called",
      ],
      ["you", "yourself", "bot", "assistant", "ai"],
    ],
    minimumScore: 2,
  },
  {
    answer:
      "Hi! I am the Gupta Investment Zone Assistant. How can I help you today?",
    keywordGroups: [
      ["hi", "hello", "hey", "good morning", "good afternoon", "good evening"],
    ],
    requiredGroups: [
      ["hi", "hello", "hey", "good morning", "good afternoon", "good evening"],
    ],
    minimumScore: 1,
  },
  {
    answer: `You can open an Angel One Demat account through digital KYC here: <a href="${siteConfig.accountOpeningLink}" target="_blank" rel="noopener noreferrer">Open Demat Account</a>`,
    keywordGroups: [
      ["demat"],
      ["open", "opening", "apply", "application", "create", "start", "account"],
    ],
    requiredGroups: [["demat"]],
    minimumScore: 2,
  },
  {
    answer: `We offer Basic and Advanced stock-market programs with lifetime access. For full curriculum details, current pricing, and enrolment, visit our course page: <a href="https://gupta-investment-zone-course.vercel.app/course" target="_blank" rel="noopener noreferrer">Explore Courses</a>`,
    keywordGroups: [
      [
        "course",
        "courses",
        "class",
        "classes",
        "training",
        "program",
        "programs",
        "syllabus",
        "curriculum",
        "basic",
        "advanced",
        "enrol",
        "enroll",
        "enrolment",
        "enrollment",
      ],
      [
        "explore",
        "offer",
        "available",
        "learn",
        "education",
        "price",
        "pricing",
        "fee",
        "fees",
        "cost",
        "how much",
        "tuition",
        "payment",
        "details",
        "info",
        "stock-market",
        "stock market",
      ],
    ],
    requiredGroups: [
      [
        "course",
        "courses",
        "class",
        "classes",
        "training",
        "program",
        "programs",
        "syllabus",
        "curriculum",
        "basic",
        "advanced",
        "enrol",
        "enroll",
        "enrolment",
        "enrollment",
      ],
    ],
    minimumScore: 1,
  },
  {
    answer:
      "Options brokerage is ₹20 per order, subject to applicable Angel One terms and charges.",
    keywordGroups: [
      [
        "brokerage",
        "brokrage",
        "broker",
        "trading",
        "trade",
        "options",
        "order",
      ],
      [
        "rate",
        "rates",
        "fee",
        "fees",
        "cost",
        "price",
        "charge",
        "charges",
        "how much",
        "per order",
      ],
    ],
    requiredGroups: [
      ["brokerage", "brokrage", "broker", "trading", "trade", "options"],
    ],
    minimumScore: 1,
  },
  {
    answer: `Call ${siteConfig.contactNumber} or email ${siteConfig.officialGmail}.`,
    keywordGroups: [
      [
        "contact",
        "phone",
        "number",
        "call",
        "email",
        "whatsapp",
        "get in touch",
        "reach out",
        "support",
      ],
      ["details", "reach", "talk", "connect", "speak", "help"],
    ],
    requiredGroups: [
      [
        "contact",
        "phone",
        "number",
        "call",
        "email",
        "whatsapp",
        "get in touch",
        "reach out",
        "support",
      ],
    ],
    minimumScore: 1,
  },
  {
    answer: "Yes. Gupta Investment Zone is an authorized Angel One partner.",
    keywordGroups: [
      ["angel one"],
      ["partner", "authorized", "associated", "work with", "partnership"],
    ],
    requiredGroups: [
      ["angel one"],
      ["partner", "authorized", "associated", "work with", "partnership"],
    ],
    minimumScore: 2,
  },
  {
    answer: "We are located in Dimna, Jamshedpur, Jharkhand.",
    keywordGroups: [
      ["located", "location", "address", "where", "based"],
      ["place", "office", "city", "jamshedpur"],
    ],
    requiredGroups: [["located", "location", "address", "where", "based"]],
    minimumScore: 1,
  },
];

function normalizeQuestion(question: string): string {
  return question
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchesKeywordGroup(question: string, keywords: string[]): boolean {
  return keywords.some((keyword) =>
    ` ${question} `.includes(` ${normalizeQuestion(keyword)} `),
  );
}

function getPredefinedAnswer(question: string): string | undefined {
  const normalizedQuestion = normalizeQuestion(question);
  let bestMatch: { answer: string; score: number } | undefined;
  let hasTiedMatch = false;

  for (const intent of PREDEFINED_ANSWER_INTENTS) {
    if (
      !intent.requiredGroups.every((group) =>
        matchesKeywordGroup(normalizedQuestion, group),
      )
    ) {
      continue;
    }

    const score = intent.keywordGroups.filter((group) =>
      matchesKeywordGroup(normalizedQuestion, group),
    ).length;
    if (score < intent.minimumScore) continue;
    if (!bestMatch || score > bestMatch.score) {
      bestMatch = { answer: intent.answer, score };
      hasTiedMatch = false;
    } else if (score === bestMatch.score) {
      hasTiedMatch = true;
    }
  }

  return hasTiedMatch ? undefined : bestMatch?.answer;
}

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
  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    .trim();
  const forwardedProtocol = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    .trim()
    .replace(/:$/, "");
  const hosts = [
    request.headers.get("host"),
    forwardedHost,
    request.nextUrl.host,
  ].filter((host): host is string => Boolean(host));
  const protocols = [
    request.nextUrl.protocol,
    forwardedProtocol ? `${forwardedProtocol}:` : undefined,
  ].filter((protocol): protocol is string => Boolean(protocol));
  let isSameOrigin = false;
  try {
    if (origin) {
      const requestOrigin = new URL(origin).origin;
      isSameOrigin = hosts.some((host) =>
        protocols.some(
          (protocol) =>
            new URL(`${protocol}//${host}`).origin === requestOrigin,
        ),
      );
    }
  } catch {
    isSameOrigin = false;
  }
  if (!isSameOrigin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const visitor = getVisitorId(request);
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
    const latestQuestion = chatMessages[chatMessages.length - 1].content;
    const predefinedAnswer = getPredefinedAnswer(latestQuestion);
    if (predefinedAnswer) {
      return withVisitorCookie(
        NextResponse.json({ answer: predefinedAnswer }),
        visitor,
      );
    }

    const model = process.env.OPENAI_MODEL || "gpt-6-luna";
    if (chatMessages.length === 1) {
      let cachedAnswer: string | null;
      try {
        cachedAnswer = await getCachedChatAnswer(latestQuestion, model);
      } catch (error) {
        console.error("Chat response cache read failed", error);
        return withVisitorCookie(
          NextResponse.json(
            { error: "Chat service is temporarily unavailable" },
            { status: 503 },
          ),
          visitor,
        );
      }
      if (cachedAnswer) {
        return withVisitorCookie(
          NextResponse.json({ answer: cachedAnswer }),
          visitor,
        );
      }
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return withVisitorCookie(
        NextResponse.json(
          { error: "Chat service is not configured" },
          { status: 503 },
        ),
        visitor,
      );
    }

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
      return withVisitorCookie(
        NextResponse.json(
          { error: "Chat service is temporarily unavailable" },
          { status: 503 },
        ),
        visitor,
      );
    }

    const openai = new OpenAI({ apiKey, maxRetries: 0, timeout: 15_000 });
    const completion = await openai.chat.completions.create({
      model,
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
- Never state course prices in chat; direct visitors to https://gupta-investment-zone-course.vercel.app/course for current course pricing.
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
    if (chatMessages.length === 1) {
      try {
        await cacheChatAnswer(latestQuestion, model, answer);
      } catch (error) {
        console.error("Chat response cache write failed", error);
      }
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
