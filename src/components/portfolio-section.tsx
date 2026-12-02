"use client";

import React, { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/section-heading";
import { galleryItems, type GalleryCategory, type GalleryItem } from "@/lib/gallery-data";
import { showGalleryCollection } from "@/lib/gallery-nav";
import { projectById, projects, type Project } from "@/lib/projects";
import { headerOffset, smoothScrollTo } from "@/lib/smooth-scroll";
import { initials, testimonialById, workPanelNotes, type Testimonial } from "@/lib/testimonials";

/**
 * Our Work: a deck of coloured panels, one per kind of work the studio makes.
 *
 * The panels stick under the header one after another: each new one slides
 * up over the last, which tips back, shrinks and dims behind it, until the
 * whole deck scrolls away together. Each panel carries a short client note, a
 * strip of pieces from that collection and a "See the collection" pill that
 * follows the cursor and opens the Gallery on that collection.
 *
 * As a panel arrives its type is set in: the title lines rise out of their
 * masks, the description follows word by word, then the note and the pieces.
 *
 * Styles: portfolio-section.css beside this file, imported by globals.css.
 */

type Panel = {
  collection: GalleryCategory;
  title: [string, string];
  text: string;
  /** Panel colour. Every one carries ivory text at 4.5:1 or more. */
  colour: string;
  note: Testimonial;
  thumbs: GalleryItem[];
  /** A home from this collection, linked as its case study. */
  project: Project;
};

const bySrc = (srcs: string[]) =>
  srcs.flatMap((src) => galleryItems.filter((item) => item.src === src));

const note = (id: string) => {
  const t = testimonialById(id);
  if (!t) throw new Error(`Our Work: no testimonial "${id}"`);
  return t;
};

const project = (id: string) => {
  const p = projectById(id);
  if (!p) throw new Error(`Our Work: no project "${id}"`);
  return p;
};

const PANELS: Panel[] = [
  {
    collection: "living",
    title: ["Living rooms", "& lounges"],
    text: "Sofas, lounges and media walls built around solid teak, drawn to the light of the room and made on our Coimbatore floor.",
    colour: "#595B52",
    note: note(workPanelNotes.living),
    project: project("coimbatore-racecourse"),
    thumbs: bySrc([
      "/decors/IMG-20261112-WA0027(1).jpg",
      "/decors/teak-woven-living-suite.jpg",
      "/decors/IMG-20261112-WA0030(1).jpg",
      "/decors/teak-platform-low-sofa.jpg",
    ]),
  },
  {
    collection: "bedrooms",
    title: ["Bedrooms", "& suites"],
    text: "Beds, headboards and wardrobes made to outlast the people who sleep in them, with the storage worked into the joinery.",
    colour: "#94482A",
    note: note(workPanelNotes.bedrooms),
    project: project("chennai-boatclub"),
    thumbs: bySrc([
      "/decors/modern-minimalist-teak-bed.jpg",
      "/decors/IMG-20261112-WA0010(1).jpg",
      "/decors/IMG-20261112-WA0297(1).jpg",
      "/decors/IMG-20261112-WA0005(1).jpg",
    ]),
  },
  {
    collection: "furniture",
    title: ["Diwans, daybeds", "& heirlooms"],
    text: "Chettinad diwans, swings and armchairs cut with traditional joinery, each one made to order for one room and one family.",
    colour: "#2A2B23",
    note: note(workPanelNotes.furniture),
    project: project("nilgiris-highland"),
    thumbs: bySrc([
      "/decors/chettinad-teak-diwan-bench.jpg",
      "/decors/teak-daybed-fretwork-drawers.jpg",
      "/decors/IMG-20261112-WA0032(1).jpg",
    ]),
  },
  {
    collection: "sacred",
    title: ["Pooja rooms", "& carved art"],
    text: "Mandirs, deity reliefs and carved panels, hand-cut with temple discipline and finished to sit beside a century-old door.",
    colour: "#6B5B4B",
    note: note(workPanelNotes.sacred),
    project: project("madurai-heritage"),
    thumbs: bySrc(["/decors/lord-krishna-flute-relief.jpg"]),
  },
];

/** How many pieces of each collection the Gallery holds. */
const COUNTS = Object.fromEntries(
  PANELS.map((p) => [p.collection, galleryItems.filter((item) => item.category === p.collection).length])
) as Record<GalleryCategory, number>;

const pad = (n: number) => String(n).padStart(2, "0");

export function PortfolioSection() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia(root);

    // Type is set in as each panel arrives.
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (document.documentElement.dataset.motion !== "on") return;
      gsap.utils.toArray<HTMLElement>(".wk-panel", root).forEach((panel) => {
        const q = gsap.utils.selector(panel);
        gsap
          .timeline({
            defaults: { ease: "power3.out" },
            scrollTrigger: { trigger: panel, start: "top 70%", toggleActions: "play none none reverse" },
          })
          .fromTo(q(".wk-kicker"), { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.6 }, 0)
          .fromTo(q("[data-wk-line]"), { autoAlpha: 0, yPercent: 115 }, { autoAlpha: 1, yPercent: 0, duration: 1, stagger: 0.12 }, 0.05)
          .fromTo(q(".wk-w"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.014 }, 0.35)
          .fromTo(q(".wk-story"), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.6)
          .fromTo(q(".wk-thumb"), { autoAlpha: 0, y: 48, rotation: 2 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.9, stagger: 0.08 }, 0.3)
          .fromTo(q(".wk-note"), { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.5);
      });
    });

    // Each card sticks under the header; as the next one slides up over it,
    // the stuck card tips back a little, shrinks and dims, so the stack reads
    // as a deck. The sticking itself is CSS (position: sticky), so it stays
    // locked to the scroll; only the tilt is scrubbed here.
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (document.documentElement.dataset.motion !== "on") return;
      const panels = gsap.utils.toArray<HTMLElement>(".wk-panel", root);
      panels.forEach((panel, i) => {
        const next = panels[i + 1];
        if (!next) return;
        const shade = panel.querySelector<HTMLElement>(".wk-shade");
        const stickAt = () => parseFloat(getComputedStyle(next).top) || 0;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: next,
            start: "top bottom",
            end: () => `top ${stickAt()}px`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        tl.fromTo(
          panel,
          { scale: 1, rotationX: 0 },
          { scale: 0.92, rotationX: -7, transformPerspective: 1400, transformOrigin: "50% 0%" },
          0
        );
        if (shade) tl.fromTo(shade, { opacity: 0 }, { opacity: 0.42 }, 0);
      });
    });

    // Mobile & short-screen card entrance animations so mobile gets smooth motion too.
    mm.add("(max-width: 899px) and (prefers-reduced-motion: no-preference), (max-height: 579px) and (prefers-reduced-motion: no-preference)", () => {
      if (document.documentElement.dataset.motion !== "on") return;
      gsap.utils.toArray<HTMLElement>(".wk-panel", root).forEach((panel) => {
        gsap.fromTo(
          panel,
          { y: 44, opacity: 0, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.75,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: panel,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    });

    // The pill follows the cursor over a panel, clamped inside the panel so it
    // never sticks to the top/bottom edges on scroll-in.
    mm.add("(hover: hover) and (pointer: fine)", () => {
      const off: Array<() => void> = [];
      gsap.utils.toArray<HTMLElement>(".wk-panel", root).forEach((panel) => {
        const pill = panel.querySelector<HTMLElement>(".wk-cta");
        if (!pill) return;
        gsap.set(pill, { x: 0, y: 0 });
        const toX = gsap.quickTo(pill, "x", { duration: 0.4, ease: "power3" });
        const toY = gsap.quickTo(pill, "y", { duration: 0.4, ease: "power3" });
        const clampOffset = (e: PointerEvent) => {
          const box = panel.getBoundingClientRect();
          const maxX = Math.max(0, box.width / 2 - 110);
          const maxY = Math.max(0, box.height / 2 - 48);
          const x = Math.min(maxX, Math.max(-maxX, e.clientX - box.left - box.width / 2));
          const y = Math.min(maxY, Math.max(-maxY, e.clientY - box.top - box.height / 2));
          return { x, y };
        };
        // Over the project link the pill steps aside, so the link can be
        // hovered and clicked (the pill otherwise sits under the cursor).
        const story = panel.querySelector<HTMLElement>(".wk-story");
        const overStory = (e: PointerEvent) => {
          if (!story) return false;
          const r = story.getBoundingClientRect();
          return e.clientX >= r.left - 8 && e.clientX <= r.right + 8 && e.clientY >= r.top - 8 && e.clientY <= r.bottom + 8;
        };
        const follow = (e: PointerEvent) => {
          panel.classList.toggle("wk-on-story", overStory(e));
          const { x, y } = clampOffset(e);
          toX(x);
          toY(y);
        };
        const enter = (e: PointerEvent) => {
          const { x, y } = clampOffset(e);
          gsap.set(pill, { x, y });
          follow(e);
        };
        const leave = () => {
          panel.classList.remove("wk-on-story");
          toX(0);
          toY(0);
        };
        panel.addEventListener("pointerenter", enter);
        panel.addEventListener("pointermove", follow);
        panel.addEventListener("pointerleave", leave);
        off.push(() => {
          panel.removeEventListener("pointerenter", enter);
          panel.removeEventListener("pointermove", follow);
          panel.removeEventListener("pointerleave", leave);
        });
      });
      return () => off.forEach((fn) => fn());
    });

    return () => mm.revert();
  }, []);

  const openCollection = (e: React.MouseEvent<HTMLAnchorElement>, id: GalleryCategory) => {
    const gallery = document.getElementById("gallery");
    if (!gallery) return;
    e.preventDefault();
    showGalleryCollection(id);
    smoothScrollTo(gallery, { offset: -headerOffset() });
    history.replaceState(null, "", "#gallery");
  };

  return (
    <section ref={rootRef} id="portfolio" className="wk" aria-labelledby="wk-title">
      <div className="wk-intro">
        <SectionHeading
          id="wk-title"
          eyebrow="Our Work"
          meta={`${PANELS.length} collections`}
          title="What we build,"
          accent="our ways to make a home."
          lead={
            <>
              Four collections from one Coimbatore workshop. Scroll the deck, open any of them in the gallery, or{" "}
              <Link href="/work" className="wk-lead-link">
                step inside {projects.length} finished homes
              </Link>
              .
            </>
          }
        />
      </div>

      <div className="wk-stage">
        <div className="wk-deck" style={{ "--n": PANELS.length } as CSSProperties}>
          {PANELS.map((panel, i) => (
            <article
              key={panel.collection}
              className="wk-panel"
              data-cursor="hide"
              style={{ "--bg": panel.colour, "--i": i } as CSSProperties}
              aria-labelledby={`wk-panel-${panel.collection}`}
            >
              <div className="wk-top">
                <div>
                  <p className="wk-kicker">
                    Collection {pad(i + 1)} · {COUNTS[panel.collection]} pieces
                  </p>
                  <h3 id={`wk-panel-${panel.collection}`} className="wk-title">
                    <span className="wk-line">
                      <span data-wk-line>{panel.title[0]}</span>
                    </span>{" "}
                    <span className="wk-line wk-title-soft">
                      <span data-wk-line>{panel.title[1]}</span>
                    </span>
                  </h3>
                  <p className="wk-text">
                    {panel.text.split(" ").map((word, k) => (
                      <React.Fragment key={k}>
                        <span className="wk-w">{word}</span>{" "}
                      </React.Fragment>
                    ))}
                  </p>
                  <Link href={`/work/${panel.project.id}`} className="wk-story">
                    <span className="wk-story-label">Inside a home</span>
                    <span className="wk-story-title">{panel.project.title}</span>
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                </div>
                <span className="wk-no" aria-hidden="true">
                  <span data-wk-line>{pad(i + 1)}</span>
                </span>
              </div>

              <div className="wk-bottom">
                <figure className="wk-note">
                  <blockquote>&ldquo;{panel.note.quote}&rdquo;</blockquote>
                  <figcaption>
                    <span className="wk-avatar" aria-hidden="true">
                      {initials(panel.note.name)}
                    </span>
                    <span>
                      <span className="wk-name">{panel.note.name}</span>
                      <span className="wk-role">{panel.note.role}</span>
                    </span>
                  </figcaption>
                </figure>

                <ul className="wk-thumbs" data-count={panel.thumbs.length}>
                  {panel.thumbs.map((item) => (
                    <li key={item.src} className="wk-thumb">
                      <Image
                        src={item.src}
                        alt={item.title}
                        fill
                        sizes="(min-width: 900px) 240px, 40vw"
                        className="object-cover"
                        style={item.crop ? { objectPosition: "50% 0%" } : undefined}
                      />
                    </li>
                  ))}
                </ul>
              </div>

              {/* GSAP moves the link; the pill inside it carries the CSS centring and grow. */}
              <a
                href="#gallery"
                className="wk-cta"
                data-cursor="hide"
                onClick={(e) => openCollection(e, panel.collection)}
              >
                <span className="wk-cta-pill">
                  <span>
                    See the collection<span className="sr-only">: {panel.title.join(" ")}, in the Gallery</span>
                  </span>
                  <ArrowUpRight aria-hidden="true" />
                </span>
              </a>

              <span className="wk-shade" aria-hidden="true" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PortfolioSection;
