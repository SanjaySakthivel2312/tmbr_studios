"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { TextReveal } from "@/components/motion/text-reveal";
import { openConsultation } from "@/lib/consultation";
import { FOUNDER } from "@/lib/site";

/**
 * The founder: Muthusekar's portrait in a brass-ruled mount with the studio's
 * stamp, beside a short introduction, three facts and the way to book a
 * consultation or see the work. Sits between the About notebook and Services.
 *
 * The introduction is a draft written for the layout: have the founder read
 * it and change anything that isn't how he'd put it.
 *
 * Styles: founder-section.css beside this file, imported by globals.css.
 */

function Stamp() {
  return (
    <svg className="fd-stamp" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <path id="fd-stamp-ring" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" />
      </defs>
      <circle cx="60" cy="60" r="57" className="fd-stamp-disc" />
      <circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="60" cy="60" r="32" fill="none" stroke="currentColor" strokeWidth="1" />
      <g className="fd-stamp-ring">
        <text>
          {/* textLength: exactly once round the ring (2π × 44), so the closing dot meets the start. */}
          <textPath href="#fd-stamp-ring" textLength={276} lengthAdjust="spacing">
            MASTER CRAFTSMAN · TIMBERFRY STUDIOS ·
          </textPath>
        </text>
      </g>
      <text x="60" y="56" textAnchor="middle" className="fd-stamp-since">
        SINCE
      </text>
      <text x="60" y="76" textAnchor="middle" className="fd-stamp-year">
        {FOUNDER.since}
      </text>
    </svg>
  );
}

export function FounderSection() {
  return (
    <section id="founder" className="fd" aria-labelledby="fd-title">
      <div className="fd-inner">
        <figure className="fd-portrait">
          <span className="fd-frame" aria-hidden="true" />
          <Reveal variant="clip" className="fd-photo" start="top 85%">
            <Image
              src={FOUNDER.portrait.src}
              alt={FOUNDER.alt}
              fill
              sizes="(min-width: 960px) 500px, (min-width: 600px) 440px, 90vw"
              className="object-cover"
            />
          </Reveal>
          <Stamp />
          <figcaption className="fd-caption">
            <span className="fd-caption-name">{FOUNDER.name}</span>
            <span className="fd-caption-role">{FOUNDER.role}</span>
          </figcaption>
        </figure>

        <div className="fd-copy">
          <p className="fd-eyebrow">
            <span className="fd-dot" aria-hidden="true" />
            The founder
            <span className="fd-rule" aria-hidden="true" />
            Est. {FOUNDER.since}
          </p>
          <h2 id="fd-title" className="fd-title">
            <TextReveal as="span">
              {`${FOUNDER.name},`}
              <br />
              {/* Non-breaking space: the year never sits on a line alone. */}
              <span className="fd-accent">{`at the bench since ${FOUNDER.since}.`}</span>
            </TextReveal>
          </h2>

          <Reveal stagger={0.08} delay={0.15}>
            <p className="fd-lead">
              {FOUNDER.name} has worked with teak since {FOUNDER.since}. He founded Timberfry Studios in Mettupalayam
              to make homes the way he makes furniture: drawn for one family, cut and joined by hand, and finished to
              outlast the people who commission it.
            </p>
            <p className="fd-text">
              As master craftsman he sets the standard for the joinery and the finish of every commission, from a
              single carved panel to a whole house.
            </p>
            <dl className="fd-facts">
              <div>
                <dt>At the bench</dt>
                <dd>Since {FOUNDER.since}</dd>
              </div>
              <div>
                <dt>Atelier</dt>
                <dd>Mettupalayam, Coimbatore</dd>
              </div>
              <div>
                <dt>Craft</dt>
                <dd>Teak joinery &amp; hand carving</dd>
              </div>
            </dl>
            <div className="fd-actions">
              <button type="button" className="fd-btn" onClick={() => openConsultation()}>
                Book a consultation
                <ArrowUpRight aria-hidden="true" />
              </button>
              <Link href="/work" className="fd-link">
                See the homes we&apos;ve made
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default FounderSection;
