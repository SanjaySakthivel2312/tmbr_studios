"use client";

import React, { useState, type CSSProperties } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { atelierPins, cityOf, type AtelierPin } from "@/lib/atelier-pins";

/**
 * Our Reach, sketched in the studio notebook: the peninsula's coastline in
 * pencil, a pin for every home, dashed routes out from the Coimbatore atelier
 * and a taped photo of whichever home is pointed at. Only the coast is drawn
 * (the sketch fades out to the north), with an arrow off the page for Delhi.
 *
 * Every drawn part carries a class (rs-coast, rs-route, rs-pin...) so the
 * About notebook can draw it in on scroll. Styles: about-notebook.css.
 */

/* Equirectangular, squeezed by cos(15°) so the peninsula keeps its shape. */
const LNG0 = 71.6;
const LAT0 = 22.4;
const KX = 29;
const KY = 30;
const VB_W = 480;
const VB_H = 500;
const at = (lng: number, lat: number): [number, number] => [(lng - LNG0) * KX, (LAT0 - lat) * KY];

/** Peninsular coastline, Gulf of Khambhat round Kanyakumari to Odisha. [lng, lat] */
const COAST: [number, number][] = [
  [72.62, 22.3], [72.8, 21.7], [72.85, 21.1], [72.88, 20.4], [72.75, 19.7], [72.82, 19.0],
  [72.98, 18.4], [73.2, 17.6], [73.3, 17.0], [73.55, 16.25], [73.8, 15.5], [74.1, 14.85],
  [74.45, 14.05], [74.7, 13.35], [74.85, 12.85], [75.1, 12.3], [75.4, 11.8], [75.78, 11.25],
  [76.0, 10.6], [76.25, 9.95], [76.4, 9.4], [76.6, 8.85], [76.95, 8.45], [77.3, 8.2],
  [77.55, 8.08], [77.95, 8.35], [78.15, 8.8], [78.45, 9.1], [79.0, 9.25], [79.3, 9.3],
  [79.05, 9.6], [79.3, 10.1], [79.85, 10.3], [79.85, 10.8], [79.8, 11.4], [79.85, 11.75],
  [79.95, 12.2], [80.2, 12.65], [80.3, 13.1], [80.3, 13.6], [80.15, 14.4], [80.1, 15.0],
  [80.25, 15.55], [80.65, 15.85], [81.15, 16.3], [81.75, 16.35], [82.25, 16.7], [82.7, 17.2],
  [83.3, 17.7], [83.95, 18.2], [84.55, 18.85], [85.1, 19.35], [85.85, 19.8], [86.4, 20.2],
  [86.8, 20.7], [86.95, 21.3], [87.4, 21.6], [87.9, 21.75],
];

const LANKA: [number, number][] = [
  [80.0, 9.83], [80.3, 9.75], [80.85, 9.05], [81.23, 8.57], [81.7, 7.7], [81.85, 7.0],
  [81.65, 6.4], [81.1, 6.1], [80.6, 5.95], [80.1, 6.3], [79.88, 6.95], [79.82, 7.7],
  [79.85, 8.4], [79.95, 9.1],
];

/** A smooth line through the points (Catmull-Rom as cubic Béziers), like a steady hand. */
function smooth(points: [number, number][], closed = false) {
  const p = points.map(([lng, lat]) => at(lng, lat));
  const n = p.length;
  const get = (i: number) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const [p0, p1, p2, p3] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return closed ? `${d} Z` : d;
}

const COAST_D = smooth(COAST);
/* The land, closed along the top edge (the mask fades it out there). */
const LAND_D = `${COAST_D} L${at(87.9, LAT0 + 1)[0]} -30 L${at(72.62, LAT0 + 1)[0]} -30 Z`;
const LANKA_D = smooth(LANKA, true);

/** Where a pin's handwritten label sits: to the right by default. */
const LABELS: Record<string, { side: "left" | "right"; dy?: number; note?: string }> = {
  "in-coimbatore": { side: "right", dy: 2 },
  "in-nilgiris": { side: "left", dy: -10 },
  "in-chennai": { side: "right" },
  "in-madurai": { side: "right", dy: 16 },
  "in-bengaluru": { side: "left", dy: -4 },
  "in-kochi": { side: "left", dy: 8 },
  "in-mumbai": { side: "right" },
  "in-hyderabad": { side: "right" },
};

/** Off the top of the page: the arrow's foot. */
const NORTH_X = at(77.21, 0)[0];
const NORTH_Y = 26;

const arc = ([x1, y1]: [number, number], [x2, y2]: [number, number]) => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dist = Math.hypot(x2 - x1, y2 - y1);
  // Bow each route sideways a little, as a hand-drawn line would.
  const nx = -(y2 - y1) / (dist || 1);
  const ny = (x2 - x1) / (dist || 1);
  const bow = Math.min(dist * 0.18, 40);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${(mx + nx * bow).toFixed(1)} ${(my + ny * bow).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
};

const pct = ([x, y]: [number, number]): CSSProperties => ({
  left: `${(x / VB_W) * 100}%`,
  top: `${(y / VB_H) * 100}%`,
});

