import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "@/components/footer";

/**
 * The frame for the pages away from the home page (the legal pages and the
 * project pages): a slim bar with the studio's mark and a way back, the page,
 * and the site's footer. Styles: the .lp-bar rules in legal-page.css.
 */
export function PageShell({
  back = { href: "/", label: "Back to the site" },
  children,
}: {
  back?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <div className="lp-shell">
      <header className="lp-bar">
        <Link href="/" className="lp-brand">
          <Image src="/images/timberfry-studios-mark.png" alt="" width={34} height={34} />
          <span>Timberfry Studios</span>
        </Link>
        <Link href={back.href} className="lp-back">
          <span aria-hidden="true">←</span> {back.label}
        </Link>
      </header>
      <main className="lp-main">{children}</main>
      <Footer />
    </div>
  );
}

export default PageShell;
