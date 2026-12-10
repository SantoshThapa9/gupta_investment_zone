"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

type CourseAccessPlan = "basic" | "advanced";

const badgeLabels: Record<CourseAccessPlan, string> = {
  basic: "Premium",
  advanced: "Premium Plus",
};

export default function CourseAccessBadge() {
  const { status } = useSession();
  const [planId, setPlanId] = useState<CourseAccessPlan | null>(null);

  useEffect(() => {
    if (status !== "authenticated") return;

    let cancelled = false;
    void fetch("/api/course-access", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return null;
        const data: unknown = await response.json();
        if (
          typeof data === "object" &&
          data !== null &&
          "planId" in data &&
          (data.planId === "basic" || data.planId === "advanced")
        ) {
          return data.planId;
        }
        return null;
      })
      .then((plan) => {
        if (!cancelled) setPlanId(plan);
      })
      .catch(() => {
        if (!cancelled) setPlanId(null);
      });

    return () => {
      cancelled = true;
    };
  }, [status]);

  if (status !== "authenticated" || !planId) return null;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
        planId === "advanced"
          ? "bg-[#d8d5ff] text-[#463a9f]"
          : "bg-[#f2dfac] text-[#7a5310]"
      }`}
    >
      {badgeLabels[planId]}
    </span>
  );
}
