"use client";

import { Fragment, useState, useRef, useEffect } from "react";
import {
  ArrowUpRight,
  Headset,
  MessageCircle,
  Send,
  X,
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  text: string;
}

const MAX_MESSAGE_LENGTH = 1200;
const CHATBOT_GREETING =
  "Hi! I'm the Gupta Investment Zone assistant. Ask me about opening a demat account, our stock-market courses, current fees, contact details, or our Angel One partnership.";
const SUGGESTED_QUESTIONS = [
  "How do I open a demat account?",
  "What stock-market courses can I explore?",
  "What are your brokerage rates?",
  "How can I contact you?",
];

function renderMessageText(text: string) {
  const linkPattern =
    /(<a\b[^>]*>.*?<\/a>|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|https?:\/\/[^\s<>"']+)/gi;
  const parts = text.split(linkPattern);

  return parts.map((part, index) => {
    const anchorMatch = part.match(
      /^<a\b[^>]*href=(["'])(.*?)\1[^>]*>(.*?)<\/a>$/i,
    );
    const markdownMatch = !anchorMatch
      ? part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/i)
      : null;
    const isBareUrl = !anchorMatch && !markdownMatch && /^https?:\/\//i.test(part);
    if (!anchorMatch && !markdownMatch && !isBareUrl) return part;

    const rawHref = anchorMatch?.[2] ?? markdownMatch?.[2] ?? part;
    const hrefMarkdownMatch = rawHref.match(/^\[[^\]]+\]\((https?:\/\/[^)\s]+)\)$/i);
    const rawUrl = hrefMarkdownMatch?.[1] ?? rawHref;
    const punctuation = rawUrl.match(/[),.!?;:]+$/)?.[0] ?? "";
    const href = punctuation ? rawUrl.slice(0, -punctuation.length) : rawUrl;
    try {
      const url = new URL(href);
      if (url.protocol !== "http:" && url.protocol !== "https:") return part;
    } catch {
      return anchorMatch?.[3].replace(/<[^>]*>/g, "") ?? part;
    }

    const label =
      anchorMatch?.[3].replace(/<[^>]*>/g, "") ??
      markdownMatch?.[1] ??
      href;
    return (
      <Fragment key={`${index}-${href}`}>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all font-medium text-[#246b45] underline decoration-[#8bb69a] underline-offset-2 hover:text-[#173f2b] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#397451]"
        >
          {label}
        </a>
        {punctuation}
      </Fragment>
    );
  });
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", text: CHATBOT_GREETING },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isSendingRef = useRef(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (
      !trimmed ||
      trimmed.length > MAX_MESSAGE_LENGTH ||
      isSendingRef.current
    ) {
      return;
    }

    isSendingRef.current = true;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setIsTyping(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 20_000);
    let failureMessage =
      "Sorry, I couldn't get a response just now. Please try again.";

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            ...messages
              .slice(1)
              .slice(-6)
              .map(({ role, text }) => ({ role, content: text })),
            { role: "user", content: trimmed },
          ],
        }),
        signal: controller.signal,
      });
      if (response.status === 429) {
        failureMessage =
          "You’ve reached the chat limit. Please wait before trying again.";
        throw new Error("Chat rate limit exceeded");
      }
      const data = (await response.json()) as { answer?: string; error?: string };
      if (!response.ok || typeof data.answer !== "string" || !data.answer) {
        throw new Error(data.error || "Chat request failed");
      }
      const answer = data.answer;
      setMessages((prev) => [...prev, { role: "assistant", text: answer }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: failureMessage,
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      isSendingRef.current = false;
      setIsTyping(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {isOpen && (
        <div
          id="investment-assistant-chat"
          className="fixed bottom-24 right-4 z-50 flex max-h-[min(38rem,calc(100dvh-7.5rem))] w-[min(25rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-[1.6rem] border border-[#dce5da] bg-white shadow-[0_24px_70px_-20px_rgba(16,39,28,.48)] sm:right-6"
          role="dialog"
          aria-label="Investment support chat"
        >
          <div className="relative overflow-hidden bg-gradient-to-br from-[#285840] via-[#214b38] to-[#183a2b] px-5 pb-5 pt-5 text-white">
            <div
              aria-hidden="true"
              className="absolute -right-10 -top-14 h-36 w-36 rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="absolute -right-3 -top-7 h-24 w-24 rounded-full border border-white/10"
            />
            <div className="relative flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-inner">
                  <Headset size={23} strokeWidth={1.8} />
                  <span className="absolute bottom-0.5 right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#214b38] bg-[#b9d69f]" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[10px] font-semibold uppercase tracking-[.16em] text-[#c8ddc1]">
                    Gupta Investment Zone
                  </p>
                  <p className="mt-1 text-lg font-semibold leading-tight">
                    How can we help?
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-full p-2 text-white/75 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                aria-label="Close chat"
              >
                <X size={19} />
              </button>
            </div>
            <p className="relative mt-3 pl-[3.75rem] text-xs leading-5 text-white/75">
              Ask us about accounts, services, or getting started.
            </p>
          </div>

          <div
            className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-[#f7f9f6] px-4 py-5 sm:px-5"
            aria-live="polite"
            aria-relevant="additions text"
          >
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex items-end gap-2.5 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.role === "assistant" && (
                  <span className="mb-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e6eee3] text-[#285840]">
                    <Headset size={14} />
                  </span>
                )}
                <div
                  className={`max-w-[84%] whitespace-pre-wrap rounded-[1.2rem] px-4 py-3 text-[13px] leading-5 shadow-sm ${
                    msg.role === "user"
                      ? "rounded-br-[.4rem] bg-[#285840] text-white"
                      : "rounded-bl-[.4rem] border border-[#e4e9e2] bg-white text-[#304339]"
                  }`}
                >
                  {msg.role === "assistant"
                    ? renderMessageText(msg.text)
                    : msg.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e6eee3] text-[#285840]">
                  <Headset size={14} />
                </span>
                <div
                  className="flex items-center gap-1.5 rounded-[1.2rem] rounded-bl-[.4rem] border border-[#e4e9e2] bg-white px-4 py-3 shadow-sm"
                  aria-label="Replying"
                >
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#6f9478] [animation-delay:-.25s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#6f9478] [animation-delay:-.125s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#6f9478]" />
                </div>
              </div>
            )}

            {messages.length === 1 && !isTyping && (
              <div className="ml-9 space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#839087]">
                  Popular questions
                </p>
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    type="button"
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="group flex w-full items-center justify-between gap-2 rounded-xl border border-[#e2e9df] bg-white px-3.5 py-2.5 text-left text-xs leading-4 text-[#34503d] shadow-sm transition hover:border-[#9db89b] hover:bg-[#f4f8f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397451]"
                  >
                    <span>{q}</span>
                    <ArrowUpRight
                      size={14}
                      className="shrink-0 text-[#78927c] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#e6ebe4] bg-white p-3.5 sm:p-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question…"
              aria-label="Your message"
              maxLength={MAX_MESSAGE_LENGTH}
              className="min-w-0 flex-1 rounded-full border border-[#dfe7dc] bg-[#f8faf7] px-4 py-3 text-sm text-[#263b2e] outline-none transition placeholder:text-[#8b978d] focus:border-[#75a17d] focus:ring-2 focus:ring-[#397451]/15"
              disabled={isTyping}
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#285840] text-white shadow-sm transition hover:bg-[#1d4732] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#397451] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send message"
            >
              <Send size={17} className="translate-x-[-1px]" />
            </button>
          </form>
          <p className="bg-white px-4 pb-3 text-center text-[10px] text-[#8a958c]">
            Chat history isn’t saved. One-question AI replies may be cached for up to 24 hours; avoid sensitive details.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="investment-assistant-chat"
        className="fixed bottom-4 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#285840] text-white shadow-[0_10px_30px_-8px_rgba(24,58,43,.65)] ring-1 ring-white/80 transition duration-200 hover:scale-105 hover:bg-[#1d4732] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#397451]/30 sm:right-6"
        aria-label={isOpen ? "Close assistant" : "Open assistant"}
      >
        {isOpen ? <X size={23} /> : <MessageCircle size={23} />}
      </button>
    </>
  );
}
