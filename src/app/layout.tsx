import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./fonts.css";
import "./globals.css";
import Nav from "@/components/Nav";
import ScrollRig from "@/components/ScrollRig";
import Stage from "@/three/StageMount";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });



export const viewport: Viewport = {
  themeColor: "#0b0c0a",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://swapnil-portfolio-silk.vercel.app"),
  alternates: {
    canonical: "https://swapnil-portfolio-silk.vercel.app",
  },
  title: "Swapnil Thite — Premium Websites & AI Products",
  description:
    "Swapnil Thite builds AI products and premium websites: ANVIX, SkillGrid and Mauli Interior. AI & DS student in Pune, open to internships and freelance work.",
  openGraph: {
    title: "Swapnil Thite — Premium Websites & AI Products",
    description:
      "AI & DS student in Pune building ANVIX, SkillGrid and Mauli Interior. Open to remote part-time internships and freelance projects.",
    type: "website",
    url: "https://swapnil-portfolio-silk.vercel.app",
    images: [{ url: "/swapnil-aws.jpg", alt: "Swapnil Thite at an AWS builder event" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Swapnil Thite — Premium Websites & AI Products",
    description:
      "AI & DS student in Pune building ANVIX, SkillGrid and Mauli Interior. Open to remote part-time internships and freelance projects.",
    images: ["/swapnil-aws.jpg"],
  },
};

/* Pre-paint tab title: the static metadata title above is the CLIENT
   title, matching the fresh-visitor default mode. But a ?mode=recruiter
   deep link (or a persisted recruiter choice) renders recruiter content,
   so without this the tab would first paint the client title and only
   flip after Nav hydrates. This parser-blocking inline script runs in
   <head> before first paint and mirrors the store's mode resolution
   exactly (src/lib/store.ts): ?mode= wins, then the persisted
   `swapnil-portfolio-mode-v2` choice, then the client default. Keep the
   recruiter string in sync with TITLES in src/components/Nav.tsx, which
   re-asserts the title on hydration and on every toggle. */
const TITLE_SCRIPT = `(function(){try{var m=new URLSearchParams(location.search).get("mode");if(m!=="recruiter"&&m!=="client"){var s=JSON.parse(localStorage.getItem("swapnil-portfolio-mode-v2")||"null");m=s&&s.state&&s.state.mode;}if(m==="recruiter")document.title="Swapnil Thite — Software Engineering / AI Product Intern";}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: TITLE_SCRIPT }} />
      </head>
      <body>
        <Stage />
        <ScrollRig />
        <Nav />
        <main className="relative z-10">{children}</main>
      </body>
    </html>
  );
}
