"use client";

import React, { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

const NO_REDUCED_MOTION = "(prefers-reduced-motion: no-preference)";

type ParallaxImageProps = {
  children: ReactNode;
  className?: string;
  /**
   * How far (as % of the frame height) the image overhangs the frame on each
   * side. The image drifts through that overhang while the frame crosses the
   * viewport, so a larger value means a stronger effect and a tighter crop.
   */
  overscan?: number;
};

/**
 * Image that drifts more slowly than its frame while scrolling.
 *
 * Place inside a positioned, overflow-hidden frame (e.g. a rounded card).
 * Children should fill the box: `<img className="w-full h-full object-cover" />`.
 * Hover transforms on the image keep working because the drift is applied to
 * a wrapper, not to the image itself.
 */
export function ParallaxImage({ children, className, overscan = 12 }: ParallaxImageProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const layer = layerRef.current;
    if (!frame || !layer) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add(NO_REDUCED_MOTION, () => {
      // yPercent is relative to the layer, which is (100 + 2 * overscan)% of the frame.
      const range = (overscan / (100 + 2 * overscan)) * 100;
      gsap.fromTo(
        layer,
        { yPercent: -range },
        {
          yPercent: range,
          ease: "none",
          scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    });

    return () => mm.revert();
  }, [overscan]);

  return (
    <div ref={frameRef} className={cn("absolute inset-0 overflow-hidden", className)}>
      <div
        ref={layerRef}
        className="absolute inset-x-0 will-change-transform"
        style={{ top: `-${overscan}%`, bottom: `-${overscan}%` }}
      >
        {children}
      </div>
    </div>
  );
}

type ParallaxProps = {
  children: ReactNode;
  /** Classes for the static wrapper (the layout box and scroll trigger). */
  className?: string;
  /** Classes for the moving element inside the wrapper. */
  innerClassName?: string;
  /** Travel in px each side of the resting position. Positive moves up faster than the page. */
  offset?: number;
  /** Extra media query the effect is limited to, e.g. "(min-width: 768px)". */
  media?: string;
};

/**
 * Moves content at a different speed from the page to add depth between
 * neighbouring elements. The wrapper stays put so layout and trigger
 * measurements are never affected by the transform.
 */
export function Parallax({ children, className, innerClassName, offset = 40, media }: ParallaxProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (!wrap || !inner) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add(media ? `${media} and ${NO_REDUCED_MOTION}` : NO_REDUCED_MOTION, () => {
      gsap.fromTo(
        inner,
        { y: offset },
        {
          y: -offset,
          ease: "none",
          scrollTrigger: { trigger: wrap, start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    });

    return () => mm.revert();
  }, [offset, media]);

  return (
    <div ref={wrapRef} className={className}>
      <div ref={innerRef} className={cn("will-change-transform", innerClassName)}>
        {children}
      </div>
    </div>
  );
}
