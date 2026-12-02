"use client";

import React, { useMemo, useState } from "react";
import { MapPin, ArrowUpRight, Ruler, CalendarCheck2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { LAND_DOTS_PATH } from "./strippled-map-data";
import { palette } from "@/lib/palette";

export type StippledMapRegion =
  | "Tamil Nadu"
  | "Karnataka"
  | "Kerala"
  | "Pan-India";

export interface StippledMapPin {
  id: string;
  name: string;
  city: string;
  region: StippledMapRegion;
  lat: number;
  lng: number;
  project: string;
  year: string;
  sqft: string;
  image: string;
}

interface StippledMapProps {
  pins?: StippledMapPin[];
  className?: string;
}

const DEFAULT_PINS: StippledMapPin[] = [
  { id: "in-coimbatore", name: "Race Course Flagship Atelier", city: "Coimbatore, Tamil Nadu", region: "Tamil Nadu", lat: 11.02, lng: 76.96, project: "Bespoke Teak Villa & Decors", year: "2026", sqft: "4,800 sq ft", image: "/decors/teak-slat-atelier-lounge.jpg" },
  { id: "in-chennai", name: "Boat Club Coastal Penthouse", city: "Chennai, Tamil Nadu", region: "Tamil Nadu", lat: 13.08, lng: 80.27, project: "Modern Dravidian Haven", year: "2026", sqft: "4,200 sq ft", image: "/decors/luxury-master-teak-bed.jpg" },
  { id: "in-nilgiris", name: "Nilgiris Tea Country Manor", city: "Coonoor, Tamil Nadu", region: "Tamil Nadu", lat: 11.35, lng: 76.79, project: "Highland Retreat & Stone Hearth", year: "2026", sqft: "5,100 sq ft", image: "/decors/mythical-yali-temple-sculpture.jpg" },
  { id: "in-madurai", name: "Temple City Brass Bungalow", city: "Madurai, Tamil Nadu", region: "Tamil Nadu", lat: 9.92, lng: 78.12, project: "Chettinad Pillar Residence", year: "2025", sqft: "4,100 sq ft", image: "/decors/seven-horses-surya-relief.jpg" },
  { id: "in-bengaluru", name: "Indiranagar Courtyard Estate", city: "Bengaluru, Karnataka", region: "Karnataka", lat: 12.97, lng: 77.59, project: "Courtyard Living & Decor", year: "2026", sqft: "5,400 sq ft", image: "/decors/teak-woven-living-suite.jpg" },
  { id: "in-kochi", name: "Malabar Heritage Waterfront", city: "Kochi, Kerala", region: "Kerala", lat: 9.93, lng: 76.27, project: "Heritage Rosewood Mansion", year: "2025", sqft: "3,600 sq ft", image: "/decors/mirrored-elephant-pair-panels.jpg" },
  { id: "in-mumbai", name: "Bandra Seafront Penthouse", city: "Mumbai, Maharashtra", region: "Pan-India", lat: 19.08, lng: 72.88, project: "Artisanal Decor Pavilion", year: "2026", sqft: "4,900 sq ft", image: "/decors/chettinad-ganesha-mandala-panel.jpg" },
  { id: "in-hyderabad", name: "Jubilee Hills Manor", city: "Hyderabad, Telangana", region: "Pan-India", lat: 17.38, lng: 78.48, project: "Carved Teak & Brass Haven", year: "2026", sqft: "6,200 sq ft", image: "/decors/chettinad-teak-diwan-bench.jpg" },
  { id: "in-delhi", name: "Lutyens Heritage Residence", city: "New Delhi, NCR", region: "Pan-India", lat: 28.61, lng: 77.21, project: "Bespoke Classical Living", year: "2025", sqft: "7,400 sq ft", image: "/decors/royal-carved-teak-bed.jpg" },
];

const REGIONS = ["All", "Tamil Nadu", "Karnataka", "Kerala", "Pan-India"] as const;

// Map viewport: equirectangular 1000 x 500 world, cropped to lat 84N .. 58S
const VB_W = 1000;
const VB_H = 430;
const project = (lng: number, lat: number): [number, number] => [
  ((lng + 180) / 360) * VB_W,
  ((90 - lat) / 180) * 500,
];

// Curved connection between two projected points (arcs bow upward)
const arc = ([x1, y1]: [number, number], [x2, y2]: [number, number]) => {
  const mx = (x1 + x2) / 2;
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const my = (y1 + y2) / 2 - Math.min(dist * 0.28, 90);
  return `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
};

export function StippledMap({ pins = DEFAULT_PINS, className }: StippledMapProps) {
  const [activeRegion, setActiveRegion] = useState<string>("All");
  const [selectedId, setActiveId] = useState<string>(pins[0]?.id ?? "");

  const filteredPins = useMemo(
    () => (activeRegion === "All" ? pins : pins.filter((p) => p.region === activeRegion)),
    [pins, activeRegion]
  );

  // Keep the selection valid when the filter changes
  const activeId = filteredPins.some((p) => p.id === selectedId)
    ? selectedId
    : (filteredPins[0]?.id ?? "");

  const activePin = pins.find((p) => p.id === activeId) ?? filteredPins[0];
  const hub = pins[0];
  const countries = new Set(pins.map((p) => p.city.split(",").pop()!.trim())).size;
  const regionCount = new Set(pins.map((p) => p.region)).size;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-3xl border border-brass/25 bg-cream shadow-xl",
        className
      )}
    >
      <style>{`
        @keyframes hf-dash { to { stroke-dashoffset: -28; } }
        @keyframes hf-ring { 0% { transform: scale(.4); opacity: .7; } 100% { transform: scale(2.6); opacity: 0; } }
      `}</style>

      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-brass/20 px-5 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-terracotta/60" />
            <span className="relative inline-flex size-2.5 rounded-full bg-terracotta" />
          </span>
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-ink">
              Global Atelier Network
            </p>
            <p className="font-mono text-[11px] text-umber">
              {pins.length} projects · {countries} countries · {regionCount} regions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:pb-0">
          {REGIONS.map((reg) => (
            <button
              key={reg}
              type="button"
              onClick={() => setActiveRegion(reg)}
              className={cn(
                "cursor-pointer whitespace-nowrap rounded-full border px-3.5 py-1.5 font-mono text-[11px] transition-all",
                activeRegion === reg
                  ? "border-teak bg-teak font-semibold text-ivory"
                  : "border-brass/30 bg-transparent text-umber hover:border-teak/60 hover:text-ink"
              )}
            >
              {reg}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px]">
        {/* Map stage */}
        <div className="relative bg-[radial-gradient(ellipse_at_center,var(--color-cream)_0%,var(--color-ivory)_55%,var(--color-sand)_100%)] p-3 sm:p-6">
          <div className="relative w-full select-none" style={{ aspectRatio: `${VB_W} / ${VB_H}` }}>
            <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="absolute inset-0 size-full" aria-hidden>
              {/* graticule */}
              <g stroke={palette.brass} strokeOpacity="0.14" strokeWidth="0.6" strokeDasharray="2 5">
                {[83.3, 166.7, 250, 333.3].map((y) => (
                  <line key={y} x1="0" x2={VB_W} y1={y} y2={y} />
                ))}
                {[166.7, 333.3, 500, 666.7, 833.3].map((x) => (
                  <line key={x} y1="0" y2={VB_H} x1={x} x2={x} />
                ))}
              </g>
              {/* equator */}
              <line x1="0" x2={VB_W} y1="250" y2="250" stroke={palette.brass} strokeOpacity="0.28" strokeWidth="0.6" />

              {/* real land mask, drawn as round-capped zero-length dashes */}
              <path
                d={LAND_DOTS_PATH}
                fill="none"
                stroke={palette.brass}
                strokeOpacity="0.62"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* connection arcs from the hub */}
              {hub &&
                filteredPins
                  .filter((p) => p.id !== hub.id)
                  .map((p) => (
                    <path
                      key={p.id}
                      d={arc(project(hub.lng, hub.lat), project(p.lng, p.lat))}
                      fill="none"
                      stroke={p.id === activeId ? palette.terracotta : palette.teak}
                      strokeOpacity={p.id === activeId ? 0.9 : 0.28}
                      strokeWidth={p.id === activeId ? 1.4 : 0.9}
                      strokeDasharray="4 3"
                      style={{ animation: "hf-dash 1.6s linear infinite", transition: "stroke-opacity .3s" }}
                    />
                  ))}
            </svg>

            {/* HTML markers so labels stay crisp at every size */}
            {filteredPins.map((pin) => {
              const [x, y] = project(pin.lng, pin.lat);
              const selected = pin.id === activeId;
              return (
                <button
                  key={pin.id}
                  type="button"
                  aria-label={`${pin.name}, ${pin.city}`}
                  onClick={() => setActiveId(pin.id)}
                  onMouseEnter={() => setActiveId(pin.id)}
                  onFocus={() => setActiveId(pin.id)}
                  className="group absolute z-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer outline-none"
                  style={{ left: `${(x / VB_W) * 100}%`, top: `${(y / VB_H) * 100}%` }}
                >
                  {selected && (
                    <span
                      className="absolute left-1/2 top-1/2 -ml-3 -mt-3 size-6 rounded-full border border-terracotta"
                      style={{ animation: "hf-ring 1.8s ease-out infinite" }}
                    />
                  )}
                  <span
                    className={cn(
                      "relative block rounded-full border-2 border-ivory shadow-md transition-all duration-300",
                      selected
                        ? "size-3.5 bg-terracotta sm:size-4"
                        : "size-2.5 bg-teak/80 group-hover:scale-125 sm:size-3"
                    )}
                  />
                  <span
                    className={cn(
                      "pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[9px] tracking-wide transition-all sm:text-[10px]",
                      selected
                        ? "bg-teak text-ivory opacity-100"
                        : "bg-ivory/85 text-umber opacity-0 group-hover:opacity-100 sm:opacity-80"
                    )}
                  >
                    {pin.city.split(",")[0]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* legend */}
          <div className="mt-3 flex items-center gap-4 font-mono text-[10px] text-umber">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-terracotta" /> Completed project
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-px w-5 border-t border-dashed border-teak" /> Studio connection
            </span>
          </div>
        </div>

        {/* Side panel: featured project + list */}
        <aside className="flex flex-col border-t border-brass/20 bg-smoke text-ivory lg:border-l lg:border-t-0">
          {activePin && (
            <div key={activePin.id} className="animate-in fade-in duration-300">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-smoke-soft">
                <img src={activePin.image} alt={activePin.project} className="size-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-smoke via-smoke/10 to-transparent" />
                <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-ivory/90 px-2.5 py-1 font-mono text-[10px] text-ink">
                  <MapPin className="size-3" /> {activePin.city}
                </span>
              </div>
              <div className="space-y-3 px-5 pb-5 pt-4">
                <div>
                  <h4 className="text-base font-semibold leading-snug">{activePin.name}</h4>
                  <p className="mt-0.5 text-xs text-linen/80">{activePin.project}</p>
                </div>
                <div className="flex items-center gap-4 font-mono text-[11px] text-linen/80">
                  <span className="flex items-center gap-1.5">
                    <Ruler className="size-3 text-brass-light" /> {activePin.sqft}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarCheck2 className="size-3 text-brass-light" /> {activePin.year}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="mt-auto border-t border-white/10">
            <ul className="max-h-[188px] divide-y divide-white/5 overflow-y-auto [scrollbar-width:thin]">
              {filteredPins.map((pin) => (
                <li key={pin.id}>
                  <button
                    type="button"
                    onClick={() => setActiveId(pin.id)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-2.5 text-left transition-colors",
                      pin.id === activeId ? "bg-white/10" : "hover:bg-white/5"
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-xs">{pin.city.split(",")[0]}</span>
                      <span className="block truncate font-mono text-[10px] text-brass-light">{pin.region}</span>
                    </span>
                    <ArrowUpRight
                      className={cn("size-3.5 shrink-0", pin.id === activeId ? "text-ivory" : "text-brass-light")}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default StippledMap;