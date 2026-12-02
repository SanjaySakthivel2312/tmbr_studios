"use client";

import React, { useEffect, useRef, type MouseEvent } from "react";
import type Lenis from "lenis";
import type { GalleryCategory } from "@/lib/gallery-data";
import { showGalleryCollection } from "@/lib/gallery-nav";
import { headerOffset, smoothScrollTo } from "@/lib/smooth-scroll";
import { whatsappLink } from "@/lib/whatsapp";
import Link from "next/link";
import { ATELIER, HOURS_LABEL } from "@/lib/atelier";
import { STUDIO_EMAIL as EMAIL, STUDIO_PHONE as PHONE } from "@/lib/site";

/**
 * The site footer: link columns over a giant "Timberfry" wordmark that the
 * scroll scrubs into place.
 *
 * As the footer comes into view the wordmark's letters rise out of a mask one
 * after another. The stagger is tied to scroll progress, so scrolling back up
 * folds them away again, and every letter rides its own spring so a fast flick
 * settles with a little overshoot. At the very bottom of the page every letter
 * is fully up. The wordmark is sized to span the footer exactly, and letters
 * lift in a wave under the mouse. Column links draw an underline in from the
 * left and send it out to the right; "Back to top" spring-glides to the top.
 *
 * data-mark-reveal on the footer picks the letter reveal: "rise" (default),
 * "mask" (a window slides up over each letter) or "scale" (letters grow up
 * from the baseline). It isn't called data-reveal because the page's own
 * reveal system already hides every [data-reveal] element until it runs.
 *
 * With reduced motion the letters stand fully up and nothing glides.
 *
 * Styles: footer.css beside this file.
 */

const WORDMARK = "Timberfry";

type FooterLink = {
  label: string;
  href: string;
  /** Opens the Gallery filtered to this collection. */
  collection?: GalleryCategory;
  external?: boolean;
};

const STUDIO: FooterLink[] = [
  { label: "About us", href: "/#about" },
  { label: "Our founder", href: "/#founder" },
  { label: "Our work", href: "/#portfolio" },
  { label: "Projects", href: "/work" },
  { label: "Process", href: "/#how-we-work" },
  { label: "Testimonials", href: "/#testimonials" },
];

const PRACTICE: FooterLink[] = [
  { label: "Interiors", href: "/#services" },
  { label: "Furniture", href: "/#gallery", collection: "furniture" },
  { label: "Pooja rooms", href: "/#gallery", collection: "sacred" },
  { label: "Carved art", href: "/#gallery", collection: "carved" },
];

const ELSEWHERE: FooterLink[] = [
  { label: "WhatsApp", href: whatsappLink(), external: true },
  // TODO before launch: point these at the studio's real profiles.
  { label: "Instagram", href: "#footer" },
  { label: "Pinterest", href: "#footer" },
];

/**
 * On the home page, scrolls to the section through Lenis rather than a hash
 * jump. On any other page (a legal page, say) the link simply goes home.
 */
function jump(e: MouseEvent<HTMLAnchorElement>, link: FooterLink) {
  if (link.external) return;
  // Placeholder profile links stay put rather than scrolling to the footer's top.
  if (link.href === "#footer") return e.preventDefault();
  const url = new URL(link.href, window.location.href);
  if (url.pathname !== window.location.pathname || !url.hash) return;
  const target = document.getElementById(url.hash.slice(1));
  if (!target) return;
  e.preventDefault();
  if (link.collection) showGalleryCollection(link.collection);
  smoothScrollTo(target, { offset: -headerOffset() });
  history.replaceState(null, "", url.hash);
}

