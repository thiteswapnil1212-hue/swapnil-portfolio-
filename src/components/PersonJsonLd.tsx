/**
 * AEO structured data (schema.org JSON-LD): Person + services + FAQ.
 * Facts mirror the visible page exactly — services/prices from
 * Experiences.tsx ClientServices, FAQ from ClientFaq. Prices are
 * starting prices ("from"), so offers use minPrice, not a fixed price.
 * ProfessionalService is deprecated in schema.org; Service nodes with
 * provider -> Person are the current pattern for a remote freelancer.
 */
import { faqs } from "@/content/faqs";

const SITE = "https://swapnil-thite.vercel.app";
const PERSON_ID = `${SITE}/#swapnil-thite`;
const LAST_MODIFIED = "2026-12-26"; // bump with sitemap.ts on real content change only
const DESCRIPTION = "Swapnil Thite builds AI products and premium websites: ANVIX, SkillGrid and Mauli Interior. AI & DS student in Pune, open to internships and freelance work.";
const RECRUITER_DESCRIPTION = "Swapnil Thite — AI & DS student at DY Patil Institute of Technology, Pune, building ANVIX, SkillGrid and StockSense AI. 1 open-source PR merged, 13 in review. Open to remote part-time Software Engineering / AI Product internships.";
const RECRUITER_TITLE = "Swapnil Thite — Software Engineering / AI Product Intern";

const services = [
  { name: "Landing Page", slug: "landing-page", anchor: "services", minPrice: 9999, description: "One page: hero, proof, WhatsApp call to action. Delivery 5–7 days." },
  { name: "Business Website", slug: "business-website", anchor: "services", minPrice: 19999, description: "Multi-page site: services, gallery, contact, Google-ready. Delivery 2–3 weeks." },
  { name: "AI Chatbot & Automation", slug: "ai-chatbot", anchor: "services", minPrice: 14999, description: "WhatsApp/website assistant + follow-up flows. Delivery 1–2 weeks." },
  { name: "Web App / MVP", slug: "web-app", anchor: "services", minPrice: 49999, description: "Auth, database, dashboard — a working product. Delivery 4–8 weeks, by scope." },
  { name: "Monthly Care Plan", slug: "care-plan", anchor: "plan", minPrice: 999, billing: "month", description: "Updates, backups, small fixes and uptime check after launch. ₹999/month, cancel any month." },
  { name: "Copywriting", slug: "copywriting", anchor: "plan", minPrice: 2999, description: "Headline, services and about copy in simple English, from ₹2,999 by page count." },
];

/* FAQ copy: src/content/faqs.ts — identical to the visible FAQ. */

