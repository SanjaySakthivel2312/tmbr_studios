"use client";

import React, { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { rememberPrompt } from "@/lib/consultation";
import { STUDIO_EMAIL } from "@/lib/site";
import { whatsappLink } from "@/lib/whatsapp";
import { sendInquiry, type InquiryState } from "@/app/actions/inquiry";

const EMPTY = { name: "", email: "", phone: "", city: "", message: "" };

/** The action's answer, plus "mailto" for when the email app was opened instead. */
type FormState = InquiryState | { status: "mailto" };

/** Hands the inquiry to the visitor's own email app, addressed and filled in. */
function openEmailApp(data: FormData) {
  const value = (key: string) => String(data.get(key) ?? "").trim();
  const details = [
    `Name: ${value("name")}`,
    `Email: ${value("email")}`,
    value("phone") && `Phone: ${value("phone")}`,
    value("city") && `City / region: ${value("city")}`,
  ].filter(Boolean);
  const body = [...details, "", value("message")].join("\n").trim();
  const subject = `Project inquiry from ${value("name")}`;
  window.location.href = `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

type Tone = "dark" | "light";

// 16px on phones: iOS zooms the page into any field smaller than that.
const FIELD_BASE =
  "w-full pb-2 pt-1 border-b bg-transparent text-base sm:text-sm focus:outline-none transition-colors";

const TONES: Record<Tone, { field: string; label: string; button: string; status: string; link: string }> = {
  // On the ink Contact section.
  dark: {
    field: "border-brass/35 text-ivory placeholder:text-brass/70 focus:border-ivory",
    label: "text-brass-light",
    button:
      "bg-ivory text-ink hover:bg-cream hover:scale-105 active:scale-95 shadow-lg shadow-ink/40",
    status: "text-brass-light/80",
    link: "text-ivory",
  },
  // On the ivory consultation popup.
  light: {
    field: "border-ink/15 text-ink placeholder:text-umber/45 focus:border-ink",
    label: "text-umber",
    button: "bg-teak text-ivory hover:bg-teak-dark shadow-[0_10px_24px_rgba(8,9,11,0.18)]",
    status: "text-umber",
    link: "text-ink",
  },
};

interface ContactFormProps {
  /** Colours for the surface the form sits on. */
  tone?: Tone;
  /** Prefix for field ids, so two forms can share the page. */
  idPrefix?: string;
  submitLabel?: string;
  /** Rows for the message box, and its hint. */
  messageRows?: number;
  messagePlaceholder?: string;
  /** Shown beside the submit button (a phone line, a "Not now" link...). */
  aside?: React.ReactNode;
  className?: string;
  onSent?: () => void;
}

/**
 * The studio's inquiry form, shared by the Contact section and the
 * consultation popup so both always ask for, and send, the same thing.
 *
 * It posts to the sendInquiry server action, which emails the studio. If the
 * site has no email key set up yet, it opens the visitor's own email app with
 * the inquiry filled in instead, so nothing is lost.
 */
export function ContactForm({
  tone = "dark",
  idPrefix = "contact",
  submitLabel = "Send Inquiry",
  messageRows = 3,
  messagePlaceholder = "Tell us about your home decor, villa styling, or architectural requirements...",
  aside,
  className,
  onSent,
}: ContactFormProps) {
  const t = TONES[tone];
  const field = cn(FIELD_BASE, t.field);
  const label = cn("text-xs font-medium tracking-wide", t.label);
  const id = (name: string) => `${idPrefix}-${name}`;

  const [formData, setFormData] = useState(EMPTY);
  const set = (key: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFormData((d) => ({ ...d, [key]: e.target.value }));

  // When the form appeared, for the action's too-fast-to-be-human check. Kept
  // in a ref rather than a hidden input: React rewrites a hidden input's value
  // on every re-render, and this form re-renders on each keystroke.
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const [state, formAction, pending] = useActionState<FormState, FormData>(async (_previous, data) => {
    data.set("started", String(startedAt.current));
    const result = await sendInquiry({ status: "idle" }, data);
    if (result.status === "unconfigured") {
      openEmailApp(data);
      rememberPrompt("sent");
      onSent?.();
      return { status: "mailto" };
    }
    if (result.status === "sent") {
      setFormData(EMPTY);
      rememberPrompt("sent");
      onSent?.();
    }
    return result;
  }, { status: "idle" });

  return (
    <form action={formAction} className={cn("space-y-6", className)} aria-busy={pending || undefined}>
      {/* Spam trap: a field people never see, so only bots fill it in. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <label htmlFor={id("name")} className={label}>
            Your name
          </label>
          <input
            id={id("name")}
            name="name"
            autoComplete="name"
            type="text"
            required
            value={formData.name}
            onChange={set("name")}
            placeholder="Your name"
            className={field}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor={id("email")} className={label}>
            Email address
          </label>
          <input
            id={id("email")}
            name="email"
            autoComplete="email"
            type="email"
            required
            value={formData.email}
            onChange={set("email")}
            placeholder="Your mail"
            className={field}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <label htmlFor={id("phone")} className={label}>
            Phone number
          </label>
          <input
            id={id("phone")}
            name="phone"
            autoComplete="tel"
            type="tel"
            value={formData.phone}
            onChange={set("phone")}
            placeholder="+91 95007 14721"
            className={field}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor={id("city")} className={label}>
            Your city / region
          </label>
          <input
            id={id("city")}
            name="city"
            autoComplete="address-level2"
            type="text"
            value={formData.city}
            onChange={set("city")}
            placeholder="Coimbatore, Chennai, Bengaluru..."
            className={field}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor={id("message")} className={label}>
          How can we help?
        </label>
        <textarea
          id={id("message")}
          name="message"
          rows={messageRows}
          value={formData.message}
          onChange={set("message")}
          placeholder={messagePlaceholder}
          className={cn(field, "resize-none")}
        />
      </div>

      <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="submit"
          disabled={pending}
          className={cn(
            "group inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold transition-all duration-300 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70",
            tone === "dark" ? "focus-visible:ring-offset-ink" : "focus-visible:ring-offset-ivory",
            t.button
          )}
        >
          <span>{pending ? "Sending…" : submitLabel}</span>
          {tone === "light" && (
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          )}
        </button>
        {aside}
      </div>

      <p className={cn("text-[11px] leading-relaxed", t.status)}>
        We use these details only to reply about your project. See our{" "}
        <Link href="/privacy" className={cn("underline underline-offset-2", t.link)}>
          Privacy Policy
        </Link>
        .
      </p>

      <p role="status" aria-live="polite" className={cn("text-xs min-h-[1rem]", t.status)}>
        {state.status === "sent" && "Thank you. Your inquiry is with us, and we'll be in touch soon."}
        {state.status === "invalid" && state.message}
        {state.status === "mailto" && (
          <>
            Your email app should open with this inquiry ready to send. If it
            doesn&apos;t, write to us at{" "}
            <a href={`mailto:${STUDIO_EMAIL}`} className={cn("underline underline-offset-2", t.link)}>
              {STUDIO_EMAIL}
            </a>
            .
          </>
        )}
        {state.status === "error" && (
          <>
            We couldn&apos;t send that just now. Please try again, or reach us at{" "}
            <a href={`mailto:${STUDIO_EMAIL}`} className={cn("underline underline-offset-2", t.link)}>
              {STUDIO_EMAIL}
            </a>{" "}
            or on{" "}
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className={cn("underline underline-offset-2", t.link)}>
              WhatsApp
            </a>
            .
          </>
        )}
      </p>
    </form>
  );
}
