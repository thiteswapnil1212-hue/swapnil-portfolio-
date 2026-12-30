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
 * Rendering/hydration: PortfolioProvider seeds the store from the
 * pathname (src/lib/store.ts), so /recruiter server-renders the
 * recruiter experience itself — zero pricing/client copy in the
 * no-JS HTML — and hydration matches exactly. The route stays
 * authoritative over ?mode= and the persisted choice. */
const TITLE = "Swapnil Thite — Software Engineering / AI Product Intern";
const DESCRIPTION =
  "Swapnil Thite — AI & DS student at DY Patil Institute of Technology, Pune, building ANVIX, SkillGrid and StockSense AI. 1 open-source PR merged, 15 in review. Open to remote part-time Software Engineering / AI Product internships.";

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
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/og-image.jpg", alt: TITLE }],
  },
};

export default function RecruiterPage() {
  return <Home structuredData="recruiter" />;
}
