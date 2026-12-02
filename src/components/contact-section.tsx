"use client";

import React from "react";
import { AtelierMap } from "@/components/ui/atelier-map";
import { ContactForm } from "@/components/contact-form";
import { TextReveal } from "@/components/motion/text-reveal";
import { Reveal } from "@/components/motion/reveal";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { whatsappLink } from "@/lib/whatsapp";

export function ContactSection() {
  return (
    <section id="contact" className="relative w-full border-t border-brass/25 overflow-hidden bg-[#0E0D0B]">
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[720px]">
        {/* Left Side: Warm charcoal-espresso studio panel */}
        <div className="lg:col-span-6 relative bg-[radial-gradient(ellipse_90%_70%_at_0%_0%,rgba(196,109,69,0.12)_0%,transparent_65%),#141210] text-ivory p-8 sm:p-14 lg:p-20 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-brass/20">
          <div>
            {/* Eyebrow */}
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-brass-light font-mono mb-4">
              <span className="size-1.5 rounded-full bg-terracotta animate-pulse" />
              <span>WHERE CRAFT MEETS INTENTION</span>
            </div>

            {/* Bold Headline */}
            <TextReveal
              as="h2"
              className="text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-ivory leading-[1.08]"
            >
              Local care. <br />
              <span className="font-serif italic font-light text-terracotta">Lasting connections.</span>
            </TextReveal>

            {/* Subtext */}
            <Reveal
              as="p"
              delay={0.25}
              className="mt-4 text-sm sm:text-base text-linen/85 font-light max-w-lg leading-relaxed"
            >
              Bespoke home decors and luxury interior architecture across Mettupalayam, Coimbatore, and South India. Tell us about your residence — we&apos;ll craft the rest.
            </Reveal>

            {/* Contact Form */}
            <ContactForm
              className="mt-10"
              aside={
                <div className="">
                  <p className="text-[11px] text-brass-light/90">
                    Direct Atelier Line:{" "}
                    <a href="tel:+919500714721" className="text-ivory font-medium hover:underline">
                      +91 95007 14721
                    </a>
                    <span aria-hidden="true"> · </span>
                    <a
                      href={whatsappLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 align-middle text-ivory font-medium hover:underline "
                    >
                      <WhatsAppIcon className="size-3.5 text-[#25D366]" />
                      WhatsApp
                    </a>
                  </p>
                </div>
              }
            />
          </div>
        </div>

        {/* Right Side: the atelier on a live map */}
        <div className="lg:col-span-6 bg-[#08090B] text-ivory p-8 sm:p-14 lg:p-20 flex flex-col relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-brass-light font-mono mb-2">
              <span className="size-1.5 rounded-full bg-terracotta animate-pulse" />
              <span>VISIT THE ATELIER</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-medium tracking-tight text-ivory">
              Mettupalayam, Coimbatore
            </h3>
            <p className="text-xs text-brass-light font-mono mt-1">
              Our flagship atelier, in the foothills of the Nilgiris
            </p>
          </div>

          <AtelierMap className="mt-8 flex-1" />
        </div>
      </div>
    </section>
  );
}

export default ContactSection;
