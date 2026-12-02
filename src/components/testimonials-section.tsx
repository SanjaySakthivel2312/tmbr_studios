"use client";

import React, { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import type Lenis from "lenis";
import { ChevronLeft, ChevronRight, Phone, Star } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { openConsultation } from "@/lib/consultation";
import { initials, testimonialsForFan } from "@/lib/testimonials";

/**
 * Testimonials: "Trusted by", then the clients' notes dealt onto the table.
 *
 * On wide screens the section holds still (a sticky stage) while the scroll
 * deals the cards one at a time from the bottom-right corner. Each lands on
 * top of the last, so the newest note is always the one in full view, and
 * together they build the overlapping fan. Hovering, focusing or clicking a
 * card straightens it and lifts it to the top; the arrows step from note to
 * note.
 *
 * Narrower screens, and reduced motion, get a row of cards to swipe through.
 * Styles: testimonials-section.css beside this file.
 *
 * Each card is two layers: the <li> takes its place in the fan (CSS
 * translate and rotate, and the hover lift), and the paper inside it is what
 * GSAP deals. GSAP folds an element's CSS translate/rotate into its own
 * transform, so the two must never be the same element.
 */

/** Where each card lands: its tilt in degrees and its lift in px (below 0 tucks it under the edge). */
const LAYOUT = [
  { r: -8, lift: -16 },
  { r: 4.5, lift: 12 },
  { r: -3.5, lift: -6 },
  { r: 6.5, lift: 16 },
  { r: -5.5, lift: -12 },
  { r: 3, lift: 8 },
  { r: -2.5, lift: -4 },
  { r: 7.5, lift: 14 },
] as const;

const TONES = ["paper", "taupe", "paper", "taupe", "paper", "paper", "taupe", "paper"] as const;

const CARDS = testimonialsForFan.map((t, i) => ({
  ...t,
  ...LAYOUT[i % LAYOUT.length],
  tone: TONES[i % TONES.length],
}));

const pad = (n: number) => String(n).padStart(2, "0");

export function TestimonialsSection() {
  const rootRef = useRef<HTMLElement>(null);
  const fanRef = useRef<HTMLUListElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  /** The live deal, when there is one: used by the arrows to scroll between notes. */
  const dealRef = useRef<{ st: { start: number; end: number }; tl: gsap.core.Timeline } | null>(null);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const fan = fanRef.current;
    if (!fan) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (document.documentElement.dataset.motion !== "on") return;

    const desktop = window.matchMedia("(min-width: 1100px)").matches;
    const targets = gsap.utils.toArray<HTMLElement>(desktop ? ".tm-paper" : ".tm-card", fan);
    if (!targets.length) return;

    gsap.set(
      targets,
      desktop
        ? { x: 72, y: 64, rotation: 8, scale: 0.94, opacity: 0 }
        : { y: 36, opacity: 0 }
    );

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        gsap.to(targets, {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          opacity: 1,
          duration: desktop ? 0.85 : 0.65,
          ease: "power3.out",
          stagger: desktop ? 0.065 : 0.07,
          clearProps: "transform,opacity",
        });
      },
      { threshold: 0.12 }
    );

    io.observe(fan);
    return () => {
      io.disconnect();
      gsap.killTweensOf(targets);
    };
  }, []);

  // Track horizontal scroll on mobile/tablet so the "01 / 08" counter and dots stay live.
  const [mobileIdx, setMobileIdx] = useState(0);
  useEffect(() => {
    const fan = fanRef.current;
    if (!fan) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (fan.scrollWidth <= fan.clientWidth + 1) return;
        const firstCard = fan.querySelector<HTMLElement>(".tm-card");
        const stepW = (firstCard?.offsetWidth ?? 300) + 14;
        const idx = Math.min(CARDS.length - 1, Math.max(0, Math.round(fan.scrollLeft / stepW)));
        setMobileIdx(idx);
        if (countRef.current) countRef.current.textContent = pad(idx + 1);
      });
    };
    fan.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      fan.removeEventListener("scroll", onScroll);
    };
  }, []);

  const scrollToCard = (idx: number) => {
    const fan = fanRef.current;
    if (!fan) return;
    const firstCard = fan.querySelector<HTMLElement>(".tm-card");
    const stepW = (firstCard?.offsetWidth ?? 300) + 14;
    fan.scrollTo({ left: idx * stepW, behavior: "smooth" });
  };

  /** Step to the previous or next note: through the deal, or along the row. */
  const step = (dir: -1 | 1) => {
    const deal = dealRef.current;
    if (deal) {
      const { st, tl } = deal;
      const at = Math.min(CARDS.length, Math.max(1, Math.floor(tl.time() + 0.4) + dir));
      const y = st.start + ((st.end - st.start) * at) / tl.duration();
      const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
      if (lenis) lenis.scrollTo(y, { duration: 1 });
      else window.scrollTo({ top: y, behavior: "smooth" });
      setActive(null);
      return;
    }
    const fan = fanRef.current;
    if (!fan) return;
    if (fan.scrollWidth > fan.clientWidth + 1) {
      const card = fan.querySelector<HTMLElement>(".tm-card");
      fan.scrollBy({ left: dir * ((card?.offsetWidth ?? 300) + 16), behavior: "smooth" });
    } else {
      // The static fan (wide screen, reduced motion): bring each card forward in turn.
      setActive((prev) => {
        const nextIdx = prev === null ? (dir === 1 ? 0 : CARDS.length - 1) : (prev + dir + CARDS.length) % CARDS.length;
        if (countRef.current) countRef.current.textContent = pad(nextIdx + 1);
        return nextIdx;
      });
    }
  };

  return (
    <section
      ref={rootRef}
      id="testimonials"
      className="tm"
      aria-labelledby="tm-title"
      style={{ "--n": CARDS.length } as CSSProperties}
    >
      <div className="tm-stage">
        <div className="tm-head">
          <SectionHeading
            id="tm-title"
            eyebrow="Testimonials"
            meta={`${pad(CARDS.length)} notes`}
            title="Trusted by families"
            accent="across South India."
            lead="Notes from the homes we've made, from Race Course villas to tea-estate bungalows in the Nilgiris."
            aside={
              <div className="tm-meta">
                <p className="tm-count" aria-live="polite">
                  <span className="tm-count-now" ref={countRef}>
                    {pad(1)}
                  </span>
                  <span className="tm-count-of"> / {pad(CARDS.length)}</span>
                </p>
                <div className="tm-controls">
                  <button type="button" onClick={() => step(-1)} className="tm-nav-btn" aria-label="Previous note">
                    <ChevronLeft aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => step(1)} className="tm-nav-btn" aria-label="Next note">
                    <ChevronRight aria-hidden="true" />
                  </button>
                </div>
              </div>
            }
          />
        </div>

        <ul ref={fanRef} className="tm-fan">
          {CARDS.map((t, i) => (
            <li
              key={t.id}
              className={`tm-card${active === i ? " is-active" : ""}`}
              data-tone={t.tone}
              data-cursor="Read"
              style={{ "--k": i, "--r": `${t.r}deg`, "--lift": `${t.lift}px` } as CSSProperties}
              onClick={() => setActive(active === i ? null : i)}
            >
              <div className="tm-paper">
              <figure className="tm-figure">
                <div className="tm-top">
                  <span className="tm-stars" aria-hidden="true">
                    {Array.from({ length: 5 }, (_, s) => (
                      <Star key={s} />
                    ))}
                  </span>
                  <button
                    type="button"
                    className="tm-book"
                    aria-haspopup="dialog"
                    onClick={(e) => {
                      e.stopPropagation();
                      openConsultation();
                    }}
                  >
                    <span>Book a visit</span>
                    <span className="tm-phone" aria-hidden="true">
                      <Phone />
                    </span>
                  </button>
                </div>

                <span className="tm-mark" aria-hidden="true">
                  &ldquo;
                </span>
                <blockquote className="tm-quote">{t.quote}</blockquote>

                <figcaption className="tm-by">
                  <span className="tm-avatar" aria-hidden="true">
                    {initials(t.name)}
                  </span>
                  <span className="tm-who">
                    <span className="tm-name">{t.name}</span>
                    <span className="tm-role">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
              </div>
            </li>
          ))}
        </ul>

        <div className="tm-dots" role="tablist" aria-label="Choose a client note">
          {CARDS.map((t, i) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={mobileIdx === i}
              aria-label={`View note ${i + 1} from ${t.name}`}
              onClick={() => scrollToCard(i)}
              className={`tm-dot${mobileIdx === i ? " is-active" : ""}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default TestimonialsSection;
