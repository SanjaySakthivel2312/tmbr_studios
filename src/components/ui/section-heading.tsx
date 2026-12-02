"use client";

import React, { type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { TextReveal } from "@/components/motion/text-reveal";
import { Reveal } from "@/components/motion/reveal";

/**
 * The page's section header: a mono eyebrow (with an optional count after a
 * rule), a two-line headline - sans, then a Cormorant italic accent - and a
 * lead paragraph on the right. The same pattern the Gallery header set.
 */
export function SectionHeading({
  id,
  eyebrow,
  meta,
  title,
  accent,
  lead,
  aside,
  tone = "light",
  className,
}: {
  /** Put on the <h2>, for the section's aria-labelledby. */
  id?: string;
  eyebrow: string;
  /** Shown after the eyebrow's rule, e.g. "72 pieces". */
  meta?: ReactNode;
  title: string;
  accent: string;
  lead?: ReactNode;
  /** Anything to sit under the lead (controls, counters). */
  aside?: ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <div className={cn("grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-12", className)}>
      <div className="lg:col-span-7">
        <span
          className={cn(
            "inline-flex items-center gap-3 font-mono text-xs uppercase tracking-widest",
            dark ? "text-linen" : "text-brass-deep"
          )}
        >
          {eyebrow}
          {meta != null && (
            <>
              <span className={cn("h-px w-10", dark ? "bg-linen/40" : "bg-brass/40")} aria-hidden />
              {meta}
            </>
          )}
        </span>
        <h2
          id={id}
          className={cn(
            "mt-3 text-3xl font-normal leading-[1.08] tracking-tight sm:text-4xl md:text-5xl lg:text-6xl",
            dark ? "text-ivory" : "text-ink"
          )}
        >
          <TextReveal as="span">
            {title}
            <br />
            <span className="font-serif font-light italic text-terracotta">{accent}</span>
          </TextReveal>
        </h2>
      </div>
      {(lead || aside) && (
        <Reveal className="lg:col-span-5" delay={0.2}>
          {lead && (
            <p className={cn("text-base font-light leading-relaxed sm:text-lg", dark ? "text-sand" : "text-umber")}>
              {lead}
            </p>
          )}
          {aside}
        </Reveal>
      )}
    </div>
  );
}

export default SectionHeading;
