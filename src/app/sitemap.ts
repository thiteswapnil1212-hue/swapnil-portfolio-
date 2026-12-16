import type { MetadataRoute } from "next";

/**
 * Single-page portfolio: the canonical home URL is the only indexable
 * route. The ?mode=recruiter / ?mode=client variants are the same page
 * (canonicalised to "/"), so they are intentionally not listed.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://swapnil-portfolio-silk.vercel.app",
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