export function ReachSketch({ pins = atelierPins, className }: { pins?: AtelierPin[]; className?: string }) {
  const hub = pins[0];
  const [activeId, setActiveId] = useState(hub?.id ?? "");
  const active = pins.find((p) => p.id === activeId) ?? hub;
  const onMap = pins.filter((p) => LABELS[p.id]);
  const offMap = pins.filter((p) => !LABELS[p.id]);
  const hubAt = hub ? at(hub.lng, hub.lat) : ([0, 0] as [number, number]);
  const routes = [
    ...onMap.filter((p) => p.id !== hub?.id).map((p) => ({ id: p.id, d: arc(hubAt, at(p.lng, p.lat)) })),
    ...(offMap.length ? [{ id: "north", d: arc(hubAt, [NORTH_X, NORTH_Y + 14]) }] : []),
  ];

  return (
    <div className={cn("rs", className)}>
      <div className="rs-map" style={{ aspectRatio: `${VB_W} / ${VB_H}` }}>
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="rs-svg" aria-hidden="true">
          <defs>
            {/* A soft pencil wobble on every line. */}
            <filter id="rs-pencil" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="grain" />
              <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.2" />
            </filter>
            <pattern id="rs-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
              <line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeWidth="1" />
            </pattern>
            <linearGradient id="rs-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.2" stopColor="#fff" stopOpacity="1" />
            </linearGradient>
            <mask id="rs-north">
              <rect x="0" y="-40" width={VB_W} height={VB_H + 40} fill="url(#rs-fade)" />
            </mask>
          </defs>

          <g mask="url(#rs-north)">
            <path className="rs-land" d={LAND_D} fill="url(#rs-hatch)" />
            <path className="rs-coast" d={COAST_D} pathLength={1} filter="url(#rs-pencil)" />
          </g>
          <path className="rs-land" d={LANKA_D} fill="url(#rs-hatch)" />
          <path className="rs-coast" d={LANKA_D} pathLength={1} filter="url(#rs-pencil)" />

          <text className="rs-sea" x="20" y="478" transform="rotate(-80 20 478)">
            Arabian Sea
          </text>
          <text className="rs-sea" x="292" y="336" transform="rotate(-10 292 336)">
            Bay of Bengal
          </text>

          {/* Routes out from the atelier: dashed lines, each drawn in through
              a mask (a dash pattern can't also be drawn by its own offset). */}
          {routes.map((r) => (
            <g key={r.id}>
              <mask id={`rs-m-${r.id}`} maskUnits="userSpaceOnUse" x="-20" y="-40" width={VB_W + 40} height={VB_H + 80}>
                <path className="rs-route-reveal" d={r.d} pathLength={1} />
              </mask>
              <path
                className={cn("rs-route", r.id === activeId && "is-active")}
                d={r.d}
                mask={`url(#rs-m-${r.id})`}
              />
            </g>
          ))}
          {offMap.length > 0 && (
            <path className="rs-arrow" d={`M${NORTH_X - 7} ${NORTH_Y + 8} L${NORTH_X} ${NORTH_Y} L${NORTH_X + 7} ${NORTH_Y + 8}`} />
          )}

          {/* Handwritten labels */}
          {onMap.map((p) => {
            const [x, y] = at(p.lng, p.lat);
            const label = LABELS[p.id];
            const left = label.side === "left";
            return (
              <g key={p.id} className="rs-label">
                <text
                  x={x + (left ? -11 : 11)}
                  y={y + 8 + (label.dy ?? 0)}
                  textAnchor={left ? "end" : "start"}
                  className={cn("rs-city", p.id === activeId && "is-active")}
                >
                  {cityOf(p)}
                </text>
                {label.note && (
                  <text x={x + (left ? -11 : 11)} y={y + 24 + (label.dy ?? 0)} textAnchor={left ? "end" : "start"} className="rs-city-note">
                    {label.note}
                  </text>
                )}
              </g>
            );
          })}
          {offMap.length > 0 && (
            <text x={NORTH_X + 12} y={NORTH_Y + 4} className="rs-label rs-city">
              {offMap.map(cityOf).join(", ")} ↑
            </text>
          )}
        </svg>

        {/* Pins: real buttons, so each home can be pointed at or tabbed to. */}
        {onMap.map((p) => {
          const isHub = p.id === hub?.id;
          return (
            <button
              key={p.id}
              type="button"
              className={cn("rs-pin", isHub && "is-hub", p.id === activeId && "is-active")}
              style={pct(at(p.lng, p.lat))}
              onMouseEnter={() => setActiveId(p.id)}
              onFocus={() => setActiveId(p.id)}
              onClick={() => setActiveId(p.id)}
              aria-label={`${p.name}, ${p.city}`}
              aria-pressed={p.id === activeId}
            >
              <span aria-hidden="true">{isHub ? "★" : ""}</span>
            </button>
          );
        })}
        {offMap.map((p) => (
          <button
            key={p.id}
            type="button"
            className={cn("rs-pin rs-pin-north", p.id === activeId && "is-active")}
            style={pct([NORTH_X, NORTH_Y])}
            onMouseEnter={() => setActiveId(p.id)}
            onFocus={() => setActiveId(p.id)}
            onClick={() => setActiveId(p.id)}
            aria-label={`${p.name}, ${p.city}`}
            aria-pressed={p.id === activeId}
          />
        ))}

        <div className="rs-polaroid-slot" aria-live="polite">
        {active && (
          <figure className="rs-polaroid" key={active.id}>
            <span className="rs-tape" aria-hidden="true" />
            <span className="rs-photo">
              <Image
                src={active.image}
                alt={active.name}
                fill
                sizes="180px"
                className="object-cover"
                style={active.focus ? { objectPosition: active.focus } : undefined}
              />
            </span>
            <figcaption>
              <span className="rs-polaroid-name">{active.name}</span>
              <span className="rs-polaroid-meta">
                {cityOf(active)} · {active.sqft} · {active.year}
              </span>
            </figcaption>
          </figure>
        )}
        </div>
      </div>

      <p className="rs-legend">
        <span>★ the atelier</span>
        <span>● a home we&apos;ve made</span>
        <span>- - - our routes</span>
      </p>
    </div>
  );
}

export default ReachSketch;
