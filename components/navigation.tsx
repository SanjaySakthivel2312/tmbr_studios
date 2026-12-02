"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { headerOffset, smoothScrollTo } from "@/lib/smooth-scroll";
import { openConsultation } from "@/lib/consultation";

interface NavigationProps {
  className?: string;
}

// In page order. The logo takes you home, so there is no Home link.
const navLinks = [
  { name: "About", href: "#about" },
  { name: "Services", href: "#services" },
  { name: "Process", href: "#how-we-work" },
  { name: "Portfolio", href: "#portfolio" },
  { name: "Gallery", href: "#gallery" },
  { name: "Testimonials", href: "#testimonials" },
  { name: "FAQ", href: "#faq" },
  { name: "Contact", href: "#contact" },
];

// Page sections in order, and the link each one lights up ("" = none, for
// the hero).
const SECTION_LINKS: { id: string; link: string }[] = [
  { id: "hero", link: "" },
  { id: "about", link: "About" },
  { id: "services", link: "Services" },
  { id: "how-we-work", link: "Process" },
  { id: "portfolio", link: "Portfolio" },
  { id: "gallery", link: "Gallery" },
  { id: "testimonials", link: "Testimonials" },
  { id: "faq", link: "FAQ" },
  { id: "contact", link: "Contact" },
];

/** A section is current once its top passes this fraction of the viewport. */
const SPY_LINE = 0.35;

export function Navigation({ className }: NavigationProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeLink, setActiveLink] = useState("");
  const headerRef = useRef<HTMLElement>(null);
  // While a nav click is smooth-scrolling, hold the clicked link instead of
  // flickering through every section the scroll passes.
  const scrollLockRef = useRef(false);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 40);
      if (scrollLockRef.current) return;

      const line = window.innerHeight * SPY_LINE;
      let current = SECTION_LINKS[0].link;
      for (const { id, link } of SECTION_LINKS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = link;
      }
      setActiveLink(current);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, link: { name: string; href: string }) => {
      const target = document.querySelector<HTMLElement>(link.href);
      if (!target) return;
      e.preventDefault();

      setActiveLink(link.name);
      setMobileMenuOpen(false);
      history.replaceState(null, "", link.href);

      scrollLockRef.current = true;
      const release = () => {
        scrollLockRef.current = false;
        window.clearTimeout(fallback);
      };
      // onComplete doesn't fire if the user interrupts the scroll.
      const fallback = window.setTimeout(release, 2500);
      smoothScrollTo(target, {
        offset: -headerOffset(headerRef.current),
        onComplete: release,
      });
    },
    []
  );

  // Book Consultation opens the consultation popup; the #contact href is the
  // fallback before the page's scripts have loaded.
  const handleBookClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    openConsultation();
  }, []);

  return (
    <header
      ref={headerRef}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out pt-[env(safe-area-inset-top,0px)]",
        scrolled
          ? "bg-ivory/92 backdrop-blur-md border-b border-ink/10 pb-3.5 pt-[calc(0.875rem+env(safe-area-inset-top,0px))] shadow-[0_8px_30px_rgba(17,18,13,0.06)]"
          : "bg-ivory/85 backdrop-blur-sm pb-4 pt-[calc(1.1rem+env(safe-area-inset-top,0px))]",
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <a
          href="#hero"
          className="group flex items-center gap-2.5 text-ink transition-transform duration-300 hover:scale-[1.02]"
          aria-label="Timberfry Studios Home"
        >
          <img
            src="/images/timberfry-studios-mark.png"
            alt="Timberfry Studios logo"
            className="h-9 w-9 object-contain"
          />
          <span className="whitespace-nowrap font-semibold text-sm tracking-tight text-ink">
            Timberfry Studios
          </span>
        </a>

        {/* Center Nav Links */}
        <nav className="hidden lg:flex items-center gap-6 xl:gap-7 text-[13px] font-normal tracking-wide text-umber">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => handleNavClick(e, link)}
              aria-current={activeLink === link.name ? "location" : undefined}
              className={cn(
                "relative py-1 transition-colors duration-200 hover:text-ink",
                activeLink === link.name ? "text-ink font-medium" : "text-umber"
              )}
            >
              {link.name}
              {activeLink === link.name && (
                <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-terracotta rounded-full transition-all duration-300" />
              )}
            </a>
          ))}
        </nav>

        {/* Right Actions: the consultation is the one primary action, on every
            screen size. "Explore" joins it once there's room beside the links. */}
        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="#portfolio"
            className="hidden xl:inline-flex rounded-full bg-brass/15 hover:bg-brass/25 border border-brass/30 px-4 py-1.5 text-[13px] font-medium text-ink transition-colors"
          >
            Explore
          </a>
          <a
            href="#contact"
            onClick={handleBookClick}
            aria-haspopup="dialog"
            className="group hidden min-[440px]:inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-teak py-2 pl-4 pr-4 sm:py-1.5 sm:pr-1.5 text-xs sm:text-[13px] font-medium text-ivory shadow-[0_6px_18px_rgba(8,9,11,0.16)] transition-colors duration-300 hover:bg-teak-dark outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
          >
            <span>Book Consultation</span>
            <span
              aria-hidden="true"
              className="hidden sm:grid size-6 place-items-center rounded-full bg-ivory/15 transition-colors duration-300 group-hover:bg-terracotta group-hover:text-ink"
            >
              <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:rotate-45" />
            </span>
          </a>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden -mr-2 p-2 text-umber hover:text-ink rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            data-mobile-menu
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden border-b border-ink/10 bg-ivory/98 backdrop-blur-xl px-6 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain shadow-lg"
          >
            <div className="flex flex-col space-y-1">
              {navLinks.map((link, idx) => (
                <motion.a
                  key={link.name}
                  href={link.href}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.22, delay: idx * 0.03 }}
                  onClick={(e) => handleNavClick(e, link)}
                  aria-current={activeLink === link.name ? "location" : undefined}
                  className={cn(
                    "flex items-center justify-between text-base py-2.5 px-2 rounded-xl transition-colors active:scale-[0.98] active:bg-ink/5",
                    activeLink === link.name ? "text-ink font-semibold bg-ink/[0.04]" : "text-umber"
                  )}
                >
                  <span>{link.name}</span>
                  {activeLink === link.name && (
                    <span className="size-1.5 rounded-full bg-terracotta" />
                  )}
                </motion.a>
              ))}
              <div className="pt-4 mt-2 border-t border-ink/10">
                <a
                  href="#contact"
                  onClick={handleBookClick}
                  aria-haspopup="dialog"
                  className="group flex w-full items-center justify-center gap-2 rounded-full bg-teak px-5 py-3.5 text-sm font-medium text-ivory transition-transform duration-150 active:scale-[0.97] hover:bg-teak-dark"
                >
                  <span>Book Consultation</span>
                  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Navigation;
