import type { MetadataRoute } from "next";

/**
 * Two indexable routes: the canonical home URL (client-first) and
 * /recruiter (same experience, recruiter metadata + its own canonical).
 * The ?mode=recruiter / ?mode=client variants are the same page
 * (canonicalised to "/"), so they are intentionally not listed.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://swapnil-thite.vercel.app",
      lastModified: new Date("2026-12-20"),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://swapnil-thite.vercel.app/recruiter",
      lastModified: new Date("2026-12-22"),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://swapnil-thite.vercel.app/apps",
      lastModified: new Date("2026-12-23"),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...["skillgrid", "anvix", "skillpath", "stocksense", "codequest"].map(
      (slug) => ({
        url: `https://swapnil-thite.vercel.app/apps/${slug}`,
        lastModified: new Date("2026-12-23"),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }),
    ),
  ];
}
