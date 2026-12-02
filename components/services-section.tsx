"use client";

import React, { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Plus } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { openConsultation } from "@/lib/consultation";

/**
 * Services: the atelier's disciplines as a row of tall sample boards.
 *
 * One board is always open: it widens to show its photograph, description and
 * tags while the others stand as narrow spines with their names running up
 * them. Hovering, focusing or tapping a board opens it. Until the visitor
 * picks one, the boards take turns on their own while the section is in view
 * (a line along the open board's foot counts down to the next).
 *
 * Phones and tablets stack the boards; the open one grows downwards.
 * Styles: services-section.css beside this file.
 */

type Service = {
  id: string;
  title: string;
  desc: string;
  image: string;
  tags: [string, string];
};

const SERVICES: Service[] = [
  {
    id: "interior-design",
    title: "Interior Design & Decors",
    desc: "Full bespoke residential decors and spatial transformation, crafted with Vastu alignment and bespoke 3D visualization.",
    image: "/decors/teak-platform-low-sofa.jpg",
    tags: ["Bespoke living", "Vastu harmony"],
  },
  {
    id: "space-planning",
    title: "Space & Courtyard Planning",
    desc: "Courtyard zoning, cross-ventilation and the ergonomic flow of an Indian home, drawn room by room.",
    image: "/decors/modular-tv-entertainment-wall.jpg",
    tags: ["Courtyard flow", "CAD zoning"],
  },
  {
    id: "furniture-styling",
    title: "Furniture & Bespoke Styling",
    desc: "Solid Nilgiris teak, Chettinad rosewood credenzas, Thanjavur brass accents and handwoven linens.",
    image: "/decors/chettinad-teak-diwan-bench.jpg",
    tags: ["Solid teak", "Chettinad brass"],
  },
  {
    id: "consultation",
    title: "Atelier Consultation",
    desc: "One-to-one styling sessions at our Mettupalayam atelier in Coimbatore, or a digital walk-through of your plans.",
    image: "/decors/chettinad-ganesha-mandala-panel.jpg",
    tags: ["Mettupalayam atelier", "Spatial audit"],
  },
  {
    id: "renovation",
    title: "Heritage Renovation",
    desc: "Heritage bungalows brought back to life: Athangudi tiles restored, modular kitchens worked in.",
    image: "/images/service-heritage-renovation.jpg",
    tags: ["Heritage restoration", "Turnkey build"],
  },
  {
    id: "lighting",
    title: "Circadian & Ambient Lighting",
    desc: "Layered brass wall sconces, a soft glow for the pooja alcove and lanterns for the central courtyard.",
    image: "/decors/mythical-garuda-living-totem.jpg",
    tags: ["Circadian glow", "Brass sconces"],
  },
  {
    id: "materials",
    title: "Colour & Material Selection",
    desc: "Handmade Athangudi tiles, polished Sadarahalli granite, natural lime plasters and solid teak finishes.",
    image: "/decors/teak-timber-block-armchairs.jpg",
    tags: ["Athangudi tiles", "Natural lime"],
  },
];

const pad = (n: number) => String(n).padStart(2, "0");

export function ServicesSection() {
  const rootRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  /** The boards take turns until the visitor picks one themselves. */
  const [touring, setTouring] = useState(true);
  const [inView, setInView] = useState(false);
  const [motion, setMotion] = useState(false);

  /** When a board last opened: hover waits until the boards have resized under the cursor. */
  const pickedAt = useRef(0);
  const pick = (i: number) => {
    setTouring(false);
    setActive(i);
  };
  useEffect(() => {
    pickedAt.current = performance.now();
  }, [active]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    setMotion(document.documentElement.dataset.motion === "on");

    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    io.observe(root);

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (document.documentElement.dataset.motion !== "on") return;
      // The boards rise into place one after another.
      gsap.fromTo(
        ".sv-board",
        { autoAlpha: 0, y: 70, clipPath: "inset(18% 0% 0% 0% round 22px)" },
        {
          autoAlpha: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0% round 22px)",
          duration: 1.05,
          ease: "power3.out",
          stagger: 0.07,
          clearProps: "clipPath",
          scrollTrigger: { trigger: ".sv-boards", start: "top 80%", toggleActions: "play none none reverse" },
        }
      );
    });

    return () => {
      io.disconnect();
      mm.revert();
    };
  }, []);

  const next = () => setActive((i) => (i + 1) % SERVICES.length);
  const countdown = touring && inView && motion;

  return (
    <section ref={rootRef} id="services" className="sv" aria-labelledby="sv-title">
      <div className="sv-inner">
        <SectionHeading
          id="sv-title"
          tone="dark"
          eyebrow="Comprehensive interior platform"
          meta={`${pad(SERVICES.length)} disciplines`}
          title="All your ideas,"
          accent="one atelier."
          lead="From mood boards to final renders, Timberfry Studios brings every part of your design journey together in one place."
        />

        <div
          className="sv-boards"
          onKeyDown={(e) => {
            if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
            e.preventDefault();
            const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
            const to = (active + dir + SERVICES.length) % SERVICES.length;
            pick(to);
            rootRef.current?.querySelector<HTMLButtonElement>(`#sv-tab-${SERVICES[to].id}`)?.focus();
          }}
        >
          {SERVICES.map((s, i) => {
            const open = i === active;
            return (
              <article
                key={s.id}
                className="sv-board"
                data-open={open}
                data-cursor={open ? undefined : "Open"}
                style={{ "--i": i } as CSSProperties}
                onPointerMove={(e) => {
                  if (e.pointerType !== "mouse" || open || performance.now() - pickedAt.current < 480) return;
                  pick(i);
                }}
              >
                <div className="sv-media" aria-hidden="true">
                  <Image src={s.image} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
                </div>
                <span className="sv-veil" aria-hidden="true" />

                <h3 className="sv-h">
                  <button
                    type="button"
                    id={`sv-tab-${s.id}`}
                    className="sv-tab"
                    aria-expanded={open}
                    aria-controls={`sv-body-${s.id}`}
                    onClick={() => pick(i)}
                  >
                    <span className="sr-only">{s.title}</span>
                  </button>
                </h3>

                <span className="sv-no" aria-hidden="true">
                  {pad(i + 1)}
                </span>
                <span className="sv-plus" aria-hidden="true">
                  <Plus />
                </span>
                <span className="sv-spine" aria-hidden="true">
                  {s.title}
                </span>

                <div className="sv-content">
                  <p className="sv-name" aria-hidden="true">
                    {s.title}
                  </p>
                  <div className="sv-body" id={`sv-body-${s.id}`}>
                    <div className="sv-body-in">
                      <p className="sv-desc">{s.desc}</p>
                      <div className="sv-foot">
                        <ul className="sv-tags">
                          {s.tags.map((t) => (
                            <li key={t}>{t}</li>
                          ))}
                        </ul>
                        <button type="button" className="sv-cta" aria-haspopup="dialog" onClick={openConsultation}>
                          Book a consultation
                          <ArrowUpRight aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {open && countdown && <span key={active} className="sv-countdown" aria-hidden="true" onAnimationEnd={next} />}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ServicesSection;
