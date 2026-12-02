import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FounderCredit } from "@/components/founder-credit";
import { Reveal } from "@/components/motion/reveal";
import { projects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Homes made by Timberfry Studios, start to finish: what each family asked for, what we made in our Mettupalayam atelier, and the pieces that went in.",
  alternates: { canonical: "/work" },
};

const pad = (n: number) => String(n).padStart(2, "0");

/** /work: every project, as a grid of cards. */
export default function WorkPage() {
  return (
    <div className="cs">
      <header className="cs-index-head">
        <p className="cs-eyebrow">
          <span className="cs-dot" aria-hidden="true" />
          Projects
          <span className="cs-rule" aria-hidden="true" />
          {projects.length} homes
        </p>
        <h1 className="cs-index-title">
          Homes we&apos;ve made, <em>start to finish.</em>
        </h1>
        <p className="cs-index-lead">
          What each family asked for, what we made for them in our Mettupalayam atelier, and the pieces that went
          into the house.
        </p>
      </header>

      <Reveal as="ul" className="cs-cards" stagger={0.08}>
        {projects.map((project, i) => (
          <li key={project.id}>
            <Link href={`/work/${project.id}`} className="cs-card">
              <span className="cs-card-media">
                <Image
                  src={project.image}
                  alt={project.alt}
                  fill
                  sizes="(min-width: 1100px) 380px, (min-width: 680px) 45vw, 92vw"
                  className="object-cover"
                  style={project.focus ? { objectPosition: project.focus } : undefined}
                />
              </span>
              <span className="cs-card-meta">
                {pad(i + 1)} · {project.category} · {project.year}
              </span>
              <h2 className="cs-card-title">{project.title}</h2>
              <span className="cs-card-place">{project.location}</span>
            </Link>
          </li>
        ))}
      </Reveal>

      <FounderCredit label="Every project led by" />
    </div>
  );
}
