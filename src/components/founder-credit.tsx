import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FOUNDER } from "@/lib/site";

/**
 * "Led by Muthusekar": the founder's card at the foot of the project pages,
 * with the way to start a project of your own. Styles: case-study.css.
 */
export function FounderCredit({ label = "Led by" }: { label?: string }) {
  return (
    <aside className="cs-led" aria-label={`${label} ${FOUNDER.name}`}>
      <Image src={FOUNDER.face} alt="" width={84} height={84} className="cs-led-face" />
      <div className="cs-led-who">
        <p className="cs-led-label">{label}</p>
        <p className="cs-led-name">{FOUNDER.name}</p>
        <p className="cs-led-role">
          {FOUNDER.role} · at the bench since {FOUNDER.since}
        </p>
      </div>
      <div className="cs-led-actions">
        <Link href="/#contact" className="cs-btn">
          Plan a home like this
        </Link>
        <Link href="/#founder" className="cs-led-more">
          Meet {FOUNDER.name}
          <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}

export default FounderCredit;
