"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

/**
 * Shown in place of a page that failed to render. "Try again" re-renders it;
 * the error itself is logged to the console for debugging.
 * Styles: components/status-page.css.
 */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="sp">
      <Link href="/" className="sp-brand">
        <Image src="/images/timberfry-studios-mark.png" alt="" width={34} height={34} />
        <span>Timberfry Studios</span>
      </Link>

      <div className="sp-body" role="alert">
        <p className="sp-code" aria-hidden="true">
          Oops
        </p>
        <p className="sp-eyebrow">Something went wrong</p>
        <h1 className="sp-title">
          A joint came <em>loose.</em>
        </h1>
        <p className="sp-text">
          This page didn&apos;t load properly. Try again, and if it keeps happening, you can always reach us on the
          phone or WhatsApp.
        </p>
        <div className="sp-actions">
          <button type="button" className="sp-btn sp-btn-primary" onClick={() => retry()}>
            Try again
          </button>
          <Link href="/" className="sp-btn">
            Back to the home page
          </Link>
        </div>
      </div>
    </main>
  );
}
