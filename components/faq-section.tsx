"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FaqDrawer, type FaqDrawerCard } from "@/components/ui/faq-drawer";
import { TextReveal } from "@/components/motion/text-reveal";
import { Reveal } from "@/components/motion/reveal";
import { openConsultation } from "@/lib/consultation";

const CARDS: FaqDrawerCard[] = [
  {
    id: "faq-1",
    tab: "Architects",
    q: "How do Timberfry Studios architects and master artisans work together?",
    a: (
      <>
        <p>
          Every residence is authored by hand from the ground up. Each spatial floorplan, structural calculation, and custom solid teak joinery detail is drawn, reviewed, and sealed by our registered architects (IIA / COA) in collaboration with our master woodcarvers.
        </p>
        <p>
          Our Coimbatore studio handles every measurement, material sample, and supplier coordination across Tamil Nadu, Kerala, and Karnataka—so our artisans can dedicate 100% of their craft to your bespoke home decors.
        </p>
        <ul>
          <li>Every residence assigned a dedicated Senior Architectural Designer at our Mettupalayam, Coimbatore Atelier.</li>
          <li>Tactile material sample box (Nilgiris teak, Athangudi tiles, brass swatches) delivered to your doorstep.</li>
          <li>Registered Indian engineering sign-offs for all load-bearing, Vastu, and structural modifications.</li>
        </ul>
      </>
    ),
  },
  {
    id: "faq-2",
    tab: "Deliverables",
    q: "What deliverables do I receive before physical construction begins?",
    a: (
      <>
        <p>
          You receive a complete, legally binding Architectural Execution Dossier ready for municipal permitting and master builder hand-off.
        </p>
        <ul>
          <li>
            <strong>Millimeter 2D CAD Plans:</strong> Dimensioned floorplans, RCP (Reflected Ceiling Plans), electrical, and plumbing schematics.
          </li>
          <li>
            <strong>8K Photoreal Renders &amp; VR Walkthrough:</strong> Full 360° immersive tour viewable on smartphone, laptop, or Apple Vision Pro.
          </li>
          <li>
            <strong>Itemized Bill of Quantities (BOQ):</strong> Every single fixture, tile, and millwork slab cataloged with direct wholesale trade invoices.
          </li>
          <li>
            <strong>Contractor Scope-of-Work:</strong> Clear milestone schedules and milestone sign-off criteria.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "faq-3",
    tab: "Costs",
    q: "How accurate are the real-time material BOQ cost estimations?",
    a: (
      <>
        <p>
          Our BOQ estimations are guaranteed within ±1.5% of final construction expenditures. Unlike traditional interior designers who offer vague per-square-foot ballpark guesses, Timberfry Studios connects directly to the live ERP systems of our quarry partners, timber mills, and fixture houses.
        </p>
        <p>
          If a specified marble slab or oak veneer fluctuates in price before procurement, our platform alerts you instantly and offers acoustically and visually identical alternatives. No hidden contractor markups, ever.
        </p>
      </>
    ),
  },
  {
    id: "faq-4",
    tab: "Heirlooms",
    q: "Can I preserve my family heirlooms, existing art, and cherished furniture?",
    a: (
      <>
        <p>
          Preserving cherished history is central to warm architectural design. During the initial LiDAR sweep, our vision model captures your personal paintings, vintage credenzas, and sculptures, generating high-resolution digital twins with exact proportions and natural patina.
        </p>
        <p>
          Our architects then design custom recessed wall niches, museum-grade 2700K CRI&gt;98 directional lighting, and complementary material palettes specifically built around your collection.
        </p>
      </>
    ),
  },
  {
    id: "faq-5",
    tab: "Contractors",
    q: "Who manages the local general contractors and building trades?",
    a: (
      <>
        <p>We provide two flexible routes depending on your preference:</p>
        <ul>
          <li>
            <strong>Turnkey Timberfry Studios Execution:</strong> Our vetted network of licensed, insured general contractors executes under our site director&apos;s daily on-site oversight. We manage all inspections, permits, and subcontractor payments.
          </li>
          <li>
            <strong>Client Contractor Pass:</strong> If you already have a trusted builder, we hand over the complete CAD &amp; BIM dossier. We conduct weekly digital milestone inspections and verify tolerances before releasing progress payments.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "faq-6",
    tab: "Timeline",
    q: "What are the typical project timelines from first scan to move-in?",
    a: (
      <>
        <p>
          Most full-residence transformations are completed in 8 to 14 weeks:
        </p>
        <ul>
          <li>
            <strong>Phase 1 (Discovery &amp; LiDAR Scan):</strong> 5 to 7 business days.
          </li>
          <li>
            <strong>Phase 2 (Concepting &amp; BIM Detailing):</strong> 2 to 3 weeks.
          </li>
          <li>
            <strong>Phase 3 (Turnkey Site Build &amp; Styling):</strong> 6 to 10 weeks depending on square footage.
          </li>
        </ul>
        <p>
          All timelines are backed by our Punctuality Commitment: every project carries a daily credit guarantee for unexcused contractor delays.
        </p>
      </>
    ),
  },
];

/** Opening or closing a card changes the page height. Card faces open over 320ms. */
const SETTLE_MS = 380;

export function FaqSection() {
  const settle = useRef(0);

  // Re-measure the scroll animations further down the page once a card has
  // finished opening or closing, or they would fire at the old positions.
  const remeasure = useCallback(() => {
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => ScrollTrigger.refresh(), SETTLE_MS);
  }, []);
  useEffect(() => () => window.clearTimeout(settle.current), []);

  return (
    <FaqDrawer
      id="faq"
      cards={CARDS}
      open={0}
      openWhen="(min-width: 960px)"
      single
      label="Frequently asked questions"
      title={
        <TextReveal as="span">
          Everything You Need <span className="italic font-serif font-normal text-terracotta">to&nbsp;Know</span>.
        </TextReveal>
      }
      lead={
        <Reveal as="p" delay={0.25}>
          Transparent answers about our bespoke interior architecture, pricing predictability, contractor
          coordination, and heirloom integration. Pull a card to read it.
        </Reveal>
      }
      drawer="Timberfry · Q.01–06"
      askNote={
        <>
          <strong>Have a specific residential or commercial floorplan?</strong>
          Our senior architectural team reviews custom projects within 24 hours.
        </>
      }
      askLabel="Book Consultation"
      askHref="#contact"
      askProps={{
        "aria-haspopup": "dialog",
        onClick: (e) => {
          e.preventDefault();
          openConsultation();
        },
      }}
      onToggle={remeasure}
    />
  );
}

export default FaqSection;
