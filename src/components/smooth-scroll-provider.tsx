"use client";

import React, { useEffect, useLayoutEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { headerOffset, smoothScrollTo } from "@/lib/smooth-scroll";

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  // The inline script in layout.tsx sets html[data-motion] before first paint.
  // React's dev-only Strict Mode remount resets <html> attributes, so put it
  // back before paint. No-op in production.
  useLayoutEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.setAttribute("data-motion", "on");
    }
  }, []);

  useEffect(() => {
    // Register GSAP ScrollTrigger
    gsap.registerPlugin(ScrollTrigger);

    // Initialize Lenis smooth scroll
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    lenisRef.current = lenis;
    if (typeof window !== "undefined") {
      (window as Window & { __lenis?: Lenis }).__lenis = lenis;
    }

    // Sync Lenis scroll with GSAP ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    // Sections register their triggers in mount order, which is not always
    // page order (e.g. the nav tracks sections before the hero pins).
    // Sort by position and re-measure once everything has mounted, and again
    // when web fonts or late images change the layout.
    const refresh = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    const raf = requestAnimationFrame(refresh);
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    // Every in-page link (hero, CTA, footer...) glides through Lenis and
    // stops below the fixed header instead of jumping under it. Listens on
    // window so it runs after React's handlers: links that already handle
    // themselves (the nav) call preventDefault and are left alone.
    const onAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (!link || link.target === "_blank") return;
      const id = decodeURIComponent(link.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      event.preventDefault();
      history.replaceState(null, "", `#${id}`);
      smoothScrollTo(target, { offset: -headerOffset() });
    };
    window.addEventListener("click", onAnchorClick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", refresh);
      window.removeEventListener("click", onAnchorClick);
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
      // Pages without smooth scrolling (the project and legal pages) check
      // for this, so don't leave them a destroyed instance.
      const w = window as Window & { __lenis?: Lenis };
      if (w.__lenis === lenis) delete w.__lenis;
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return <>{children}</>;
}

export default SmoothScrollProvider;

