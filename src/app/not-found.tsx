import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
};

/** Any address the site doesn't have. Styles: components/status-page.css. */
export default function NotFound() {
  return (
    <main className="sp">
      <Link href="/" className="sp-brand">
        <Image src="/images/timberfry-studios-mark.png" alt="" width={34} height={34} />
        <span>Timberfry Studios</span>
      </Link>

      <div className="sp-body">
        <p className="sp-code" aria-hidden="true">
          404
        </p>
        <p className="sp-eyebrow">Page not found</p>
        <h1 className="sp-title">
          This room isn&apos;t on <em>the plan.</em>
        </h1>
        <p className="sp-text">
          The page you&apos;re looking for has moved, or never existed. Let&apos;s get you back to the studio.
        </p>
        <div className="sp-actions">
          <Link href="/" className="sp-btn sp-btn-primary">
            Back to the home page
          </Link>
          <Link href="/#contact" className="sp-btn">
            Contact the studio
          </Link>
        </div>
      </div>
    </main>
  );
}
