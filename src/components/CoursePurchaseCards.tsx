"use client";

import { Check, ShieldCheck, Sparkles } from "lucide-react";
import { COURSE_PLANS } from "@/lib/course-plans";

export default function CoursePurchaseCards() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {Object.values(COURSE_PLANS).map((plan) => {
        const isAdvanced = plan.id === "advanced";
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
              aria-disabled="true"
              onClick={() => window.alert("This course will be available soon.")}
              className={`mt-9 flex w-full cursor-not-allowed items-center justify-center rounded-full px-5 py-4 text-sm font-semibold opacity-60 ${
                isAdvanced
                  ? "bg-[#d2dfa9] text-[#18352a]"
                  : "bg-[#183a2b] text-white"
              }`}
            >
              Available soon
            </button>
          </article>
        );
      })}
    </div>
  );
}
