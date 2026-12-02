"use client";

import React from "react";
import { DottedGlowBackground } from "@/components/ui/dotted-glow-background";
import { ArrowUpRight, MapPin, ShieldCheck, Clock, Award } from "lucide-react";
import { TextReveal } from "@/components/motion/text-reveal";
import { Reveal } from "@/components/motion/reveal";

/* Sits on the FAQ's ivory with no divider, so the olive card reads as the
   close of that conversation and leads straight into Contact below. */
export function CTASection() {
  return (
    <section
      aria-label="Start your project"
      className="relative w-full bg-ivory pt-4 pb-24 sm:pt-8 sm:pb-32 px-4 sm:px-8 overflow-hidden"
    >
      <div className="relative mx-auto max-w-7xl rounded-3xl overflow-hidden border border-brass/25 bg-[#08090B] px-6 py-12 sm:p-16 shadow-[0_30px_90px_-30px_rgba(8,9,11,0.55)]">
        <DottedGlowBackground
          className="pointer-events-none opacity-60"
          opacity={0.85}
          gap={12}
          radius={1.6}
          color="#9C7D4C"
          darkColor="#D4B483"
          glowColor="#C46D45"
          darkGlowColor="#C46D45"
          backgroundOpacity={0.2}
          speedMin={0.3}
          speedMax={1.5}
          speedScale={1}
        />
        {/* Clears the dots from behind the copy so it stays easy to read */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_58%_at_50%_46%,#08090B_35%,transparent_100%)]"
        />

        <div className="relative z-10 flex flex-col items-center text-center max-w-3xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-ink/25 border border-brass/30 text-xs text-brass-light font-mono">
            <MapPin className="size-3.5 text-terracotta" />
            <span>Coimbatore · Chennai · Bengaluru</span>
          </div>

          <div>
            <TextReveal
              as="h2"
              className="text-[2rem] sm:text-5xl md:text-6xl font-normal tracking-tight text-ivory leading-tight"
            >
              Ready to design your{" "}
              <span className="font-serif italic font-light text-terracotta">
                sanctuary?
              </span>
            </TextReveal>
            <TextReveal
              as="p"
              variant="blur"
              delay={0.3}
              className="mt-5 text-base sm:text-lg text-linen font-light leading-relaxed max-w-2xl mx-auto"
            >
              Unlock architectural-grade 3D visualization, bespoke teakwood joinery, and millimeter-accurate floor plans crafted by our Coimbatore atelier.
            </TextReveal>
          </div>

          {/* Revealed as one block: the buttons carry transition-all, which would smear per-frame tweens */}
          <Reveal
            delay={0.45}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto"
          >
            <a
              href="#contact"
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-terracotta px-9 py-4 text-sm font-semibold text-ink transition-all duration-300 hover:bg-ivory hover:scale-105 active:scale-95 shadow-xl shadow-ink/40 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ivory focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090B]"
            >
              <span>Get Started with Timberfry Studios</span>
              <ArrowUpRight className="size-4 ml-1.5" />
            </a>
            <a
              href="#portfolio"
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-ivory/5 px-8 py-4 text-sm font-medium text-ivory transition-all duration-300 hover:bg-ivory/15 border border-ivory/20 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ivory"
            >
              <span>Browse the Portfolio</span>
            </a>
          </Reveal>

          {/* Trust Guarantees */}
          <div className="pt-6 border-t border-brass/25 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 w-full text-xs text-brass-light font-mono">
            <div className="flex items-center justify-center gap-2">
              <ShieldCheck className="size-4 text-terracotta" />
              <span>Full Copyright &amp; CAD Export</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Clock className="size-4 text-terracotta" />
              <span>48h Handcrafted Concept Boards</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Award className="size-4 text-terracotta" />
              <span>Master-Crafted Burma Teak</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CTASection;
