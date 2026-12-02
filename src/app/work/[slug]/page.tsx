import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FounderCredit } from "@/components/founder-credit";
import { Reveal } from "@/components/motion/reveal";
import { nextProject, projectById, projectPhotos, projects } from "@/lib/projects";
import { initials, testimonialById } from "@/lib/testimonials";

type Props = { params: Promise<{ slug: string }> };

const pad = (n: number) => String(n).padStart(2, "0");

/** Every project is built ahead of time; any other address is a 404. */
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = projectById((await params).slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/work/${project.id}` },
    openGraph: {
      title: `${project.title} · Timberfry Studios`,
      description: project.summary,
      images: [{ url: project.image, alt: project.alt }],
    },
  };
}

/**
 * One project, start to finish: the brief, what the studio made, the scope
 * and materials, more photos, the client's words, who led it, and the next
 * project. Content: projects.ts. Styles: case-study.css.
 *
 * Every project is prerendered in full. The Suspense boundary is for client
 * navigations: the address is only known on the click, so the skeleton shows
 * at once while the page arrives (Next's instant-navigation rule).
 */
export default function ProjectPage({ params }: Props) {
  return (
    <Suspense fallback={<ProjectSkeleton />}>
      <ProjectStory params={params} />
    </Suspense>
  );
}

function ProjectSkeleton() {
  return (
    <div className="cs" aria-busy="true" aria-label="Loading the project">
      <div className="cs-head">
        <div className="cs-head-copy">
          <span className="cs-skel cs-skel-line" />
          <span className="cs-skel cs-skel-title" />
          <span className="cs-skel cs-skel-title cs-skel-short" />
          <span className="cs-skel cs-skel-text" />
        </div>
        <span className="cs-hero cs-skel" />
      </div>
    </div>
  );
}

async function ProjectStory({ params }: Props) {
  const project = projectById((await params).slug);
  if (!project) notFound();

  const number = projects.indexOf(project) + 1;
  const photos = projectPhotos(project);
  const quote = project.testimonialId ? testimonialById(project.testimonialId) : undefined;
  const next = nextProject(project);

  const facts = [
    ["Location", project.location],
    ["Area", project.area],
    ["Year", project.year],
    ["Took", project.duration],
  ] as const;

  return (
    <article className="cs">
      <header className="cs-head">
        <div className="cs-head-copy">
          <nav className="cs-crumbs" aria-label="Breadcrumb">
            <Link href="/work">Projects</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{project.category}</span>
            <span className="cs-crumbs-count">
              {pad(number)} of {pad(projects.length)}
            </span>
          </nav>
          <h1 className="cs-title">{project.title}</h1>
          <p className="cs-summary">{project.summary}</p>
          <dl className="cs-facts">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Reveal variant="clip" className="cs-hero" start="top 98%">
          <Image
            src={project.image}
            alt={project.alt}
            fill
            priority
            sizes="(min-width: 960px) 580px, 92vw"
            className="object-cover"
            style={project.focus ? { objectPosition: project.focus } : undefined}
          />
        </Reveal>
      </header>

      <div className="cs-story">
        <section className="cs-chapter" aria-labelledby="cs-brief">
          <h2 id="cs-brief" className="cs-h">
            <span className="cs-num">01</span>The brief
          </h2>
          <div className="cs-prose">
            {project.brief.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>
        <section className="cs-chapter" aria-labelledby="cs-made">
          <h2 id="cs-made" className="cs-h">
            <span className="cs-num">02</span>What we made
          </h2>
          <div className="cs-prose">
            {project.approach.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>
      </div>

      <div className="cs-spec">
        <section aria-labelledby="cs-scope">
          <h2 id="cs-scope">Scope</h2>
          <ul>
            {project.scope.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="cs-materials" className="cs-spec-materials">
          <h2 id="cs-materials">Materials</h2>
          <ul>
            {project.materials.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="cs-photos" aria-labelledby="cs-photos-title">
        <div className="cs-photos-head">
          <h2 id="cs-photos-title" className="cs-h">
            <span className="cs-num">03</span>In the home
          </h2>
          <p>{photos.length} pieces from this project</p>
        </div>
        <div className="cs-grid">
          {photos.map((photo) => (
            <Reveal as="figure" key={photo.src} className="cs-photo" y={36}>
              {photo.crop ? (
                // Catalogue composites: show the top, not the strip of thumbnails at the foot.
                <span
                  className="cs-photo-media cs-photo-crop"
                  style={{ aspectRatio: `${photo.width} / ${Math.round(photo.height * 0.7)}` }}
                >
                  <Image
                    src={photo.src}
                    alt={photo.title}
                    fill
                    sizes="(min-width: 720px) 560px, 92vw"
                    className="object-cover"
                  />
                </span>
              ) : (
                <span className="cs-photo-media">
                  <Image
                    src={photo.src}
                    alt={photo.title}
                    width={photo.width}
                    height={photo.height}
                    sizes="(min-width: 720px) 560px, 92vw"
                  />
                </span>
              )}
              <figcaption>{photo.title}</figcaption>
            </Reveal>
          ))}
        </div>
      </section>

      {quote && (
        <figure className="cs-quote">
          <blockquote>&ldquo;{quote.quote}&rdquo;</blockquote>
          <figcaption>
            <span className="cs-avatar" aria-hidden="true">
              {initials(quote.name)}
            </span>
            <span>
              <span className="cs-quote-name">{quote.name}</span>
              <span className="cs-quote-role">{quote.role}</span>
            </span>
          </figcaption>
        </figure>
      )}

      <FounderCredit />

      <nav className="cs-next" aria-label="Next project">
        <Link href={`/work/${next.id}`} className="cs-next-link">
          <span className="cs-next-text">
            <span className="cs-next-label">Next project</span>
            <span className="cs-next-title">{next.title}</span>
            <span className="cs-next-meta">
              {next.location} · {next.year}
            </span>
          </span>
          <span className="cs-next-thumb">
            <Image
              src={next.image}
              alt=""
              fill
              sizes="160px"
              className="object-cover"
              style={next.focus ? { objectPosition: next.focus } : undefined}
            />
          </span>
          <ArrowRight className="cs-next-arrow" aria-hidden="true" />
        </Link>
      </nav>
    </article>
  );
}
