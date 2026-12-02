"use client";

import React, { useEffect, useRef, type ElementType, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import { tokenize } from "./split";

type TextRevealProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** "slide": words rise out of a mask. "blur": words fade in from a soft blur. */
  variant?: "slide" | "blur";
  /** "scroll" waits for the element to enter the viewport, "load" plays on mount. */
  trigger?: "scroll" | "load";
  delay?: number;
  stagger?: number;
  duration?: number;
  /** ScrollTrigger start position, used when trigger is "scroll". */
  start?: string;
};

/**
 * Word-by-word headline reveal.
 *
 * The hidden pre-state lives in globals.css (`.tr`, gated on
 * html[data-motion="on"]), so words are hidden from first paint without a
 * flash and stay visible when JS or motion is off.
 */
export function TextReveal({
  as: Tag = "span",
  children,
  className,
  variant = "slide",
  trigger = "scroll",
  delay = 0,
  stagger,
  duration,
  start = "top 88%",
}: TextRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const tokens = tokenize(children);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const units = el.querySelectorAll<HTMLElement>(".tr-unit");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce || !units.length) {
      el.setAttribute("data-tr-ready", "");
      return () => el.removeAttribute("data-tr-ready");
    }

    gsap.registerPlugin(ScrollTrigger);
    const blur = variant === "blur";

    const ctx = gsap.context(() => {
      // y: 0 matters: GSAP parses the CSS pre-state transform (translateY(118%))
      // into a px `y` and would otherwise stack yPercent on top of it.
      gsap.set(units, blur ? { opacity: 0, y: 0, yPercent: 35, filter: "blur(10px)" } : { y: 0, yPercent: 118 });
      el.setAttribute("data-tr-ready", "");

      // Note: GSAP chokes on vars that are present but undefined (e.g.
      // `clearProps: undefined`), so optional vars are only spread in when set.
      gsap.to(units, {
        ...(blur
          ? { opacity: 1, yPercent: 0, filter: "blur(0px)", clearProps: "filter" }
          : { yPercent: 0 }),
        duration: duration ?? (blur ? 0.9 : 1.1),
        ease: blur ? "power2.out" : "power4.out",
        stagger: stagger ?? (blur ? 0.03 : 0.07),
        delay,
        ...(trigger === "scroll" ? { scrollTrigger: { trigger: el, start, once: true } } : {}),
      });
    }, el);

    return () => {
      ctx.revert();
      el.removeAttribute("data-tr-ready");
    };
  }, [variant, trigger, delay, stagger, duration, start]);

  return (
    <Tag ref={ref} className={cn("tr", className)} data-variant={variant}>
      {tokens.map((token, i) => {
        if (token.type === "space") return token.content;
        if (token.type === "br") return <br key={`b${i}`} />;
        return (
          <span key={`w${i}`} className="tr-word">
            <span className="tr-mask">
              <span className={token.type === "atom" ? "tr-unit tr-atom" : "tr-unit"}>
                {token.content}
              </span>
            </span>
          </span>
        );
      })}
    </Tag>
  );
}

export default TextReveal;
