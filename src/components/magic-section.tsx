"use client";

import React, { useEffect, useRef } from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function MagicSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pinSectionRef = useRef<HTMLDivElement>(null);
  const leftImgRef = useRef<HTMLDivElement>(null);
  const centerImgRef = useRef<HTMLDivElement>(null);
  const rightImgRef = useRef<HTMLDivElement>(null);
  const numeralRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // PINNED ScrollTrigger: Stick the Magic section during scroll scrub
      const pinTl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "+=130%",
          pin: pinSectionRef.current,
          scrub: 1.2,
          anticipatePin: 1,
        },
      });

      pinTl
        // 1. Center image reveal from cinematic inset clip to full
        .fromTo(
          centerImgRef.current,
          { clipPath: "inset(12% 12% round 24px)", scale: 1.08 },
          { clipPath: "inset(0% 0% round 16px)", scale: 1, ease: "power2.out" },
          0
        )
        // 2. Numeral 01 subtle scale and glow
        .fromTo(
          numeralRef.current,
          { opacity: 0.3, scale: 0.9 },
          { opacity: 0.9, scale: 1, ease: "power1.out" },
          0
        )
        // 3. Staggered vertical slide for left dining and right lounge
        .fromTo(
          leftImgRef.current,
          { y: 60, opacity: 0.5 },
          { y: 0, opacity: 1, ease: "power2.out" },
          0.1
        )
        .fromTo(
          rightImgRef.current,
          { y: 80, opacity: 0.5 },
          { y: 0, opacity: 1, ease: "power2.out" },
          0.15
        )
        // 4. Subtle typography float
        .fromTo(
          ".magic-title-text",
          { y: 20, opacity: 0.7 },
          { y: 0, opacity: 1, ease: "power2.out" },
          0
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} id="magic" className="relative w-full">
      <section
        ref={pinSectionRef}
        className="relative h-screen w-full bg-[#08090B] text-[#F3F0E8] flex flex-col justify-center border-t border-[#85887C]/20 overflow-hidden px-6 sm:px-8 py-10"
      >
        <div className="max-w-7xl mx-auto w-full">
          {/* Section Heading - Matching Reference Design */}
          <div className="flex flex-col items-end mb-8 sm:mb-12">
            <div className="text-right magic-title-text">
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-normal tracking-tight text-[#F3F0E8] leading-[1.05]">
                Instant Interior
              </h2>
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif italic text-[#BDB9A7] leading-[1.05]">
                Magic
              </h2>
            </div>
          </div>

          {/* Bento Grid with Architectural Hairline Borders in Turtle Bay */}
          <div className="grid grid-cols-1 md:grid-cols-12 border-t border-b border-[#85887C]/25 divide-y md:divide-y-0 md:divide-x divide-[#85887C]/25">
            {/* Left Column - Vertical Dining & Bar Room */}
            <div className="md:col-span-3 p-4 sm:p-5 flex flex-col justify-between group">
              <div
                ref={leftImgRef}
                className="relative aspect-[3/4] md:aspect-auto md:h-[400px] lg:h-[430px] rounded-xl overflow-hidden bg-[#434341] border border-[#85887C]/20"
              >
                <img
                  src="/decors/chettinad-ganesha-mandala-panel.jpg"
                  alt="Chettinad Teak Carved Ganesha Mural"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08090B]/85 via-transparent to-transparent opacity-65 group-hover:opacity-85 transition-opacity" />
                <div className="absolute bottom-3 left-3 right-3">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#BDB9A7]">
                    Ambient Dining
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-[#F3F0E8]">
                    Curated Track Illumination
                  </p>
                </div>
              </div>
            </div>

            {/* Center Column - Main 01 Feature Box */}
            <div className="md:col-span-6 p-5 sm:p-7 flex flex-col justify-between relative bg-[#08090B]/40">
              {/* Top 01 Number - Authentic Reference Detail in Almond Milk */}
              <div className="flex items-center justify-between pb-4">
                <span
                  ref={numeralRef}
                  className="font-serif text-5xl sm:text-6xl font-light text-[#BDB9A7] tracking-tighter select-none"
                >
                  01
                </span>
                <div className="flex items-center gap-1.5 text-xs text-[#85887C] font-mono">
                  <Sparkles className="size-3.5 text-[#BDB9A7]" />
                  <span className="text-[#D7CFC0]">Bespoke Spatial Visualization</span>
                </div>
              </div>

              {/* Main Center Image - High Definition Architectural Living Room */}
              <div
                ref={centerImgRef}
                className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#434341] border border-[#85887C]/30 group shadow-2xl"
              >
                <img
                  src="/decors/teak-slat-atelier-lounge.jpg"
                  alt="Living room with bespoke solid teak furniture"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08090B]/60 via-transparent to-transparent pointer-events-none" />
              </div>

              {/* Bottom Caption - Matching Reference Text Exactly */}
              <div className="pt-6 flex items-end justify-between gap-6">
                <p className="max-w-md text-xs sm:text-sm text-[#D7CFC0] font-light leading-relaxed">
                  Turn your concepts into lifelike spaces in moments. See your vision come alive.
                </p>
                <a
                  href="#services"
                  className="size-9 sm:size-10 rounded-full border border-[#85887C]/40 flex items-center justify-center text-[#F3F0E8] shrink-0 transition-all duration-300 hover:bg-[#F3F0E8] hover:text-[#08090B] hover:scale-110 cursor-pointer"
                  aria-label="Explore concepts"
                >
                  <ArrowUpRight className="size-4" />
                </a>
              </div>
            </div>

            {/* Right Column - Vertical Lounge with Plant & Light */}
            <div className="md:col-span-3 p-4 sm:p-5 flex flex-col justify-between group">
              <div
                ref={rightImgRef}
                className="relative aspect-[3/4] md:aspect-auto md:h-[400px] lg:h-[430px] rounded-xl overflow-hidden bg-[#434341] border border-[#85887C]/20"
              >
                <img
                  src="/decors/mythical-yali-temple-sculpture.jpg"
                  alt="Chettinad carved wood totem sculpture"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08090B]/85 via-transparent to-transparent opacity-65 group-hover:opacity-85 transition-opacity" />
                <div className="absolute bottom-3 left-3 right-3">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#BDB9A7]">
                    Living Sanctuary
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-[#F3F0E8]">
                    Biophilic Accent Harmony
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default MagicSection;
