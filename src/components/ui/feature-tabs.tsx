"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface FeatureTab {
  id: string;
  number: string;
  title: string;
  description: string;
  media: React.ReactNode;
}

interface FeatureTabsProps {
  tabs?: FeatureTab[];
  interval?: number;
  autoplay?: boolean;
  className?: string;
}

export function FeatureTabs({
  tabs,
  interval = 6000,
  autoplay = true,
  className,
}: FeatureTabsProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  // Default architectural interior tabs if none provided
  const items: FeatureTab[] = tabs || [
    {
      id: "ft-tab-1",
      number: "01",
      title: "Spatial LiDAR & BIM Telemetry",
      description:
        "Upload architectural blueprints or capture your space via LiDAR. Timberfry Studios constructs millimeter-accurate 3D volumes, structural boundaries, and natural daylight vectors in seconds.",
      media: (
        <div className="vs-feature-tabs-m">
          <header className="flex items-center gap-3 px-5 py-4 border-b border-[#434341]/10 bg-[#FAF8F5]">
            <span className="font-semibold text-xs tracking-wider uppercase text-[#08090B]">
              Phase 01 · Volumetric Scan
            </span>
            <span className="text-xs text-[#85887C] font-mono">1,480 sq ft · Living Suite</span>
            <span className="ml-auto flex items-center gap-2">
              <span className="vs-feature-tabs-chip" data-in="true">
                ✓ 3.2m Ceiling Clearance
              </span>
            </span>
          </header>
          <div className="relative p-6 flex flex-col justify-between h-[calc(100%-54px)] bg-[#FAF8F5]">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-white/90 border border-[#434341]/10 shadow-sm" data-in="true">
                <span className="block text-[10px] uppercase font-mono text-[#85887C]">Structural Envelope</span>
                <span className="text-sm font-semibold text-[#08090B]">Load-Bearing Axis Verified</span>
                <small className="block mt-1 text-[11px] text-[#434341]">Nordic Timber Core</small>
              </div>
              <div className="p-3.5 rounded-xl bg-white/90 border border-[#434341]/10 shadow-sm" data-in="true">
                <span className="block text-[10px] uppercase font-mono text-[#85887C]">Daylight Simulation</span>
                <span className="text-sm font-semibold text-[#08090B]">840 Lux Peak Solar</span>
                <small className="block mt-1 text-[11px] text-[#434341]">South-East Aperture</small>
              </div>
              <div className="p-3.5 rounded-xl bg-[#08090B] text-white shadow-sm" data-in="true">
                <span className="block text-[10px] uppercase font-mono text-[#BDB9A7]">Point Cloud Density</span>
                <span className="text-sm font-semibold text-white">4.8M Vertices</span>
                <small className="block mt-1 text-[11px] text-[#D7CFC0]">±1.2mm Tolerance</small>
              </div>
            </div>

            {/* Simulated interactive room blueprint preview */}
            <div className="relative h-44 rounded-xl border border-dashed border-[#85887C]/30 bg-white/60 p-4 flex items-center justify-center overflow-hidden my-auto" data-in="true">
              <svg className="w-full h-full opacity-80" viewBox="0 0 400 160" fill="none">
                <rect x="20" y="20" width="360" height="120" rx="8" stroke="#85887C" strokeWidth="1.5" strokeDasharray="4 4" />
                <line x1="140" y1="20" x2="140" y2="140" stroke="#85887C" strokeWidth="1" strokeOpacity="0.4" />
                <line x1="280" y1="20" x2="280" y2="140" stroke="#85887C" strokeWidth="1" strokeOpacity="0.4" />
                <circle cx="80" cy="80" r="28" fill="#85887C" fillOpacity="0.08" stroke="#85887C" strokeWidth="1" />
                <circle cx="210" cy="80" r="36" fill="#85887C" fillOpacity="0.12" stroke="#85887C" strokeWidth="1.5" />
                <rect x="295" y="40" width="60" height="80" rx="4" fill="#08090B" fillOpacity="0.06" stroke="#08090B" strokeWidth="1" />
                <text x="35" y="42" fill="#85887C" fontSize="10" fontFamily="monospace">LIVING ROOM 32m²</text>
                <text x="155" y="42" fill="#85887C" fontSize="10" fontFamily="monospace">DINING ZONE 18m²</text>
                <text x="298" y="32" fill="#85887C" fontSize="9" fontFamily="monospace">TERRACE</text>
              </svg>
              <div className="absolute left-[54%] top-[52%] px-2.5 py-1 rounded-full bg-[#08090B] text-white text-[10px] font-mono shadow-lg flex items-center gap-1.5" data-in="drop">
                <span className="w-1.5 h-1.5 rounded-full bg-[#85887C] animate-ping" />
                <span>Primary Seating Centerpoint</span>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "ft-tab-2",
      number: "02",
      title: "Generative Moodboards & Style Harmonies",
      description:
        "Curate tactile design languages tailored to your home. Our architects pair Venetian micro-cement, seasoned Burma teak, and fluted glass for lasting coastal and tropical durability.",
      media: (
        <div className="vs-feature-tabs-m">
          <header className="flex items-center gap-3 px-5 py-4 border-b border-[#434341]/10 bg-[#FAF8F5]">
            <span className="font-semibold text-xs tracking-wider uppercase text-[#08090B]">
              Phase 02 · Style Synthesis
            </span>
            <span className="text-xs text-[#85887C] font-mono">Warm Brutalism & Japandi</span>
            <span className="ml-auto flex items-center gap-2">
              <span className="vs-feature-tabs-chip" data-in="true">
                98.8% Palette Match
              </span>
            </span>
          </header>
          <div className="relative p-6 flex flex-col justify-between h-[calc(100%-54px)] bg-[#FAF8F5]">
            <div className="grid grid-cols-4 gap-3" data-in="true">
              <div className="group rounded-xl overflow-hidden border border-[#434341]/10 bg-white p-2 text-center">
                <div className="h-16 rounded-lg bg-[#D7CFC0] mb-2 flex items-center justify-center font-mono text-[10px] text-[#434341]">
                  Linen Beige
                </div>
                <span className="text-xs font-medium text-[#08090B]">Roman Plaster</span>
              </div>
              <div className="group rounded-xl overflow-hidden border border-[#434341]/10 bg-white p-2 text-center">
                <div className="h-16 rounded-lg bg-[#85887C] mb-2 flex items-center justify-center font-mono text-[10px] text-white">
                  Turtle Bay
                </div>
                <span className="text-xs font-medium text-[#08090B]">Sage Fluted Wall</span>
              </div>
              <div className="group rounded-xl overflow-hidden border border-[#434341]/10 bg-white p-2 text-center">
                <div className="h-16 rounded-lg bg-[#434341] mb-2 flex items-center justify-center font-mono text-[10px] text-white">
                  Vulcan
                </div>
                <span className="text-xs font-medium text-[#08090B]">Charcoal Steel</span>
              </div>
              <div className="group rounded-xl overflow-hidden border border-[#434341]/10 bg-white p-2 text-center">
                <div className="h-16 rounded-lg bg-[#08090B] mb-2 flex items-center justify-center font-mono text-[10px] text-[#BDB9A7]">
                  Raven
                </div>
                <span className="text-xs font-medium text-[#08090B]">Smoked Oak</span>
              </div>
            </div>

            {/* Aesthetic balance graph */}
            <div className="vs-feature-tabs-chart my-auto bg-white rounded-xl border border-[#434341]/10 p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-medium text-[#08090B]">Material Longevity & Acoustic Absorption</span>
                <span className="text-[11px] font-mono text-[#85887C]">Target: High Acoustic Dampening</span>
              </div>
              <svg viewBox="0 0 380 90" className="w-full h-20 overflow-visible">
                <line x1="0" y1="20" x2="380" y2="20" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="0" y1="50" x2="380" y2="50" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="0" y1="80" x2="380" y2="80" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="3 3" />
                <path d="M 10 70 Q 100 15, 200 45 T 370 25" fill="none" stroke="#85887C" strokeWidth="3" strokeLinecap="round" data-draw="true" />
                <circle cx="200" cy="45" r="4" fill="#FFFFFF" stroke="#85887C" strokeWidth="2.5" />
                <circle cx="370" cy="25" r="4" fill="#FFFFFF" stroke="#85887C" strokeWidth="2.5" />
              </svg>
            </div>

            <div className="flex items-center justify-between text-xs font-mono text-[#434341] pt-1" data-in="true">
              <span>● Material Harmony Score: 9.8/10</span>
              <span>100% Sustainable Wood Chain of Custody</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "ft-tab-3",
      number: "03",
      title: "Precision BIM Detailing & Material BOQ",
      description:
        "Every finish, bespoke joinery piece, and lighting fixture maps directly into an itemized Bill of Quantities with wholesale trade pricing and certified inventory.",
      media: (
        <div className="vs-feature-tabs-m">
          <header className="flex items-center gap-3 px-5 py-4 border-b border-[#434341]/10 bg-[#FAF8F5]">
            <span className="font-semibold text-xs tracking-wider uppercase text-[#08090B]">
              Phase 03 · Procurement BOQ
            </span>
            <span className="text-xs text-[#85887C] font-mono">14 Suppliers Linked</span>
            <span className="ml-auto flex items-center gap-2">
              <span className="vs-feature-tabs-chip" data-in="true">
                Wholesale Trade Rates -24%
              </span>
            </span>
          </header>
          <div className="relative p-6 flex flex-col justify-between h-[calc(100%-54px)] bg-[#FAF8F5]">
            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-white border border-[#434341]/10 shadow-sm flex items-center justify-between" data-in="true">
                <div>
                  <h4 className="text-xs font-semibold text-[#08090B]">Custom Fluted Walnut Media Credenza</h4>
                  <p className="text-[11px] text-[#434341]">Milano Joinery Workshop · Bespoke 3.2m</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-[#08090B]">$4,850</span>
                  <span className="block text-[10px] text-[#85887C] font-mono">Stock Ready · 3 wks</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border border-[#434341]/10 shadow-sm flex items-center justify-between" data-in="true">
                <div>
                  <h4 className="text-xs font-semibold text-[#08090B]">Navona Travertine Slab Flooring</h4>
                  <p className="text-[11px] text-[#434341]">Tivoli Quarries Italy · Honed Finish</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-[#08090B]">$11,200</span>
                  <span className="block text-[10px] text-[#85887C] font-mono">Batch 14 Reserved</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border border-[#434341]/10 shadow-sm flex items-center justify-between" data-in="true">
                <div>
                  <h4 className="text-xs font-semibold text-[#08090B]">Flos 2097 Chandelier & Architectural Spots</h4>
                  <p className="text-[11px] text-[#434341]">DALI Smart Dimming 2700K Warm White</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-[#08090B]">$3,420</span>
                  <span className="block text-[10px] text-[#85887C] font-mono">Verified Lead Time</span>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-[#08090B] text-white flex items-center justify-between shadow-lg" data-in="drop">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-medium">BIM CAD & Specification Dossier Ready</span>
              </div>
              <span className="text-[11px] font-mono text-[#BDB9A7]">Export PDF / IFC ↗</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "ft-tab-4",
      number: "04",
      title: "Turnkey Site Execution & White-Glove Handover",
      description:
        "Licensed master contractors execute to the millimeter. Daily 360° photographic streams, milestone digital sign-offs, and guaranteed fixed-fee completion.",
      media: (
        <div className="vs-feature-tabs-m">
          <header className="flex items-center gap-3 px-5 py-4 border-b border-[#434341]/10 bg-[#FAF8F5]">
            <span className="font-semibold text-xs tracking-wider uppercase text-[#08090B]">
              Phase 04 · Site Log & Handover
            </span>
            <span className="text-xs text-[#85887C] font-mono">Milestone 04 of 04</span>
            <span className="ml-auto flex items-center gap-2">
              <span className="vs-feature-tabs-chip" data-in="true">
                100% On-Schedule
              </span>
            </span>
          </header>
          <div className="relative p-6 flex flex-col justify-between h-[calc(100%-54px)] bg-[#FAF8F5]">
            <div className="vs-feature-tabs-doc">
              <h4 className="text-base font-bold text-[#08090B]">Live Construction Telemetry</h4>
              <p className="text-xs text-[#434341] leading-relaxed">
                Supervised by licensed architectural site director. Every mechanical, electrical, and joinery fixture inspected against CAD tolerances.
              </p>
              <ul className="text-xs space-y-1.5 text-[#08090B] font-medium pt-1">
                <li className="flex items-center gap-2 text-emerald-700">
                  <span>✓</span> <span>Acoustic sub-floor and travertine slabs installed & sealed</span>
                </li>
                <li className="flex items-center gap-2 text-emerald-700">
                  <span>✓</span> <span>Concealed HVAC vents and Lutron automation tested</span>
                </li>
                <li className="flex items-center gap-2 text-[#85887C]">
                  <span>●</span> <span>Final millwork joinery alignment & styling walkthrough</span>
                  <span className="vs-feature-tabs-caret" />
                </li>
              </ul>
            </div>

            <div className="mt-4 p-3.5 rounded-xl border border-[#434341]/15 bg-white flex items-center justify-between" data-in="true">
              <div>
                <span className="block text-[10px] uppercase font-mono text-[#85887C]">Client Guarantee</span>
                <span className="text-xs font-semibold text-[#08090B]">10-Year Structural & Finish Warranty</span>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#08090B] text-white text-[11px] font-medium">
                Move-In Ready
              </span>
            </div>
          </div>
        </div>
      ),
    },
  ];

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");

    const tabsList = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const panels = tabsList.map((t) => {
      const controlsId = t.getAttribute("aria-controls");
      return controlsId ? document.getElementById(controlsId) : null;
    });
    const bars = tabsList.map((t) => t.querySelector<HTMLElement>(".vs-feature-tabs-bar i"));
    const stage = root.querySelector<HTMLElement>(".vs-feature-tabs-stage");

    let cur = Math.max(
      0,
      tabsList.findIndex((t) => t.getAttribute("aria-selected") === "true")
    );
    let t = 0;
    let raf = 0;
    let last = 0;
    let hover = false;
    let focus = false;
    let visible = true;

    const getInterval = () => Number(root.dataset.interval) || interval;
    const isAuto = () => root.dataset.autoplay !== "false" && !reduce.matches;
    const isHeld = () => hover || focus;

    const enter = (p: HTMLElement | null) => {
      if (!p) return;
      p.querySelectorAll<HTMLElement>("[data-in]").forEach((el, i) => {
        const drop = el.dataset.in === "drop";
        el.animate(
          drop
            ? [
                {
                  opacity: 0,
                  transform: `${
                    getComputedStyle(el).transform === "none" ? "" : getComputedStyle(el).transform
                  } translateY(-14px) scale(1.06)`.trim(),
                },
                { opacity: 1 },
              ]
            : [
                { opacity: 0, transform: "translateY(10px)", filter: "blur(3px)" },
                { opacity: 1, transform: "none", filter: "blur(0)" },
              ],
          {
            duration: drop ? 620 : 560,
            delay: drop ? 520 : 140 + i * 55,
            easing: drop ? "cubic-bezier(.16,1,.3,1)" : "cubic-bezier(.16,1,.3,1)",
            fill: "backwards",
          }
        );
      });

      p.querySelectorAll<SVGGeometryElement>("[data-draw]").forEach((el) => {
        const len = el.getTotalLength ? el.getTotalLength() : 600;
        el.animate(
          [
            { strokeDasharray: `${len} ${len}`, strokeDashoffset: len },
            { strokeDasharray: `${len} ${len}`, strokeDashoffset: 0 },
          ],
          {
            duration: 1200,
            delay: 180,
            easing: "cubic-bezier(.45,0,.2,1)",
            fill: "backwards",
          }
        );
      });
    };

    const select = (i: number, { user = false, focusTab = false } = {}) => {
      i = (i + tabsList.length) % tabsList.length;
      if (i === cur) {
        if (user) t = 0;
        return;
      }
      const from = panels[cur];
      const to = panels[i];
      const dir = i > cur ? 1 : -1;

      tabsList[cur]?.setAttribute("aria-selected", "false");
      if (tabsList[cur]) tabsList[cur]!.tabIndex = -1;
      if (bars[cur]) bars[cur]!.style.transform = "scaleX(0)";

      tabsList[i]?.setAttribute("aria-selected", "true");
      if (tabsList[i]) {
        tabsList[i]!.tabIndex = 0;
        if (focusTab) tabsList[i]!.focus();
      }

      cur = i;
      t = 0;

      if (from) from.getAnimations().forEach((a) => a.cancel());
      if (to) {
        to.getAnimations().forEach((a) => a.cancel());
        to.classList.add("is-on");
      }

      if (reduce.matches) {
        if (to) to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
        if (from) {
          from.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250 }).onfinish = () =>
            from.classList.remove("is-on");
        }
      } else {
        if (from) {
          from.style.zIndex = "0";
          from.animate(
            [
              { opacity: 1, transform: "none", filter: "blur(0)" },
              { opacity: 0, transform: `translateY(${-16 * dir}px) scale(.965)`, filter: "blur(6px)" },
            ],
            { duration: 420, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" }
          ).onfinish = () => {
            if (cur !== panels.indexOf(from)) from.classList.remove("is-on");
            from.getAnimations().forEach((a) => a.cancel());
          };
        }

        if (to) {
          to.style.zIndex = "1";
          to.animate(
            [
              { opacity: 0, transform: `translateY(${28 * dir}px) scale(1.015)`, filter: "blur(8px)" },
              { opacity: 1, transform: "none", filter: "blur(0)" },
            ],
            { duration: 760, delay: 90, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }
          );
          enter(to);
        }
      }

      root.dispatchEvent(
        new CustomEvent("vs-feature-tabs:change", { bubbles: true, detail: { index: i } })
      );
      wake();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      root.classList.toggle("is-held", isHeld() && isAuto());
      if (isAuto() && !isHeld()) {
        t += dt * 1000;
        if (t >= getInterval()) select(cur + 1);
      }
      if (bars[cur]) {
        bars[cur]!.style.transform = `scaleX(${
          isAuto() ? Math.min(1, t / getInterval()).toFixed(4) : 1
        })`;
      }
      raf = visible && isAuto() ? requestAnimationFrame(tick) : 0;
    };

    const wake = () => {
      if (!raf && visible) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const handleTabClick = (i: number) => select(i, { user: true });
    tabsList.forEach((tab, i) => tab.addEventListener("click", () => handleTabClick(i)));

    const tablist = root.querySelector('[role="tablist"]');
    const handleKeydown = (e: KeyboardEvent) => {
      const keyMap: Record<string, number> = {
        ArrowDown: 1,
        ArrowRight: 1,
        ArrowUp: -1,
        ArrowLeft: -1,
      };
      const step = keyMap[e.key];
      if (step !== undefined) {
        e.preventDefault();
        select(cur + step, { user: true, focusTab: true });
      }
      if (e.key === "Home") {
        e.preventDefault();
        select(0, { user: true, focusTab: true });
      }
      if (e.key === "End") {
        e.preventDefault();
        select(tabsList.length - 1, { user: true, focusTab: true });
      }
    };
    tablist?.addEventListener("keydown", handleKeydown as EventListener);

    const handlePointerEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && fine.matches) hover = true;
    };
    const handlePointerLeave = () => {
      hover = false;
    };
    const handleFocusIn = () => {
      focus = true;
    };
    const handleFocusOut = (e: FocusEvent) => {
      if (!root.contains(e.relatedTarget as Node)) focus = false;
    };

    root.addEventListener("pointerenter", handlePointerEnter as EventListener);
    root.addEventListener("pointerleave", handlePointerLeave);
    root.addEventListener("focusin", handleFocusIn);
    root.addEventListener("focusout", handleFocusOut as EventListener);

    // Touch swipe handling
    let sx: [number, number] | null = null;
    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") sx = [e.clientX, e.clientY];
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (!sx) return;
      const dx = e.clientX - sx[0];
      const dy = e.clientY - sx[1];
      sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        select(cur + (dx < 0 ? 1 : -1), { user: true });
      }
    };
    const handlePointerCancel = () => {
      sx = null;
    };

    if (stage) {
      stage.addEventListener("pointerdown", handlePointerDown as EventListener);
      stage.addEventListener("pointerup", handlePointerUp as EventListener);
      stage.addEventListener("pointercancel", handlePointerCancel);
    }

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false;
      wake();
    });
    io.observe(root);

    // Initial activation
    panels.forEach((p, i) => {
      if (p) p.classList.toggle("is-on", i === cur);
    });
    if (panels[cur]) enter(panels[cur]);
    wake();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      tablist?.removeEventListener("keydown", handleKeydown as EventListener);
      root.removeEventListener("pointerenter", handlePointerEnter as EventListener);
      root.removeEventListener("pointerleave", handlePointerLeave);
      root.removeEventListener("focusin", handleFocusIn);
      root.removeEventListener("focusout", handleFocusOut as EventListener);
      if (stage) {
        stage.removeEventListener("pointerdown", handlePointerDown as EventListener);
        stage.removeEventListener("pointerup", handlePointerUp as EventListener);
        stage.removeEventListener("pointercancel", handlePointerCancel);
      }
    };
  }, [interval]);

  return (
    <div
      ref={rootRef}
      className={cn("vs-feature-tabs", className)}
      data-interval={interval}
      data-autoplay={autoplay ? "true" : "false"}
      style={
        {
          "--vs-feature-tabs-accent": "#85887C",
          "--vs-feature-tabs-accent-ink": "#08090B",
          "--vs-feature-tabs-ink": "#08090B",
          "--vs-feature-tabs-muted": "rgba(67, 67, 65, 0.65)",
          "--vs-feature-tabs-line": "rgba(67, 67, 65, 0.15)",
          "--vs-feature-tabs-media": "#FFFFFF",
          "--vs-feature-tabs-radius": "22px",
        } as React.CSSProperties
      }
    >
      {/* Tab Navigation List */}
      <div
        className="vs-feature-tabs-list"
        role="tablist"
        aria-label="How we work process tour"
        aria-orientation="vertical"
      >
        {items.map((tab, idx) => {
          const isSelected = idx === 0;
          return (
            <button
              key={tab.id}
              className="vs-feature-tabs-tab"
              role="tab"
              type="button"
              id={`vs-tab-${tab.id}`}
              aria-controls={`vs-panel-${tab.id}`}
              aria-selected={isSelected ? "true" : "false"}
              tabIndex={isSelected ? 0 : -1}
            >
              <span className="vs-feature-tabs-title">
                <small>{tab.number}</small>
                {tab.title}
              </span>
              <span className="vs-feature-tabs-desc">
                <span>{tab.description}</span>
              </span>
              <span className="vs-feature-tabs-bar" aria-hidden="true">
                <i />
              </span>
            </button>
          );
        })}
      </div>

      {/* Media Stage Panels */}
      <div className="vs-feature-tabs-stage">
        {items.map((tab, idx) => (
          <div
            key={tab.id}
            className={cn("vs-feature-tabs-panel w-full h-full", idx === 0 && "is-on")}
            role="tabpanel"
            id={`vs-panel-${tab.id}`}
            aria-labelledby={`vs-tab-${tab.id}`}
          >
            {tab.media}
          </div>
        ))}
      </div>
    </div>
  );
}
export default FeatureTabs;
