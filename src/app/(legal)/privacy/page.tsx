import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, StudioContact, type LegalSection } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What Timberfry Studios collects through this website, why, who sees it, and your rights over it.",
  alternates: { canonical: "/privacy" },
};

/*
 * Written for this site as it is built today: an inquiry form, WhatsApp and
 * email links, a map, web fonts, and no analytics or advertising. Update it
 * if any of that changes, and have it reviewed by someone qualified before
 * launch.
 */

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <p>
        Timberfry Studios is an interior design and teak furniture studio in Mettupalayam, Coimbatore, Tamil Nadu.
        We decide how the personal data sent to us through this website is used, which makes us its “data
        fiduciary” under India’s Digital Personal Data Protection Act, 2023. Our contact details are at the end
        of this page.
      </p>
    ),
  },
  {
    id: "what-we-collect",
    title: "What we collect",
    body: (
      <>
        <p>We only collect what you choose to send us:</p>
        <ul>
          <li>
            <strong>Through our inquiry forms:</strong> your name, email address, and, if you add them, your phone
            number, city or region, and your message about your home or project.
          </li>
          <li>
            <strong>When you write or call:</strong> whatever you share with us by email, phone or WhatsApp,
            such as photos or drawings of your space.
          </li>
        </ul>
        <p>
          Like every website, our host’s servers also record basic technical details of each visit (your IP
          address, browser and the pages requested) to deliver the site and keep it secure. We don’t use these
          to identify you.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use-it",
    title: "How we use it",
    body: (
      <>
        <p>We use your details to:</p>
        <ul>
          <li>reply to your inquiry and arrange a consultation or site visit;</li>
          <li>prepare designs, quotations and, if you become a client, carry out your project;</li>
          <li>keep the records the law requires of us, such as invoices.</li>
        </ul>
        <p>
          We don’t sell your data, rent it out or use it for advertising, and we won’t add you to a mailing list
          unless you ask us to.
        </p>
      </>
    ),
  },
  {
    id: "who-sees-it",
    title: "Who sees it",
    body: (
      <>
        <p>
          Our own team, and only the outside services we need to run the site and talk to you, each of which
          handles your data on our behalf:
        </p>
        <ul>
          <li>
            <strong>Our email delivery service</strong> (Resend), which carries form inquiries from the website to
            our inbox.
          </li>
          <li>
            <strong>Our website host</strong>, which serves the site and keeps the technical records described
            above.
          </li>
          <li>
            <strong>WhatsApp</strong> (Meta), if you choose to message us there. Your chat is then also covered by
            WhatsApp’s own privacy policy.
          </li>
        </ul>
        <p>
          Some of these services store data outside India. We may also share information where the law requires
          it.
        </p>
      </>
    ),
  },
  {
    id: "outside-services",
    title: "Things this site loads from elsewhere",
    body: (
      <>
        <p>
          A few parts of the page come from other services, which see your IP address when your browser asks them
          for it, just as any website you visit does:
        </p>
        <ul>
          <li>
            <strong>The map</strong> in our Contact section, drawn from OpenStreetMap data served by OpenFreeMap.
          </li>
          <li>
            <strong>One typeface</strong> (General Sans), served by Fontshare. Our other typefaces are stored on our
            own site.
          </li>
          <li>
            <strong>Google Maps and WhatsApp</strong>, but only if you click a “Get directions”, “Open in Google
            Maps” or WhatsApp link.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and storage",
    body: (
      <p>
        We don’t use analytics, advertising or tracking cookies. The site keeps one small note in your browser’s
        local storage to remember whether you’ve already closed or used our consultation prompt, so it doesn’t keep
        appearing. It holds nothing about who you are, and clearing your browser’s site data removes it.
      </p>
    ),
  },
  {
    id: "how-long",
    title: "How long we keep it",
    body: (
      <p>
        We keep inquiries for as long as we need them to reply and to follow up on your project. If you become a
        client, we keep project records for as long as the work, any warranty and the law (for example tax law)
        require. When we no longer need your data, we delete it. You can ask us to delete it sooner at any time.
      </p>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <>
        <p>Under the Digital Personal Data Protection Act, 2023, you can ask us to:</p>
        <ul>
          <li>tell you what personal data of yours we hold and how we use it;</li>
          <li>correct, complete or update it;</li>
          <li>delete it, unless the law requires us to keep it;</li>
          <li>stop using it, if you withdraw the consent you gave when you sent it;</li>
          <li>deal with someone you nominate, should you be unable to yourself.</li>
        </ul>
        <p>
          Write to us at the address below. If you’re not happy with our answer, you can complain to the Data
          Protection Board of India.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Keeping it safe",
    body: (
      <p>
        The site is served over an encrypted connection (HTTPS), and only the people who need your details to
        answer you or work on your project can see them. No system is perfectly secure, but if something ever went
        wrong with your data we would tell you and the authorities as the law requires.
      </p>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        This website is meant for adults planning work on their homes. We don’t knowingly collect personal data
        from anyone under 18. If you think a child has sent us their details, let us know and we’ll delete them.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        If we change how we handle personal data, we’ll update this page and the date at the top. See also our{" "}
        <Link href="/terms">Terms of Use</Link>.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact and grievances",
    body: (
      <>
        <p>
          For any question, request or complaint about your personal data, write to us and we’ll reply as soon as
          we can:
        </p>
        <StudioContact />
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy"
      accent="Policy"
      intro={
        <p>
          The short version: we only collect what you send us, we use it to answer you and to design your home, and
          we never sell it. The details are below.
        </p>
      }
      sections={sections}
    />
  );
}
