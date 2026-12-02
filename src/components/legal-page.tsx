import React from "react";
import { ATELIER, HOURS_LABEL } from "@/lib/atelier";
import { LEGAL_UPDATED, STUDIO_EMAIL, STUDIO_PHONE } from "@/lib/site";

/**
 * The layout every legal page shares (Privacy, Terms, Colophon): a title with
 * the site's serif accent, the date it last changed, a contents list that
 * stays in view on wide screens, and the sections themselves.
 *
 * Styles: legal-page.css beside this file.
 */

export type LegalSection = { id: string; title: string; body: React.ReactNode };

export function LegalPage({
  title,
  accent,
  intro,
  sections,
  showUpdated = true,
}: {
  /** The title's first words, then its accent in the serif italic. */
  title: string;
  accent: string;
  intro: React.ReactNode;
  sections: LegalSection[];
  showUpdated?: boolean;
}) {
  return (
    <article className="lp">
      <header className="lp-hero">
        <p className="lp-eyebrow">
          <span aria-hidden="true" />
          Timberfry Studios
        </p>
        <h1 className="lp-title">
          {title} <em>{accent}</em>
        </h1>
        <div className="lp-intro">{intro}</div>
        {showUpdated && (
          <p className="lp-updated">
            Last updated <time dateTime={LEGAL_UPDATED.iso}>{LEGAL_UPDATED.label}</time>
          </p>
        )}
      </header>

      <div className="lp-body">
        <nav className="lp-toc" aria-label="On this page">
          <p className="lp-toc-title">On this page</p>
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="lp-sections">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="lp-section" aria-labelledby={`${s.id}-title`}>
              <h2 id={`${s.id}-title`}>
                <span className="lp-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {s.title}
              </h2>
              {s.body}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}

/** How to reach the studio, as a small card. */
export function StudioContact() {
  return (
    <dl className="lp-card">
      <div>
        <dt>Email</dt>
        <dd>
          <a href={`mailto:${STUDIO_EMAIL}`}>{STUDIO_EMAIL}</a>
        </dd>
      </div>
      <div>
        <dt>Phone</dt>
        <dd>
          <a href={STUDIO_PHONE.href}>{STUDIO_PHONE.label}</a>
        </dd>
      </div>
      <div>
        <dt>Atelier</dt>
        <dd>
          {ATELIER.name}
          <br />
          {ATELIER.street}
          <br />
          {ATELIER.locality}, {ATELIER.region}, {ATELIER.country}
        </dd>
      </div>
      <div>
        <dt>Hours</dt>
        <dd>{HOURS_LABEL} (IST)</dd>
      </div>
    </dl>
  );
}

export default LegalPage;
