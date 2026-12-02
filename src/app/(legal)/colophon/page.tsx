import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Colophon",
  description: "The typefaces, map data and tools behind the Timberfry Studios website.",
  alternates: { canonical: "/colophon" },
};

const sections: LegalSection[] = [
  {
    id: "type",
    title: "Typefaces",
    body: (
      <ul>
        <li>
          <strong>Plus Jakarta Sans</strong> for body text, and <strong>General Sans</strong> (Indian Type Foundry,
          via Fontshare) for the footer.
        </li>
        <li>
          <strong>Cormorant Garamond</strong> for the italic accents in our headings.
        </li>
        <li>
          <strong>Oswald</strong> for the giant wordmark in the footer.
        </li>
        <li>
          <strong>Caveat</strong> for the handwriting in our notebook, and <strong>Geist Mono</strong> for labels and
          figures.
        </li>
      </ul>
    ),
  },
  {
    id: "map",
    title: "The map",
    body: (
      <p>
        Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, served as vector
        tiles by <a href="https://openfreemap.org">OpenFreeMap</a> in the{" "}
        <a href="https://openmaptiles.org">OpenMapTiles</a> schema, and drawn in our own colours with{" "}
        <a href="https://maplibre.org">MapLibre</a>.
      </p>
    ),
  },
  {
    id: "built-with",
    title: "Built with",
    body: (
      <>
        <p>
          Next.js and React, styled with Tailwind CSS, and set in motion with GSAP, Lenis and Motion. Icons are from
          Lucide; the WhatsApp mark is from Simple Icons.
        </p>
        <p>Designed and built for Timberfry Studios, Mettupalayam, Coimbatore.</p>
      </>
    ),
  },
];

export default function ColophonPage() {
  return (
    <LegalPage
      title="The"
      accent="colophon"
      intro={<p>The type, data and tools this website is made with, and the people whose work it builds on.</p>}
      sections={sections}
      showUpdated={false}
    />
  );
}
