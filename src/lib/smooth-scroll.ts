import type Lenis from "lenis";

/**
 * How far a section must stop below the top of the viewport to clear the fixed
 * site header. Measures the header's top bar plus its bottom padding rather than
 * the whole header, so the open mobile menu (which lives inside the header and
 * is closing as the scroll starts) isn't counted.
 */
export function headerOffset(header: HTMLElement | null = document.querySelector("header")) {
  if (!header) return 0;
  const bar = header.firstElementChild;
  if (!bar) return header.offsetHeight;
  const top = header.getBoundingClientRect().top;
  const padBottom = parseFloat(getComputedStyle(header).paddingBottom) || 0;
  return Math.round(bar.getBoundingClientRect().bottom - top + padBottom);
}

/**
 * Smooth-scrolls to an element through the page's Lenis instance (exposed by
 * SmoothScrollProvider), falling back to native scrolling when it's missing.
 * Use this instead of hash jumps or scrollIntoView, which bypass Lenis.
 */
export function smoothScrollTo(
  target: HTMLElement,
  { offset = 0, onComplete }: { offset?: number; onComplete?: () => void } = {}
) {
  const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.4, onComplete });
    return;
  }
  window.scrollTo({
    top: target.getBoundingClientRect().top + window.scrollY + offset,
    behavior: "smooth",
  });
  onComplete?.();
}
