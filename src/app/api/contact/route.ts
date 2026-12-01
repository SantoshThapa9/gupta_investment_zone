import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  getContactEnquiries,
  getVisitorId,
  setVisitorCookie,
} from "@/lib/activity";

export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request" }, { status: 400 });
  }

  const { name, email, phone, message } = (payload ?? {}) as Record<
    string,
    unknown
  >;
  const trimmedPhone = typeof phone === "string" ? phone.trim() : "";
  const phoneDigitCount = trimmedPhone.match(/\d/g)?.length ?? 0;
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 120 ||
    typeof email !== "string" ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !trimmedPhone ||
    trimmedPhone.length > 30 ||
    !/^\+?[\d\s().-]+$/.test(trimmedPhone) ||
    phoneDigitCount < 7 ||
    phoneDigitCount > 15 ||
    (message !== undefined &&
      (typeof message !== "string" || message.length > 5000))
  ) {
    return NextResponse.json(
      { error: "Please provide a valid name, email, phone number, and message" },
      { status: 400 },
    );
  }

  try {
    const emailServiceId = process.env.EMAILJS_SERVICE_ID;
    const emailTemplateId = process.env.EMAILJS_TEMPLATE_ID;
    const emailPublicKey = process.env.EMAILJS_PUBLIC_KEY;
    const emailPrivateKey = process.env.EMAILJS_PRIVATE_KEY;
    if (!emailServiceId || !emailTemplateId || !emailPublicKey || !emailPrivateKey) {
      return NextResponse.json(
        { error: "Contact notifications are not configured" },
        { status: 503 },
      );
    }

    const session = await getServerSession(authOptions);
    const visitor = getVisitorId(request);
    const enquiries = await getContactEnquiries();
    const insertedEnquiry = await enquiries.insertOne({
      visitorId: visitor.id,
      ...(session?.user?.id
        ? {
            user: {
              id: session.user.id,
              email: session.user.email,
              name: session.user.name,
            },
          }
        : {}),
      submittedAt: new Date(),
      name: name.trim(),
      email: email.trim(),
      phone: trimmedPhone,
      message: typeof message === "string" ? message : "",
      emailNotificationStatus: "pending",
    });

    const emailMessage = [
      `Phone: ${trimmedPhone}`,
      typeof message === "string" && message.trim() ? message.trim() : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const emailResponse = await fetch(
      "https://api.emailjs.com/api/v1.0/email/send",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          service_id: emailServiceId,
          template_id: emailTemplateId,
          user_id: emailPublicKey,
          accessToken: emailPrivateKey,
          template_params: {
            name: name.trim(),
            email: email.trim(),
            phone: trimmedPhone,
            message: emailMessage,
            time: new Date().toLocaleString(),
          },
        }),
      },
    );
    const emailResponseBody = await emailResponse.text();
    const emailNotificationStatus = emailResponse.ok ? "sent" : "failed";
    await enquiries.updateOne(
      { _id: insertedEnquiry.insertedId },
      { $set: { emailNotificationStatus } },
    );

    if (!emailResponse.ok) {
      console.error(
        `EmailJS rejected contact notification (${emailResponse.status}): ${emailResponseBody.slice(0, 500)}`,
      );
      const response = NextResponse.json({
        success: true,
        emailSent: false,
      });
      if (visitor.isNew) {
        setVisitorCookie(response, visitor.id);
      }
      return response;
    }

    const response = NextResponse.json({ success: true, emailSent: true });
    if (visitor.isNew) {
      setVisitorCookie(response, visitor.id);
    }
    return response;
  } catch (error) {
    console.error("Contact submission failed", error);
    return NextResponse.json(
      { error: "Your message could not be completed. Please try again later." },
      { status: 503 },
    );
  }
}
