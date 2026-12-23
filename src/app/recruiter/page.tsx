import type { Metadata } from "next";
import Home from "../page";

/* /recruiter — shareable recruiter route (Lane A).
 *
 * Same Home experience as "/", but with recruiter metadata: no pricing,
 * no freelance rates, canonical pointing at /recruiter itself so the
 * shared link indexes/shares as the internship dossier, not the client
 * studio page. Keywords are overridden too — without this they would be
 * inherited from layout.tsx, freelance terms included.
 *
 * Rendering/hydration: Home is a client component whose first render is
 * ALWAYS client mode, matching SSR on both routes (see src/lib/store.ts).
 * hydrateMode() then applies recruiter mode in a layout effect right
 * after mount — the /recruiter pathname is authoritative there, over
 * ?mode= and the persisted choice — while the intro cover is still
 * opaque, so there is no hydration mismatch and no visible swap. */
const TITLE = "Swapnil Thite — Software Engineering / AI Product Intern";
const DESCRIPTION =
  "Swapnil Thite — AI & DS student at DY Patil Institute of Technology, Pune, building ANVIX, SkillGrid and StockSense AI. Open to remote part-time Software Engineering / AI Product internships.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Swapnil Thite",
    "Swapnil Thite portfolio",
    "Software Engineering Intern",
    "AI Product Intern",
    "Swapnil Thite DY Patil",
    "DY Patil Institute of Technology",
    "Next.js developer",
    "TypeScript",
    "Python",
    "AI products",
    "ANVIX",
    "SkillGrid",
    "StockSense AI",
  ],
  alternates: {
    canonical: "https://swapnil-thite.vercel.app/recruiter",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    url: "https://swapnil-thite.vercel.app/recruiter",
    siteName: "Swapnil Thite Portfolio",
    locale: "en_IN",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/og-image.png", alt: TITLE }],
  },
};

export default function RecruiterPage() {
  return <Home structuredData="recruiter" />;
}
