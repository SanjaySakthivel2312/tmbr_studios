import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, StudioContact, type LegalSection } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms for using the Timberfry Studios website and the designs, photographs and words on it.",
  alternates: { canonical: "/terms" },
};

/*
 * Terms for the website itself. Each project's scope, price and schedule live
 * in its own written quotation or agreement. Have this reviewed by someone
 * qualified before launch.
 */

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <p>
        This website is run by Timberfry Studios of Mettupalayam, Coimbatore, Tamil Nadu. By using it, you agree to
        these terms. If you don’t agree, please don’t use the site.
      </p>
    ),
  },
  {
    id: "using-the-site",
    title: "Using the website",
    body: (
      <>
        <p>You’re welcome to browse, share links to our pages and contact us through the site. Please don’t:</p>
        <ul>
          <li>copy, scrape or republish the site’s content, beyond sharing a link or a single image with credit;</li>
          <li>send us spam, or anything unlawful, abusive or harmful through our forms or chats;</li>
          <li>try to break, overload or gain unauthorised access to the site.</li>
        </ul>
      </>
    ),
  },
  {
    id: "our-work",
    title: "Our designs, photographs and words",
    body: (
      <p>
        The designs, drawings, furniture and carvings shown here, and the site’s photographs, text and branding,
        belong to Timberfry Studios or to the people who licensed them to us. They’re here to show our work. Please
        ask us before reproducing them, and don’t use them to have our designs made by someone else.
      </p>
    ),
  },
  {
    id: "projects",
    title: "Prices, timelines and projects",
    body: (
      <>
        <p>
          Anything on this site about costs, timelines, materials or what’s included is a general guide, not an
          offer. The scope, price and schedule of your project are set out in the written quotation or agreement we
          give you, and that document governs our work together.
        </p>
        <p>
          Sending an inquiry or booking a consultation doesn’t commit you, or us, to a project.
        </p>
      </>
    ),
  },
  {
    id: "natural-materials",
    title: "Natural materials",
    body: (
      <p>
        We work in solid teak and other natural materials, carved and finished by hand. Grain, colour and small
        details vary from piece to piece and can look different on screen, so a finished piece won’t be identical to
        the photographs here. That’s the nature of the craft, not a defect.
      </p>
    ),
  },
  {
    id: "links",
    title: "Links to other services",
    body: (
      <p>
        The site links to services we don’t run, such as WhatsApp and Google Maps, and shows a map drawn from
        OpenStreetMap data. Their own terms apply when you use them, and we aren’t responsible for their content or
        availability.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Accuracy and liability",
    body: (
      <p>
        We work to keep this site accurate and running, but it’s provided as it is, and we can’t promise it will
        always be complete, current or available. As far as the law allows, we aren’t liable for any loss that comes
        from relying on the website alone. Nothing in these terms limits any liability that can’t be limited by law.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of India. Any dispute about them or the website will be handled by the
        courts at Coimbatore, Tamil Nadu.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms from time to time; the date at the top shows the latest version. How we handle
        personal data is covered by our <Link href="/privacy">Privacy Policy</Link>.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    body: (
      <>
        <p>Questions about these terms are welcome:</p>
        <StudioContact />
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of"
      accent="Use"
      intro={
        <p>
          The ground rules for using this website. Your project itself is covered by the quotation or agreement we
          make with you.
        </p>
      }
      sections={sections}
    />
  );
}
