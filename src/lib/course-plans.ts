export const COURSE_PLANS = {
  basic: {
    id: "basic",
    name: "Basic",
    priceRupees: 5_000,
    amountPaise: 500_000,
    description: "A considered foundation in the Indian markets.",
    features: [
      "Market structure, exchanges and demat accounts",
      "Order types, settlement and transaction costs",
      "Risk, volatility and investor protection",
      "On-demand video lessons and presentation slides",
      "Downloadable notes and study materials",
      "Lifetime access to included course materials",
    ],
    modules: [
      {
        title: "How markets work",
        description:
          "Understand exchanges, shares, indices and the participants behind a trade.",
      },
      {
        title: "Accounts and order flow",
        description:
          "Explore demat accounts, common order types, settlement and trading costs.",
      },
      {
        title: "Risk and investor safeguards",
        description:
          "Learn about volatility, risk controls, disclosures and safer account practices.",
      },
    ],
  },
  advanced: {
    id: "advanced",
    name: "Advanced",
    priceRupees: 20_000,
    amountPaise: 2_000_000,
    description: "A deeper toolkit for structured market study.",
    features: [
      "Everything included in Basic",
      "Financial statements and company-analysis frameworks",
      "Valuation concepts and technical-analysis foundations",
      "Portfolio construction and risk-management principles",
      "On-demand video lessons, presentation slides and study materials",
      "Live teaching sessions and interactive live classes",
      "Lifetime access to included course materials",
    ],
    modules: [
      {
        title: "Financial statement analysis",
        description:
          "Read key financial statements and understand common company-analysis measures.",
      },
      {
        title: "Valuation frameworks",
        description:
          "Study valuation concepts, assumptions and the limits of analytical models.",
      },
      {
        title: "Charts and market context",
        description:
          "Learn technical-analysis vocabulary and interpret chart structure without trade signals.",
      },
      {
        title: "Portfolio and risk principles",
        description:
          "Explore diversification, risk budgeting and long-term portfolio considerations.",
      },
    ],
  },
} as const;

export type CoursePlanId = keyof typeof COURSE_PLANS;

export function getCoursePath(planId: CoursePlanId): string {
  return planId === "advanced" ? "/course/advance" : "/course/basic";
}

export function getCoursePlan(planId: unknown) {
  if (
    typeof planId !== "string" ||
    !Object.prototype.hasOwnProperty.call(COURSE_PLANS, planId)
  ) {
    return null;
  }

  return COURSE_PLANS[planId as CoursePlanId];
}
