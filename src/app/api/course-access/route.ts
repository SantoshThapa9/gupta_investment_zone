import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  COURSE_ACCESS_COOKIE,
  getCourseAccessClaim,
} from "@/lib/course-access";
import { getPaidCourseSubscription } from "@/lib/course-subscriptions";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return new NextResponse(null, { status: 401 });
  }

  const paidSubscription = await getPaidCourseSubscription(session.user.id);
  if (paidSubscription) {
    return NextResponse.json({ planId: paidSubscription.planId });
  }

  const claim = getCourseAccessClaim(
    request.cookies.get(COURSE_ACCESS_COOKIE)?.value,
    session.user.id,
  );
  if (!claim) {
    return new NextResponse(null, { status: 204 });
  }

  return NextResponse.json({ planId: claim.planId });
}
