"use client";

import { useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Github,
  Linkedin,
} from "lucide-react";
import { usePortfolioStore } from "@/lib/store";
import PortraitSlot from "@/components/PortraitSlot";
import TechLogo from "@/components/TechLogo";

function Heading({ eyebrow, title, light = false }: { eyebrow: string; title: string; light?: boolean }) {
  return (
    <div data-reveal>
      <p className={`text-[11px] font-medium tracking-[0.3em] ${light ? "text-neutral-500" : "text-silver-500"}`}>{eyebrow}</p>
      <h2 className={`display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl ${light ? "text-neutral-900" : ""}`}>{title}</h2>
    </div>
  );
}

/* ---------------------------------- S2 Identity ---------------------------------- */

const roles = [
  {
    name: "AI & DS Student",
    tag: "THE FOUNDATION",
    detail:
      "Second-year B.E. in Artificial Intelligence & Data Science at DY Patil Institute of Technology, Pimpri Pune — graduating 2029, CGPA 8.93. Concepts first, then shipped products to prove them.",
    proof: "DY Patil · Pimpri, Pune",
  },
  {
    name: "Product Builder",
    tag: "THE PROOF",
    detail:
      "ANVIX and SkillGrid are live products with real users — designed, built and iterated end to end. Every claim on this page links to something you can open and try.",
    proof: "ANVIX · SkillGrid — live below",
  },
  {
    name: "Business Operator",
    tag: "THE GROUND TRUTH",
    detail:
      "Runs Mauli Interior, the family furnishing business in Pune/PCMC — website, Google presence, email and call outreach. Real customers, real operations, no demo data.",
    proof: "Mauli Interior · Moshi / Bhosari",
  },
  {
    name: "Freelance Developer",
    tag: "THE OFFER",
    detail:
      "Premium websites and AI tools for businesses that want to look expensive online — the same standard applied to his own products, available for client work.",
    proof: "Open for projects — contact below",
  },
];

export function Identity() {
  const [selected, setSelected] = useState(1);
  const role = roles[selected];
  return (
    <section id="identity" className="relative overflow-hidden px-5 py-28 md:px-14 md:py-36">
      <Heading eyebrow="IDENTITY / 01" title="Three roles. One builder." />
      <div className="mt-14 grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div data-reveal className="relative mx-auto w-full max-w-[380px]">
          <div aria-hidden className="absolute left-1/2 top-1/2 aspect-square w-[118%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-silver-100/20" />
          {/* Segment ring rotates to the selected role — selection is visible on the portrait stage */}
          <div
            aria-hidden
            className="absolute left-1/2 top-1/2 aspect-square w-[118%] rounded-full transition-transform duration-700 ease-out"
            style={{
              transform: `translate(-50%,-50%) rotate(${selected * 90}deg)`,
              background: "conic-gradient(from -18deg, rgba(244,244,245,0.95) 0deg 36deg, transparent 36deg 360deg)",
              WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 3px), black calc(100% - 2px))",
              mask: "radial-gradient(farthest-side, transparent calc(100% - 3px), black calc(100% - 2px))",
            }}
          />
          <div aria-hidden className="absolute left-1/2 top-1/2 aspect-square w-[110%] rounded-[50%] border border-silver-100/35 [transform:translate(-50%,-50%)_rotate(-14deg)_scaleY(0.42)]" />
          <figure className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-silver-100/40 bg-panel">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/swapnil-aws.jpg"
              alt="Swapnil Thite at an AWS builder event"
              className="h-full w-full object-cover object-[50%_18%] grayscale contrast-[1.05] transition duration-700 group-hover:grayscale-0"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-ink/85 px-5 py-3 text-[11px] font-semibold tracking-[0.25em] text-silver-100">
              AWS BUILDER EVENT
            </figcaption>
          </figure>
          <p className="mt-6 text-center text-[11px] font-medium tracking-[0.28em] text-silver-500">
            SWAPNIL THITE · PUNE, INDIA
          </p>
        </div>

        <div data-reveal>
          <div className="grid gap-3 sm:grid-cols-2" role="tablist" aria-label="Roles">
            {roles.map((r, i) => (
              <button
                key={r.name}
                role="tab"
                aria-selected={selected === i}
                onClick={() => setSelected(i)}
                className={`rounded-xl border p-6 text-left transition duration-500 hover:-translate-y-1 hover:rotate-[-0.6deg] ${
                  selected === i
                    ? "border-silver-100/90 bg-silver-100 text-ink"
                    : "hairline bg-panel hover:border-silver-100/50"
                }`}
              >
                <span className={`text-[10px] font-semibold tracking-[0.28em] ${selected === i ? "text-neutral-500" : "text-silver-500"}`}>
                  0{i + 1} · {r.tag}
                </span>
                <span className="display mt-3 block text-2xl font-semibold uppercase leading-tight">{r.name}</span>
              </button>
            ))}
          </div>
          <div key={role.name} className="rise mt-3 rounded-xl border hairline bg-panel p-7 md:p-9">
            <h3 className="display text-3xl font-semibold uppercase md:text-4xl">{role.name}</h3>
            <p className="mt-4 max-w-2xl leading-relaxed text-silver-300">{role.detail}</p>
            <p className="mt-6 border-t hairline pt-5 text-[11px] font-semibold tracking-[0.25em] text-silver-100">
              {role.proof.toUpperCase()}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------- S4 Toolbox ----------------------------------- */

