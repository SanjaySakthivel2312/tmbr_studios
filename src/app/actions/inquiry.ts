"use server";

import { STUDIO_EMAIL } from "@/lib/site";

/**
 * Sends a website inquiry (the Contact section's form and the consultation
 * popup) to the studio's inbox by email, through Resend (https://resend.com).
 *
 * Settings, on the host:
 *   RESEND_API_KEY      required; without it the form falls back to opening
 *                       the visitor's own email app, so nothing is lost
 *   CONTACT_TO_EMAIL    where inquiries go (default: the studio's address)
 *   CONTACT_FROM_EMAIL  the sender, on a domain verified with Resend
 *                       (default: Resend's test sender, which only delivers
 *                       to the address the Resend account was opened with)
 *
 * Spam: bots tend to fill every field, including a hidden "website" one, and
 * to post the instant the page loads. Either gets a quiet "sent" and no email.
 */

export type InquiryState = {
  status: "idle" | "sent" | "invalid" | "error" | "unconfigured";
  message?: string;
};

const LIMITS = { name: 120, email: 200, phone: 40, city: 120, message: 5000 };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Faster than this from page load to send is a bot, not a person. */
const MIN_FILL_MS = 2500;

export async function sendInquiry(_previous: InquiryState, formData: FormData): Promise<InquiryState> {
  const field = (key: string) => String(formData.get(key) ?? "").trim();

  if (field("website")) return { status: "sent" };
  const startedAt = Number(field("started"));
  if (startedAt && Date.now() - startedAt < MIN_FILL_MS) return { status: "sent" };

  const inquiry = {
    name: field("name").slice(0, LIMITS.name),
    email: field("email").slice(0, LIMITS.email),
    phone: field("phone").slice(0, LIMITS.phone),
    city: field("city").slice(0, LIMITS.city),
    message: field("message").slice(0, LIMITS.message),
  };

  if (!inquiry.name) return { status: "invalid", message: "Please add your name." };
  if (!EMAIL_PATTERN.test(inquiry.email)) {
    return { status: "invalid", message: "Please check your email address." };
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn("[inquiry] RESEND_API_KEY is not set; the form falls back to the visitor's email app.");
    return { status: "unconfigured" };
  }

  const text = [
    "A new inquiry from the website.",
    "",
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    ...(inquiry.phone ? [`Phone: ${inquiry.phone}`] : []),
    ...(inquiry.city ? [`City / region: ${inquiry.city}`] : []),
    "",
    inquiry.message || "(No message.)",
    "",
    "Reply to this email to answer them directly.",
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || "Timberfry website <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO_EMAIL || STUDIO_EMAIL],
        reply_to: inquiry.email,
        subject: `Website inquiry from ${inquiry.name}`,
        text,
      }),
    });
    if (!response.ok) {
      console.error("[inquiry] Resend refused the email:", response.status, await response.text().catch(() => ""));
      return { status: "error" };
    }
  } catch (error) {
    console.error("[inquiry] Could not reach Resend:", error);
    return { status: "error" };
  }

  return { status: "sent" };
}
