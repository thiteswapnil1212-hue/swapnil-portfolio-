import type { MetadataRoute } from "next";

/**
 * AEO: explicitly allow AI search/user-fetch crawlers (citation
 * eligibility in ChatGPT/Perplexity/Claude) and training crawlers
 * (public marketing content — max visibility). Named groups replace
 * the "*" group for those bots, so each repeats allow "/".
 */
const AI_CRAWLERS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "Perplexity-User",
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  "Google-Extended",
  "CCBot",
  "Applebot-Extended",
  "meta-externalagent",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/" })),
    ],
    sitemap: "https://swapnil-portfolio-silk.vercel.app/sitemap.xml",
    host: "https://swapnil-portfolio-silk.vercel.app",
  };
}
