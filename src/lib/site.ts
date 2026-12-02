/**
 * The site's own details: its address on the web and how to reach the studio.
 * A plain module (no "use client"), so server code such as the inquiry action,
 * the sitemap and the search data can import it as well as components.
 */

/**
 * The live site's address. Set NEXT_PUBLIC_SITE_URL on the host (for example
 * https://www.timberfry.com) so share previews, the sitemap and search data
 * point at the real domain.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export const SITE_NAME = "Timberfry Studios";

export const STUDIO_EMAIL = "timberfrystudios@gmail.com";

export const STUDIO_PHONE = { label: "+91 95007 14721", href: "tel:+919500714721", e164: "+919500714721" };

/**
 * The studio's founder. Shown in the Founder section, the About notebook's
 * sign-off, the consultation dialog, on every project page and in the search
 * data. `face` is a square crop of the portrait for small round avatars.
 */
export const FOUNDER = {
  name: "Muthusekar",
  role: "Founder & master craftsman",
  since: 2000,
  portrait: { src: "/images/founder/muthusekar-portrait.webp", width: 1536, height: 1480 },
  face: "/images/founder/muthusekar-avatar.webp",
  alt: "Muthusekar, founder of Timberfry Studios, standing with his arms folded in front of a slatted wooden wall",
} as const;

/** When the legal pages last changed; shown on each page and in the sitemap. */
export const LEGAL_UPDATED = { iso: "2026-12-01", label: "1 December 2026" };
