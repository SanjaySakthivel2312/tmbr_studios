"use client";

import React, { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import { ReachSketch } from "@/components/ui/reach-sketch";
import { atelierPins, cityOf } from "@/lib/atelier-pins";
import { FOUNDER } from "@/lib/site";

/**
 * About + Our Reach, as the studio's notebook.
 *
 * On a desktop the notebook lies closed on the desk while the section holds
 * still (a sticky stage). Scrolling opens the cover and the About pages are
 * written in, word by word, in the studio's hand; a page then turns to the
 * Our Reach spread, where the map of the homes draws itself in pencil.
 *
 * Phones, tablets, short screens and reduced motion get the same pages laid
 * out flat (spreads side by side from 900px), each written in as it scrolls
 * into view. Styles: about-notebook.css beside this file.
 *
 * Markup: the book is two turning leaves over a base page. The cover leaf
 * carries the cover art and, on its back, the first About page; the page leaf
 * carries the second About page and, on its back, the Our Reach text; the
 * base page under them holds the map. Anything marked data-ink is drawn in.
 */

const NOTEBOOK_MEDIA = "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";


/** Handwritten text, split into words so each can be written in on its own. */
function Hand({
  as: Tag = "p",
  id,
  className,
  children,
}: {
  as?: ElementType;
  id?: string;
  className?: string;
  children: string;
}) {
  const words = children.split(/\s+/).filter(Boolean);
  return (
    <Tag id={id} className={cn("nb-hand", className)}>
      {words.map((word, i) => (
        <React.Fragment key={i}>
          <span className="nb-w" data-ink="w">
            {word}
          </span>
          {i < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </Tag>
  );
}

function Underline() {
  return (
    <svg className="nb-underline" viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true">
      <path d="M3 9 C 55 3, 105 13, 160 7 S 255 4, 297 8" pathLength={1} data-ink="line" />
    </svg>
  );
}

function Stamp() {
  return (
    <svg className="nb-stamp" viewBox="0 0 120 120" data-ink="stamp" aria-hidden="true">
      <defs>
        <path id="nb-stamp-ring" d="M60 60 m-43 0 a43 43 0 1 1 86 0 a43 43 0 1 1 -86 0" />
      </defs>
      <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="2.6" />
      <circle cx="60" cy="60" r="31" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <text className="nb-stamp-ring">
        <textPath href="#nb-stamp-ring">TIMBERFRY STUDIOS · COIMBATORE ·</textPath>
      </text>
      <text x="60" y="55" textAnchor="middle" className="nb-stamp-est">
        EST.
      </text>
      <text x="60" y="76" textAnchor="middle" className="nb-stamp-year">
        2000
      </text>
    </svg>
  );
}

function Snap({ src, alt, caption, tilt, focus }: { src: string; alt: string; caption: string; tilt: string; focus?: string }) {
  return (
    <figure className="nb-snap" data-ink="drop" style={{ "--tilt": tilt } as CSSProperties}>
      <span className="nb-tape" aria-hidden="true" />
      <span className="nb-snap-photo">
        <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 220px, 40vw" className="object-cover" style={focus ? { objectPosition: focus } : undefined} />
      </span>
      <figcaption className="nb-snap-caption">{caption}</figcaption>
    </figure>
  );
}

function Page({ side, kind = "ruled", page, children }: { side: "left" | "right"; kind?: "ruled" | "grid"; page: string; children: ReactNode }) {
  return (
    <div className={cn("nb-paper", `nb-paper-${side}`, `nb-${kind}`)} data-page={page}>
      {children}
      <span className="nb-shade" aria-hidden="true" />
    </div>
  );
}

const CITIES = atelierPins.map(cityOf);

export function AboutUsSection() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    if (!root) return;
    const q = gsap.utils.selector(root);

    /** Adds a page's ink (words, lines, photos, the stamp) to a timeline in reading order. */
    const write = (tl: gsap.core.Timeline, page: string, start: number, pace: number) => {
      let t = start;
      q(`[data-page="${page}"] [data-ink]`).forEach((el) => {
        switch ((el as HTMLElement).dataset.ink) {
          case "w":
            // --wp: how much of the word is written (the clip is in the stylesheet).
            tl.fromTo(el, { "--wp": 0 }, { "--wp": 1, duration: pace * 3, ease: "none" }, t);
            t += pace;
            break;
          case "line":
            tl.fromTo(el, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: pace * 8, ease: "power1.inOut" }, t);
            t += pace * 4;
            break;
          case "drop":
            tl.fromTo(
              el,
              { opacity: 0, y: -30, scale: 1.08 },
              { opacity: 1, y: 0, scale: 1, duration: pace * 7, ease: "power2.out" },
              t
            );
            t += pace * 4;
            break;
          case "stamp":
            tl.fromTo(el, { opacity: 0, scale: 1.7 }, { opacity: 1, scale: 1, duration: pace * 4, ease: "power3.in" }, t);
            t += pace * 3;
            break;
        }
      });
      return t;
    };

    /** The map draws itself: coast, land, routes, then pins and names. */
    const sketch = (tl: gsap.core.Timeline, start: number, span: number) => {
      tl.fromTo(q(".rs-coast"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: span * 0.45, ease: "power1.inOut", stagger: span * 0.1 }, start);
      tl.fromTo(q(".rs-land, .rs-sea"), { opacity: 0 }, { opacity: 1, duration: span * 0.25 }, start + span * 0.3);
      tl.fromTo(q(".rs-route-reveal"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: span * 0.3, stagger: span * 0.04, ease: "power1.out" }, start + span * 0.42);
      tl.fromTo(q(".rs-arrow"), { opacity: 0 }, { opacity: 1, duration: span * 0.1 }, start + span * 0.7);
      tl.fromTo(q(".rs-pin"), { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: span * 0.12, stagger: span * 0.04, ease: "back.out(3)" }, start + span * 0.48);
      tl.fromTo(q(".rs-label, .rs-legend"), { opacity: 0 }, { opacity: 1, duration: span * 0.15, stagger: span * 0.03 }, start + span * 0.55);
      tl.fromTo(q(".rs-polaroid-slot"), { opacity: 0, y: -24, rotation: 10 }, { opacity: 1, y: 0, rotation: 0, duration: span * 0.2, ease: "power2.out" }, start + span * 0.82);
    };

    const mm = gsap.matchMedia(root);

    // The intro beside the closed book: lines rise out of their masks, then the rest follows.
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (document.documentElement.dataset.motion !== "on") return;
      const [intro] = q(".nb-intro");
      if (!intro) return;
      gsap
        .timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: { trigger: intro, start: "top 85%", toggleActions: "play none none reverse" },
        })
        .fromTo(q("[data-intro-line]"), { autoAlpha: 0, yPercent: 110 }, { autoAlpha: 1, yPercent: 0, duration: 1, stagger: 0.12 }, 0.1)
        .fromTo(q("[data-intro]"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0);
    });

    // The desk: the notebook opens and is written in as the section scrolls.
    mm.add(NOTEBOOK_MEDIA, () => {
      if (document.documentElement.dataset.motion !== "on") return;
      const [book] = q(".nb-book");
      const [cover] = q(".nb-leaf-cover");
      const [leaf] = q(".nb-leaf-page");
      if (!book || !cover || !leaf) return;

      const [pencil] = q(".nb-pencil");
      const [intro] = q(".nb-intro");

      // On the way in: the closed notebook settles on the desk.
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root, start: "top 85%", end: "top top", scrub: 0.4 },
        })
        .fromTo(book, { y: 70, rotation: 3, scale: 0.92 }, { y: 0, rotation: 0, scale: 1 }, 0)
        .fromTo(pencil, { y: 110, rotation: 92 }, { y: 0, rotation: 78 }, 0);

      // Then, held on the desk, it opens and is written in.
      const tl = gsap.timeline({ defaults: { ease: "none" } });
      // 0-0.6: the band slips off and the intro clears the left of the desk.
      tl.to(q(".nb-band"), { x: 40, opacity: 0, duration: 0.35 }, 0.05);
      tl.fromTo(intro, { autoAlpha: 1, x: 0 }, { autoAlpha: 0, x: -48, duration: 0.55, ease: "power1.in" }, 0.05);
      // 0.3-2: the cover swings open over it.
      tl.fromTo(cover, { "--turn": "0deg" }, { "--turn": "-180deg", duration: 1.7, ease: "power2.inOut" }, 0.3);
      tl.fromTo(q(".nb-cover .nb-shade"), { opacity: 0 }, { opacity: 0.55, duration: 0.85, ease: "power1.in" }, 0.3);
      tl.fromTo(q('[data-page="about-1"] .nb-shade'), { opacity: 0.55 }, { opacity: 0, duration: 0.85, ease: "power1.out" }, 1.15);
      // 2.1-4.8: the About pages are written in.
      const leftDone = write(tl, "about-1", 2.1, 0.026);
      const rightDone = write(tl, "about-2", Math.max(leftDone - 0.2, 3.3), 0.03);
      // Then the page turns to Our Reach.
      const turn = Math.max(rightDone, 4.8) + 0.4;
      tl.fromTo(leaf, { "--turn": "0deg" }, { "--turn": "-180deg", duration: 1.7, ease: "power2.inOut" }, turn);
      tl.fromTo(q('[data-page="about-2"] .nb-shade'), { opacity: 0 }, { opacity: 0.45, duration: 0.85, ease: "power1.in" }, turn);
      tl.fromTo(q('[data-page="reach-1"] .nb-shade'), { opacity: 0.45 }, { opacity: 0, duration: 0.85, ease: "power1.out" }, turn + 0.85);
      // Our Reach is written and the map drawn.
      write(tl, "reach-1", turn + 1.6, 0.028);
      sketch(tl, turn + 1.6, 2.4);
      tl.to({}, { duration: 0.8 });

      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        animation: tl,
        invalidateOnRefresh: true,
      });
    });

    // Flat pages: each is written in as it scrolls into view.
    mm.add(`not all and ${NOTEBOOK_MEDIA}`, () => {
      if (document.documentElement.dataset.motion !== "on") return;
      ["about-1", "about-2", "reach-1"].forEach((page) => {
        const [el] = q(`[data-page="${page}"]`);
        if (!el) return;
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 78%", once: true } });
        write(tl, page, 0, 0.022);
      });
      const [map] = q('[data-page="reach-2"]');
      if (map) {
        const tl = gsap.timeline({ scrollTrigger: { trigger: map, start: "top 75%", once: true } });
        sketch(tl, 0, 2.6);
      }
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={rootRef} id="about" className="nb" aria-labelledby="nb-title">
      <div className="nb-stage">
        {/* Beside the closed book; it clears away as the cover swings over it. */}
        <div className="nb-intro">
          <p className="nb-kicker" data-intro>
            <span className="nb-kicker-dot" aria-hidden="true" />
            About us · the atelier notebook
          </p>
          <p className="nb-intro-title">
            <span className="nb-intro-line">
              <span data-intro-line>Our story,</span>
            </span>
            <span className="nb-intro-line nb-intro-hand">
              <span data-intro-line>in our own hand.</span>
            </span>
          </p>
          <p className="nb-intro-copy" data-intro>
            Lift the cover of the atelier&apos;s notebook: who we are, what we make, and the {CITIES.length} cities our
            homes have reached, written in as you scroll.
          </p>
          <ul className="nb-intro-facts" data-intro>
            <li>
              <span>Est.</span> 2000
            </li>
            <li>
              <span>Atelier</span> Mettupalayam, Coimbatore
            </li>
            <li>
              <span>Homes in</span> {CITIES.length} cities
            </li>
          </ul>
          <p className="nb-intro-hint" data-intro aria-hidden="true">
            scroll to open
            <svg viewBox="0 0 96 48" fill="none">
              <path d="M3 30c18 15 46 16 70-6" />
              <path d="M62 21l12 2-3 12" />
            </svg>
          </p>
        </div>

        <div className="nb-book">
          {/* Base page, under both leaves: the map */}
          <div className="nb-base">
            <Page side="right" kind="grid" page="reach-2">
              <p className="nb-hand nb-map-title">where our homes are —</p>
              <ReachSketch />
            </Page>
            <span className="nb-ribbon" aria-hidden="true" />
            <span className="nb-tabs" aria-hidden="true">
              <span>about</span>
              <span>reach</span>
            </span>
          </div>

          {/* The page leaf: About (2) on the front, Our Reach (1) on the back */}
          <div className="nb-leaf nb-leaf-page">
            <div className="nb-face nb-front">
              <Page side="right" page="about-2">
                <div className="nb-snaps">
                  <Snap
                    src="/decors/teak-peacock-carving-workbench.jpg"
                    alt="A peacock being carved in teak on the workbench"
                    caption="on the workbench, Coimbatore"
                    tilt="-5deg"
                  />
                  <Snap
                    src="/decors/lord-krishna-flute-relief.jpg"
                    alt="Hand-carved teak relief of Krishna playing the flute"
                    caption="hand-carved, start to finish"
                    tilt="4deg"
                  />
                </div>
                <Hand as="h3" className="nb-h nb-h-sm">What we make —</Hand>
                <ul className="nb-list">
                  <li><Hand as="span">teak living rooms &amp; lounges</Hand></li>
                  <li><Hand as="span">pooja rooms &amp; carved panels</Hand></li>
                  <li><Hand as="span">diwans, swings &amp; heirlooms</Hand></li>
                </ul>
                <a href="#services" className="nb-link">
                  <Hand as="span">see our services →</Hand>
                </a>
              </Page>
            </div>
            <div className="nb-face nb-back">
              <Page side="left" page="reach-1">
                <Hand as="h3" className="nb-h">Our reach</Hand>
                <Underline />
                <Hand className="nb-accent">we keep expanding and expanding.</Hand>
                <Hand>
                  From luxury villas in Coimbatore&apos;s Race Course and tea estates in the Nilgiris, to coastal penthouses in Chennai and courtyard residences in Bengaluru — every home decor piece is crafted with timeless spatial elegance.
                </Hand>
                <ul className="nb-checks">
                  {CITIES.map((city) => (
                    <li key={city}>
                      <span className="nb-w nb-tick" data-ink="w" aria-hidden="true">
                        ✓
                      </span>{" "}
                      <Hand as="span">{city}</Hand>
                    </li>
                  ))}
                </ul>
                <Hand className="nb-tally">{`${atelierPins.length} homes, ${CITIES.length} cities, and counting.`}</Hand>
              </Page>
            </div>
          </div>

          {/* The cover leaf: the cover on the front, About (1) inside */}
          <div className="nb-leaf nb-leaf-cover">
            <div className="nb-face nb-front nb-cover">
              <span className="nb-cover-frame" aria-hidden="true" />
              <div className="nb-cover-body">
                <Image src="/images/timberfry-studios-mark.png" alt="" width={160} height={160} sizes="90px" className="nb-cover-mark" />
                <p className="nb-cover-title">Timberfry Studios</p>
                <p className="nb-cover-sub">Atelier notebook</p>
                <p className="nb-cover-meta">Mettupalayam, Coimbatore · Est. 2000</p>
              </div>
              <span className="nb-band" aria-hidden="true" />
              <span className="nb-shade" aria-hidden="true" />
            </div>
            <div className="nb-face nb-back nb-inside">
              <Page side="left" page="about-1">
                <Hand as="h2" id="nb-title" className="nb-h">
                  About Timberfry Studios
                </Hand>
                <Underline />
                <Hand>
                  We bridge creative architectural vision and intelligent generative technology to shape interiors that elevate human experience.
                </Hand>
                <Hand>
                  Founded in Mettupalayam, Coimbatore, Tamil Nadu, Timberfry Studios was initiated to bring bespoke home decors, Chettinad teak craftsmanship, and architectural joinery into harmonious reality.
                </Hand>
                <Hand className="nb-sign">{`— ${FOUNDER.name}, founder · Mettupalayam`}</Hand>
                <Stamp />
              </Page>
            </div>
          </div>
        </div>

        <span className="nb-pencil" aria-hidden="true" />
      </div>
    </section>
  );
}

export default AboutUsSection;
