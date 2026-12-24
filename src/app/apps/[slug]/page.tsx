import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppDetail } from "@/components/AppsStore";
import { storeApps } from "@/content/apps";

export function generateStaticParams() {
  return storeApps.map((app) => ({ slug: app.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const app = storeApps.find((a) => a.slug === slug);
  if (!app) return {};
  const title = `${app.name} — ${app.apk ? "Download the free Android app" : app.installable ? "Get the free app" : "Open the free web app"} · Swapnil Thite`;
  const description = `${app.tagline} ${app.apk ? `Free Android APK download (${app.apk.sizeLabel}), with a web version for iPhone.` : app.installable ? "Free — adds to your home screen." : "Free web app by Swapnil Thite."}`;
  const url = `https://swapnil-thite.vercel.app/apps/${app.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      type: "website",
      url,
      siteName: "Swapnil Thite Portfolio",
      locale: "en_IN",
      images: [{ url: app.image, alt: `${app.name} screenshot` }],
    },
    twitter: { card: "summary_large_image", title, description, images: [app.image] },
  };
}

export default async function AppPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const app = storeApps.find((a) => a.slug === slug);
  if (!app) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.name,
    description: app.tagline,
    url: `https://swapnil-thite.vercel.app/apps/${app.slug}`,
    applicationCategory: app.category,
    operatingSystem: "Web",
    author: { "@type": "Person", name: "Swapnil Thite" },
    offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AppDetail app={app} />
    </>
  );
}
