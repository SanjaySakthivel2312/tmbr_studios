import React from "react";
import { DottedGlowBackground } from "@/components/ui/dotted-glow-background";

export default function DottedGlowBackgroundDemoSecond() {
  return (
    <div className="relative mx-auto flex w-full max-w-7xl items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-neutral-950 p-6 sm:p-12">
      <DottedGlowBackground
        className="pointer-events-none opacity-30 dark:opacity-80"
        opacity={0.8}
        gap={14}
        radius={1.8}
        colorLightVar="--color-neutral-400"
        glowColorLightVar="--color-amber-500"
        colorDarkVar="--color-neutral-400"
        glowColorDarkVar="--color-amber-400"
        backgroundOpacity={0.2}
        speedMin={0.3}
        speedMax={1.6}
        speedScale={1}
      />

      <div className="relative z-10 flex w-full flex-col items-center justify-between space-y-6 px-4 py-8 text-center md:flex-row md:space-y-0 md:text-left">
        <div>
          <h2 className="text-balance text-3xl font-medium tracking-tight text-white sm:text-4xl md:text-5xl font-serif">
            Ready to design your <span className="italic text-amber-300 font-serif">sanctuary</span>?
          </h2>
          <p className="mt-4 max-w-lg text-base text-neutral-400 leading-relaxed">
            Experience next-generation interior architecture powered by Timberfry Studios. From concept mood boards to 8K photorealistic virtual walk-throughs.
          </p>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row">
          <a
            href="#explore"
            className="inline-flex items-center justify-center rounded-full bg-white px-8 py-3.5 text-sm font-medium text-black transition-all duration-300 hover:bg-neutral-200 hover:scale-105 active:scale-95 shadow-xl shadow-black/40"
          >
            Start Designing Free ↗
          </a>
        </div>
      </div>
    </div>
  );
}

