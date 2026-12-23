import type { Metadata } from "next";
import { AppsList } from "@/components/AppsStore";
import { storeApps } from "@/content/apps";

const TITLE = "Apps by Swapnil Thite — Get them on your mobile";
const DESCRIPTION =
  "SkillGrid, ANVIX, SkillPath, StockSense AI and CodeQuest AI — free web apps by Swapnil Thite, Pune. Installable apps go straight to your home screen, no Play Store needed.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["Swapnil Thite apps", "SkillGrid app", "ANVIX app", "install SkillGrid"],
  alternates: { canonical: "https://swapnil-thite.vercel.app/apps" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    url: "https://swapnil-thite.vercel.app/apps",
    siteName: "Swapnil Thite Portfolio",
    locale: "en_IN",
    images: [{ url: "/og-image.png", width: 1200, height: 630, type: "image/png", alt: TITLE }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og-image.png"] },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Apps by Swapnil Thite",
  url: "https://swapnil-thite.vercel.app/apps",
  itemListElement: storeApps.map((app, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "SoftwareApplication",
      name: app.name,
      description: app.tagline,
      url: `https://swapnil-thite.vercel.app/apps/${app.slug}`,
      applicationCategory: app.category,
      operatingSystem: "Web",
      author: { "@type": "Person", name: "Swapnil Thite" },
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
  })),
};

export default function AppsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AppsList />
    </>
  );
}
