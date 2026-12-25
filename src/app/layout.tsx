import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./fonts.css";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import Nav from "@/components/Nav";
import { PortfolioProvider } from "@/lib/store";
import ScrollRig from "@/components/ScrollRig";
import Stage from "@/three/StageMount";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });



export const viewport: Viewport = {
  themeColor: "#0b0c0a",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  verification: {
    google: "LcyAJt9BmZijUliyiotG_GuaVDetCm_KdFAMkJ9P2hA",
  },
  metadataBase: new URL("https://swapnil-thite.vercel.app"),
  alternates: {
    canonical: "https://swapnil-thite.vercel.app",
  },
  title: "Swapnil Thite — Premium Websites & AI Products",
  description:
    "Swapnil Thite — freelance web developer in Pimpri-Chinchwad, Pune. Premium websites from ₹9,999, AI chatbots and web apps. Builder of ANVIX, SkillGrid and Mauli Interior.",
  keywords: [
    "Swapnil Thite",
    "Swapnil Thite portfolio",
    "Swapnil Thite developer",
    "Software Engineering Intern",
    "AI Product Intern",
    "Freelance Web Developer Pune",
    "website developer Pimpri Chinchwad",
    "web developer Moshi Bhosari",
    "AI chatbot developer Pune",
    "Swapnil Thite DY Patil",
    "Next.js developer",
    "TypeScript",
    "Python",
    "AI products",
    "DY Patil Institute of Technology",
    "ANVIX",
    "SkillGrid",
    "Mauli Interior",
  ],
  authors: [{ name: "Swapnil Thite", url: "https://swapnil-thite.vercel.app/#swapnil-thite" }],
  creator: "Swapnil Thite",
  publisher: "Swapnil Thite",
  applicationName: "Swapnil Thite Portfolio",
  category: "technology",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Swapnil Thite — Premium Websites & AI Products",
    description:
      "AI & DS student in Pune building ANVIX, SkillGrid and Mauli Interior. Open to remote part-time internships and freelance projects.",
    type: "website",
    url: "https://swapnil-thite.vercel.app",
    siteName: "Swapnil Thite Portfolio",
    locale: "en_IN",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Swapnil Thite — Premium Websites & AI Products, Pune",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Swapnil Thite — Premium Websites & AI Products",
    description:
      "AI & DS student in Pune building ANVIX, SkillGrid and Mauli Interior. Open to remote part-time internships and freelance projects.",
    images: [{ url: "/og-image.png", alt: "Swapnil Thite — Premium Websites & AI Products, Pune" }],
  },
};

/* Pre-paint tab title: the static metadata title above is the CLIENT
   title, matching the fresh-visitor default mode. But a ?mode=recruiter
   deep link (or a persisted recruiter choice) renders recruiter content,
   so without this the tab would first paint the client title and only
   flip after Nav hydrates. This parser-blocking inline script runs in
   <head> before first paint and mirrors the store's mode resolution
   exactly (src/lib/store.ts): the /recruiter route wins outright (its
   page metadata already carries the recruiter title; this keeps the
   script, store and metadata in agreement even with a persisted client
   choice or ?mode=client), then ?mode=, then the persisted
   `swapnil-portfolio-mode-v2` choice, then the client default. Keep the
   recruiter string in sync with TITLES in src/components/Nav.tsx, which
   re-asserts the title on hydration and on every toggle. */
const TITLE_SCRIPT = `(function(){try{var p=location.pathname;if(p==="/apps"||p.indexOf("/apps/")===0){document.documentElement.classList.add("apps-route");return;}var m=(p==="/recruiter"||p==="/recruiter/")?"recruiter":new URLSearchParams(location.search).get("mode");if(m!=="recruiter"&&m!=="client"){var s=JSON.parse(localStorage.getItem("swapnil-portfolio-mode-v2")||"null");m=s&&s.state&&s.state.mode;}if(m==="recruiter")document.title="Swapnil Thite — Software Engineering / AI Product Intern";}catch(e){}})();`;

/* Pre-intro cover (FOUC fix, 2026-12-16): the Intro is a dynamic
   ssr:false chunk, so on cold load the SSR page painted for a moment
   before the intro mounted — "opening entry ke pehle kuch second web
   dikhta hai". This cover is plain SSR HTML + inline CSS in <head>, so
   it is opaque from the very first paint and the intro (z-200) simply
   takes over from it (cover is z-199, same charcoal). Intro removes it
   on mount. Safety: prefers-reduced-motion hides it in CSS, <noscript>
   hides it, and the failsafe script below removes it after 6.5s or on
   first interaction even if the intro chunk never loads — content is
   in the DOM underneath the whole time (SEO unaffected). Lane G:
   failsafe at 6.5s (entry 2026-12-25: client total 5.0s, failsafe must stay above it) so a slow/failed intro chunk cannot hold
   the hero past the readable budget, and it sets __introFailsafe so
   a late-arriving Intro never re-covers a revealed page. */
