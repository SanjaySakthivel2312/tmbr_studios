"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, MoveHorizontal, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import { headerOffset, smoothScrollTo } from "@/lib/smooth-scroll";
import { openConsultation } from "@/lib/consultation";
import { TextReveal } from "@/components/motion/text-reveal";

// The stage photos are scaled up slightly so they can drift down inside the
// frame as the hero scrolls away without exposing an edge. Max drift must stay
// below (HERO_PHOTO_SCALE - 1) / 2.
const HERO_PHOTO_SCALE = 1.12;
const HERO_PHOTO_DRIFT = "5.5%";
const heroPhotoStyle: React.CSSProperties = {
  transform: `translate3d(0, var(--hero-py, 0%), 0) scale(${HERO_PHOTO_SCALE})`,
};

interface StylePreset {
  id: string;
  name: string;
  materials: string;
  image: string;
}

const STYLE_PRESETS: StylePreset[] = [
  {
    id: "chettinad",
    name: "Chettinad Heritage",
    materials: "Solid Burmese teak, brass inlays & Athangudi weave",
    image: "/images/hero-after-chettinad.jpg",
  },
  {
    id: "kerala",
    name: "Kerala Tropical",
    materials: "Rosewood, woven cane, jute & sunlit courtyard greens",
    image: "/images/hero-after-kerala.jpg",
  },
  {
    id: "dravidian",
    name: "Modern Dravidian",
    materials: "Monolithic travertine, smoked oak & hand-loomed silk",
    image: "/images/hero-after-dravidian.jpg",
  },
  {
    id: "minimalist",
    name: "Minimalist Teak",
    materials: "Warm bouclé, light oak shelving & serene linen drapes",
    image: "/images/hero-after-minimalist.jpg",
  },
];

const BEFORE_IMAGE = "/images/hero-before.jpg";

