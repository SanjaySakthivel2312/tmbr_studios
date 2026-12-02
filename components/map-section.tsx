"use client";

import React, { useState } from "react";
import { Map, MapGeoJSON, type MapPin } from "@/components/ui/map";
import { WORLD_GEOJSON } from "@/lib/use-world-data";
import { Globe, MapPin as PinIcon } from "lucide-react";

export function MapSection() {
  const [activePinId, setActivePinId] = useState<string>("singapore");

  const locationPins: MapPin[] = [
    {
      id: "singapore",
      name: "Singapore HQ",
      city: "Singapore",
      coordinates: [103.8, 1.35],
      project: "Rosewood Luxury Residence",
      image: "/decors/teak-woven-living-suite.jpg",
      category: "Penthouse • 4,200 sq ft",
    },
    {
      id: "melbourne",
      name: "Melbourne Studio",
      city: "Melbourne",
      coordinates: [144.96, -37.8],
      project: "Grand Minimalist Urban Loft",
      image: "/decors/mythical-yali-temple-sculpture.jpg",
      category: "Industrial Loft • 3,100 sq ft",
    },
    {
      id: "sydney",
      name: "Sydney Coastal",
      city: "Sydney",
      coordinates: [151.2, -33.8],
      project: "Pinewood Luxury Residence",
      image: "/decors/luxury-master-teak-bed.jpg",
      category: "Coastal Villa • 5,800 sq ft",
    },
    {
      id: "kyoto",
      name: "Kyoto Atelier",
      city: "Kyoto",
      coordinates: [135.7, 35.0],
      project: "Kyoto Harmony Residence",
      image: "/decors/chettinad-ganesha-mandala-panel.jpg",
      category: "Japandi Haven • 2,600 sq ft",
    },
    {
      id: "oslo",
      name: "Oslo Design Lab",
      city: "Oslo",
      coordinates: [10.7, 59.9],
      project: "Nordic Creative Studio",
      image: "/decors/seven-horses-surya-relief.jpg",
      category: "Creative Atelier • 1,950 sq ft",
    },
    {
      id: "london",
      name: "London Flagship",
      city: "London",
      coordinates: [-0.12, 51.5],
      project: "Mayfair Neo-Classical",
      image: "/decors/teak-slat-atelier-lounge.jpg",
      category: "Townhouse • 4,900 sq ft",
    },
    {
      id: "newyork",
      name: "New York Hub",
      city: "New York",
      coordinates: [-74.0, 40.7],
      project: "Tribeca Cast-Iron Loft",
      image: "/decors/royal-carved-teak-bed.jpg",
      category: "Loft • 3,800 sq ft",
    },
  ];

  const activeProject = locationPins.find((p) => p.id === activePinId) || locationPins[0];

  return (
    <section id="locations" className="relative w-full bg-[#08090B] text-[#F3F0E8] py-24 sm:py-32 border-t border-[#85887C]/20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#BDB9A7] font-mono mb-2">
              <Globe className="size-3.5 text-[#85887C]" />
              <span>Worldwide Spatial Deployments</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-[#F3F0E8]">
              Global Presence, <span className="font-serif italic font-light text-[#BDB9A7]">Local Precision</span>
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#D7CFC0] font-light leading-relaxed">
            Click any metropolitan pin to inspect bespoke interior projects commissioned and handcrafted across the region.
          </p>
        </div>

        {/* Map Container */}
        <div className="relative rounded-3xl overflow-hidden border border-[#85887C]/25 bg-[#08090B] p-4 sm:p-6 shadow-2xl">
          <div className="h-[380px] sm:h-[460px] w-full">
            <Map
              blank
              center={[10, 25]}
              pins={locationPins}
              activePinId={activePinId}
              onSelectPin={(pin) => setActivePinId(pin.id)}
            >
              <MapGeoJSON
                data={WORLD_GEOJSON}
                fill="rgba(133, 136, 124, 0.18)"
                stroke="rgba(189, 185, 167, 0.35)"
              />
            </Map>
          </div>

          {/* Quick Location Pills under map */}
          <div className="mt-6 pt-6 border-t border-[#85887C]/20 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {locationPins.map((pin) => (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setActivePinId(pin.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                    activePinId === pin.id
                      ? "bg-[#F3F0E8] text-[#08090B] font-semibold shadow-lg"
                      : "bg-[#434341]/60 text-[#D7CFC0] hover:bg-[#85887C]/30 hover:text-[#F3F0E8]"
                  }`}
                >
                  <PinIcon className="size-3 text-[#85887C]" />
                  <span>{pin.city}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs text-[#D7CFC0]">
              <span className="text-[#F3F0E8] font-medium">{activeProject.project}</span>
              <span>•</span>
              <span className="text-[#BDB9A7] font-mono">{activeProject.category}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default MapSection;