/** A titled list of links; `ext` marks each with an outward arrow. */
function Column({ title, links, ext = false }: { title: string; links: FooterLink[]; ext?: boolean }) {
  return (
    <div className="vs-wordmark-footer-col">
      <h3>{title}</h3>
      <ul>
        {links.map((link) => (
          <li key={link.label}>
            <a
              href={link.href}
              className={ext ? "is-ext" : undefined}
              onClick={(e) => jump(e, link)}
              {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function UpArrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 13.5v-11M3.5 7 8 2.5 12.5 7" />
    </svg>
  );
}

/* ---- The spring engine ---- */

type Spring = { x: number; v: number; g: number; k: number; z: number; eps: number };
const spring = (x: number, k: number, z: number, eps = 0.0008): Spring => ({ x, v: 0, g: x, k, z, eps });
const step = (s: Spring, h: number) => {
  s.v += (-s.k * (s.x - s.g) - 2 * Math.sqrt(s.k) * s.z * s.v) * h;
  s.x += s.v * h;
};
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const lenis = () => (window as Window & { __lenis?: Lenis }).__lenis;

type Letter = { o: HTMLElement; i: HTMLElement; s: Spring; lift: Spring };

export function Footer() {
  const footRef = useRef<HTMLElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const upRef = useRef<HTMLButtonElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const foot = footRef.current;
    const mark = markRef.current;
    const word = wordRef.current;
    const up = upRef.current;
    if (!foot || !mark || !word) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    // The layout flags motion before first paint; without it, nothing moves.
    const still = () => reduceQuery.matches || document.documentElement.dataset.motion !== "on";

    const letters: Letter[] = Array.from(word.children as HTMLCollectionOf<HTMLElement>).map((o) => ({
      o,
      i: o.firstElementChild as HTMLElement,
      s: spring(0, 150, 0.7),
      lift: spring(0, 320, 0.55),
    }));
    let fs = 100;
    let hover: number | null = null;
    let glide: Spring | null = null;
    let raf = 0;
    let last = 0;

    const getTop = () => window.scrollY;
    const setTop = (y: number) => {
      const l = lenis();
      if (l) l.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
    };

    /* Size the wordmark so it spans the footer's inner width exactly. */
    const fit = () => {
      mark.style.fontSize = "100px";
      const w = word.getBoundingClientRect().width;
      fs = w ? Math.max(24, (100 * mark.clientWidth) / w) : 100;
      mark.style.fontSize = `${fs.toFixed(2)}px`;
    };

    /* Scroll progress of the wordmark into view, spread across the letters. */
    const progress = (snap = false) => {
      const r = mark.getBoundingClientRect();
      const root = document.documentElement;
      let p = clamp((window.innerHeight - r.top) / (r.height * 0.98), 0, 1);
      // Scrolled all the way down: every letter stands, however the page measures.
      if (window.scrollY + window.innerHeight >= root.scrollHeight - 2) p = 1;
      const n = letters.length;
      const S = n > 1 ? 0.55 : 0;
      const calm = still();
      letters.forEach((l, k) => {
        l.s.g = calm ? 1 : clamp((p - (n > 1 ? k / (n - 1) : 0) * S) / (1 - S), 0, 1);
        if (snap || calm) {
          l.s.x = l.s.g;
          l.s.v = 0;
        }
      });
      wake();
    };

    const update = (dt: number) => {
      const n = Math.max(1, Math.round(dt * 240));
      const h = dt / n;
      const calm = still();
      let moving = false;

      if (glide) {
        step(glide, dt);
        if (Math.abs(glide.v) < 2 && Math.abs(glide.x) < 0.5) {
          setTop(0);
          glide = null;
        } else {
          setTop(glide.x);
          moving = true;
        }
      }

      const mode = foot.dataset.markReveal || "rise";
      const mr = hover != null ? mark.getBoundingClientRect() : null;
      for (const l of letters) {
        if (mr && hover != null) {
          const c = l.o.offsetLeft + l.o.offsetWidth / 2;
          const d = (hover - mr.left - c) / (fs * 0.55);
          l.lift.g = Math.exp(-d * d);
        } else l.lift.g = 0;

        for (const s of [l.s, l.lift]) {
          if (Math.abs(s.v) < s.eps && Math.abs(s.x - s.g) < s.eps) {
            s.x = s.g;
            s.v = 0;
            continue;
          }
          moving = true;
          if (calm) {
            s.x = s.g;
            s.v = 0;
            continue;
          }
          for (let i = 0; i < n; i++) step(s, h);
        }

        const t = l.s.x;
        const u = 1 - t;
        const lift = -l.lift.x * fs * 0.06;
        if (mode === "mask") {
          // The window slides up over a letter that stays put.
          l.o.style.transform = `translate3d(0,calc(${(u * 100).toFixed(3)}% + ${lift.toFixed(2)}px),0)`;
          l.i.style.transform = `translate3d(0,${(-u * 100).toFixed(3)}%,0)`;
          l.i.style.opacity = "";
        } else if (mode === "scale") {
          // Letters grow up from the baseline.
          l.o.style.transform = `translate3d(0,${lift.toFixed(2)}px,0)`;
          l.i.style.transform = `translate3d(0,${(u * 18).toFixed(3)}%,0) scale(${(0.28 + 0.72 * t).toFixed(4)})`;
          l.i.style.opacity = clamp(t * 1.6, 0, 1).toFixed(3);
        } else {
          // Rise: out of a mask, with a slight lean.
          l.o.style.transform = `translate3d(0,${lift.toFixed(2)}px,0)`;
          l.i.style.transform = `translate3d(0,${(u * 108).toFixed(3)}%,0) rotate(${(u * 6).toFixed(3)}deg)`;
          l.i.style.opacity = "";
        }
      }
      return moving;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.064, (now - last) / 1000 || 0.016);
      last = now;
      raf = update(dt) ? requestAnimationFrame(tick) : 0;
    };
    function wake() {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }

    /* Back to top: a critically damped spring glide; any wheel or touch takes over. */
    const onUp = () => {
      if (still()) {
        setTop(0);
        return;
      }
      glide = spring(getTop(), 70, 1);
      glide.g = 0;
      wake();
    };
    const stopGlide = () => {
      glide = null;
    };
    const onScroll = () => progress();
    const onResize = () => {
      fit();
      progress();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hover = e.clientX;
      wake();
    };
    const onLeave = () => {
      hover = null;
      wake();
    };

    up?.addEventListener("click", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", stopGlide, { passive: true });
    window.addEventListener("touchstart", stopGlide, { passive: true });
    window.addEventListener("load", onResize);
    mark.addEventListener("pointermove", onMove);
    mark.addEventListener("pointerleave", onLeave);
    reduceQuery.addEventListener("change", onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(foot);
    let alive = true;
    document.fonts?.ready.then(() => alive && onResize());

    /* Coimbatore's clock. */
    const clock = clockRef.current;
    const format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
    const put = () => {
      if (clock) clock.textContent = format.format(new Date());
    };
    put();
    const clockId = window.setInterval(put, 20000);

    fit();
    progress(true);
    foot.dataset.ready = "";

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearInterval(clockId);
      ro.disconnect();
      up?.removeEventListener("click", onUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", stopGlide);
      window.removeEventListener("touchstart", stopGlide);
      window.removeEventListener("load", onResize);
      mark.removeEventListener("pointermove", onMove);
      mark.removeEventListener("pointerleave", onLeave);
      reduceQuery.removeEventListener("change", onResize);
    };
  }, []);

  return (
    <footer ref={footRef} id="footer" className="vs-wordmark-footer" data-mark-reveal="rise">
      <div className="vs-wordmark-footer-top">
        <nav className="vs-wordmark-footer-cols" aria-label="Footer">
          <Column title="Studio" links={STUDIO} />
          <Column title="Practice" links={PRACTICE} />
          <div className="vs-wordmark-footer-col">
            <h3>Visit</h3>
            <address>
              <span>{ATELIER.street}</span>
              <span>
                {ATELIER.locality}, {ATELIER.region}
              </span>
              <span className="vs-wordmark-footer-hours">{HOURS_LABEL}</span>
              <a href={`mailto:${EMAIL}`}>
                {/* On a narrow column, wrap after the @ rather than mid-domain. */}
                {EMAIL.split("@")[0]}@<wbr />
                {EMAIL.split("@")[1]}
              </a>
              <a href={PHONE.href}>{PHONE.label}</a>
            </address>
          </div>
          <Column title="Elsewhere" links={ELSEWHERE} ext />
        </nav>

        <button ref={upRef} className="vs-wordmark-footer-up" type="button">
          <span>Back to top</span>
          <i aria-hidden="true">
            <UpArrow />
            <UpArrow />
          </i>
        </button>
      </div>

      <div ref={markRef} className="vs-wordmark-footer-mark" data-text={WORDMARK}>
        <span className="vs-wordmark-footer-sr">{WORDMARK}</span>
        <span ref={wordRef} className="vs-wordmark-footer-word" aria-hidden="true">
          {Array.from(WORDMARK).map((c, k) => (
            <span key={k} className="vs-wordmark-footer-l">
              <span>{c === " " ? " " : c}</span>
            </span>
          ))}
        </span>
      </div>

      <div className="vs-wordmark-footer-base">
        <span className="vs-wordmark-footer-copy">&copy; 2026 Timberfry Studios</span>
        <span>
          Coimbatore <span ref={clockRef}>--:--</span>
        </span>
        <nav aria-label="Legal">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/colophon">Colophon</Link>
        </nav>
      </div>
    </footer>
  );
}

export default Footer;
