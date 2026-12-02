"use client";

import React from "react";
import { SmoothScrollProvider } from "@/components/smooth-scroll-provider";
import { Navigation } from "@/components/navigation";
import { HeroSection } from "@/components/hero-section";
import { AboutUsSection } from "@/components/about-us-section";
import { FounderSection } from "@/components/founder-section";
import { ServicesSection } from "@/components/services-section";
import { GallerySection } from "@/components/gallery-section";
import { PortfolioSection } from "@/components/portfolio-section";
import { TestimonialsSection } from "@/components/testimonials-section";
import { HowWeWorkSection } from "@/components/how-we-work-section";
import { FaqSection } from "@/components/faq-section";
import { ContactSection } from "@/components/contact-section";
import { Footer } from "@/components/footer";
import { ContactPopup } from "@/components/contact-popup";
import { CustomCursor } from "@/components/ui/custom-cursor";
import { WhatsAppWidget } from "@/components/whatsapp-widget";
import { BusinessJsonLd } from "@/components/business-json-ld";

// The page reads as a funnel: who we are and what we make, the proof (pieces,
// whole homes, clients' words), how working with us goes, then getting in
// touch. Backgrounds alternate light / dark down the page.
export default function HomePage() {
  return (
    <SmoothScrollProvider>
      {/* The studio's address, hours and phone, for search engines. */}
      <BusinessJsonLd />
      <main className="relative min-h-screen w-full bg-ivory text-ink selection:bg-terracotta selection:text-ivory">
        <Navigation />

        {/* 1. Hero - architectural living room showcase (ivory) */}
        <HeroSection />

        {/* 2. About + Our Reach - the atelier notebook, opened by the scroll (desk linen, STICKY on desktop) */}
        <AboutUsSection />

        {/* 2b. The founder - Muthusekar's portrait and introduction (ivory) */}
        <FounderSection />

        {/* 3. Services - sample boards that open one at a time (black) */}
        <ServicesSection />

        {/* 4. Process - drafting sheet with a scroll-drawn route (ivory) */}
        <HowWeWorkSection />

        {/* 5. Our Work - deck of coloured panels, dealt by the scroll (travertine, PINNED on desktop) */}
        <PortfolioSection />

        {/* 6. Gallery - curated workshop pieces, filterable masonry + viewer (cream) */}
        <GallerySection />

        {/* 7. Testimonials - client notes dealt into a fan of cards (ivory) */}
        <TestimonialsSection />

        {/* 8. FAQ - card-index drawer (linen) */}
        <FaqSection />

        {/* 9. Contact - form + interactive globe (ink) */}
        <ContactSection />

        {/* 10. Footer - link columns over a scroll-scrubbed wordmark */}
        <Footer />

        {/* Book-a-consultation dialog: opened by every Book Consultation
            button, and once per visitor on its own (see contact-popup.tsx). */}
        <ContactPopup />

        {/* Floating WhatsApp button, bottom right (see whatsapp-widget.tsx). */}
        <WhatsAppWidget />

        {/* The dot-and-ring cursor, on devices with a mouse. */}
        <CustomCursor />
      </main>
    </SmoothScrollProvider>
  );
}
