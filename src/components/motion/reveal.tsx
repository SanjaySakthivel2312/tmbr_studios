"use client";

import React, { useEffect, useRef, type ElementType, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type RevealVariant = "rise" | "fade" | "clip" | "clip-left";

type RevealProps = {
  as?: ElementType;
  children?: ReactNode;
  className?: string;
  variant?: RevealVariant;
  delay?: number;
  /** When set, direct children reveal one after another instead of the block as a whole. */
  stagger?: number;
  start?: string;
  /** Rise distance in px for the "rise" variant. */
  y?: number;
};

const FROM: Record<RevealVariant, (y: number) => gsap.TweenVars> = {
  rise: (y) => ({ opacity: 0, y }),
  fade: () => ({ opacity: 0 }),
  clip: () => ({ clipPath: "inset(100% 0% 0% 0%)" }),
  "clip-left": () => ({ clipPath: "inset(0% 100% 0% 0%)" }),
};

const TO: Record<RevealVariant, gsap.TweenVars> = {
  rise: { opacity: 1, y: 0 },
  fade: { opacity: 1 },
  clip: { clipPath: "inset(0% 0% 0% 0%)" },
  "clip-left": { clipPath: "inset(0% 0% 0% 0%)" },
};

/** Block-level scroll reveal for supporting copy, buttons and dividers. */
export function Reveal({
  as: Tag = "div",
  children,
  className,
  variant = "rise",
  delay = 0,
  stagger,
  start = "top 88%",
  y = 28,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      el.setAttribute("data-reveal-ready", "");
      return () => el.removeAttribute("data-reveal-ready");
    }

    gsap.registerPlugin(ScrollTrigger);
    const targets = stagger ? Array.from(el.children) : el;

    const ctx = gsap.context(() => {
      gsap.set(targets, FROM[variant](y));
      el.setAttribute("data-reveal-ready", "");
      gsap.to(targets, {
        ...TO[variant],
        duration: variant.startsWith("clip") ? 1.2 : 0.9,
        ease: variant.startsWith("clip") ? "power3.inOut" : "power3.out",
        delay,
        ...(stagger ? { stagger } : {}),
        scrollTrigger: { trigger: el, start, once: true },
      });
    }, el);

    return () => {
      ctx.revert();
      el.removeAttribute("data-reveal-ready");
    };
  }, [variant, delay, stagger, start, y]);

  return (
    <Tag
      ref={ref}
      className={className}
      data-reveal={variant}
      data-reveal-stagger={stagger ? "" : undefined}
    >
      {children}
    </Tag>
  );
}

export default Reveal;
