"use client";

import React, { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import { tokenize } from "./split";

type ScrubTextProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** Opacity of words that have not been reached yet. */
  from?: number;
  start?: string;
  end?: string;
};

/**
 * Statement copy whose words light up one after another, tied to scroll
 * position (scrubbed, so scrolling back dims them again).
 */
export function ScrubText({
  as: Tag = "p",
  children,
  className,
  from = 0.18,
  start = "top 85%",
  end = "bottom 55%",
}: ScrubTextProps) {
  const ref = useRef<HTMLElement>(null);
  const tokens = tokenize(children);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const words = el.querySelectorAll<HTMLElement>(".scrub-w");
      gsap.fromTo(
        words,
        { opacity: from },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: { trigger: el, start, end, scrub: true },
        }
      );
      el.setAttribute("data-scrub-ready", "");
      return () => el.removeAttribute("data-scrub-ready");
    });

    return () => mm.revert();
  }, [from, start, end]);

  return (
    <Tag
      ref={ref}
      className={cn("scrub", className)}
      style={{ "--scrub-from": from } as CSSProperties}
    >
      {tokens.map((token, i) => {
        if (token.type === "space") return token.content;
        if (token.type === "br") return <br key={`b${i}`} />;
        return (
          <span
            key={`w${i}`}
            className={token.type === "atom" ? "scrub-w scrub-atom" : "scrub-w"}
          >
            {token.content}
          </span>
        );
      })}
    </Tag>
  );
}

export default ScrubText;
