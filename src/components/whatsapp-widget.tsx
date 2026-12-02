"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { DEFAULT_WHATSAPP_MESSAGE, WHATSAPP_TOPICS, whatsappLink } from "@/lib/whatsapp";

/**
 * The floating WhatsApp button, bottom right.
 *
 * It rises in once the visitor has scrolled a little way down the page, and
 * steps aside at the footer (which has its own WhatsApp link). A click opens
 * a small chat card: a greeting from the studio, a few topics that fill in an
 * opening line, the message itself (editable), and a button that carries it
 * over to WhatsApp ready to send.
 *
 * Styles: whatsapp-widget.css beside this file.
 */

const EASE = [0.22, 1, 0.36, 1] as const;

const clock = () =>
  new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date());

export function WhatsAppWidget() {
  const [scrolled, setScrolled] = useState(false);
  const [atFooter, setAtFooter] = useState(false);
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [time, setTime] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const [text, setText] = useState(DEFAULT_WHATSAPP_MESSAGE);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const ids = { card: `${uid}-card`, title: `${uid}-title`, topics: `${uid}-topics`, text: `${uid}-text` };

  // Rise in after a little scrolling; step aside once the footer is well in view.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.35);
    const raf = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });

    const footer = document.getElementById("footer");
    const io = new IntersectionObserver(([entry]) => setAtFooter(entry.isIntersecting), {
      rootMargin: "0px 0px -45% 0px",
    });
    if (footer) io.observe(footer);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  // While the card is open: Escape or a click elsewhere closes it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (cardRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  // Move focus into the card as it opens, onto its close button.
  useEffect(() => {
    if (open) cardRef.current?.querySelector<HTMLElement>(".wa-close")?.focus({ preventScroll: true });
  }, [open]);

  // The studio "types" for a moment before its greeting appears.
  useEffect(() => {
    if (!typing) return;
    const id = window.setTimeout(() => setTyping(false), 900);
    return () => window.clearTimeout(id);
  }, [typing]);

  const toggle = () => {
    if (open) return setOpen(false);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTime(clock());
    setTyping(!still);
    setOpen(true);
  };

  const show = (scrolled && !atFooter) || open;

  return (
    <div className="wa" data-show={show || undefined}>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={cardRef}
            id={ids.card}
            role="dialog"
            aria-labelledby={ids.title}
            className="wa-card"
            data-lenis-prevent
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96, transition: { duration: 0.2 } }}
            transition={{ duration: 0.4, ease: EASE }}
            style={{ transformOrigin: "100% 100%" }}
          >
            <div className="wa-head">
              <span className="wa-avatar" aria-hidden="true">
                <Image src="/images/timberfry-studios-mark.png" alt="" width={28} height={28} />
              </span>
              <div className="wa-who">
                <p id={ids.title} className="wa-name">
                  Timberfry Studios
                </p>
                <p className="wa-status">Coimbatore · {time} IST</p>
              </div>
              <button type="button" className="wa-close" onClick={() => { setOpen(false); buttonRef.current?.focus(); }} aria-label="Close the chat">
                <X aria-hidden="true" />
              </button>
            </div>

            <div className="wa-body">
              <p className="wa-day">Today</p>
              <div className="wa-thread" aria-live="polite">
                {typing ? (
                  <span className="wa-typing" aria-label="Timberfry Studios is typing">
                    <i />
                    <i />
                    <i />
                  </span>
                ) : (
                  <motion.p
                    className="wa-bubble"
                    data-time={time}
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    style={{ transformOrigin: "0 0" }}
                  >
                    Vanakkam! Tell us about your home, whether it&apos;s one room, a renovation or a single
                    carved piece. We reply within 24 hours.
                  </motion.p>
                )}
              </div>

              <p className="wa-label" id={ids.topics}>
                What would you like to talk about?
              </p>
              <div className="wa-chips" role="group" aria-labelledby={ids.topics}>
                {WHATSAPP_TOPICS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="wa-chip"
                    aria-pressed={topic === t.id}
                    onClick={() => {
                      setTopic(t.id);
                      setText(t.message);
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <label className="sr-only" htmlFor={ids.text}>
                Your message
              </label>
              <textarea
                id={ids.text}
                className="wa-text"
                rows={3}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setTopic(null);
                }}
              />
            </div>

            <div className="wa-foot">
              <a
                className="wa-send"
                href={whatsappLink(text)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
              >
                <WhatsAppIcon />
                Continue on WhatsApp
              </a>
              <p className="wa-note">Opens WhatsApp with your message ready to send.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={buttonRef}
        type="button"
        className="wa-fab"
        data-cursor="hide"
        tabIndex={show ? 0 : -1}
        aria-hidden={show ? undefined : true}
        aria-expanded={open}
        aria-controls={open ? ids.card : undefined}
        aria-label={open ? "Close the WhatsApp chat" : "Chat with Timberfry Studios on WhatsApp"}
        onClick={toggle}
      >
        <span className="wa-fab-label" aria-hidden="true">
          Chat on WhatsApp
        </span>
        <span className="wa-fab-disc">
          <WhatsAppIcon className="wa-fab-icon" />
          <X className="wa-fab-x" aria-hidden="true" />
        </span>
      </button>
    </div>
  );
}

export default WhatsAppWidget;
