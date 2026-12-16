/**
 * Person structured data (schema.org JSON-LD) for Swapnil Thite.
 * Rendered once from the root layout so search engines can tie the
 * portfolio to the same person as the LinkedIn / GitHub profiles in
 * `sameAs`. Keep URLs in sync with the social links in Nav.tsx.
 */
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": "https://swapnil-portfolio-silk.vercel.app/#swapnil-thite",
  name: "Swapnil Thite",
  url: "https://swapnil-portfolio-silk.vercel.app",
  image: "https://swapnil-portfolio-silk.vercel.app/swapnil-aws.jpg",
  description:
    "Swapnil Thite builds AI products and premium websites: ANVIX, SkillGrid and Mauli Interior. AI & DS student in Pune, open to internships and freelance work.",
  jobTitle: [
    "Software Engineering / AI Product Intern",
    "Freelance Web Developer",
  ],
  alumniOf: {
    "@type": "EducationalOrganization",
    name: "DY Patil Institute of Technology, Pimpri, Pune",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Pune",
    addressCountry: "IN",
  },
  knowsAbout: [
    "Next.js",
    "TypeScript",
    "Python",
    "Supabase",
    "PostgreSQL",
    "AI products",
    "Web development",
  ],
  sameAs: [
    "https://www.linkedin.com/in/swapnil-thite",
    "https://github.com/thiteswapnil1212-hue",
  ],
};

export default function PersonJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
    />
  );
}
