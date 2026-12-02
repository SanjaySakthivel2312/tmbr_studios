"use client";

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { openConsultation } from "@/lib/consultation";
import { TextReveal } from "@/components/motion/text-reveal";
import { Reveal } from "@/components/motion/reveal";

interface Stage {
  number: string;
  weeks: string;
  title: string;
  description: string;
  /** Where the stage sits on the desktop sheet, as % of the drawing area. */
  x: number;
  y: number;
}

// The route rises left to right, from the first visit to handover.
const STAGES: Stage[] = [
  {
    number: "1",
    weeks: "Week 1",
    title: "Discover & measure",
    description:
      "We listen to how you live, then laser-scan every room, capturing walls, daylight and Vastu orientation to the millimetre.",
    x: 8,
    y: 80,
  },
  {
    number: "2",
    weeks: "Weeks 2–3",
    title: "Concept & materials",
    description:
      "Walk through photoreal renders in VR, then hold the real teak, brass and Athangudi tile from a sample box at your door.",
    x: 34,
    y: 64,
  },
  {
    number: "3",
    weeks: "Weeks 4–5",
    title: "Detail & cost",
    description:
      "Every piece becomes a 1:20 joinery drawing, priced line by line at wholesale. No hidden markups, no surprises later.",
    x: 58,
    y: 44,
  },
  {
    number: "4",
    weeks: "Weeks 6–12",
    title: "Build & hand over",
    description:
      "Master carpenters build under your architect's daily eye, with progress photos on your phone, to the date in your contract.",
    x: 81,
    y: 18,
  },
];

// The sheet's title block, as on an architect's drawing.
const GUARANTEES = [
  { label: "Survey", value: "±1 mm", note: "Laser-measured site survey" },
  { label: "Costs", value: "±1.5%", note: "Itemised, no hidden markups" },
  { label: "Handover", value: "Fixed", note: "Date written into your contract" },
  { label: "Warranty", value: "10 yrs", note: "Move-in quality warranty" },
];

/** Desktop lays the route out across the sheet; below this it runs down the page. */
const WIDE = "(min-width: 1024px)";

type Geometry = { w: number; h: number; d: string; stops: number[]; vertical: boolean };

/** Position of `el` inside `root`, from layout offsets (unaffected by transforms). */
function offsetIn(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

/**
 * A smooth route through the stage markers. Across the sheet it leaves and
 * meets each marker level, so every stage sits on a little plateau; down the
 * page it sways left and right between them.
 */
function buildRoute(points: { x: number; y: number }[], w: number, h: number, vertical: boolean) {
  const first = points[0];
  const last = points[points.length - 1];
  const start = vertical ? { x: first.x, y: Math.max(0, first.y - 72) } : { x: 0, y: first.y - h * 0.19 };
  const route = vertical ? [start, ...points] : [start, ...points, { x: w, y: Math.max(8, last.y - h * 0.08) }];

  const segments: string[] = [];
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1];
    const b = route[i];
    if (vertical) {
      const dy = b.y - a.y;
      const sway = i % 2 ? 18 : -18;
      segments.push(`C ${a.x + sway} ${a.y + dy * 0.35} ${b.x + sway} ${b.y - dy * 0.35} ${b.x} ${b.y}`);
    } else {
      const dx = b.x - a.x;
      segments.push(`C ${a.x + dx * 0.5} ${a.y} ${b.x - dx * 0.5} ${b.y} ${b.x} ${b.y}`);
    }
  }
  const head = `M ${start.x} ${start.y}`;
  return {
    d: `${head} ${segments.join(" ")}`,
    // The route up to each marker, to measure how far along the ink it sits.
    prefixes: points.map((_, i) => `${head} ${segments.slice(0, i + 1).join(" ")}`),
  };
}