export function HeroSection() {
  const [activeStyleId, setActiveStyleId] = useState<string>(STYLE_PRESETS[0].id);
  const [sliderPos, setSliderPos] = useState<number>(68);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const activeStyle =
    STYLE_PRESETS.find((style) => style.id === activeStyleId) ?? STYLE_PRESETS[0];

  // Subtle initial sweep on mount so the user immediately sees the live comparison handle
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const raf = requestAnimationFrame(() => setSliderPos(52));
      return () => cancelAnimationFrame(raf);
    }

    const timer = window.setTimeout(() => {
      setSliderPos(52);
    }, 380);

    return () => window.clearTimeout(timer);
  }, []);

  // Scroll-out parallax: both before & after photos read the same CSS variable,
  // so they stay pixel-aligned with each other and with the comparison handle.
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        stage,
        { "--hero-py": "0%" },
        {
          "--hero-py": HERO_PHOTO_DRIFT,
          ease: "none",
          scrollTrigger: { trigger: section, start: "top top", end: "bottom top", scrub: true },
        }
      );
    });

    return () => mm.revert();
  }, []);

  const updateSliderFromClientX = useCallback((clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(94, Math.max(6, rawPct));
    setSliderPos(clamped);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateSliderFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateSliderFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSliderPos((prev) => Math.max(6, prev - 3));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setSliderPos((prev) => Math.min(94, prev + 3));
    }
  };

  const handleSelectStyle = (id: string) => {
    setActiveStyleId(id);
    if (sliderPos < 30) {
      setSliderPos(56);
    }
  };

  const scrollToNextSection = () => {
    const target = document.getElementById("about");
    if (target) smoothScrollTo(target, { offset: -headerOffset() });
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative w-full bg-ivory text-ink pt-24 sm:pt-28 lg:pt-32 pb-16 sm:pb-20 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        {/* Split Editorial Header — Reference Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          <div className="lg:col-span-7">
            <TextReveal
              as="h1"
              trigger="load"
              delay={0.1}
              stagger={0.08}
              className="text-[2.6rem] sm:text-5xl lg:text-[3.75rem] leading-[1.04] tracking-[-0.035em] font-normal text-ink"
            >
              <span className="font-serif italic font-medium pr-0.5 text-terracotta">Reimagine</span>{" "}
              any{" "}
              <br />
              space in seconds
            </TextReveal>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 lg:pb-1"
          >
            <p className="text-[15px] sm:text-base leading-relaxed text-umber max-w-md">
              Share a photo of your room and preview bespoke South Indian &amp; modern
              interiors in seconds.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  openConsultation();
                }}
                aria-haspopup="dialog"
                className="group inline-flex items-center gap-2 rounded-full bg-teak px-6 py-3 text-sm font-medium text-ivory shadow-[0_10px_24px_rgba(107,66,38,0.28)] transition-all duration-300 hover:bg-teak-dark hover:-translate-y-0.5"
              >
                <span>Book Consultation</span>
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <a
                href="#portfolio"
                className="inline-flex items-center gap-1.5 py-2 text-[13px] font-medium text-umber hover:text-ink transition-colors"
              >
                <Sparkles className="size-3.5 text-terracotta" />
                <span>Explore handcrafted spaces</span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* Style Difference Filters */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div
            role="tablist"
            aria-label="Interior style comparison filters"
            className="flex flex-wrap items-center gap-2"
          >
            {STYLE_PRESETS.map((preset) => {
              const isActive = preset.id === activeStyleId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectStyle(preset.id)}
                  className={cn(
                    "relative rounded-full px-4 py-2.5 sm:py-1.5 text-xs sm:text-[13px] font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink",
                    isActive
                      ? "text-ivory"
                      : "text-umber bg-brass/10 hover:bg-brass/20 hover:text-ink"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="hero-active-style-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-teak shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{preset.name}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={activeStyle.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className="text-xs text-umber sm:text-right"
            >
              {activeStyle.materials}
            </motion.p>
          </AnimatePresence>
        </motion.div>

        {/* Centerpiece: Draggable Before / After Comparison Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="relative mt-5"
        >
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            data-cursor="Drag"
            className={cn(
              "relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[580px] rounded-[28px] sm:rounded-[38px] lg:rounded-[46px] overflow-hidden border border-ink/10 bg-sand shadow-[0_28px_70px_-20px_rgba(17,18,13,0.18)] select-none touch-none",
              isDragging ? "cursor-grabbing" : "cursor-ew-resize"
            )}
          >
            {/* Base Layer: BEFORE (Empty architectural room) */}
            <img
              src={BEFORE_IMAGE}
              alt="Empty architectural living room before Timberfry Studios styling"
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              style={heroPhotoStyle}
            />

            {/* Clipped Layer: AFTER (Selected interior style) */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                clipPath: `inset(0 ${100 - sliderPos}% 0 0)`,
                transition: isDragging ? "none" : "clip-path 550ms cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              {/* Drift wrapper sits inside the clip so the clip edge stays locked to the handle */}
              <div className="absolute inset-0" style={heroPhotoStyle}>
                <AnimatePresence mode="sync">
                  <motion.img
                    key={activeStyle.id}
                    src={activeStyle.image}
                    alt={`${activeStyle.name} interior design after styling`}
                    draggable={false}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </AnimatePresence>
              </div>
            </div>

            {/* Subtle Edge Vignette for Contrast */}
            <div className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-ink/5 rounded-[inherit]" />

            {/* Draggable Vertical Divider & Handle */}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Before and after comparison slider"
              aria-valuemin={6}
              aria-valuemax={94}
              aria-valuenow={Math.round(sliderPos)}
              onKeyDown={handleKeyDown}
              className="absolute top-0 bottom-0 z-20 -translate-x-1/2 focus:outline-none group"
              style={{
                left: `${sliderPos}%`,
                transition: isDragging ? "none" : "left 550ms cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              {/* Hairline Divider */}
              <div className="w-[1.5px] h-full bg-ivory/85 shadow-[0_0_12px_rgba(17,18,13,0.35)] mx-auto" />

              {/* Center Drag Knob */}
              <div
                className={cn(
                  "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-ivory text-ink flex items-center justify-center shadow-[0_6px_22px_rgba(17,18,13,0.28)] border border-ivory transition-transform duration-200 group-focus-visible:ring-2 group-focus-visible:ring-ink",
                  isDragging ? "scale-110" : "group-hover:scale-105"
                )}
              >
                <MoveHorizontal className="size-4 text-ink" />
              </div>
            </div>
          </div>

          {/* Bottom Center Scroll-Down Pill */}
          <button
            type="button"
            onClick={scrollToNextSection}
            aria-label="Scroll to the next section"
            className="absolute -bottom-6 left-1/2 -translate-x-1/2 z-30 w-12 h-12 rounded-full bg-ivory border border-ink/10 text-ink flex items-center justify-center shadow-[0_10px_28px_rgba(17,18,13,0.12)] transition-all duration-300 hover:translate-y-0.5 hover:shadow-[0_14px_32px_rgba(17,18,13,0.18)] focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <ArrowDown className="size-4" />
          </button>
        </motion.div>

        {/* Handwritten-Style "After" & "Before" Callouts — Reference Detail */}
        <div className="mt-4 px-6 sm:px-14 flex items-center justify-between text-umber select-none">
          <div className="flex items-center gap-2">
            <span className="font-serif italic text-sm sm:text-base tracking-wide">
              After · {activeStyle.name}
            </span>
            <svg
              viewBox="0 0 36 22"
              fill="none"
              className="w-7 h-4 text-umber/75 -mt-2"
              aria-hidden="true"
            >
              <path
                d="M2 18C12 18 22 13 27 3M27 3L21 5M27 3L30 9"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="flex items-center gap-2">
            <svg
              viewBox="0 0 36 22"
              fill="none"
              className="w-7 h-4 text-umber/75 -mt-2"
              aria-hidden="true"
            >
              <path
                d="M34 18C24 18 14 13 9 3M9 3L15 5M9 3L6 9"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-serif italic text-sm sm:text-base tracking-wide">
              Before · Bare Shell
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
