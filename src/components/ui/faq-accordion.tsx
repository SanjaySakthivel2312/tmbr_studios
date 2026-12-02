"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { palette } from "@/lib/palette";

export interface FaqItem {
  id: string;
  number: string;
  question: string;
  answer: React.ReactNode;
  defaultOpen?: boolean;
}

interface FaqAccordionProps {
  items: FaqItem[];
  icon?: "plus" | "chevron";
  multiple?: boolean;
  className?: string;
}

export function FaqAccordion({
  items,
  icon = "plus",
  multiple = false,
  className,
}: FaqAccordionProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const isMultiple = () => root.dataset.multiple === "true";

    const itemEls = Array.from(
      root.querySelectorAll<HTMLElement>(".vs-faq-accordion-item")
    );
    const itemStates = itemEls.map((el) => {
      const btn = el.querySelector<HTMLButtonElement>(".vs-faq-accordion-q");
      const panel = el.querySelector<HTMLElement>(".vs-faq-accordion-a");
      const inner = el.querySelector<HTMLElement>(".vs-faq-accordion-inner");
      if (!btn || !panel || !inner) return null;

      const startsOpen = el.classList.contains("is-open") || el.hasAttribute("data-open");

      return {
        el,
        btn,
        panel,
        inner,
        s: { x: startsOpen ? panel.getBoundingClientRect().height || 100 : 0, v: 0, t: startsOpen ? 100 : 0 },
        H: 0,
        open: startsOpen,
        done: true,
        at: startsOpen ? 1 : 0,
      };
    }).filter(Boolean) as Array<{
      el: HTMLElement;
      btn: HTMLButtonElement;
      panel: HTMLElement;
      inner: HTMLElement;
      s: { x: number; v: number; t: number };
      H: number;
      open: boolean;
      done: boolean;
      at: number;
    }>;

    const K = 260;
    const C = 2 * Math.sqrt(K); // critically damped
    let raf = 0;
    let last = 0;
    let stamp = itemStates.reduce((max, it) => Math.max(max, it.at), 0);

    const paint = (it: typeof itemStates[0]) => {
      const h = Math.max(0, it.s.x);
      it.panel.style.height = `${h.toFixed(2)}px`;
      const p = it.H ? Math.min(1, h / it.H) : 0;
      it.inner.style.opacity = Math.min(1, Math.max(0, (p - 0.12) / 0.6)).toFixed(3);
      it.inner.style.transform = `translate3d(0, ${((1 - p) * -12).toFixed(2)}px, 0)`;
    };

    const settle = (it: typeof itemStates[0]) => {
      it.s.x = it.s.t;
      it.s.v = 0;
      paint(it);
      if (it.open) {
        it.panel.style.height = "auto";
        it.inner.style.transform = "";
        it.inner.style.opacity = "";
      } else {
        it.panel.setAttribute("hidden", "until-found");
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const n = Math.max(1, Math.ceil(dt * 240));
      const h = dt / n;
      let moving = false;

      for (const it of itemStates) {
        if (it.done) continue;
        for (let i = 0; i < n; i++) {
          it.s.v += (-K * (it.s.x - it.s.t) - C * it.s.v) * h;
          it.s.x += it.s.v * h;
        }
        if (Math.abs(it.s.x - it.s.t) < 0.3 && Math.abs(it.s.v) < 2) {
          it.done = true;
          settle(it);
        } else {
          paint(it);
          moving = true;
        }
      }
      raf = moving ? requestAnimationFrame(tick) : 0;
    };

    const setItemOpen = (it: typeof itemStates[0], open: boolean) => {
      if (it.open === open) return;
      it.s.x = it.panel.getBoundingClientRect().height;
      it.open = open;
      it.el.classList.toggle("is-open", open);
      it.btn.setAttribute("aria-expanded", String(open));
      if (open) {
        it.panel.removeAttribute("hidden");
        it.at = ++stamp;
      }
      it.H = it.inner.offsetHeight;
      it.s.t = open ? it.H : 0;
      it.done = false;

      if (reduce.matches) {
        settle(it);
        it.done = true;
        return;
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const syncHasOpen = () => {
      root.classList.toggle("has-open", itemStates.some((o) => o.open));
    };

    const toggle = (it: typeof itemStates[0], force?: boolean) => {
      const targetOpen = force !== undefined ? force : !it.open;
      if (targetOpen && !isMultiple()) {
        itemStates.forEach((o) => {
          if (o !== it) setItemOpen(o, false);
        });
      }
      setItemOpen(it, targetOpen);
      syncHasOpen();
    };

    // Attach listeners
    itemStates.forEach((it, i) => {
      const handleBtnClick = () => toggle(it);
      const handleBeforeMatch = () => toggle(it, true);
      const handleKeydown = (e: KeyboardEvent) => {
        const keyMap: Record<string, number> = {
          ArrowDown: i + 1,
          ArrowUp: i - 1,
          Home: 0,
          End: itemStates.length - 1,
        };
        const nextIdx = keyMap[e.key];
        if (nextIdx === undefined) return;
        e.preventDefault();
        const target = itemStates[(nextIdx + itemStates.length) % itemStates.length];
        target.btn.focus();
      };

      it.btn.addEventListener("click", handleBtnClick);
      it.panel.addEventListener("beforematch", handleBeforeMatch);
      it.btn.addEventListener("keydown", handleKeydown as EventListener);

      if (it.open) {
        it.btn.setAttribute("aria-expanded", "true");
        it.panel.removeAttribute("hidden");
        it.panel.style.height = "auto";
      }
    });

    syncHasOpen();

    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [items, multiple]);

  return (
    <div
      ref={rootRef}
      className={cn("vs-faq-accordion", className)}
      data-icon={icon}
      data-multiple={multiple ? "true" : "false"}
      style={
        {
          "--vs-faq-accordion-ink": palette.ink,
          "--vs-faq-accordion-accent": palette.terracotta,
          "--vs-faq-accordion-line": "rgba(94,80,69, 0.12)",
          "--vs-faq-accordion-card": palette.cream,
          "--vs-faq-accordion-q-size": "1.25rem",
          "--vs-faq-accordion-pad": "1.5rem",
          "--vs-faq-accordion-inset": "1.25rem",
        } as React.CSSProperties
      }
    >
      {items.map((item) => (
        <div
          key={item.id}
          className={cn("vs-faq-accordion-item", item.defaultOpen && "is-open")}
          {...(item.defaultOpen ? { "data-open": "" } : {})}
        >
          <h3>
            <button
              className="vs-faq-accordion-q"
              type="button"
              id={`faq-btn-${item.id}`}
              aria-controls={`faq-panel-${item.id}`}
              aria-expanded={item.defaultOpen ? "true" : "false"}
            >
              <span className="vs-faq-accordion-n">{item.number}</span>
              <span className="vs-faq-accordion-text">{item.question}</span>
              <span className="vs-faq-accordion-icon" aria-hidden="true" />
            </button>
          </h3>
          <div
            className="vs-faq-accordion-a"
            id={`faq-panel-${item.id}`}
            role="region"
            aria-labelledby={`faq-btn-${item.id}`}
            style={item.defaultOpen ? { height: "auto" } : undefined}
            {...(!item.defaultOpen ? { hidden: "until-found" as unknown as boolean } : {})}
          >
            <div className="vs-faq-accordion-inner">{item.answer}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
export default FaqAccordion;
