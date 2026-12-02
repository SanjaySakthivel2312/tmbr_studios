"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import Image, { getImageProps } from "next/image";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import type Lenis from "lenis";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  CROP_VISIBLE,
  galleryCollections,
  galleryItems,
  interleaved,
  type GalleryCategory,
  type GalleryItem,
} from "@/lib/gallery-data";
import { onShowGalleryCollection } from "@/lib/gallery-nav";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { pieceMessage, whatsappLink } from "@/lib/whatsapp";

/**
 * Gallery: the workshop's pieces printed as a photographer's contact sheet.
 *
 * Every piece sits in the same square frame on strips of film laid across a
 * sheet of proof paper, numbered along the edge like a real roll, and the
 * best of them are ringed or ticked in grease pencil. With a mouse the cursor
 * becomes a loupe that magnifies the frame under it; a click or a tap opens
 * the full-screen viewer. Each strip slides onto the sheet as it scrolls in,
 * and its prints develop up from blank paper.
 *
 * Styles: gallery-section.css beside this file.
 */

type Filter = "all" | GalleryCategory;
type Cell = { item: GalleryItem; n: number };

const EASE = [0.22, 1, 0.36, 1] as const;
/** Strips added by each "Show more". */
const STRIPS_PER_PAGE = 3;
/** How far the loupe magnifies. */
const ZOOM = 2.4;

const COLLECTION_NAME = new Map(galleryCollections.map((c) => [c.id, c.name]));

/** Each filter's pieces, best first. "All" alternates collections. */
const LISTS: Record<Filter, GalleryItem[]> = {
  all: interleaved(),
  ...(Object.fromEntries(
    galleryCollections.map((c) => [
      c.id,
      galleryItems
        .filter((item) => item.category === c.id)
        .sort((a, b) => b.quality - a.quality),
    ]),
  ) as Record<GalleryCategory, GalleryItem[]>),
};

const FILTERS: { id: Filter; name: string; blurb: string }[] = [
  {
    id: "all",
    name: "All",
    blurb: "Every piece below left our Coimbatore workshop. Open any one to see it up close.",
  },
  ...galleryCollections.map((c) => ({ id: c.id, name: c.name, blurb: c.blurb })),
];

/* Frames per strip follow the breakpoints. The server renders four, which the
   client corrects on hydration - the section is far below the fold. */
const WIDE = "(min-width: 1280px)";
const MEDIUM = "(min-width: 768px)";
function subscribeFrames(onChange: () => void) {
  const queries = [WIDE, MEDIUM].map((q) => window.matchMedia(q));
  queries.forEach((q) => q.addEventListener("change", onChange));
  return () => queries.forEach((q) => q.removeEventListener("change", onChange));
}
const framesPerStrip = () =>
  window.matchMedia(WIDE).matches ? 6 : window.matchMedia(MEDIUM).matches ? 4 : 3;

const pad = (n: number) => String(n).padStart(2, "0");
const f1 = (n: number) => n.toFixed(1);

/** How much a frame enlarges a catalogue composite (`crop`) so the strip of
    detail thumbnails along its foot stays out of the square. */
function cropScale(item: Pick<GalleryItem, "width" | "height" | "crop">) {
  if (!item.crop) return 1;
  // The share of the photo's height a top-aligned square shows.
  const shown = Math.min(1, item.width / item.height);
  return Math.max(1, shown / CROP_VISIBLE);
}

/** A small seeded random, so the pencil marks come out the same every visit. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A grease-pencil ring round a frame: a squarish loop, a little loose, that
    runs on past where it began. Drawn in a 100 x 100 box. */
function ringPath(seed: number) {
  const rand = seeded(seed * 7919 + 17);
  const start = -2.5 + rand() * 0.7;
  const steps = 22;
  const pts: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = start + (i / steps) * Math.PI * 2 * 1.13;
    const r = 45 + (rand() - 0.5) * 2.4 + (i / steps) * 2.6;
    const c = Math.cos(t);
    const s = Math.sin(t);
    pts.push([50 + r * Math.sign(c) * Math.abs(c) ** 0.6, 50 + r * Math.sign(s) * Math.abs(s) ** 0.6]);
  }
  // Catmull-Rom through the points, as cubic Béziers.
  let d = `M${f1(pts[0][0])},${f1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += ` C${f1(p1[0] + (p2[0] - p0[0]) / 6)},${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)},${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return d;
}

