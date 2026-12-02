"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { X } from "lucide-react";
import type Lenis from "lenis";
import { ContactForm } from "@/components/contact-form";
import { onOpenConsultation, promptIsSnoozed } from "@/lib/consultation";
import { FOUNDER } from "@/lib/site";

const EASE = [0.22, 1, 0.36, 1] as const;

/** The visit prompt opens after this long on the page... */
const PROMPT_DELAY_MS = 10_000;
/** ...or once the visitor scrolls past the Gallery, but never in the first
 * moments of a visit (a reload can restore the page already scrolled). */
const SCROLL_ARM_MS = 4_000;
/** When the page is busy (another dialog, the menu, a field in use), retry. */
const RETRY_MS = 4_000;

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function pageIsBusy() {
  if (document.visibilityState !== "visible") return true;
  if (document.querySelector('[aria-modal="true"], [data-mobile-menu]')) return true;
  const active = document.activeElement;
  return !!active?.matches("input, textarea, select, [contenteditable='true']");
}

/**
 * "Book a consultation" popup. Opens from any Book Consultation button
 * (see openConsultation), and once per visit on its own: 10 seconds in or
 * past the Gallery, whichever is first. It stays quiet once an inquiry is sent,
 * and for visits already headed to the Contact section.
 */
export function ContactPopup() {
  const [open, setOpen] = useState(false);
  // Set once this visit has had its prompt (or no longer needs one).
  const prompted = useRef(false);

  useEffect(
    () =>
      onOpenConsultation(() => {
        prompted.current = true;
        setOpen(true);
      }),
    []
  );

  useEffect(() => {
    // Snoozed, or arrived on a link straight to the contact form.
    if (promptIsSnoozed() || window.location.hash === "#contact") return;

    const contact = document.getElementById("contact");
    const gallery = document.getElementById("gallery");
    const armedAt = performance.now() + SCROLL_ARM_MS;
    let timer = 0;
    let raf = 0;

    const attempt = () => {
      window.clearTimeout(timer);
      if (prompted.current) return stop();
      if (pageIsBusy()) {
        timer = window.setTimeout(attempt, RETRY_MS);
        return;
      }
      prompted.current = true;
      stop();
      setOpen(true);
    };

    // Already on the way to the contact form: no need to ask.
    const standDown = () => {
      prompted.current = true;
      stop();
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        // A jump to the end (End key, scrollbar drag) passes the Gallery too:
        // check for the contact form first.
        if (contact && contact.getBoundingClientRect().top < window.innerHeight) return standDown();
        if (performance.now() < armedAt || !gallery) return;
        if (gallery.getBoundingClientRect().bottom < window.innerHeight) attempt();
      });
    };
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest?.('a[href="#contact"]')) standDown();
    };
    const seen = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) standDown();
    });

    function stop() {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", onClick, true);
      seen.disconnect();
    }

    timer = window.setTimeout(attempt, PROMPT_DELAY_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("click", onClick, true);
    if (contact) seen.observe(contact);
    return stop;
  }, []);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{open && <ConsultationDialog onClose={close} />}</AnimatePresence>
    </MotionConfig>
  );
}

function ConsultationDialog({ onClose }: { onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Freeze the page behind the dialog and hand focus back on close.
  useEffect(() => {
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    const previous = document.activeElement as HTMLElement | null;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      previous?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      // Keep focus inside the dialog.
      const panel = panelRef.current;
      const focusable = panel ? [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)] : [];
      if (!panel || !focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      const outside = !panel.contains(active) || active === panel;
      if (e.shiftKey && (outside || active === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (outside || active === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6"
    >
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-ink/60 backdrop-blur-sm" />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="consult-title"
        aria-describedby="consult-intro"
        tabIndex={-1}
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.55, ease: EASE }}
        className="relative grid w-full max-w-[920px] max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] overflow-y-auto overscroll-contain rounded-[1.75rem] bg-ivory text-ink shadow-[0_40px_120px_rgba(8,9,11,0.45)] outline-none md:grid-cols-[0.85fr_1.15fr] md:overflow-hidden"
      >
        {/* The founder, so the ask comes with a face behind it. */}
        <div className="relative hidden md:block bg-linen">
          <Image
            src={FOUNDER.portrait.src}
            alt={FOUNDER.alt}
            fill
            sizes="400px"
            className="object-cover"
            style={{ objectPosition: "32% 70%" }}
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-ink/35" />
          <div className="absolute left-6 top-6 flex items-center gap-2.5 text-ivory">
            <img
              src="/images/timberfry-studios-mark.png"
              alt="Timberfry Studios logo"
              className="h-8 w-8 object-contain drop-shadow-sm"
            />
            <span className="text-sm font-semibold tracking-tight">Timberfry Studios</span>
          </div>
          <div className="absolute inset-x-6 bottom-6 text-ivory">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-linen/75">Meet the founder</p>
            <p className="mt-1.5 font-serif text-3xl leading-tight">{FOUNDER.name}</p>
            <p className="mt-1 font-mono text-[11px] text-linen/75">
              {FOUNDER.role} · since {FOUNDER.since}
            </p>
          </div>
        </div>

        {/* data-lenis-prevent: let this panel scroll natively on short screens
            while the page behind is frozen. */}
        <div
          data-lenis-prevent
          className="relative max-h-[calc(100svh-2rem)] sm:max-h-[calc(100svh-3rem)] overflow-y-auto overscroll-contain px-6 pt-6 pb-4 sm:px-10 sm:pt-10 sm:pb-7"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 sm:right-5 sm:top-5 grid size-10 place-items-center rounded-full border border-ink/10 text-umber transition-colors duration-300 hover:bg-ink hover:text-ivory cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-terracotta"
          >
            <X className="size-4" />
          </button>

          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-brass-deep">
            <span className="size-1.5 rounded-full bg-terracotta" />
            Book a consultation
          </div>
          <h2 id="consult-title" className="mt-3 sm:mt-4 pr-10 sm:pr-12 text-[1.75rem] sm:text-4xl font-medium tracking-tight leading-[1.1]">
            Planning a home?{" "}
            <span className="font-serif italic font-normal text-terracotta">Let&apos;s&nbsp;talk.</span>
          </h2>
          <p id="consult-intro" className="mt-3 max-w-md text-sm sm:text-[15px] leading-relaxed text-umber">
            Tell us a little about your space. An architect from our Mettupalayam, Coimbatore atelier
            will get back to you to plan a first visit.
          </p>
          {/* Phones don't get the portrait panel: the founder rides along here instead. */}
          <div className="mt-4 flex items-center gap-3 md:hidden">
            <Image
              src={FOUNDER.face}
              alt=""
              width={44}
              height={44}
              className="size-11 rounded-full object-cover ring-1 ring-brass/40"
            />
            <p className="text-xs leading-snug text-umber">
              <span className="block text-sm font-semibold text-ink">{FOUNDER.name}</span>
              {FOUNDER.role}
            </p>
          </div>

          <ContactForm
            tone="light"
            idPrefix="consult"
            submitLabel="Book a consultation"
            messageRows={2}
            messagePlaceholder="A few words about your home or project..."
            className="mt-5 sm:mt-7 space-y-4 sm:space-y-5"
            aside={
              <button
                type="button"
                onClick={onClose}
                className="self-center text-sm font-medium text-umber underline-offset-4 transition-colors hover:text-ink hover:underline cursor-pointer"
              >
                Not now
              </button>
            }
          />
        </div>
      </motion.div>
    </motion.div>,
    document.body
  );
}

export default ContactPopup;
