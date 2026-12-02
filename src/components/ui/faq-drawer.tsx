"use client";

import {
  useEffect,
  useId,
  useRef,
  type AnchorHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * FAQ as a card-index drawer, adapted from the Tactile UI "FAQ Index" block.
 *
 * A slim recessed tray of index cards standing one behind another, each
 * question typed along a card's top edge with its subject on a staggered
 * tab. Opening one lifts it out of the drawer and opens its ruled face with
 * the answer typed on it. The drawer front carries a label holder and a cup
 * pull; after it, the Ask key.
 *
 * Mechanism: native <details>/<summary>. One card is one disclosure, and with
 * `single` the cards share a `name`, so opening one closes the others. The
 * card lifts with a transform; its face opens by the browser's own
 * details-content transition, so nothing is measured and nothing runs at rest.
 *
 * Unlike the original block, this renders as ordinary React markup (so the
 * questions are in the server HTML), takes its cards as props, uses the
 * site's fonts instead of ~150 KB of embedded ones, and has one finish, themed
 * to the site palette. Styles: faq-drawer.css beside this file, imported by
 * globals.css. Typed text uses --font-typed (Geist Mono, set in layout.tsx).
 *
 * Accessibility: a section named by its h2; each question a summary (a
 * disclosure button with its expanded state), the answer its content.
 * Keyboard: Tab to a card, Enter or Space to open or close it.
 */

export type FaqDrawerCard = {
  id: string;
  /** The subject on the card's tab: one short word ("Costs", "Timeline"). */
  tab: string;
  q: string;
  /** The answer, typed on the card's ruled face: text, paragraphs or a list. */
  a: ReactNode;
};

export type FaqDrawerProps = {
  cards: readonly FaqDrawerCard[];
  /** Small caps line above the title. */
  label?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  /** The text on the drawer's label holder. */
  drawer?: string;
  /** Which card starts open (0-based), or null for none. */
  open?: number | null;
  /**
   * A media query. When set, the `open` card starts closed and is pulled out
   * once the drawer has slid into view, but only where the query matches:
   * "(min-width: 960px)" leaves phones with every question in sight.
   */
  openWhen?: string;
  /** Opening one card closes the others. */
  single?: boolean;
  /** Beside the Ask key. */
  askNote?: ReactNode;
  askLabel?: ReactNode;
  /** http(s), mailto, tel, a path or a #hash. Anything else falls back to #contact. */
  askHref?: string;
  /** Extra props for the Ask key, such as an onClick that opens a dialog. */
  askProps?: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "children">;
  /** Called when a card opens or closes. */
  onToggle?: (index: number, open: boolean) => void;
  id?: string;
  className?: string;
  style?: CSSProperties;
};

/** Tabs sit at three stations along the top edge, as a filing clerk staggers them. */
const TAB_STATIONS = [0.04, 0.37, 0.7] as const;
const tabStation = (i: number) => TAB_STATIONS[i % TAB_STATIONS.length];

/** How far into the drawer a card stands: 0 at the front, 1 at the back. */
const depthOf = (i: number, n: number) => (n <= 1 ? 0 : (n - 1 - i) / (n - 1));

/** The index printed on a card: Q.01, Q.02... */
const cardNumber = (i: number) => `Q.${String(i + 1).padStart(2, "0")}`;

/** When the first cards have landed in the drawer (see .fq-card in the stylesheet). */
const PULL_AFTER_MS = 1100;

/** A link the Ask key may carry: a page, a path, mail or a phone, never a script. */
const safeHref = (href: string | undefined, fallback = "#contact") => {
  const s = String(href ?? "").trim();
  return /^(https?:\/\/|mailto:|tel:|\/|#|\.\/|\.\.\/)/i.test(s) ? s : fallback;
};

export function FaqDrawer({
  cards,
  label,
  title,
  lead,
  drawer = "Index",
  open = 0,
  openWhen,
  single = true,
  askNote,
  askLabel = "Ask us",
  askHref,
  askProps,
  onToggle,
  id,
  className,
  style,
}: FaqDrawerProps) {
  const rootRef = useRef<HTMLElement>(null);
  const uid = useId();
  const titleId = `${uid}-title`;
  const n = cards.length;

  // The drawer slides onto the desk and its cards drop in the first time it
  // scrolls into view (the pre-state is in the stylesheet, motion-on only).
  // With openWhen, the open card is pulled once the cards have landed.
  useEffect(() => {
    const root = rootRef.current;
    const drawerEl = root?.querySelector(".fq-drawer");
    if (!root || !drawerEl) return;
    let timer = 0;

    const arrive = () => {
      root.dataset.arrived = "true";
      if (!openWhen || open == null || !window.matchMedia(openWhen).matches) return;
      const moving = document.documentElement.dataset.motion === "on";
      timer = window.setTimeout(() => {
        const details = [...root.querySelectorAll<HTMLDetailsElement>(".fq-card")];
        // Leave it be if a card was opened by hand meanwhile.
        if (details[open] && !details.some((d) => d.open)) details[open].open = true;
      }, moving ? PULL_AFTER_MS : 0);
    };

    if (typeof IntersectionObserver === "undefined") {
      arrive();
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        arrive();
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    io.observe(drawerEl);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [open, openWhen]);

  return (
    <section ref={rootRef} id={id} className={cn("fq", className)} style={style} aria-labelledby={titleId}>
      <div className="fq-wrap">
        <header className="fq-head">
          {label && <p className="fq-label">{label}</p>}
          <h2 className="fq-title" id={titleId}>
            {title}
          </h2>
          {lead && <div className="fq-lead">{lead}</div>}
        </header>

        <div className="fq-cabinet">
          <div className="fq-drawer">
            <div className="fq-tray">
              {cards.map((card, i) => (
                <details
                  key={card.id}
                  className="fq-card"
                  name={single ? uid : undefined}
                  open={!openWhen && open === i}
                  onToggle={(e) => onToggle?.(i, e.currentTarget.open)}
                  style={
                    {
                      "--k": i,
                      "--depth": depthOf(i, n).toFixed(3),
                      "--tab-at": tabStation(i),
                    } as CSSProperties
                  }
                >
                  <summary className="fq-edge">
                    <span className="fq-tab" aria-hidden="true">
                      {card.tab}
                    </span>
                    <span className="fq-no" aria-hidden="true">
                      {cardNumber(i)}
                    </span>
                    <span className="fq-q">{card.q}</span>
                    <span className="fq-mark" aria-hidden="true" />
                  </summary>
                  <div className="fq-face">
                    <div className="fq-a">{card.a}</div>
                    <p className="fq-filed" aria-hidden="true">
                      Filed under {card.tab} · {cardNumber(i)}
                    </p>
                  </div>
                </details>
              ))}
            </div>
            <div className="fq-front" aria-hidden="true">
              <span className="fq-holder">
                <span className="fq-holder-card">{drawer}</span>
              </span>
              <span className="fq-pull" />
            </div>
          </div>

          <div className="fq-ask">
            {askNote && <p className="fq-note">{askNote}</p>}
            <a {...askProps} className="fq-key" href={safeHref(askHref)}>
              <span>{askLabel}</span>
              <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FaqDrawer;