export function HowWeWorkSection() {
  const deskRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<SVGPathElement>(null);
  const bleedRef = useRef<SVGPathElement>(null);
  const measureRef = useRef<SVGPathElement>(null);
  const penRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geometry | null>(null);
  const bleedId = useId();

  // Trace the route through the stage markers whenever the layout changes.
  useEffect(() => {
    const stage = stageRef.current;
    const measure = measureRef.current;
    if (!stage || !measure) return;

    const update = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const nodes = [...stage.querySelectorAll<HTMLElement>("[data-node]")];
      if (!w || !h || !nodes.length) return;
      const vertical = !window.matchMedia(WIDE).matches;
      const points = nodes.map((node) => {
        const { x, y } = offsetIn(node, stage);
        return { x: x + node.offsetWidth / 2, y: y + node.offsetHeight / 2 };
      });
      const { d, prefixes } = buildRoute(points, w, h, vertical);
      measure.setAttribute("d", d);
      const total = measure.getTotalLength() || 1;
      const stops = prefixes.map((prefix) => {
        measure.setAttribute("d", prefix);
        return measure.getTotalLength() / total;
      });
      setGeo((prev) => (prev && prev.d === d && prev.w === w && prev.h === h ? prev : { w, h, d, stops, vertical }));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    document.fonts?.ready.then(update);
    return () => observer.disconnect();
  }, []);

  // Draw the ink with the scroll, lighting each stage as the ink reaches it.
  // A layout effect, so the fresh route never paints fully inked first.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    const ink = inkRef.current;
    const bleed = bleedRef.current;
    const pen = penRef.current;
    if (!geo || !stage || !ink || !bleed || !pen) return;

    const total = ink.getTotalLength();
    const steps = [...stage.querySelectorAll<HTMLElement>("[data-step]")];
    const stamp = stampRef.current;
    const setReached = (el: HTMLElement | null, reached: boolean) => {
      if (el && (el.dataset.reached === "true") !== reached) el.dataset.reached = String(reached);
    };

    for (const path of [ink, bleed]) path.style.strokeDasharray = `${total} ${total}`;
    const paint = (p: number) => {
      const offset = `${total * (1 - p)}`;
      ink.style.strokeDashoffset = offset;
      bleed.style.strokeDashoffset = offset;
      const tip = ink.getPointAtLength(total * p);
      pen.style.transform = `translate(${tip.x}px, ${tip.y}px)`;
      pen.style.opacity = p > 0.002 && p < 0.995 ? "1" : "0";
      steps.forEach((el, i) => setReached(el, p >= geo.stops[i] - 0.004));
      setReached(stamp, p >= 0.99);
    };

    if (document.documentElement.dataset.motion !== "on") {
      paint(1);
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const progress = { p: 0 };
    paint(0);
    const tween = gsap.to(progress, {
      p: 1,
      ease: "none",
      onUpdate: () => paint(progress.p),
      scrollTrigger: {
        trigger: stage,
        start: geo.vertical ? "top 70%" : "top 75%",
        end: geo.vertical ? "bottom 80%" : "bottom 90%",
        scrub: 0.8,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [geo]);

  // The sheet slides onto the desk, the sheets beneath fan out, the tape goes on.
  useEffect(() => {
    const desk = deskRef.current;
    const sheet = sheetRef.current;
    if (!desk || !sheet || document.documentElement.dataset.motion !== "on") return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sheet,
        { y: 70, rotate: -1.4 },
        {
          y: 0,
          rotate: 0,
          ease: "none",
          scrollTrigger: { trigger: desk, start: "top bottom", end: "top 35%", scrub: 0.6 },
        }
      );
      gsap.utils.toArray<HTMLElement>("[data-under]").forEach((el) => {
        gsap.fromTo(
          el,
          { rotation: 0 },
          {
            rotation: Number(el.dataset.under),
            ease: "none",
            scrollTrigger: { trigger: desk, start: "top bottom", end: "top 35%", scrub: 0.6 },
          }
        );
      });
      gsap.from("[data-tape]", {
        opacity: 0,
        y: -14,
        scale: 1.15,
        duration: 0.55,
        stagger: 0.12,
        ease: "back.out(2)",
        scrollTrigger: { trigger: desk, start: "top 70%", toggleActions: "play none none reverse" },
      });
    }, desk);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="how-we-work"
      aria-labelledby="how-we-work-label"
      className="relative w-full overflow-hidden bg-ivory py-20 sm:py-28 border-t border-brass/20"
    >
      {/* Lamp light on the desk: brightest over the sheet, falling off to the
          edges, so the paper-coloured sheet still lifts off the paper-coloured desk. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_55%_at_50%_30%,rgba(255,255,255,0.6),transparent_70%),radial-gradient(120%_90%_at_50%_50%,transparent_55%,rgba(189,185,167,0.28))]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
        <div ref={deskRef} className="relative">
          {/* Sheets beneath, and the shadow where the top sheet's corners lift */}
          <div
            aria-hidden="true"
            data-under="1.6"
            className="absolute inset-0 rounded-[6px] bg-linen shadow-[0_30px_60px_-30px_rgba(67,67,65,0.45)]"
            style={{ transform: "translateY(10px) rotate(1.6deg)" }}
          />
          <div
            aria-hidden="true"
            data-under="-1.1"
            className="absolute inset-0 rounded-[6px] bg-[#EAE5DA] shadow-[0_1px_3px_rgba(8,9,11,0.08)] ring-1 ring-ink/[0.04]"
            style={{ transform: "translateY(4px) rotate(-1.1deg)" }}
          />

          <div ref={sheetRef} className="pp-sheet relative rounded-[6px] px-5 pt-12 pb-6 sm:px-10 sm:pt-14 lg:px-14 lg:pt-16 lg:pb-10">
            <span
              aria-hidden="true"
              data-tape
              className="pp-tape absolute -top-3.5 left-[8%] h-8 w-28 sm:w-36"
              style={{ transform: "rotate(-5deg)" }}
            />
            <span
              aria-hidden="true"
              data-tape
              className="pp-tape absolute -top-3 right-[10%] h-8 w-24 sm:w-32"
              style={{ transform: "rotate(4deg)" }}
            />

            <div ref={stageRef} className="relative lg:mb-20 lg:h-[600px] xl:h-[620px]">
              {/* The route: a pencil guide, the ink drawn over it, and the
                  ink's soft bleed into the paper. */}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                viewBox={geo ? `0 0 ${geo.w} ${geo.h}` : "0 0 1 1"}
                preserveAspectRatio="none"
              >
                <defs>
                  <filter id={bleedId} x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="7" />
                  </filter>
                </defs>
                <path ref={measureRef} d="" fill="none" visibility="hidden" />
                {geo && (
                  <>
                    <path
                      d={geo.d}
                      fill="none"
                      stroke="var(--color-umber)"
                      strokeOpacity="0.35"
                      strokeWidth="1.25"
                      strokeDasharray="1 7"
                      strokeLinecap="round"
                    />
                    <path
                      ref={bleedRef}
                      d={geo.d}
                      fill="none"
                      stroke="var(--color-terracotta)"
                      strokeOpacity="0.3"
                      strokeWidth="10"
                      strokeLinecap="round"
                      filter={`url(#${bleedId})`}
                      transform="translate(0 9)"
                    />
                    <path
                      ref={inkRef}
                      d={geo.d}
                      fill="none"
                      stroke="var(--color-terracotta)"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </svg>

              {/* The pen nib at the head of the ink */}
              <div ref={penRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-20 opacity-0">
                <span className="block size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-terracotta ring-[5px] ring-terracotta/20" />
              </div>

              {/* Heading: above the route on phones, top-left of the sheet on desktop */}
              <div className="relative z-10 max-w-md lg:absolute lg:left-0 lg:top-0 lg:w-[36%] lg:max-w-none">
                <p id="how-we-work-label" className="flex items-center gap-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-terracotta">
                  <span className="h-px w-6 bg-terracotta" />
                  How we work
                </p>
                <TextReveal
                  as="h2"
                  className="mt-4 text-4xl xl:text-5xl font-medium tracking-tight text-ink leading-[1.05]"
                >
                  From blueprint to{" "}
                  <span className="font-serif italic font-normal text-terracotta">lived-in&nbsp;luxury.</span>
                </TextReveal>
                <Reveal as="p" delay={0.2} className="mt-4 text-sm sm:text-[15px] leading-relaxed text-umber">
                  One dedicated architect walks you through four clear stages, from the first
                  measurement to a handover date written into your contract.
                </Reveal>
                <Reveal delay={0.35} className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                  <a
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault();
                      openConsultation();
                    }}
                    aria-haspopup="dialog"
                    className="group inline-flex items-center gap-2 rounded-full bg-terracotta px-6 py-3 text-sm font-semibold text-ink shadow-[0_12px_24px_-8px_rgba(196,109,69,0.55)] transition-colors duration-300 hover:bg-ink hover:text-ivory"
                  >
                    Book Consultation
                    <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" />
                  </a>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-brass-deep">
                    12 weeks, start to finish
                  </span>
                </Reveal>
              </div>

              <ol className="relative mt-14 space-y-12 lg:static lg:mt-0 lg:space-y-0">
                {STAGES.map((stage) => (
                  <li
                    key={stage.number}
                    data-step
                    className="pp-step relative z-10 pl-16 pr-2 lg:absolute lg:left-[var(--x)] lg:top-[var(--y)] lg:p-0"
                    style={{ "--x": `${stage.x}%`, "--y": `${stage.y}%` } as React.CSSProperties}
                  >
                    {/* Marker on the route */}
                    <span
                      aria-hidden="true"
                      data-node
                      className="pp-node absolute left-0 top-0 grid size-9 place-items-center rounded-[10px] bg-cream shadow-[0_8px_18px_rgba(8,9,11,0.12)] ring-1 ring-ink/5 lg:left-[-18px] lg:top-[-18px]"
                    >
                      <span className="pp-dot size-3 rounded-full bg-sand" />
                    </span>

                    <span
                      aria-hidden="true"
                      className="pp-num pointer-events-none absolute right-0 -top-3 text-[5.5rem] lg:right-auto lg:left-[5.5rem] lg:-top-[3.5rem] lg:text-[7.5rem] xl:left-[6.25rem] xl:-top-[4rem] xl:text-[8.5rem]"
                    >
                      {stage.number}
                    </span>

                    <div className="pp-fade relative lg:absolute lg:left-[-14px] lg:top-9 lg:w-[clamp(11.5rem,18vw,16rem)]">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-terracotta">
                        Stage {stage.number} · {stage.weeks}
                      </p>
                      <h3 className="mt-1.5 text-base font-semibold tracking-tight text-ink">{stage.title}</h3>
                      <p className="mt-1.5 text-[13px] xl:text-sm leading-relaxed text-umber">{stage.description}</p>
                    </div>
                  </li>
                ))}
              </ol>

              {/* Signed off: lands when the ink reaches handover */}
              <div
                ref={stampRef}
                aria-hidden="true"
                className="pp-stamp relative z-10 mt-10 ml-16 size-28 lg:absolute lg:right-[3%] lg:top-[58%] lg:mt-0 lg:ml-0 lg:size-32"
              >
                <Stamp />
              </div>
            </div>

            {/* Title block */}
            <div className="mt-12 overflow-hidden border-2 border-ink/80 lg:mt-0">
              <dl className="-mb-px -mr-px grid grid-cols-2 lg:grid-cols-[repeat(4,1fr)_1.25fr]">
                {GUARANTEES.map((g) => (
                  <div key={g.label} className="border-b border-r border-ink/20 px-4 py-3.5 sm:px-5 sm:py-4">
                    <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-brass-deep">{g.label}</dt>
                    <dd className="mt-1.5 font-serif text-2xl sm:text-3xl leading-none text-ink">{g.value}</dd>
                    <dd className="mt-1.5 text-[11px] sm:text-xs leading-snug text-umber">{g.note}</dd>
                  </div>
                ))}
                <div className="col-span-2 border-b border-r border-ink/20 bg-ink/[0.03] px-4 py-3.5 sm:px-5 sm:py-4 lg:col-span-1">
                  <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-brass-deep">Drawing</dt>
                  <dd className="mt-1.5 text-sm font-semibold tracking-tight text-ink">TS-07 · Process</dd>
                  <dd className="mt-1 text-[11px] sm:text-xs leading-snug text-umber">
                    Timberfry Studios, Mettupalayam, Coimbatore. Registered with COA &amp; IIA.
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** A worn rubber stamp: ring text, a rule, and the promise in the middle. */
function Stamp() {
  const id = useId();
  const ring = `${id}-ring`;
  const rough = `${id}-rough`;
  return (
    <svg viewBox="0 0 120 120" className="size-full">
      <defs>
        <path id={ring} d="M 60 60 m -43 0 a 43 43 0 1 1 86 0 a 43 43 0 1 1 -86 0" />
        {/* Rough, uneven ink, like a rubber stamp pressed by hand */}
        <filter id={rough}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="2.2" />
        </filter>
      </defs>
      <g filter={`url(#${rough})`} fill="currentColor" stroke="currentColor">
        <circle cx="60" cy="60" r="56" fill="none" strokeWidth="2.5" />
        <circle cx="60" cy="60" r="33" fill="none" strokeWidth="1.2" />
        <text
          stroke="none"
          fontSize="9.4"
          fontWeight="600"
          letterSpacing="2.1"
          style={{ fontFamily: "var(--font-sans), sans-serif" }}
        >
          <textPath href={`#${ring}`}>SIGNED · SEALED · HANDED OVER ·</textPath>
        </text>
        <text
          x="60"
          y="57"
          textAnchor="middle"
          stroke="none"
          fontSize="13"
          fontWeight="700"
          letterSpacing="1"
          style={{ fontFamily: "var(--font-display), sans-serif" }}
        >
          ON
        </text>
        <text
          x="60"
          y="72"
          textAnchor="middle"
          stroke="none"
          fontSize="13"
          fontWeight="700"
          letterSpacing="1"
          style={{ fontFamily: "var(--font-display), sans-serif" }}
        >
          TIME
        </text>
      </g>
    </svg>
  );
}

export default HowWeWorkSection;