function buildGraph(variant: "client" | "recruiter") {
  const recruiter = variant === "recruiter";
  return {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: "Swapnil Thite",
      givenName: "Swapnil",
      familyName: "Thite",
      mainEntityOfPage: { "@id": `${SITE}/#profilepage` },
      url: SITE,
      image: `${SITE}/swapnil-aws.jpg`,
      email: "thiteswapnil1212@gmail.com",
      telephone: "+91 82088 11046",
      description: recruiter ? RECRUITER_DESCRIPTION : DESCRIPTION,
      jobTitle: recruiter ? "Software Engineering / AI Product Intern" : "Freelance Web Developer",
      affiliation: {
        "@type": "EducationalOrganization",
        name: "DY Patil Institute of Technology, Pimpri, Pune",
      },
      address: { "@type": "PostalAddress", addressLocality: "Pune", addressCountry: "IN" },
      knowsAbout: ["Next.js", "React", "TypeScript", "Python", "Supabase", "PostgreSQL", "AI products", "Web development", "Three.js", "GSAP"],
      sameAs: recruiter
        ? [
            "https://www.linkedin.com/in/swapnil-thite",
            "https://github.com/thiteswapnil1212-hue",
          ]
        : [
        "https://www.linkedin.com/in/swapnil-thite",
        "https://github.com/thiteswapnil1212-hue",
        "https://www.fiverr.com/swapnil__1212_/build-a-modern-business-or-portfolio-website-for-you",
        "https://www.upwork.com/freelancers/~01e7d272b1c2030501",
        "https://www.freelancer.com/u/SwapnilThite",
        "https://www.peopleperhour.com/freelancer/swapnil-thite-web-developer-and-ai-chatbot-zxnvyxvv",
        "https://www.truelancer.com/freelancer/tluser287d132",
        "https://contra.com/63_swapnil_thite_iujic3qr",
        "https://www.guru.com/freelancers/swapnil-thite",
          ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      url: SITE,
      name: recruiter ? RECRUITER_TITLE : "Swapnil Thite — Premium Websites & AI Products",
      inLanguage: "en-IN",
      publisher: { "@id": PERSON_ID },
      author: { "@id": PERSON_ID },
      about: { "@id": PERSON_ID },
      description: recruiter ? RECRUITER_DESCRIPTION : DESCRIPTION,
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE}/#profilepage`,
      url: recruiter ? `${SITE}/recruiter` : SITE,
      name: recruiter ? RECRUITER_TITLE : "Swapnil Thite — Premium Websites & AI Products",
      isPartOf: { "@id": `${SITE}/#website` },
      mainEntity: { "@id": PERSON_ID },
      author: { "@id": PERSON_ID },
      about: { "@id": PERSON_ID },
      description: recruiter ? RECRUITER_DESCRIPTION : DESCRIPTION,
      inLanguage: "en-IN",
      dateModified: LAST_MODIFIED,
      primaryImageOfPage: { "@type": "ImageObject", "@id": `${SITE}/#primaryimage`, url: `${SITE}/swapnil-aws.jpg`, caption: "Swapnil Thite at an AWS builder event" },
      speakable: { "@type": "SpeakableSpecification", cssSelector: recruiter ? ["#hero h1"] : ["#hero h1", ".client-hero-pitch"] },
    },
    { "@type": "CreativeWork", "@id": `${SITE}/#anvix`, name: "ANVIX", url: "https://anvix-ai.vercel.app", description: "Adaptive AI assistant, live.", creator: { "@id": PERSON_ID } },
    { "@type": "CreativeWork", "@id": `${SITE}/#skillgrid`, name: "SkillGrid", url: "https://skill-grid-weld.vercel.app", description: "Placement-prep app, live.", creator: { "@id": PERSON_ID } },
    { "@type": "CreativeWork", "@id": `${SITE}/#mauli-interior-website`, name: "Mauli Interior Website", url: "https://mauliinterior-stores-web.vercel.app", description: "Family furnishing business website, live.", creator: { "@id": PERSON_ID } },
    ...(recruiter ? [] : services.map((s) => ({
      "@type": "Service",
      "@id": `${SITE}/#service-${s.slug}`,
      url: `${SITE}/#${s.anchor}`,
      name: s.name,
      description: s.description,
      serviceType: s.name,
      provider: { "@id": PERSON_ID },
      areaServed: [
        { "@type": "City", name: "Pune" },
        { "@type": "City", name: "Pimpri-Chinchwad" },
        { "@type": "Country", name: "India" },
      ],
      offers: {
        "@type": "Offer",
        url: `${SITE}/#${s.anchor}`,
        priceCurrency: "INR",
        priceSpecification: s.billing
          ? { "@type": "UnitPriceSpecification", priceCurrency: "INR", price: s.minPrice, unitText: s.billing }
          : { "@type": "PriceSpecification", priceCurrency: "INR", minPrice: s.minPrice },
      },
    }))),
    ...(recruiter
      ? []
      : [
    {
      "@type": "FAQPage",
      "@id": `${SITE}/#faq-schema`,
      url: `${SITE}/#faq`,
      name: "Swapnil Thite — FAQ",
      inLanguage: "en-IN",
      isPartOf: { "@id": `${SITE}/#website` },
      author: { "@id": PERSON_ID },
      about: { "@id": PERSON_ID },
      dateModified: LAST_MODIFIED,
      mainEntity: faqs.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
        ]),
  ],
  };
}

export default function PersonJsonLd({ variant = "client" }: { variant?: "client" | "recruiter" }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(buildGraph(variant)) }}
    />
  );
}