const skillTabs: Record<string, { name: string; note: string; logos: string[] }[]> = {
  "Frontend & 3D": [
    { name: "Next.js · React · TypeScript", logos: ["Next.js","React","TypeScript"], note: "App Router, server-rendered content shell" },
    { name: "Three.js · React Three Fiber · Drei", logos: ["Three.js","React"], note: "Real-time chrome, one persistent canvas" },
    { name: "GSAP · ScrollTrigger · Lenis", logos: ["GSAP"], note: "Scroll choreography, one scroll authority" },
    { name: "Tailwind CSS · Lucide · Motion", logos: ["Tailwind CSS"], note: "Design system + small UI interactions" },
  ],
  "Backend & DB": [
    { name: "Supabase · PostgreSQL", logos: ["Supabase","PostgreSQL"], note: "Auth, row level security, realtime" },
    { name: "REST APIs", logos: [], note: "Typed content, verified integrations" },
    { name: "Vercel deployment", logos: ["Vercel"], note: "Preview to production, env discipline" },
  ],
  "AI & Data": [
    { name: "Multi-model AI integration", logos: ["Anthropic"], note: "Per-user inference in ANVIX" },
    { name: "Prompt systems", logos: [], note: "Generated assistants, structured output" },
    { name: "Data Science fundamentals", logos: ["Python"], note: "AI & DS degree, applied in products" },
  ],
  Tools: [
    { name: "GitHub · Figma", logos: ["GitHub","Figma"], note: "Design-first, reviewed commits" },
    { name: "Blender", logos: ["Blender"], note: "Custom 3D assets for the stage" },
    { name: "Playwright · Lighthouse", logos: [], note: "Screenshot + performance verification" },
  ],
};

const cubes: { label: string; tab: string }[] = [
  { label: "NEXT", tab: "Frontend & 3D" },
  { label: "R3F", tab: "Frontend & 3D" },
  { label: "GSAP", tab: "Frontend & 3D" },
  { label: "TS", tab: "Frontend & 3D" },
  { label: "AI", tab: "AI & Data" },
  { label: "SQL", tab: "Backend & DB" },
];