const TICK = "M12,56 C22,62 30,72 38,84 C52,56 70,32 92,12";
const NOTES = ["the one.", "print this", "client fave", "hero shot"];

type Mark = { kind: "ring"; note: string } | { kind: "tick" };

/** The pencil marks on one strip: the five-star pieces ringed (two at most),
    otherwise a tick on its first four-star piece. */
function marksFor(cells: Cell[]) {
  const marks = new Map<number, Mark>();
  for (const { item, n } of cells) {
    if (item.quality >= 5 && marks.size < 2) marks.set(n, { kind: "ring", note: NOTES[n % NOTES.length] });
  }
  if (!marks.size) {
    const pick = cells.find((c) => c.item.quality >= 4);
    if (pick) marks.set(pick.n, { kind: "tick" });
  }
  return marks;
}

/** A larger rendition of a photo for the loupe, from the image optimiser. */
const loupeSources = new Map<string, string>();
function loupeSrc(src: string, width: number, height: number) {
  let url = loupeSources.get(src);
  if (!url) {
    url = getImageProps({ src, alt: "", width: 540, height: Math.round((540 * height) / width) }).props.src;
    loupeSources.set(src, url);
  }
  return url;
}

/**
 * The loupe: follows a mouse over the strips and shows the frame under it
 * magnified, framed by black film where the lens runs off the photo. It reads
 * each frame's photo and size from the frame's data attributes.
 */
function useLoupe(sheetRef: RefObject<HTMLDivElement | null>, loupeRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const sheet = sheetRef.current;
    const loupe = loupeRef.current;
    const lens = loupe?.querySelector<HTMLElement>(".gl-loupe-lens");
    const win = loupe?.querySelector<HTMLElement>(".gl-loupe-win");
    const photo = loupe?.querySelector<HTMLElement>(".gl-loupe-photo");
    const tagNo = loupe?.querySelector<HTMLElement>(".gl-loupe-no");
    const tagTitle = loupe?.querySelector<HTMLElement>(".gl-loupe-title");
    if (!sheet || !loupe || !lens || !win || !photo || !tagNo || !tagTitle) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    let x = 0;
    let y = 0;
    let inside = false;
    let frame: HTMLElement | null = null;
    let raf = 0;

    const hide = () => {
      loupe.removeAttribute("data-on");
      frame = null;
    };

    const aim = () => {
      raf = 0;
      if (!inside || !fine.matches) return hide();
      const under = document.elementFromPoint(x, y);
      const strip = under?.closest<HTMLElement>(".gl-strip");
      if (!strip || !sheet.contains(strip)) return hide();

      const target = under?.closest<HTMLElement>("[data-gl-src]") ?? null;
      loupe.style.transform = `translate(${x}px, ${y}px)`;
      loupe.setAttribute("data-on", "");
      loupe.toggleAttribute("data-empty", !target);
      if (!target) {
        // Over the film between frames: the lens shows bare film.
        frame = null;
        win.style.width = "0px";
        return;
      }

      const w = Number(target.dataset.glW);
      const h = Number(target.dataset.glH);
      const crop = target.dataset.glCrop === "true";
      if (target !== frame) {
        frame = target;
        const low = target.querySelector("img")?.currentSrc;
        photo.style.backgroundImage = `url("${loupeSrc(target.dataset.glSrc ?? "", w, h)}")${low ? `, url("${low}")` : ""}`;
        tagNo.textContent = target.dataset.glNo ?? "";
        tagTitle.textContent = target.dataset.glTitle ?? "";
      }

      // Where the photo sits inside its frame (cover, a composite top-aligned and enlarged).
      const r = target.getBoundingClientRect();
      const scale = Math.max(r.width / w, r.height / h) * cropScale({ width: w, height: h, crop });
      const pw = w * scale;
      const ph = h * scale;
      const left = (r.width - pw) / 2;
      const top = crop ? 0 : (r.height - ph) / 2;
      const radius = lens.offsetWidth / 2;

      win.style.width = `${r.width * ZOOM}px`;
      win.style.height = `${r.height * ZOOM}px`;
      win.style.transform = `translate(${radius - (x - r.left) * ZOOM}px, ${radius - (y - r.top) * ZOOM}px)`;
      photo.style.width = `${pw * ZOOM}px`;
      photo.style.height = `${ph * ZOOM}px`;
      photo.style.transform = `translate(${left * ZOOM}px, ${top * ZOOM}px)`;
    };

    const queue = () => {
      if (!raf) raf = requestAnimationFrame(aim);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      inside = true;
      x = e.clientX;
      y = e.clientY;
      queue();
    };
    const leave = () => {
      inside = false;
      queue();
    };
    // The page scrolls under a still mouse: look again at what is under it.
    const scroll = () => inside && queue();
    const down = () => hide();

    sheet.addEventListener("pointermove", move);
    sheet.addEventListener("pointerleave", leave);
    sheet.addEventListener("click", down);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      sheet.removeEventListener("pointermove", move);
      sheet.removeEventListener("pointerleave", leave);
      sheet.removeEventListener("click", down);
      window.removeEventListener("scroll", scroll);
    };
  }, [sheetRef, loupeRef]);
}

