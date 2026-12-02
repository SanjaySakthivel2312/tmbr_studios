import React from "react";
import { ATELIER, GOOGLE_MAPS_URL, HOURS_SCHEMA } from "@/lib/atelier";
import { FOUNDER, SITE_NAME, SITE_URL, STUDIO_EMAIL, STUDIO_PHONE } from "@/lib/site";

/**
 * The studio as structured data (schema.org), so search engines can show its
 * address, hours, phone and map pin in local results. Rendered once, on the
 * home page. Add the studio's social profiles to `sameAs` once they're live.
 */
const business = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  "@id": `${SITE_URL}/#business`,
  name: SITE_NAME,
  description:
    "Bespoke teak interiors, furniture, pooja rooms and carved art, designed and handcrafted at our atelier in Mettupalayam, Coimbatore.",
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/images/timberfry-studios-mark.png`,
  image: `${SITE_URL}/opengraph-image.jpg`,
  email: STUDIO_EMAIL,
  telephone: STUDIO_PHONE.e164,
  foundingDate: String(FOUNDER.since),
  founder: {
    "@type": "Person",
    name: FOUNDER.name,
    jobTitle: FOUNDER.role,
    image: `${SITE_URL}${FOUNDER.portrait.src}`,
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: ATELIER.street,
    addressLocality: ATELIER.locality,
    addressRegion: "Tamil Nadu",
    postalCode: "641305",
    addressCountry: "IN",
  },
  geo: { "@type": "GeoCoordinates", latitude: ATELIER.lngLat[1], longitude: ATELIER.lngLat[0] },
  hasMap: GOOGLE_MAPS_URL,
  openingHoursSpecification: [HOURS_SCHEMA],
  areaServed: ["Tamil Nadu", "Kerala", "Karnataka"],
  sameAs: [] as string[],
};

export function BusinessJsonLd() {
  return (
    <script
      type="application/ld+json"
      // Escaping "<" keeps the JSON from closing the script tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(business).replace(/</g, "\\u003c") }}
    />
  );
}

export default BusinessJsonLd;
