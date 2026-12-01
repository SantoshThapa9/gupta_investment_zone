"use client";

import { useState, FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react";

type FormStatus = "idle" | "loading" | "success" | "saved" | "error";

interface FormData {
  name: string;
  email: string;
  phone: string;
  message: string;
}

const initialForm: FormData = {
  name: "",
  email: "",
  phone: "",
  message: "",
};

export default function ContactForm({
  contactEmail = "",
}: {
  contactEmail?: string;
}) {
  const [form, setForm] = useState<FormData>(initialForm);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.id]: e.target.value }));
    if (status !== "idle" && status !== "loading") {
      setStatus("idle");
      setErrorMessage("");
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    setStatus("loading");
    setErrorMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = (await response.json()) as {
        success?: boolean;
        emailSent?: boolean;
      };
      if (!response.ok || !result.success) {
        throw new Error("Contact submission failed");
      }

      setStatus(result.emailSent ? "success" : "saved");
      setForm(initialForm);
    } catch {
      setStatus("error");
      setErrorMessage(
        contactEmail
          ? `Failed to send your message. Please try again or email ${contactEmail}.`
          : "Failed to send your message. Please try again later."
      );
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div>
        <label htmlFor="name" className="block text-sm font-medium mb-2">
          Full Name *
        </label>
        <input
          type="text"
          id="name"
          required
          value={form.name}
          onChange={handleChange}
          disabled={status === "loading"}
          className="w-full px-3 py-2 border-b border-gray-300 shadow-sm rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-60"
          placeholder="Enter your full name"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium mb-2">
          Email Address *
        </label>
        <input
          type="email"
          id="email"
          required
          value={form.email}
          onChange={handleChange}
          disabled={status === "loading"}
          className="w-full px-3 py-2 border-b border-gray-300 shadow-sm rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-60"
          placeholder="Enter your email"
        />
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium mb-2">
          Phone Number *
        </label>
        <input
          type="tel"
          id="phone"
          required
          autoComplete="tel"
          inputMode="tel"
          value={form.phone}
          onChange={handleChange}
          disabled={status === "loading"}
          className="w-full px-3 py-2 border-b border-gray-300 shadow-sm rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-60"
          placeholder="Include country code if needed"
        />
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium mb-2">
          Message
        </label>
        <textarea
          id="message"
          rows={4}
          value={form.message}
          onChange={handleChange}
          disabled={status === "loading"}
          className="w-full px-3 py-2 border-b border-gray-300 shadow-sm rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-60"
          placeholder="Tell us about your investment needs..."
        />
      </div>

      {status === "success" && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-green-800"
        >
          <CheckCircle size={18} className="mt-0.5 shrink-0" />
          <p className="text-sm">
            Thank you! Your message has been sent. We will review it and get
            back to you as soon as possible.
          </p>
        </div>
      )}

      {status === "saved" && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900"
        >
          <CheckCircle size={18} className="mt-0.5 shrink-0" />
          <p className="text-sm">
            Your enquiry was saved, but its email notification could not be
            sent. Please don&apos;t submit it again. You can contact us at{" "}
            {contactEmail ? (
              <a className="underline" href={`mailto:${contactEmail}`}>
                {contactEmail}
              </a>
            ) : (
              "our listed email address"
            )}
            .
          </p>
        </div>
      )}

      {status === "error" && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-red-800"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p className="text-sm">{errorMessage}</p>
        </div>
      )}

      <p className="text-xs text-gray-600">
        Your contact details and message are stored so we can respond to your
        enquiry.
      </p>

      <Button type="submit" disabled={status === "loading"}>
        {status === "loading" ? (
          <span className="flex items-center gap-2">
            <Loader2 size={16} className="animate-spin" />
            Sending…
          </span>
        ) : (
          "Send Message"
        )}
      </Button>
    </form>
  );
}
