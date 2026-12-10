import { randomUUID } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";

export interface ContactEnquiry {
  visitorId: string;
  user?: {
    id: string;
    email?: string | null;
    name?: string | null;
  };
  submittedAt: Date;
  name: string;
  email: string;
  phone: string;
  message: string;
  emailNotificationStatus: "sent" | "failed";
}

export interface AccountOpenClick {
  visitorId: string;
  clickedAt: Date;
}

export async function insertContactEnquiry(
  enquiry: ContactEnquiry,
): Promise<void> {
  const { error } = await getSupabaseClient()
    .from("contact_enquiries")
    .insert({
      visitor_id: enquiry.visitorId,
      user_id: enquiry.user?.id ?? null,
      user_email: enquiry.user?.email ?? null,
      user_name: enquiry.user?.name ?? null,
      submitted_at: enquiry.submittedAt.toISOString(),
      name: enquiry.name,
      email: enquiry.email,
      phone: enquiry.phone,
      message: enquiry.message,
      email_notification_status: enquiry.emailNotificationStatus,
    });

  if (error) {
    throw new Error(`Supabase contact enquiry insert failed: ${error.message}`);
  }
}

export async function insertAccountOpenClick(
  click: AccountOpenClick,
): Promise<void> {
  const { error } = await getSupabaseClient()
    .from("account_open_clicks")
    .insert({
      visitor_id: click.visitorId,
      clicked_at: click.clickedAt.toISOString(),
    });

  if (error) {
    throw new Error(`Supabase account-open click insert failed: ${error.message}`);
  }
}

export function getVisitorId(request: NextRequest): {
  id: string;
  isNew: boolean;
} {
  const visitorId = request.cookies.get("visitor_id")?.value;
  if (visitorId && /^[0-9a-f-]{36}$/i.test(visitorId)) {
    return { id: visitorId, isNew: false };
  }
  return { id: randomUUID(), isNew: true };
}

export function setVisitorCookie(
  response: NextResponse,
  visitorId: string,
): void {
  response.cookies.set("visitor_id", visitorId, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 180,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}