const INTRO_COVER_CSS = `#intro-cover{position:fixed;inset:0;z-index:199;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#0B0C0A;background-image:radial-gradient(ellipse 85% 70% at 50% 42%,#23261e 0%,#141613 55%,#0B0C0A 88%);pointer-events:none;text-align:center}#intro-cover .ic-name{display:block;width:100%;text-align:center;font-family:"Clash Display",system-ui,sans-serif;font-size:min(15vw,9dvh);font-weight:600;letter-spacing:-.02em;line-height:.88;text-transform:uppercase;color:#e9ebef}#intro-cover .ic-outline{color:transparent;-webkit-text-stroke:1.5px rgba(232,234,238,.6)}#intro-cover .ic-line{display:block;width:10rem;height:3px;margin-top:1.25rem;background:linear-gradient(90deg,#C6F135,transparent)}#intro-cover .ic-spacer{height:5rem;margin-bottom:1rem}#intro-cover .ic-tail{height:7.5rem}#intro-cover .ic-skip{position:absolute;bottom:max(1.25rem,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);border:1px solid rgba(220,222,228,.28);border-radius:999px;background:rgba(20,22,19,.9);padding:.85rem 1.25rem;font-size:10px;font-weight:600;letter-spacing:.3em;color:#d6d8dd}#intro-cover{transition:opacity .35s ease-out}#intro-cover.ic-fade{opacity:0}@media (min-width:640px){#intro-cover .ic-spacer{height:6rem;margin-bottom:1.25rem}#intro-cover .ic-line{width:14rem;margin-top:1.75rem}}@media (min-width:640px){#intro-cover .ic-name{font-size:6rem}}@media (min-width:1024px){#intro-cover .ic-name{font-size:8rem}}@media (prefers-reduced-motion:reduce){#intro-cover{display:none}}.apps-route #intro-cover{display:none}`;
const INTRO_COVER_FAILSAFE = `(function(){function rm(){window.__introFailsafe=true;var c=document.getElementById("intro-cover");if(c)c.remove();document.documentElement.classList.add("intro-done");}if(location.pathname==="/apps"||location.pathname.indexOf("/apps/")===0){window.__introFailsafe=true;document.documentElement.classList.add("intro-done");return;}try{if(sessionStorage.getItem("swapnil-entry-seen-v1")==="1")document.documentElement.classList.add("entry-repeat");}catch(e){}try{if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("intro-armed");}catch(e){}setTimeout(rm,document.documentElement.classList.contains("entry-repeat")?1600:6500);["pointerdown","wheel","touchmove","keydown"].forEach(function(e){window.addEventListener(e,rm,{passive:true,once:true});});})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={inter.variable} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: INTRO_COVER_CSS }} />
        <script dangerouslySetInnerHTML={{ __html: TITLE_SCRIPT }} />
        {/* JSON-LD is route-aware: rendered by page.tsx / recruiter/page.tsx */}
      </head>
      <body>
        {/* Skip link (Lane E a11y): first tab stop, jumps past nav/intro
            chrome straight to the content. Visually hidden until focused. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-[#C6F135] focus:px-5 focus:py-2.5 focus:text-xs focus:font-semibold focus:tracking-wider focus:text-[#0B0C0A]"
        >
          Skip to content
        </a>
        <div id="intro-cover" aria-hidden="true">
          <span className="ic-spacer" />
          <span className="ic-name">Swapnil</span>
          <span className="ic-name ic-outline">Thite</span>
          <span className="ic-line" />
          <span className="ic-tail" />
          <span className="ic-skip">SKIP →</span>
        </div>
        <noscript>
          <style>{`#intro-cover{display:none}`}</style>
        </noscript>
        <script dangerouslySetInnerHTML={{ __html: INTRO_COVER_FAILSAFE }} />
        {/* Route-aware store: /recruiter server-renders recruiter
            mode (zero pricing in SSR HTML), root client. See
            src/lib/store.ts. */}
        <PortfolioProvider>
          <Stage />
          <ScrollRig />
          <Nav />
          <main id="main" tabIndex={-1} className="relative z-10 outline-none">
            {children}
          </main>
        </PortfolioProvider>
        {/* Vercel Analytics (Lane E). No-ops until Analytics is enabled
            for the project in the Vercel dashboard. */}
        <Analytics />
      </body>
    </html>
  );
}
