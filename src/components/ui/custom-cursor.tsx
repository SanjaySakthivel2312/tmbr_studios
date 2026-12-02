"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * The site's cursor, on devices with a mouse: a terracotta dot that keeps up
 * exactly and a ring that trails it. Over links and buttons the ring swells
 * into an inverting bubble; over anything marked data-cursor="Label" it
 * becomes a terracotta disc with that label; data-cursor="hide" hides it
 * (for elements with a pointer of their own), and text fields get the
 * system's text cursor back.
 *
 * GSAP moves the outer elements; the inner ones carry the CSS for each look,
 * so the two never fight over a transform. Styles: custom-cursor.css.
 */

const TARGETS = '[data-cursor], a[href], button, [role="button"], label, summary, select, input, textarea, [contenteditable="true"]';
const TEXT = 'input:not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, [contenteditable="true"]';

export function CustomCursor() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const dot = root.querySelector<HTMLElement>(".cc-dot");
    const ring = root.querySelector<HTMLElement>(".cc-ring");
    const label = root.querySelector<HTMLElement>(".cc-label");
    if (!dot || !ring || !label) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const html = document.documentElement;
    html.classList.add("has-cc");

    const dotX = gsap.quickTo(dot, "x", { duration: reduce ? 0 : 0.08, ease: "power3" });
    const dotY = gsap.quickTo(dot, "y", { duration: reduce ? 0 : 0.08, ease: "power3" });
    const ringX = gsap.quickTo(ring, "x", { duration: reduce ? 0 : 0.5, ease: "power3" });
    const ringY = gsap.quickTo(ring, "y", { duration: reduce ? 0 : 0.5, ease: "power3" });
    let placed = false;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (!placed) {
        // Appear where the mouse is rather than gliding in from the corner.
        gsap.set([dot, ring], { x: e.clientX, y: e.clientY });
        placed = true;
      }
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
      root.dataset.on = "";
    };

    const over = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target.closest(TARGETS) : null;
      let mode = "default";
      let text = "";
      if (el) {
        const want = el.getAttribute("data-cursor");
        if (want === "hide") mode = "hide";
        else if (want) {
          mode = "label";
          text = want;
        } else if (el.matches(TEXT)) mode = "text";
        else mode = "link";
      }
      if (root.dataset.mode !== mode) root.dataset.mode = mode;
      if (label.textContent !== text) label.textContent = text;
    };

    const down = () => (root.dataset.down = "");
    const up = () => delete root.dataset.down;
    const leave = () => delete root.dataset.on;

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    html.addEventListener("pointerleave", leave);

    return () => {
      html.classList.remove("has-cc");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      html.removeEventListener("pointerleave", leave);
      gsap.killTweensOf([dot, ring]);
    };
  }, []);

  return (
    <div ref={rootRef} className="cc" data-mode="default" aria-hidden="true">
      <span className="cc-ring">
        <span className="cc-ring-in">
          <span className="cc-label" />
        </span>
      </span>
      <span className="cc-dot">
        <span />
      </span>
    </div>
  );
}

export default CustomCursor;
