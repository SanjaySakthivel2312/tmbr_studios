import type { GalleryCategory } from "@/lib/gallery-data";

/**
 * Lets another section open the Gallery on one collection: the Our Work
 * panels each end in "See the collection", which filters the Gallery to that
 * kind of work before scrolling up to it.
 */

const SHOW_EVENT = "timberfry:gallery-collection";

export function showGalleryCollection(id: GalleryCategory) {
  window.dispatchEvent(new CustomEvent<GalleryCategory>(SHOW_EVENT, { detail: id }));
}

export function onShowGalleryCollection(handler: (id: GalleryCategory) => void) {
  const listener = (event: Event) => handler((event as CustomEvent<GalleryCategory>).detail);
  window.addEventListener(SHOW_EVENT, listener);
  return () => window.removeEventListener(SHOW_EVENT, listener);
}
