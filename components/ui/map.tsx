"use client";

import React, { createContext, useContext, useState } from "react";
import { cn } from "@/lib/utils";
import type { GeoJSONData } from "@/lib/use-world-data";

interface MapContextValue {
  center: [number, number];
  zoom: number;
  projectToSvg: (lng: number, lat: number) => [number, number];
}

const MapContext = createContext<MapContextValue | null>(null);

export interface MapPin {
  id: string;
  name: string;
  city: string;
  coordinates: [number, number]; // [lng, lat]
  project: string;
  image?: string;
  category: string;
}

export interface MapProps extends React.HTMLAttributes<HTMLDivElement> {
  blank?: boolean;
  center?: [number, number]; // [lng, lat]
  zoom?: number;
  children?: React.ReactNode;
  pins?: MapPin[];
  activePinId?: string;
  onSelectPin?: (pin: MapPin) => void;
}

export function Map({
  blank = true,
  center = [20, 20],
  zoom = 1,
  className,
  children,
  pins,
  activePinId,
  onSelectPin,
  ...props
}: MapProps) {
  const [hoveredPin, setHoveredPin] = useState<MapPin | null>(null);

  // Equirectangular projection mapped to viewBox 0 0 1000 500
  const projectToSvg = (lng: number, lat: number): [number, number] => {
    const x = ((lng + 180) / 360) * 1000;
    const y = ((90 - lat) / 180) * 500;
    return [x, y];
  };

  return (
    <MapContext.Provider value={{ center, zoom, projectToSvg }}>
      <div
        className={cn(
          "relative w-full h-full min-h-[380px] overflow-hidden rounded-2xl bg-neutral-950/80 border border-white/5",
          className
        )}
        {...props}
      >
        <svg
          viewBox="0 0 1000 500"
          className="w-full h-full object-cover filter drop-shadow-lg"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Subtle lat/lng grid lines */}
          <g className="stroke-white/[0.04]" strokeWidth="0.75" strokeDasharray="3 3">
            {[100, 200, 300, 400].map((y) => (
              <line key={`lat-${y}`} x1="0" y1={y} x2="1000" y2={y} />
            ))}
            {[200, 400, 600, 800].map((x) => (
              <line key={`lng-${x}`} x1={x} y1="0" x2={x} y2="500" />
            ))}
          </g>

          {children}

          {/* Interactive location pins */}
          {pins?.map((pin) => {
            const [cx, cy] = projectToSvg(pin.coordinates[0], pin.coordinates[1]);
            const isActive = activePinId === pin.id || hoveredPin?.id === pin.id;

            return (
              <g
                key={pin.id}
                className="cursor-pointer transition-all duration-300"
                onClick={() => onSelectPin?.(pin)}
                onMouseEnter={() => setHoveredPin(pin)}
                onMouseLeave={() => setHoveredPin(null)}
              >
                {/* Pulsing beacon circle */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? "14" : "8"}
                  className={cn(
                    "transition-all duration-300",
                    isActive
                      ? "fill-amber-400/20 stroke-amber-400/60 animate-ping"
                      : "fill-amber-400/10 stroke-amber-400/30"
                  )}
                  strokeWidth="1"
                />
                {/* Main pin dot */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isActive ? "5" : "3.5"}
                  className={cn(
                    "transition-colors duration-200",
                    isActive ? "fill-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]" : "fill-neutral-300 hover:fill-amber-400"
                  )}
                />
                {/* Label text */}
                <text
                  x={cx + 8}
                  y={cy + 4}
                  className={cn(
                    "text-[10px] tracking-wider uppercase font-mono font-medium transition-colors select-none",
                    isActive ? "fill-white font-bold" : "fill-neutral-400 opacity-70"
                  )}
                >
                  {pin.city}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover / Active tooltip card */}
        {(hoveredPin || pins?.find((p) => p.id === activePinId)) && (
          <div className="pointer-events-none absolute bottom-4 left-4 z-20 flex items-center gap-3 rounded-xl border border-white/10 bg-neutral-900/95 px-4 py-3 backdrop-blur-md shadow-2xl transition-all duration-300">
            {hoveredPin?.image && (
              <img
                src={hoveredPin.image}
                alt={hoveredPin.name}
                className="size-12 rounded-lg object-cover border border-white/10"
              />
            )}
            <div>
              <p className="text-xs uppercase tracking-widest text-amber-400 font-mono">
                {hoveredPin?.city || pins?.find((p) => p.id === activePinId)?.city}
              </p>
              <p className="text-sm font-semibold text-white">
                {hoveredPin?.project || pins?.find((p) => p.id === activePinId)?.project}
              </p>
              <p className="text-[11px] text-neutral-400">
                {hoveredPin?.category || pins?.find((p) => p.id === activePinId)?.category}
              </p>
            </div>
          </div>
        )}
      </div>
    </MapContext.Provider>
  );
}

export interface MapGeoJSONProps {
  data: GeoJSONData;
  className?: string;
  fill?: string;
  stroke?: string;
}

export function MapGeoJSON({
  data,
  className,
  fill = "rgba(255, 255, 255, 0.06)",
  stroke = "rgba(255, 255, 255, 0.16)",
}: MapGeoJSONProps) {
  const context = useContext(MapContext);

  if (!data?.features) return null;

  // Convert longitude and latitude into SVG coordinate string
  const toPath = (coords: number[][]) => {
    return (
      coords
        .map(([lng, lat], i) => {
          const [x, y] = context
            ? context.projectToSvg(lng, lat)
            : [((lng + 180) / 360) * 1000, ((90 - lat) / 180) * 500];
          return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ") + "Z"
    );
  };

  return (
    <g className={cn("transition-colors", className)}>
      {data.features.map((feature, idx) => {
        const geom = feature.geometry;
        let d = "";

        if (geom.type === "Polygon") {
          d = geom.coordinates.map((ring) => toPath(ring as number[][])).join(" ");
        } else if (geom.type === "MultiPolygon") {
          d = geom.coordinates
            .flatMap((poly) => poly.map((ring) => toPath(ring as number[][])))
            .join(" ");
        }

        return (
          <path
            key={feature.properties?.name || idx}
            d={d}
            fill={fill}
            stroke={stroke}
            strokeWidth="0.8"
            className="transition-all duration-300 hover:fill-white/10 hover:stroke-amber-400/40"
          >
            {feature.properties?.name && <title>{feature.properties.name}</title>}
          </path>
        );
      })}
    </g>
  );
}

export default Map;

