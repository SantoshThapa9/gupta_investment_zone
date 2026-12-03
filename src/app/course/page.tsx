import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck, BookOpenCheck } from "lucide-react";
import { auth } from "@/lib/auth";
import {
  getCoursePaymentsCollection,
  type CoursePaymentDocument,
} from "@/lib/course-payments";
import { COURSE_PLANS, getCoursePath } from "@/lib/course-plans";
import CoursePurchaseCards from "@/components/CoursePurchaseCards";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Market Education Courses",
  description:
    "Explore the Gupta Investment Zone market education programs and access your enrolled course.",
};

export default async function CoursePage() {
  const session = await auth();
  const activeAccess = session?.user?.id
    ? await (await getCoursePaymentsCollection()).findOne({
        userId: session.user.id,
        status: "paid",
      })
    : null;

  return (
    <main className="min-h-screen bg-[#f7f8f3] px-5 py-14 text-[#18352a] sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#dbe3d3] bg-white px-4 py-2 text-[10px] font-bold uppercase tracking-[.18em] text-[#60745d]">
            <span className="size-1.5 rounded-full bg-[#829c68]" />
            Gupta Investment Zone · Course Studio
          </p>
          <h1 className="mt-6 text-4xl font-semibold tracking-[-.055em] sm:text-6xl">
            Learn with clarity.
            <br />
            <span className="font-normal text-[#70836a]">Build with care.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#65736a] sm:text-base">
            Structured market education for thoughtful learners. Choose a
            program for a single payment and keep lifetime access to the
            included course materials.
          </p>
          {session?.user ? (
            <p className="mt-4 text-xs text-[#7b877f]">
              Signed in as {session.user.name || session.user.email || "member"}
            </p>
          ) : (
            <p className="mt-4 text-xs text-[#7b877f]">
              Program details are open to everyone. Sign in with Google to
              enrol; course access is reserved for the purchasing account.
            </p>
          )}
        </div>

        {activeAccess ? (
          <ActiveCourseAccess payment={activeAccess} />
        ) : (
          <>
            <section aria-label="Course programs" className="mt-12 sm:mt-16">
              <CoursePurchaseCards />
            </section>
            <section className="mx-auto mt-10 grid max-w-4xl gap-4 rounded-2xl border border-[#e1e6dc] bg-white/70 p-5 text-xs leading-6 text-[#68756c] sm:grid-cols-3 sm:p-6">
              <p>
                <strong className="text-[#273d2f]">Transparent pricing.</strong>{" "}
                Prices are shown in Indian rupees and set on the server.
              </p>
              <p>
                <strong className="text-[#273d2f]">Verified access.</strong>{" "}
                Access activates only after Razorpay confirms a captured payment.
              </p>
              <p>
                <strong className="text-[#273d2f]">Learning, not advice.</strong>{" "}
                Course material does not promise returns or recommend securities.
              </p>
            </section>
          </>
        )}

        <p className="mx-auto mt-8 max-w-3xl text-center text-[10px] leading-5 text-[#849087]">
          Educational content only—not investment, legal, tax or financial
          advice. Investments involve market risk. Review all applicable
          disclosures and use your own judgement.
        </p>
      </div>
    </main>
  );
}

function ActiveCourseAccess({ payment }: { payment: CoursePaymentDocument }) {
  const plan = COURSE_PLANS[payment.planId];
  const modules =
    payment.planId === "advanced"
      ? [...COURSE_PLANS.basic.modules, ...COURSE_PLANS.advanced.modules]
      : COURSE_PLANS.basic.modules;

  return (
    <section className="mx-auto mt-12 max-w-5xl sm:mt-16">
      <div className="rounded-[26px] bg-[#193c2c] p-7 text-[#f4f3e9] shadow-[0_24px_70px_rgba(16,39,28,.14)] sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-[#c8d8a8]">
              <BadgeCheck size={15} /> Enrolment confirmed
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-.04em]">
              Your {plan.name} course
            </h2>
            <p className="mt-2 text-sm text-white/65">
              Lifetime access · Purchased for ₹
              {plan.priceRupees.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/70">
            Payment ID · {payment.paymentId}
          </div>
        </div>
        <Link
          href={getCoursePath(payment.planId)}
          className="mt-6 inline-flex rounded-full bg-[#d2dfa9] px-5 py-3 text-sm font-semibold text-[#18352a] transition-colors hover:bg-[#e1ebc5]"
        >
          Open your course
        </Link>

        <div className="mt-9 border-t border-white/15 pt-7">
          <h3 className="flex items-center gap-2 text-lg font-medium">
            <BookOpenCheck size={19} className="text-[#c8d8a8]" />
            Your learning pathway
          </h3>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {modules.map((module, index) => (
              <article
                key={module.title}
                className="rounded-2xl border border-white/10 bg-white/[.04] p-5"
              >
                <p className="text-[9px] font-semibold uppercase tracking-[.16em] text-[#c8d8a8]">
                  Module {String(index + 1).padStart(2, "0")}
                </p>
                <h4 className="mt-3 text-base font-semibold">{module.title}</h4>
                <p className="mt-2 text-xs leading-6 text-white/60">
                  {module.description}
                </p>
              </article>
            ))}
          </div>
          <Link
            href="/#contact"
            className="mt-7 inline-flex items-center gap-2 text-xs font-medium text-[#d3dfb2] underline underline-offset-4"
          >
            Questions about your enrolment <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
