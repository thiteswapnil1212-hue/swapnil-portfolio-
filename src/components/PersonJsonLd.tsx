/**
 * AEO structured data (schema.org JSON-LD): Person + services + FAQ.
 * Facts mirror the visible page exactly — services/prices from
 * Experiences.tsx ClientServices, FAQ from ClientFaq. Prices are
 * starting prices ("from"), so offers use minPrice, not a fixed price.
 * ProfessionalService is deprecated in schema.org; Service nodes with
 * provider -> Person are the current pattern for a remote freelancer.
 */
const SITE = "https://swapnil-portfolio-silk.vercel.app";
const PERSON_ID = `${SITE}/#swapnil-thite`;
const LAST_MODIFIED = "2026-12-17"; // bump with sitemap.ts on real content change only
const DESCRIPTION = "Swapnil Thite builds AI products and premium websites: ANVIX, SkillGrid and Mauli Interior. AI & DS student in Pune, open to internships and freelance work.";

const services = [
  { name: "Landing Page", slug: "landing-page", anchor: "services", minPrice: 9999, description: "One page: hero, proof, WhatsApp call to action. Delivery 5–7 days." },
  { name: "Business Website", slug: "business-website", anchor: "services", minPrice: 19999, description: "Multi-page site: services, gallery, contact, Google-ready. Delivery 2–3 weeks." },
  { name: "AI Chatbot & Automation", slug: "ai-chatbot", anchor: "services", minPrice: 14999, description: "WhatsApp/website assistant + follow-up flows. Delivery 1–2 weeks." },
  { name: "Web App / MVP", slug: "web-app", anchor: "services", minPrice: 49999, description: "Auth, database, dashboard — a working product. Delivery 4–8 weeks, by scope." },
  { name: "Monthly Care Plan", slug: "care-plan", anchor: "plan", minPrice: 999, billing: "month", description: "Updates, backups, small fixes and uptime check after launch. ₹999/month, cancel any month." },
  { name: "Copywriting", slug: "copywriting", anchor: "plan", minPrice: 2999, description: "Headline, services and about copy in simple English, from ₹2,999 by page count." },
];

const faqs: Array<[string, string]> = [
  ["Who is Swapnil Thite?", "Swapnil Thite is a freelance web developer and AI product builder in Pune, and a second-year B.E. (AI & DS) student at DY Patil Institute of Technology, Pimpri, Pune (graduating 2029). He built ANVIX, SkillGrid and the Mauli Interior website — all live."],
  ["Is Swapnil Thite a freelance web developer in Pune?", "Yes. Swapnil Thite is a freelance web developer based in Pune/PCMC. He builds premium websites, AI chatbots and web apps for businesses — exact quote fixed after scope discussion, 50% advance and 50% on launch."],
  ["What does Swapnil Thite build — Next.js websites and AI apps?", "Yes to both. Swapnil Thite builds websites and web apps with Next.js and TypeScript, AI chatbots and automation for WhatsApp and websites (from ₹14,999), and AI web apps/MVPs (from ₹49,999). ANVIX, his adaptive AI assistant, is live."],
  ["How much does a website cost?", "Landing page from ₹9,999; business website from ₹19,999; AI chatbot from ₹14,999; web app from ₹49,999. Exact quote fixed after scope discussion. 50% advance, 50% on launch."],
  ["Does Swapnil Thite work with clients outside Pune?", "Yes. Swapnil Thite is based in Pune/PCMC for in-person work and works remotely with clients across India."],
  ["How long will it take?", "Landing page 5–7 days; business website 2–3 weeks; web app by scope. Date fixed at design approval; risks flagged early."],
  ["Is the price final, or will it grow?", "Final quote fixed after scope discussion. New features priced first; you decide before work starts."],
  ["Are revisions included?", "Yes — 2–3 design rounds by plan. Small text/photo changes covered in support period. Full redesign quoted separately."],
  ["Are you a student? What about exams?", "Yes — second-year B.E. (AI & DS), DY Patil Pune. You deal with me directly. Exam dates shared before we start; timelines planned around them."],
  ["I do not have photos or content. Is that a problem?", "No. I plan the structure, guide copy, and give you a simple photo list."],
  ["How can I contact Swapnil Thite?", "WhatsApp +91 82088 11046 — replies within a day — or email thiteswapnil1212@gmail.com."],
];

const graph = {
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
      description:
        "Swapnil Thite builds AI products and premium websites: ANVIX, SkillGrid and Mauli Interior. AI & DS student in Pune, open to internships and freelance work.",
      jobTitle: "Freelance Web Developer",
      affiliation: {
        "@type": "EducationalOrganization",
        name: "DY Patil Institute of Technology, Pimpri, Pune",
      },
      address: { "@type": "PostalAddress", addressLocality: "Pune", addressCountry: "IN" },
      knowsAbout: ["Next.js", "React", "TypeScript", "Python", "Supabase", "PostgreSQL", "AI products", "Web development", "Three.js", "GSAP"],
      sameAs: [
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
      name: "Swapnil Thite — Premium Websites & AI Products",
      inLanguage: "en-IN",
      publisher: { "@id": PERSON_ID },
      author: { "@id": PERSON_ID },
      about: { "@id": PERSON_ID },
      description: DESCRIPTION,
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE}/#profilepage`,
      url: SITE,
      name: "Swapnil Thite — Premium Websites & AI Products",
      isPartOf: { "@id": `${SITE}/#website` },
      mainEntity: { "@id": PERSON_ID },
      author: { "@id": PERSON_ID },
      about: { "@id": PERSON_ID },
      description: DESCRIPTION,
      inLanguage: "en-IN",
      dateModified: LAST_MODIFIED,
      primaryImageOfPage: { "@type": "ImageObject", "@id": `${SITE}/#primaryimage`, url: `${SITE}/swapnil-aws.jpg`, caption: "Swapnil Thite at an AWS builder event" },
      speakable: { "@type": "SpeakableSpecification", cssSelector: ["#hero h1", ".client-hero-pitch"] },
    },
    { "@type": "CreativeWork", "@id": `${SITE}/#anvix`, name: "ANVIX", url: "https://anvix-ai.vercel.app", description: "Adaptive AI assistant, live.", creator: { "@id": PERSON_ID } },
    { "@type": "CreativeWork", "@id": `${SITE}/#skillgrid`, name: "SkillGrid", url: "https://skill-grid-weld.vercel.app", description: "Placement-prep app, live.", creator: { "@id": PERSON_ID } },
    { "@type": "CreativeWork", "@id": `${SITE}/#mauli-interior-website`, name: "Mauli Interior Website", url: "https://mauliinterior-stores-web.vercel.app", description: "Family furnishing business website, live.", creator: { "@id": PERSON_ID } },
    ...services.map((s) => ({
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
    })),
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
  ],
};

export default function PersonJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}
