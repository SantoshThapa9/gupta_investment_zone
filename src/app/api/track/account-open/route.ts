import { after, NextRequest, NextResponse } from "next/server";
import { siteConfig } from "@/data/siteConfig";
import {
  insertAccountOpenClick,
  getVisitorId,
  setVisitorCookie,
} from "@/lib/activity";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const visitor = getVisitorId(request);
  const destination = siteConfig.accountOpeningLink
    ? new URL(siteConfig.accountOpeningLink)
    : new URL("/#contact", request.url);
  const response = NextResponse.redirect(destination);

  if (visitor.isNew) {
    setVisitorCookie(response, visitor.id);
  }

  after(async () => {
    try {
      await insertAccountOpenClick({
        visitorId: visitor.id,
        clickedAt: new Date(),
      });
    } catch (error) {
      console.error("Account-open click tracking failed", error);
    }
  });

  return response;
}
