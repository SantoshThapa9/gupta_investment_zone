import { after, NextRequest, NextResponse } from "next/server";
import { siteConfig } from "@/data/siteConfig";
import { auth } from "@/lib/auth";
import { markAccountOpenClicked } from "@/lib/users";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = await auth();
  const destination = siteConfig.accountOpeningLink
    ? new URL(siteConfig.accountOpeningLink)
    : new URL("/#contact", request.url);
  const response = NextResponse.redirect(destination);

  if (session?.user?.id && session.user.email) {
    after(async () => {
      try {
        await markAccountOpenClicked({
          userId: session.user.id,
          name: session.user.name ?? null,
          email: session.user.email!,
        });
      } catch (error) {
        console.error("Account-open click user update failed", error);
      }
    });
  }

  return response;
}
