import { NextRequest, NextResponse } from "next/server";
import { siteConfig } from "@/data/siteConfig";
import {
  getAccountOpenClicks,
  getVisitorId,
  setVisitorCookie,
} from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const visitor = getVisitorId(request);
    const clicks = await getAccountOpenClicks();
    await clicks.insertOne({
      visitorId: visitor.id,
      clickedAt: new Date(),
    });

    const destination = siteConfig.accountOpeningLink
      ? new URL(siteConfig.accountOpeningLink)
      : new URL("/#contact", request.url);
    const response = NextResponse.redirect(destination);
    if (visitor.isNew) {
      setVisitorCookie(response, visitor.id);
    }
    return response;
  } catch (error) {
    console.error("Account-open click tracking failed", error);
    return NextResponse.json(
      {
        error:
          "The account-opening link could not be completed. Please try again later.",
      },
      { status: 503 },
    );
  }
}