export function Toolbox() {
  const [tab, setTab] = useState("Frontend & 3D");
  return (
    <section id="toolbox" className="relative overflow-hidden px-5 py-28 md:px-14 md:py-36">
      <Heading eyebrow="TOOLBOX / 03" title="The vault is open." />
      <p data-reveal className="mt-5 max-w-xl leading-relaxed text-silver-300">
        Skills are never gated behind a game. Tap a cube — it selects the category. The list is information, always visible.
      </p>

      <div className="mt-14 grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div data-reveal className="relative mx-auto aspect-square w-full max-w-[440px]">
          <div className="absolute inset-0 rounded-full border border-silver-100/25" />
          <div className="absolute inset-[13%] rounded-full border border-dashed border-silver-100/20" />
          <div className="absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-silver-100/60 bg-panel">
            <span className="display text-xl font-semibold tracking-[0.2em]">OPEN</span>
          </div>
          {cubes.map((cube, i) => {
            const angle = (i / cubes.length) * Math.PI * 2 - Math.PI / 2;
            const x = 50 + Math.cos(angle) * 43.5;
            const y = 50 + Math.sin(angle) * 43.5;
            const isActive = tab === cube.tab;
            return (
              <button
                key={cube.label}
                onClick={() => setTab(cube.tab)}
                aria-pressed={isActive}
                aria-label={`Show ${cube.tab} skills`}
                data-cube={cube.label}
                className={`cube-float absolute flex h-14 w-14 items-center justify-center rounded-lg border text-[11px] font-bold tracking-widest shadow-[0_18px_40px_rgba(0,0,0,0.55)] transition-colors ${
                  isActive
                    ? "border-silver-100 bg-silver-100 text-ink"
                    : "border-silver-100/50 bg-panel text-silver-100 hover:border-silver-100"
                }`}
                style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${i * 0.45}s` }}
              >
                {cube.label}
              </button>
            );
          })}
        </div>

        <div data-reveal>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Skill categories">
            {Object.keys(skillTabs).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`min-h-11 rounded-full px-5 text-xs font-semibold tracking-wider transition ${
                  tab === t ? "bg-silver-100 text-ink" : "border hairline text-silver-500 hover:border-silver-100/60 hover:text-silver-100"
                }`}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>
          <ul key={tab} className="rise mt-6 divide-y divide-white/10 border-y hairline bg-ink/85 px-4">
            {skillTabs[tab].map((s, i) => (
              <li key={s.name} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5">
                <span className="display flex items-center gap-3 text-xl font-medium uppercase tracking-wide text-silver-100 md:text-2xl">
                  <span className="text-sm text-silver-500">0{i + 1}</span>
                  {s.logos.length > 0 && (
                    <span className="flex items-center gap-2">
                      {s.logos.map((l) => <TechLogo key={l} name={l} className="h-5 w-5" />)}
                    </span>
                  )}
                  {s.name}
                </span>
                <span className="text-sm text-silver-500">{s.note}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-xs tracking-[0.18em] text-silver-500">
            EVERY TOOL ABOVE IS USED IN A LIVE PROJECT ON THIS PAGE.
          </p>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- S5 System Map --------------------------------- */

const nodes = [
  {
    name: "AI Products",
    proof: "ANVIX — a live AI assistant that adapts to each user: different suggestions, different assistants, generated from their own behaviour.",
    href: "https://anvix-ai.vercel.app",
    cta: "OPEN ANVIX",
    service: "AI assistant / automation build for your business",
  },
  {
    name: "Web Apps",
    proof: "SkillGrid — placement preparation with company-wise DSA, aptitude banks, mock tests, XP and duels. Live, with active student users.",
    href: "https://skill-grid-weld.vercel.app",
    cta: "OPEN SKILLGRID",
    service: "Full web app — auth, database, dashboards",
  },
  {
    name: "Business Websites",
    proof: "Mauli Interior — the family furnishing business in Pune/PCMC, taken from offline-only to a premium website with outreach systems.",
    href: "https://mauliinterior-stores-web.vercel.app",
    cta: "OPEN MAULI SITE",
    service: "Premium business website that looks expensive",
  },
  {
    name: "Automation",
    proof: "Email outreach, reply tracking and call-list systems running for Mauli Interior — prepare-and-report engines, human approval before anything sends.",
    href: "#contact",
    cta: "ASK ABOUT AUTOMATION",
    service: "Outreach / follow-up automation, human-approved",
  },
];

const process = ["Discuss", "Design", "Build", "Launch"];

export function SystemMap() {
  const mode = usePortfolioStore((s) => s.mode);
  const client = mode === "client";
  const [active, setActive] = useState(0);
  const proofRef = useRef<HTMLDivElement>(null);
  const node = nodes[active];
  const selectNode = (i: number) => {
    setActive(i);
    // On mobile the proof sits below the ring — bring it into view so the
    // tap visibly lands somewhere.
    if (window.innerWidth < 1024) {
      window.setTimeout(() => proofRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
    }
  };
  const activeAngle = (active / nodes.length) * Math.PI * 2 - Math.PI / 2;
  return (
    <section id="map" className="relative overflow-hidden px-5 py-28 md:px-14 md:py-36">
      <Heading eyebrow="SYSTEM MAP / 04" title={client ? "Services, guided." : "Pick your path."} />
      <p data-reveal className="mt-5 max-w-xl leading-relaxed text-silver-300">
        {client
          ? "Four services. Every one of them is proven by a live product — tap a node, see the proof, then start."
          : "Four directions, one ring. Every node leads to a real, live proof — no dead ends, no mini-game."}
      </p>

      <div className="mt-14 grid items-center gap-12 lg:grid-cols-2">
        <div data-reveal className="relative mx-auto aspect-square w-full max-w-[520px]">
          <div aria-hidden className="absolute inset-0 rounded-full border border-silver-100/25" />
          <div aria-hidden className="absolute inset-[16%] rounded-full border border-dashed border-silver-100/15" />
          <svg aria-hidden className="absolute inset-0 h-full w-full" viewBox="0 0 100 100">
            <line
              x1="50"
              y1="50"
              x2={50 + Math.cos(activeAngle) * 50}
              y2={50 + Math.sin(activeAngle) * 50}
              stroke="rgba(232,234,238,0.55)"
              strokeWidth="0.35"
              strokeDasharray="1.6 1.6"
              className="beam"
            />
          </svg>
          {nodes.map((n, i) => {
            const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
            const x = 50 + Math.cos(angle) * 50;
            const y = 50 + Math.sin(angle) * 50;
            const isActive = active === i;
            return (
              <button
                key={n.name}
                onClick={() => selectNode(i)}
                aria-pressed={isActive}
                className="group absolute flex min-h-11 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 px-2"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <span
                  className={`block rounded-full border-2 border-silver-100 transition-all duration-500 ${
                    isActive ? "h-6 w-6 bg-silver-100" : "h-4 w-4 bg-ink group-hover:bg-silver-500"
                  }`}
                />
                <span
                  className={`whitespace-nowrap rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.18em] transition ${
                    isActive ? "bg-silver-100 text-ink" : "bg-ink/80 text-silver-300"
                  }`}
                >
                  {n.name.toUpperCase()}
                </span>
              </button>
            );
          })}
          <span className="display absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-3xl font-semibold">ST</span>
        </div>

        <div data-reveal>
          <div ref={proofRef} key={node.name} data-proof={node.name} className="rise rounded-xl border border-silver-100/60 bg-panel p-8 shadow-[0_0_0_1px_rgba(244,244,245,0.25),0_24px_60px_rgba(0,0,0,0.5)] md:p-10">
            <p className="text-[11px] font-semibold tracking-[0.28em] text-silver-500">
              NODE 0{active + 1} / 04{client ? ` · ${node.service.toUpperCase()}` : ""}
            </p>
            <h3 className="display mt-4 text-4xl font-semibold uppercase md:text-5xl">{node.name}</h3>
            <p className="mt-4 leading-relaxed text-silver-300">{node.proof}</p>
            <a
              href={node.href}
              target={node.href.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-silver-100 px-7 text-xs font-semibold tracking-wider text-ink transition hover:bg-white"
            >
              {node.cta} <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
          {client && (
            <ol className="mt-6 grid grid-cols-4 overflow-hidden rounded-xl border hairline text-center">
              {process.map((step, i) => (
                <li key={step} className={`px-2 py-4 ${i > 0 ? "border-l hairline" : ""}`}>
                  <span className="block text-[10px] font-semibold tracking-[0.25em] text-silver-500">0{i + 1}</span>
                  <span className="display mt-1 block text-base font-semibold uppercase md:text-lg">{step}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- S6 Direction ---------------------------------- */

export function Direction() {
  const rows = [
    ["Now Building", "ANVIX + SkillGrid — error-less first, features second. Active users are on both, so reliability beats novelty."],
    ["Learning", "DSA depth and spoken English, daily. Building with AI agents is the strength; fundamentals are being built alongside it."],
    ["Open To", "Internships and freelance projects — AI products, premium websites, and automation for real businesses."],
  ];
  return (
    <section id="direction" className="relative bg-[#f4f4f2] px-5 py-28 text-neutral-900 md:px-14 md:py-36">
      <Heading eyebrow="CURRENT DIRECTION / 05" title="Building the next thing." light />
      <div data-reveal className="mt-16 border-t border-neutral-300">
        {rows.map(([title, body], i) => (
          <article
            key={title}
            className="grid gap-3 border-b border-neutral-300 py-10 md:grid-cols-[80px_minmax(0,4fr)_minmax(0,6fr)] md:items-baseline md:gap-8"
          >
            <p className="display text-lg font-semibold text-neutral-400">0{i + 1}</p>
            <h3 className="display text-3xl font-semibold uppercase leading-tight md:text-4xl">{title}</h3>
            <p className="max-w-xl leading-relaxed text-neutral-600">{body}</p>
          </article>
        ))}
      </div>
      <p data-reveal className="mt-10 text-[11px] font-semibold tracking-[0.28em] text-neutral-500">
        NO FAKE METRICS. NO FAKE TESTIMONIALS. EVERY CLAIM LINKS TO PROOF.
      </p>
    </section>
  );
}

const WHATSAPP_PATH =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d={WHATSAPP_PATH} />
    </svg>
  );
}

/* ---------------------------------- Pricing ----------------------------------- */

const pricing = [
  { name: "Landing Page", price: "₹9,999", note: "One premium page that sells the offer" },
  { name: "Business Website", price: "₹19,999", note: "Multi-page site for a real business" },
  { name: "AI Chatbot & Automation", price: "₹14,999", note: "WhatsApp / website assistant, follow-up flows" },
  { name: "Web App / MVP", price: "₹49,999", note: "Auth, database, dashboard — a working product" },
];

export function Pricing() {
  return (
    <section id="pricing" className="relative overflow-hidden bg-[#070708] px-5 py-28 md:px-14 md:py-32">
      <Heading eyebrow="FREELANCE PRICING" title="Starting prices." />
      <p data-reveal className="mt-5 max-w-xl leading-relaxed text-silver-300">
        Market-rate starting points, no surprises later. Final quote after a short discussion of scope —
        50% advance to start, balance on launch.
      </p>
      <div data-reveal className="relative z-10 mt-12 border-t hairline bg-[#0a0a0b] px-4 md:px-6">
        {pricing.map((item, i) => (
          <div
            key={item.name}
            className="grid gap-2 border-b hairline py-7 md:grid-cols-[70px_minmax(0,4fr)_minmax(0,4fr)_auto] md:items-baseline md:gap-8"
          >
            <p className="display text-lg font-semibold text-silver-500">0{i + 1}</p>
            <h3 className="display text-3xl font-semibold uppercase leading-tight md:text-4xl">{item.name}</h3>
            <p className="text-silver-500">{item.note}</p>
            <p className="display whitespace-nowrap text-2xl font-semibold text-silver-100 md:text-3xl">
              <span className="mr-2 align-middle text-[11px] font-medium tracking-[0.25em] text-silver-500">FROM</span>
              {item.price}
            </p>
          </div>
        ))}
      </div>
      <a
        data-reveal
        href="https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20want%20a%20quote%20for%20a%20project."
        target="_blank"
        rel="noreferrer"
        className="mt-10 inline-flex min-h-12 items-center gap-2 rounded-full bg-silver-100 px-7 text-xs font-semibold tracking-wider text-ink transition hover:bg-white"
      >
        <WhatsAppIcon /> DM FOR QUOTE
      </a>
    </section>
  );
}

/* ---------------------------------- S7 Contact ----------------------------------- */

const EMAIL = "thiteswapnil1212@gmail.com";

export function Contact() {
  const mode = usePortfolioStore((s) => s.mode);
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden px-5 pb-16 pt-28 md:px-14 md:pt-36">
      <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <Heading
            eyebrow="CLOSING LOOP / 06"
            title={mode === "client" ? "Have a project? Let's build it." : "Have an idea? Let's build it."}
          />
          <p data-reveal className="mt-6 max-w-xl leading-relaxed text-silver-300">
            {mode === "client"
              ? "Tell me what your business needs. You get a design first, a build second, and a live link at the end — the same process behind every product above."
              : "Internship, collaboration, or a product idea — the fastest way to reach me is WhatsApp or email. Resume is one tap below."}
          </p>

          <p data-reveal className="mt-5 flex items-center gap-2 text-xs font-medium tracking-wide text-silver-300">
            <span aria-hidden className="h-2 w-2 rounded-full bg-silver-100" />
            {mode === "client"
              ? "Open for freelance projects — design first, 50% advance, balance on launch."
              : "Open to remote internships (part-time, can start immediately)."}
          </p>
          <div data-reveal className="mt-10 flex flex-wrap gap-3">
            <a
              href="https://wa.me/918208811046"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-silver-100 px-7 text-xs font-semibold tracking-wider text-ink transition hover:bg-white"
            >
              <WhatsAppIcon /> WHATSAPP
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition hover:border-silver-100"
            >
              <TechLogo name="Gmail" className="h-4 w-4" /> EMAIL ME
            </a>
            <a
              href="/Swapnil_Thite_Resume.pdf"
              download
              className="inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition hover:border-silver-100"
            >
              <Download className="h-4 w-4" aria-hidden /> RESUME PDF
            </a>
          </div>

          <div data-reveal className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={copyEmail}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-dashed border-silver-100/40 px-5 text-xs font-medium tracking-wide text-silver-300 transition hover:border-silver-100 hover:text-silver-100"
              aria-live="polite"
            >
              {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
              {copied ? "COPIED" : EMAIL}
            </button>
            <a
              href="https://linkedin.com/in/swapnil-thite"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border hairline px-5 text-xs font-semibold tracking-wider text-silver-300 transition hover:bg-silver-100 hover:text-ink"
            >
              <Linkedin className="h-4 w-4" aria-hidden /> LINKEDIN
            </a>
            <a
              href="https://github.com/thiteswapnil1212-hue"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border hairline px-5 text-xs font-semibold tracking-wider text-silver-300 transition hover:bg-silver-100 hover:text-ink"
            >
              <Github className="h-4 w-4" aria-hidden /> GITHUB
            </a>
          </div>
        </div>

        <div data-reveal className="relative mx-auto w-full max-w-[340px]">
          <PortraitSlot
            label={"SWAPNIL\nTHITE"}
            sub="Loop closed — same ring, full turn."
            className="aspect-[3/4] w-full"
          />
        </div>
      </div>

      <footer className="mt-24 flex flex-wrap items-center justify-between gap-4 border-t hairline pt-6 text-[11px] tracking-[0.22em] text-silver-500">
        <span>SWAPNIL THITE · PUNE, INDIA</span>
        <span className="hidden md:inline">{mode === "client" ? "FROM ₹9,999 · DESIGN FIRST · 50% ADVANCE" : "AI & DS · DY PATIL PUNE · CLASS OF 2029"}</span>
        <a href="#hero" className="inline-flex min-h-11 items-center gap-2 font-semibold text-silver-100 transition hover:text-white">
          BACK TO TOP <ArrowUp className="h-4 w-4" aria-hidden />
        </a>
      </footer>
    </section>
  );
}


/* ------------------------- Recruiter-only: Credentials ------------------------ */

const credentials = [
  ["JPMorgan Chase", "Software Engineering Virtual Internship"],
  ["Deloitte", "Technology Virtual Internship"],
  ["Anthropic", "AI Fluency / Claude Certification"],
  ["HP LIFE", "Business & Technology Courses"],
  ["Hackathons", "Smart India Hackathon · CodeQuest · SkillPath builds"],
  ["Patent", "Smart Cinema — patent filed with college team"],
];

export function Credentials() {
  return (
    <section id="credentials" className="relative overflow-hidden px-5 py-24 md:px-14 md:py-32">
      <Heading eyebrow="CREDENTIALS / RECRUITER" title="Verified, not claimed." />
      <div data-reveal className="mt-12 grid gap-px overflow-hidden rounded-xl border hairline bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
        {credentials.map(([org, what]) => (
          <article key={org} className="bg-[#0a0a0b] p-7 transition hover:bg-[#101012]">
            <h3 className="display text-2xl font-semibold uppercase">{org}</h3>
            <p className="mt-2 text-sm leading-relaxed text-silver-300">{what}</p>
          </article>
        ))}
      </div>
      <p data-reveal className="mt-6 text-[11px] font-semibold tracking-[0.25em] text-silver-500">
        B.E. AI &amp; DS · DY PATIL PUNE · CLASS OF 2029 · CGPA 8.93
      </p>
    </section>
  );
}

/* --------------------------- Client-only: Process ----------------------------- */

const processSteps = [
  ["Discuss", "A short WhatsApp conversation about your business, goal and budget. No jargon, clear scope."],
  ["Design", "You see the design first. The build starts only after you approve it."],
  ["Build", "Work starts with 50% advance, and you get a live preview link throughout the build."],
  ["Launch", "Your site goes live with a full handover. The balance is due on launch — never before."],
];

export function Process() {
  return (
    <section id="process" className="relative overflow-hidden px-5 py-24 md:px-14 md:py-32">
      <Heading eyebrow="HOW IT WORKS / CLIENT" title="Discuss. Design. Build. Launch." />
      <ol data-reveal className="mt-12 grid gap-px overflow-hidden rounded-xl border hairline bg-white/10 md:grid-cols-4">
        {processSteps.map(([step, body], i) => (
          <li key={step} className="bg-[#0a0a0b] p-7">
            <span className="display metallic-text text-4xl font-semibold">0{i + 1}</span>
            <h3 className="display mt-4 text-2xl font-semibold uppercase">{step}</h3>
            <p className="mt-2 text-sm leading-relaxed text-silver-300">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
