import type { MetadataRoute } from "next";
import { projects } from "@/lib/projects";
import { LEGAL_UPDATED, SITE_URL } from "@/lib/site";

/** /sitemap.xml: every page, for search engines. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/work`, changeFrequency: "monthly", priority: 0.8 },
    ...projects.map((project) => ({
      url: `${SITE_URL}/work/${project.id}`,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
    { url: `${SITE_URL}/privacy`, lastModified: LEGAL_UPDATED.iso, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified: LEGAL_UPDATED.iso, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/colophon`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
