import { randomUUID } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import type { Collection } from "mongodb";
import { getDatabase } from "@/lib/mongodb";

interface ActivityIdentity {
  visitorId: string;
  user?: {
    id: string;
    email?: string | null;
    name?: string | null;
  };
  submittedAt: Date;
}

export interface ContactEnquiry extends ActivityIdentity {
  name: string;
  email: string;
  phone: string;
  message: string;
  emailNotificationStatus: "pending" | "sent" | "failed";
}

export interface AccountOpenClick {
  visitorId: string;
  clickedAt: Date;
}

export async function getContactEnquiries(): Promise<
  Collection<ContactEnquiry>
> {
  const database = await getDatabase();
  return database.collection<ContactEnquiry>("contact_enquiries");
}

export async function getAccountOpenClicks(): Promise<
  Collection<AccountOpenClick>
> {
  const database = await getDatabase();
  return database.collection<AccountOpenClick>("account_open_clicks");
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