export function GallerySection() {
  const [filter, setFilter] = useState<Filter>("all");
  const [pages, setPages] = useState(1);
  const [open, setOpen] = useState<number | null>(null);
  const perStrip = useSyncExternalStore(subscribeFrames, framesPerStrip, () => 4);
  const sheetRef = useRef<HTMLDivElement>(null);
  const loupeRef = useRef<HTMLDivElement>(null);

  const list = LISTS[filter];
  const visible = useMemo(
    () => list.slice(0, pages * STRIPS_PER_PAGE * perStrip),
    [list, pages, perStrip],
  );
  const strips = useMemo(() => {
    const out: Cell[][] = [];
    visible.forEach((item, n) => {
      if (n % perStrip === 0) out.push([]);
      out[out.length - 1].push({ item, n });
    });
    return out;
  }, [visible, perStrip]);
  const roll = Math.max(0, FILTERS.findIndex((f) => f.id === filter));
  const active = FILTERS[roll];

  useLoupe(sheetRef, loupeRef);

  // The sheet's height feeds every scroll trigger below it (the pinned
  // portfolio included), so re-measure once the new layout has settled.
  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 450);
    return () => window.clearTimeout(id);
  }, [filter, pages, perStrip]);

  const choose = (next: Filter) => {
    if (next === filter) return;
    setFilter(next);
    setPages(1);
  };

  // "See the collection" on an Our Work panel opens the Gallery on that kind of work.
  useEffect(
    () =>
      onShowGalleryCollection((id) => {
        setFilter(id);
        setPages(1);
        setOpen(null);
      }),
    []
  );

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="gallery"
        aria-labelledby="gallery-title"
        className="relative w-full bg-cream text-ink py-24 sm:py-32 border-t border-brass/20 overflow-x-clip"
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <SectionHeading
            id="gallery-title"
            className="mb-12 sm:mb-14"
            eyebrow="Gallery"
            meta={`${galleryItems.length} pieces`}
            title="Crafted in teak,"
            accent="carved by hand."
            lead="Sofas and daybeds, temple-grade pooja panels, carved art for the walls. Every piece is drawn in our studio and finished by hand on our own workshop floor."
          />

          {/* Collection filter - stays in reach while the sheet scrolls */}
          <div className="sticky top-[4.75rem] z-30 -mx-6 sm:mx-0 px-6 sm:px-0 mb-4">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-full border border-brass/25 bg-ivory/85 p-1 backdrop-blur-md shadow-[0_10px_30px_-18px_rgba(8,9,11,0.35)] w-max max-w-full">
              {FILTERS.map((f) => {
                const selected = f.id === filter;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => choose(f.id)}
                    className={cn(
                      "relative shrink-0 rounded-full px-4 py-2 text-xs sm:text-[13px] font-medium transition-colors duration-300 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-terracotta",
                      selected ? "text-ivory" : "text-umber hover:text-ink",
                    )}
                  >
                    {selected && (
                      <motion.span
                        layoutId="gallery-filter-pill"
                        className="absolute inset-0 rounded-full bg-ink"
                        transition={{ type: "spring", stiffness: 380, damping: 34 }}
                      />
                    )}
                    <span className="relative whitespace-nowrap">
                      {f.name}
                      <sup className={cn("ml-1 font-mono text-[9px]", selected ? "text-brass-light" : "text-brass-deep")}>
                        {LISTS[f.id].length}
                      </sup>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-11 sm:h-7 mb-6 sm:mb-8 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={active.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="text-sm text-umber/90 line-clamp-2 sm:truncate"
              >
                {active.blurb}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* The contact sheet */}
          <div ref={sheetRef} className="gl-sheet">
            <div className="gl-sheet-head">
              <p className="gl-sheet-title">
                Proofs · {filter === "all" ? "the whole workshop" : active.name}
              </p>
              <p className="gl-sheet-meta">
                Roll {pad(roll + 1)} · {list.length} frames
              </p>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={filter}
                className="gl-strips"
                exit={{ opacity: 0, y: 16, transition: { duration: 0.25 } }}
              >
                {strips.map((cells, s) => (
                  <Strip
                    key={s}
                    no={s}
                    cells={cells}
                    perStrip={perStrip}
                    onOpen={setOpen}
                  />
                ))}
              </motion.div>
            </AnimatePresence>

            <div className="gl-sheet-foot">
              <span>checked at the bench, Coimbatore</span>
              <span className="gl-hint-fine">hover a frame to look closer · click to open</span>
              <span className="gl-hint-touch">tap a frame to open it</span>
            </div>
          </div>

          {/* Load more */}
          <div className="mt-14 sm:mt-20 flex flex-col items-center gap-4">
            <div className="h-px w-48 bg-brass/20 overflow-hidden" aria-hidden>
              <motion.div
                className="h-full bg-terracotta origin-left"
                animate={{ scaleX: visible.length / list.length }}
                transition={{ duration: 0.6, ease: EASE }}
              />
            </div>
            <p className="font-mono text-xs tracking-widest text-umber uppercase">
              {pad(visible.length)} of {pad(list.length)}
              {filter !== "all" && ` · ${active.name}`}
            </p>
            {visible.length < list.length && (
              <button
                type="button"
                onClick={() => setPages((p) => p + 1)}
                className="group mt-2 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-cream px-6 py-3 text-sm font-medium text-ink transition-colors duration-300 hover:bg-ink hover:text-ivory cursor-pointer"
              >
                Show more pieces
                <Plus className="size-4 transition-transform duration-300 group-hover:rotate-90" />
              </button>
            )}
          </div>
        </div>

        {/* The loupe (mouse only; see useLoupe) */}
        <div ref={loupeRef} className="gl-loupe" aria-hidden="true">
          <div className="gl-loupe-lens">
            <div className="gl-loupe-glass">
              <div className="gl-loupe-win">
                <div className="gl-loupe-photo" />
              </div>
            </div>
            <p className="gl-loupe-tag">
              <span className="gl-loupe-no" />
              <span className="gl-loupe-title" />
            </p>
          </div>
        </div>

        <AnimatePresence>
          {open !== null && (
            <Lightbox
              items={list}
              index={open}
              onIndex={setOpen}
              onClose={() => setOpen(null)}
            />
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}

/** One strip of film: a row of frames between two sprocketed edges. It slides
    onto the sheet, and its prints develop, the first time it scrolls in. */
function Strip({
  no,
  cells,
  perStrip,
  onOpen,
}: {
  no: number;
  cells: Cell[];
  perStrip: number;
  onOpen: (n: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.setAttribute("data-in", "");
        io.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const marks = marksFor(cells);
  const blanks = Math.max(0, perStrip - cells.length);

  return (
    <div
      ref={ref}
      className="gl-strip"
      data-cursor="hide"
      style={{ "--cols": perStrip, "--dir": no % 2 ? 1 : -1 } as CSSProperties}
    >
      <span className="gl-edge" aria-hidden="true">
        <span>Timberfry · teak 400</span>
        <span>{pad(no + 1)}</span>
      </span>
      <ul className="gl-frames">
        {cells.map(({ item, n }, j) => {
          const mark = marks.get(n);
          const scale = cropScale(item);
          return (
            <li key={item.src} className="gl-cell" style={{ "--j": j } as CSSProperties}>
              <button
                type="button"
                className="gl-frame"
                onClick={() => onOpen(n)}
                aria-label={`View ${item.title}, ${COLLECTION_NAME.get(item.category)}, full screen`}
                data-cursor="hide"
                data-gl-src={item.src}
                data-gl-w={item.width}
                data-gl-h={item.height}
                data-gl-crop={item.crop ? "true" : undefined}
                data-gl-no={pad(n + 1)}
                data-gl-title={item.title}
              >
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  sizes="(min-width: 1280px) 200px, (min-width: 768px) 25vw, 33vw"
                  className="gl-img"
                  style={item.crop ? { objectPosition: "50% 0", scale: String(scale), transformOrigin: "50% 0" } : undefined}
                />
              </button>
              <span className="gl-num" aria-hidden="true">
                <span>{n + 1}</span>
                <span>▸ {n + 1}A</span>
              </span>
              {mark?.kind === "ring" && (
                <>
                  <svg className="gl-ring" viewBox="0 0 100 100" aria-hidden="true">
                    <path d={ringPath(n)} pathLength={1} />
                  </svg>
                  <span className="gl-note" aria-hidden="true">
                    {mark.note}
                  </span>
                </>
              )}
              {mark?.kind === "tick" && (
                <svg className="gl-tick" viewBox="0 0 100 100" aria-hidden="true">
                  <path d={TICK} pathLength={1} />
                </svg>
              )}
            </li>
          );
        })}
        {Array.from({ length: blanks }, (_, b) => (
          <li key={`blank-${b}`} className="gl-cell" aria-hidden="true">
            <span className="gl-frame gl-blank" />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Lightbox({
  items,
  index,
  onIndex,
  onClose,
}: {
  items: GalleryItem[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const item = items[index];
  const total = items.length;
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const swipe = useRef<number | null>(null);
  const [direction, setDirection] = useState(1);

  const step = useCallback(
    (d: number) => {
      setDirection(d);
      onIndex((index + d + total) % total);
    },
    [index, total, onIndex],
  );

  // Freeze the page behind the viewer and hand focus back on close.
  useEffect(() => {
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    const previous = document.activeElement as HTMLElement | null;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      previous?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Tab") {
        // Keep focus inside the viewer.
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>("button, a[href]");
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      } else return;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, step]);

  if (!item) return null;
  const collection = COLLECTION_NAME.get(item.category);

  return createPortal(
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title}, ${index + 1} of ${total}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="fixed inset-0 z-[100] flex flex-col bg-ink/95 text-ivory backdrop-blur-md"
    >
      <div className="flex items-center justify-between px-5 sm:px-8 py-4">
        <p className="font-mono text-xs tracking-widest text-linen/70 uppercase">
          {pad(index + 1)} / {pad(total)}
          <span className="hidden sm:inline"> · {collection}</span>
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close viewer"
          className="grid size-11 place-items-center rounded-full border border-ivory/20 text-ivory transition-colors hover:bg-ivory hover:text-ink cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brass-light"
        >
          <X className="size-5" />
        </button>
      </div>

      <div
        className="relative flex-1 min-h-0 mx-3 sm:mx-16 touch-pan-y"
        onClick={(e) => e.target === e.currentTarget && onClose()}
        onPointerDown={(e) => (swipe.current = e.clientX)}
        onPointerUp={(e) => {
          if (swipe.current === null) return;
          const dx = e.clientX - swipe.current;
          swipe.current = null;
          if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
        }}
      >
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={item.src}
            custom={direction}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 80, scale: 0.98 }),
              center: { opacity: 1, x: 0, scale: 1 },
              exit: (d: number) => ({ opacity: 0, x: d * -80, scale: 0.98 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.5, ease: EASE }}
            className="pointer-events-none absolute inset-0"
          >
            <Image
              src={item.src}
              alt={item.title}
              fill
              loading="eager"
              sizes="(min-width: 640px) 85vw, 100vw"
              className="object-contain"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-end justify-between gap-6 px-5 sm:px-8 py-5 sm:py-6">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-widest text-brass-light">
            {collection}
          </p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.h3
              key={item.src}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="mt-1 font-serif text-2xl sm:text-3xl font-light tracking-tight truncate"
            >
              {item.title}
            </motion.h3>
          </AnimatePresence>
        </div>
        <div className="flex shrink-0 gap-2">
          <a
            href={whatsappLink(pieceMessage(item.title, collection))}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Ask about ${item.title} on WhatsApp`}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-ivory/20 px-3 sm:px-4 text-sm font-medium text-ivory transition-colors hover:border-[#25D366] hover:bg-[#25D366] hover:text-[#0b2e1a] outline-none focus-visible:ring-2 focus-visible:ring-brass-light"
          >
            <WhatsAppIcon className="size-[18px]" />
            <span className="hidden sm:inline">Ask about this piece</span>
          </a>
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous piece"
            className="grid size-11 place-items-center rounded-full border border-ivory/20 transition-colors hover:bg-ivory hover:text-ink cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brass-light"
          >
            <ArrowLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next piece"
            className="grid size-11 place-items-center rounded-full bg-ivory text-ink transition-colors hover:bg-brass-light cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brass-light"
          >
            <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </motion.div>,
    document.body,
  );
}

export default GallerySection;
