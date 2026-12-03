"use client";

import { useState } from "react";
import Script from "next/script";
import { signIn, useSession } from "next-auth/react";
import { Check, ShieldCheck, Sparkles } from "lucide-react";
import { COURSE_PLANS, getCoursePath } from "@/lib/course-plans";

interface CheckoutResponse {
  orderId?: string;
  amount?: number;
  currency?: string;
  planId?: string;
  keyId?: string;
  error?: string;
}

interface VerificationResponse {
  success?: boolean;
  redirectUrl?: string;
  error?: string;
}

interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open(): void;
  on(
    event: "payment.failed",
    handler: (response: { error?: { description?: string } }) => void,
  ): void;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler(response: RazorpaySuccess): Promise<void>;
  modal: { ondismiss(): void };
  theme: { color: string };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

export default function CoursePurchaseCards() {
  const { data: session, status } = useSession();
  const [activePlan, setActivePlan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function beginCheckout(planId: keyof typeof COURSE_PLANS) {
    setError(null);
    if (!session?.user) {
      try {
        await signIn("google", { callbackUrl: "/course" });
      } catch {
        setError("Google sign-in could not be started. Please try again.");
      }
      return;
    }

    const Razorpay = window.Razorpay;
    if (!Razorpay) {
      setError("Secure checkout is still loading. Please try again in a moment.");
      return;
    }

    setActivePlan(planId);
    try {
      const orderResponse = await fetch("/api/course/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const order: CheckoutResponse = await orderResponse.json();
      if (!orderResponse.ok) {
        throw new Error(order.error || "Could not start checkout.");
      }
      if (
        !order.orderId ||
        !order.keyId ||
        typeof order.amount !== "number" ||
        !Number.isSafeInteger(order.amount) ||
        order.amount <= 0 ||
        order.currency !== "INR" ||
        order.planId !== planId
      ) {
        throw new Error("The checkout order details were invalid.");
      }

      const checkout = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Gupta Investment Zone",
        description: `${COURSE_PLANS[planId].name} course access`,
        order_id: order.orderId,
        theme: { color: "#183a2b" },
        modal: {
          ondismiss: () => setActivePlan(null),
        },
        handler: async (payment) => {
          try {
            const verifyResponse = await fetch("/api/course/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payment),
            });
            const verification: VerificationResponse =
              await verifyResponse.json();
            if (
              !verifyResponse.ok ||
              verification.success !== true ||
              verification.redirectUrl !== getCoursePath(planId)
            ) {
              throw new Error(
                verification.error || "Payment confirmation could not be completed.",
              );
            }
            window.location.assign(verification.redirectUrl);
          } catch (verificationError) {
            setError(
              verificationError instanceof Error
                ? verificationError.message
                : "Payment confirmation could not be completed.",
            );
            setActivePlan(null);
          }
        },
      });
      checkout.on("payment.failed", (payment) => {
        setError(
          payment.error?.description ||
            "Payment was not completed. Please try again.",
        );
        setActivePlan(null);
      });
      checkout.open();
    } catch (checkoutError) {
      setError(
        checkoutError instanceof Error
          ? checkoutError.message
          : "Checkout could not be started. Please try again.",
      );
      setActivePlan(null);
    }
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onError={() =>
          setError("Secure checkout could not load. Please refresh and try again.")
        }
      />
      {error && (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        {Object.values(COURSE_PLANS).map((plan) => {
          const isAdvanced = plan.id === "advanced";
          const isActive = activePlan === plan.id;
          const isBusy = activePlan !== null;
          const isLoadingSession = status === "loading";
          return (
            <article
              key={plan.id}
              className={`relative overflow-hidden rounded-[26px] border p-7 shadow-[0_22px_70px_rgba(16,39,28,.08)] sm:p-9 ${
                isAdvanced
                  ? "border-[#b8c99a] bg-[#193c2c] text-[#f4f3e9]"
                  : "border-[#dfe5d6] bg-white text-[#18352a]"
              }`}
            >
              {isAdvanced && (
                <div className="absolute right-0 top-0 rounded-bl-2xl bg-[#d2dfa9] px-4 py-2 text-[10px] font-bold uppercase tracking-[.15em] text-[#18352a]">
                  Complete pathway
                </div>
              )}
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.19em] text-[#a6bb8e]">
                {isAdvanced ? <Sparkles size={14} /> : <ShieldCheck size={14} />}
                {plan.name} program
              </div>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-.04em]">
                {plan.name}
              </h2>
              <p
                className={`mt-2 max-w-sm text-sm leading-6 ${
                  isAdvanced ? "text-white/65" : "text-[#637268]"
                }`}
              >
                {plan.description}
              </p>

              <div className="mt-8 flex items-end gap-2">
                <span className="text-5xl font-semibold tracking-[-.06em]">
                  ₹{plan.priceRupees.toLocaleString("en-IN")}
                </span>
                <span
                  className={`pb-1.5 text-xs ${
                    isAdvanced ? "text-white/60" : "text-[#718078]"
                  }`}
                >
                  one-time
                </span>
              </div>
              <p
                className={`mt-1 text-xs ${
                  isAdvanced ? "text-white/50" : "text-[#718078]"
                }`}
              >
                Charged once in INR · lifetime access
              </p>

              <ul className="mt-8 space-y-4">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className={`flex gap-3 text-sm leading-6 ${
                      isAdvanced ? "text-white/80" : "text-[#4c5d52]"
                    }`}
                  >
                    <Check
                      size={17}
                      className="mt-0.5 shrink-0 text-[#9caf7e]"
                      aria-hidden="true"
                    />
                    {feature}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled={isBusy || isLoadingSession}
                onClick={() => void beginCheckout(plan.id)}
                className={`mt-9 flex w-full items-center justify-center rounded-full px-5 py-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  isAdvanced
                    ? "bg-[#d2dfa9] text-[#18352a] hover:bg-[#e1ebc5]"
                    : "bg-[#183a2b] text-white hover:bg-[#28533e]"
                }`}
              >
                {isLoadingSession
                  ? "Checking account..."
                  : isActive
                    ? "Opening secure checkout..."
                    : session?.user
                      ? `Buy ${plan.name} course`
                      : "Continue with Google"}
              </button>
            </article>
          );
        })}
      </div>
    </>
  );
}
