"use client";

import React, { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Mark, MarkerText } from "@/components/ui/marker-text";
import PluckedText from "@/components/ui/plucked-text";

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".about-reveal",
        { opacity: 0, y: 35 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          stagger: 0.16,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative w-full bg-[#F3F0E8] text-[#08090B] py-24 sm:py-32 border-t border-[#85887C]/20 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Label "About Timberfry Studios ↗" and Numbers 02, 03 */}
          <div className="lg:col-span-4 flex flex-col justify-between space-y-12 about-reveal">
            <div>
              <a
                href="#services"
                className="group inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#434341] hover:text-[#08090B] transition-colors font-mono"
              >
                <span>About Timberfry Studios</span>
                <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 text-[#85887C]" />
              </a>
            </div>

            <div className="space-y-6 pt-4">
              <div className="flex items-center gap-6">
                <span className="font-serif text-5xl sm:text-6xl font-light text-[#85887C] tracking-tighter select-none">
                  02
                </span>
                <div className="h-[1px] w-12 bg-[#85887C]/30" />
                <span className="text-xs uppercase tracking-wider text-[#434341] font-mono">
                  Neural Spatial Flow
                </span>
              </div>

              <div className="flex items-center gap-6">
                <span className="font-serif text-5xl sm:text-6xl font-light text-[#85887C] tracking-tighter select-none">
                  03
                </span>
                <div className="h-[1px] w-12 bg-[#85887C]/30" />
                <span className="text-xs uppercase tracking-wider text-[#434341] font-mono">
                  Generative Lighting & BOQ
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Statement - Matching Reference Text Exactly */}
          <div className="lg:col-span-8 about-reveal">
            <MarkerText className="text-[#08090B]">
              <p className="text-2xl sm:text-3xl md:text-4xl lg:text-[2.6rem] font-normal leading-[1.3] tracking-tight text-[#08090B]">
                Timberfry Studios combines creativity with{" "}
                <Mark type="highlight" color="#85887C">
                  intelligent technology
                </Mark>{" "}
                to make to design simple. Visualize your rooms in{" "}
                <Mark type="underline" color="#85887C">
                  stunning detail
                </Mark>
                . Create personalized spaces with ease and confidence.
              </p>
            </MarkerText>

            {/* Interactive Plucked Guitar String Text */}
            <div className="mt-12 pt-8 border-t border-[#85887C]/25">
              <div className="">
                <PluckedText
                  text="Harmonious Architecture"
                  tension={1.1}
                  className="justify-start py-2"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AboutSection;
