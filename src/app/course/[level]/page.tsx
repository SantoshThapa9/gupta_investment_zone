import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getCoursePaymentsCollection } from "@/lib/course-payments";
import type { CoursePlanId } from "@/lib/course-plans";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your Course",
  robots: { index: false, follow: false },
};

const courses = {
  basic: {
    planId: "basic",
    title: "Basic Course",
    description:
      "Welcome to the Basic course. Your learning materials will appear here.",
  },
  advance: {
    planId: "advanced",
    title: "Advanced Course",
    description:
      "Welcome to the Advanced course. Your learning materials will appear here.",
  },
} satisfies Record<string, { planId: CoursePlanId; title: string; description: string }>;

export default async function CourseLessonPage({
  params,
}: {
  params: Promise<{ level: string }>;
}) {
  const { level } = await params;
  if (!Object.prototype.hasOwnProperty.call(courses, level)) notFound();

  const course = courses[level as keyof typeof courses];
  const session = await auth();
  if (!session?.user?.id) redirect("/course");

  const accessPlans: CoursePlanId[] =
    course.planId === "basic" ? ["basic", "advanced"] : ["advanced"];
  const payment = await (
    await getCoursePaymentsCollection()
  ).findOne({
    userId: session.user.id,
    status: "paid",
    planId: { $in: accessPlans },
  });
  if (!payment) redirect("/course");

  return (
    <main className="min-h-[65vh] bg-[#f7f8f3] px-5 py-16 text-[#18352a] sm:px-8 sm:py-24">
      <section className="mx-auto max-w-2xl rounded-[26px] border border-[#dfe5d6] bg-white p-8 shadow-[0_22px_70px_rgba(16,39,28,.08)] sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[.16em] text-[#70836a]">
          Course access confirmed
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-.05em]">
          {course.title}
        </h1>
        <p className="mt-4 text-sm leading-7 text-[#637268]">
          {course.description}
        </p>
        <Link
          href="/course"
          className="mt-8 inline-flex rounded-full bg-[#183a2b] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#28533e]"
        >
          Back to courses
        </Link>
      </section>
    </main>
  );
}
