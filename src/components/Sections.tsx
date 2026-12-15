"use client";

import { useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  BadgeCheck,
  Bot,
  Building2,
  Check,
  Copy,
  Github,
  LayoutDashboard,
  Linkedin,
  Workflow,
} from "lucide-react";
import { usePortfolioStore } from "@/lib/store";
import PortraitSlot from "@/components/PortraitSlot";
import TechLogo from "@/components/TechLogo";
import { ResumeButton } from "@/components/ResumeViewer";

function Heading({
  eyebrow,
  title,
  accent,
  light = false,
}: {
  eyebrow: string;
  title: string;
  /** One keyword/phrase inside `title` rendered in electric lime. */
  accent?: string;
  light?: boolean;
}) {
  const slash = eyebrow.lastIndexOf(" / ");
  const label = slash >= 0 ? eyebrow.slice(0, slash) : eyebrow;
  const chapter = slash >= 0 ? eyebrow.slice(slash + 3) : null;
  const at = accent ? title.indexOf(accent) : -1;
  return (
    <div data-reveal>
      <p
        className={`flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.3em] ${
          light ? "text-neutral-600" : "text-silver-300"
        }`}
      >
        <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#C6F135]" />
        <span>{label}</span>
        {chapter &&
          (light ? (
            <span className="rounded-full bg-[#C6F135] px-2 py-0.5 tracking-[0.18em] text-[#0B0C0A]">
              / {chapter}
            </span>
          ) : (
            <span className="text-[#C6F135]">/ {chapter}</span>
          ))}
      </p>
      <h2 className={`display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl ${light ? "text-neutral-900" : ""}`}>
        {at >= 0 && accent ? (
          <>
            {title.slice(0, at)}
            <span
              className={
                light
                  ? "accent-word bg-[#C6F135] px-2 text-[#0B0C0A] [box-decoration-break:clone]"
                  : "accent-word text-[#C6F135]"
              }
            >
              {accent}
            </span>
            {title.slice(at + accent.length)}
          </>
        ) : (
          title
        )}
      </h2>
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
      <Heading eyebrow="IDENTITY / 01" title="Three roles. One builder." accent="builder." />
      <div className="mt-14 grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div data-reveal className="relative mx-auto w-full max-w-[380px]">
          <div aria-hidden className="absolute left-1/2 top-1/2 aspect-square w-[118%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-silver-100/20" />
          {/* Segment ring rotates to the selected role — selection is visible on the portrait stage */}
          <div
            aria-hidden
            className="absolute left-1/2 top-1/2 aspect-square w-[118%] rounded-full transition-transform duration-700 ease-out"
            style={{
              transform: `translate(-50%,-50%) rotate(${selected * 90}deg)`,
              background: "conic-gradient(from -18deg, rgba(198,241,53,0.95) 0deg 36deg, transparent 36deg 360deg)",
              WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 3px), black calc(100% - 2px))",
              mask: "radial-gradient(farthest-side, transparent calc(100% - 3px), black calc(100% - 2px))",
            }}
          />
          <div aria-hidden className="absolute left-1/2 top-1/2 aspect-square w-[110%] rounded-[50%] border border-[#C6F135]/45 [transform:translate(-50%,-50%)_rotate(-14deg)_scaleY(0.42)]" />
          <figure className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-silver-100/40 bg-panel">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/swapnil-aws.jpg"
              alt="Swapnil Thite at an AWS builder event"
              className="h-full w-full object-cover object-[50%_18%] grayscale contrast-[1.05] transition duration-700 group-hover:grayscale-0"
            />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-center gap-2.5 bg-[#0B0C0A]/85 px-5 py-3 text-[11px] font-semibold tracking-[0.25em] text-silver-100">
              <span aria-hidden className="h-2 w-2 rounded-full bg-[#C6F135]" />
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
                    ? "border-[#C6F135] bg-[#C6F135] text-[#0B0C0A]"
                    : "hairline bg-[#141613] hover:border-[#C6F135]/60"
                }`}
              >
                <span className={`text-[10px] font-semibold tracking-[0.28em] ${selected === i ? "text-[#0B0C0A]/70" : "text-silver-500"}`}>
                  <span className={selected === i ? "text-[#0B0C0A]" : "text-[#C6F135]"}>0{i + 1}</span> · {r.tag}
                </span>
                <span className="display mt-3 block text-2xl font-semibold uppercase leading-tight">{r.name}</span>
              </button>
            ))}
          </div>
          <div key={role.name} className="rise mt-3 rounded-xl border hairline bg-[#141613] p-7 md:p-9">
            <h3 className="display text-3xl font-semibold uppercase md:text-4xl">{role.name}</h3>
            <p className="mt-4 max-w-2xl leading-relaxed text-silver-300">{role.detail}</p>
            <p className="mt-6 flex items-center gap-2.5 border-t border-[#C6F135]/30 pt-5 text-[11px] font-semibold tracking-[0.25em] text-[#C6F135]">
              <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#C6F135]" />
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

const orbitNodes: { label: string; logo: string; tab: string }[] = [
  { label: "Next.js", logo: "nextdotjs", tab: "Frontend & 3D" },
  { label: "React", logo: "react", tab: "Frontend & 3D" },
  { label: "GSAP", logo: "greensock", tab: "Frontend & 3D" },
  { label: "TypeScript", logo: "typescript", tab: "Frontend & 3D" },
  { label: "Anthropic", logo: "anthropic", tab: "AI & Data" },
  { label: "Supabase", logo: "supabase", tab: "Backend & DB" },
];

/* The headline tool per category — shown in the orbit centre disc. */
const categoryMain: Record<string, { label: string; logo: string }> = {
  "Frontend & 3D": { label: "Next.js", logo: "nextdotjs" },
  "Backend & DB": { label: "Supabase", logo: "supabase" },
  "AI & Data": { label: "Anthropic", logo: "anthropic" },
  Tools: { label: "GitHub", logo: "github" },
};

export function Toolbox() {
  const [tab, setTab] = useState("Frontend & 3D");
  const main = categoryMain[tab];
  return (
    <section id="toolbox" className="relative overflow-hidden px-5 py-28 md:px-14 md:py-36">
      {/* Orbit rotation lives here (globals.css is shared): the rotor turns
          slowly, each node counter-rotates so its logo stays upright.
          Hover / keyboard focus pauses both; reduced motion stops them. */}
      <style jsx global>{`
        @keyframes toolbox-orbit-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes toolbox-orbit-counter {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }
        .toolbox-orbit-rotor {
          animation: toolbox-orbit-spin 64s linear infinite;
          transform-origin: 50% 50%;
        }
        .toolbox-orbit-node {
          animation: toolbox-orbit-counter 64s linear infinite;
          transform-origin: 50% 50%;
        }
        .toolbox-orbit:hover .toolbox-orbit-rotor,
        .toolbox-orbit:focus-within .toolbox-orbit-rotor,
        .toolbox-orbit:hover .toolbox-orbit-node,
        .toolbox-orbit:focus-within .toolbox-orbit-node {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .toolbox-orbit-rotor,
          .toolbox-orbit-node {
            animation: none;
          }
        }
      `}</style>
      <Heading eyebrow="TOOLBOX / 03" title="The vault is open." accent="vault" />
      <p data-reveal className="mt-5 max-w-xl rounded-xl bg-ink/85 px-5 py-4 leading-relaxed text-silver-300 backdrop-blur-md">
        Skills are never gated behind a game. Hover or tap a logo on the orbit — it selects the category.
        The list is information, always visible.
      </p>

      <div className="mt-14 grid items-start gap-12 rounded-3xl border hairline bg-ink/85 p-6 backdrop-blur-md md:p-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div data-reveal className="toolbox-orbit relative mx-auto aspect-square w-full max-w-[440px]">
          <div
            aria-hidden
            className="absolute inset-[9%] rounded-full border border-[#C6F135]/25"
            style={{
              background:
                "radial-gradient(circle at 50% 42%, rgba(244,244,245,0.10), rgba(244,244,245,0.03) 45%, rgba(5,5,5,0.55) 78%)",
            }}
          />
          <div aria-hidden className="absolute inset-[21%] rounded-full border border-dashed border-silver-100/20" />
          <div aria-hidden className="absolute inset-[33%] rounded-full border border-silver-100/10" />
          {/* Tick dots on the inner ring so the orbit never reads empty */}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i / 12) * Math.PI * 2;
            return (
              <span
                key={i}
                aria-hidden
                className={`absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${i % 3 === 0 ? "bg-[#C6F135]/80" : "bg-silver-100/35"}`}
                style={{
                  left: `${50 + Math.cos(angle) * 29}%`,
                  top: `${50 + Math.sin(angle) * 29}%`,
                }}
              />
            );
          })}

          {/* Centre disc: selected category's main logo + name */}
          <div
            data-orbit-center={tab}
            className="absolute left-1/2 top-1/2 z-10 flex h-32 w-32 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-1.5 rounded-full border-2 border-[#C6F135] text-center shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
            style={{
              background:
                "radial-gradient(circle at 32% 26%, #43464f 0%, #17181c 52%, #050505 100%)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={main.logo}
              src={`/logos/${main.logo}.svg`}
              alt={`${main.label} logo`}
              data-orbit-center-logo={main.label}
              className="rise h-10 w-10 object-contain"
            />
            <span className="display text-sm font-semibold uppercase tracking-[0.14em] text-silver-100">
              {main.label}
            </span>
            <span className="px-3 text-[9px] font-semibold tracking-[0.22em] text-[#C6F135]">
              {tab.toUpperCase()}
            </span>
          </div>

          {/* Rotating ring of real tech logos */}
          <div className="toolbox-orbit-rotor absolute inset-0">
            {orbitNodes.map((node, i) => {
              const angle = (i / orbitNodes.length) * Math.PI * 2 - Math.PI / 2;
              const x = 50 + Math.cos(angle) * 41;
              const y = 50 + Math.sin(angle) * 41;
              const isActive = tab === node.tab;
              return (
                <div
                  key={node.label}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  <button
                    type="button"
                    onClick={() => setTab(node.tab)}
                    onMouseEnter={() => setTab(node.tab)}
                    onFocus={() => setTab(node.tab)}
                    aria-pressed={isActive}
                    aria-label={`Show ${node.tab} skills (${node.label})`}
                    data-orbit-node={node.label}
                    data-orbit-tab={node.tab}
                    className="toolbox-orbit-node group flex min-h-11 flex-col items-center gap-1.5 px-1 py-1"
                  >
                    <span
                      className={`flex h-14 w-14 items-center justify-center rounded-full border shadow-[0_18px_40px_rgba(0,0,0,0.6)] transition-all duration-500 group-hover:scale-110 md:h-[72px] md:w-[72px] ${
                        isActive
                          ? "scale-110 border-[#C6F135] ring-2 ring-[#C6F135]/70 ring-offset-2 ring-offset-[#0B0C0A]"
                          : "border-silver-100/45 group-hover:border-[#C6F135]"
                      }`}
                      style={{
                        background: isActive
                          ? "linear-gradient(145deg, #D8FF5C 0%, #C6F135 55%, #a8d62a 100%)"
                          : "radial-gradient(circle at 32% 26%, #3a3d44 0%, #141518 55%, #050505 100%)",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/logos/${node.logo}.svg`}
                        alt={`${node.label} logo`}
                        loading="lazy"
                        data-orbit-logo={node.label}
                        className="h-8 w-8 object-contain transition md:h-9 md:w-9"
                        style={isActive ? { filter: "brightness(0)" } : undefined}
                      />
                    </span>
                    <span
                      className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[9px] font-semibold tracking-[0.18em] transition ${
                        isActive ? "bg-[#C6F135] text-[#0B0C0A]" : "bg-[#0B0C0A]/85 text-silver-300 group-hover:text-[#C6F135]"
                      }`}
                    >
                      {node.label.toUpperCase()}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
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
                  tab === t ? "bg-[#C6F135] text-[#0B0C0A]" : "border hairline bg-[#0B0C0A]/70 text-silver-500 hover:border-[#C6F135]/70 hover:text-[#C6F135]"
                }`}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>
          <ul key={tab} className="rise mt-6 divide-y divide-white/10 rounded-xl border hairline bg-ink/85 px-4 backdrop-blur-md">
            {skillTabs[tab].map((s, i) => (
              <li key={s.name} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5">
                <span className="display flex items-center gap-3 text-xl font-medium uppercase tracking-wide text-silver-100 md:text-2xl">
                  <span className="text-sm font-semibold text-[#C6F135]">0{i + 1}</span>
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
          <p className="mt-5 flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-silver-300">
            <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#C6F135]" />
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
    icon: Bot,
    proof: "ANVIX — a live AI assistant that adapts to each user: different suggestions, different assistants, generated from their own behaviour.",
    href: "https://anvix-ai.vercel.app",
    cta: "OPEN ANVIX",
    service: "AI assistant / automation build for your business",
  },
  {
    name: "Web Apps",
    icon: LayoutDashboard,
    proof: "SkillGrid — placement preparation with company-wise DSA, aptitude banks, mock tests, XP and duels. Live, with active student users.",
    href: "https://skill-grid-weld.vercel.app",
    cta: "OPEN SKILLGRID",
    service: "Full web app — auth, database, dashboards",
  },
  {
    name: "Business Websites",
    icon: Building2,
    proof: "Mauli Interior — the family furnishing business in Pune/PCMC, taken from offline-only to a premium website with outreach systems.",
    href: "https://mauliinterior-stores-web.vercel.app",
    cta: "OPEN MAULI SITE",
    service: "Premium business website that looks expensive",
  },
  {
    name: "Automation",
    icon: Workflow,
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
  const nodePos = (i: number, radius = 41) => {
    const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
    return { x: 50 + Math.cos(angle) * radius, y: 50 + Math.sin(angle) * radius };
  };
  const activePos = nodePos(active);
  return (
    <section id="map" className="relative overflow-hidden px-5 py-28 md:px-14 md:py-36">
      <Heading eyebrow="SYSTEM MAP / 04" title={client ? "Services, guided." : "Pick your path."} accent={client ? "guided." : "path."} />
      <p data-reveal className="mt-5 max-w-xl rounded-xl bg-ink/85 px-5 py-4 leading-relaxed text-silver-300 backdrop-blur-md">
        {client
          ? "Four services. Every one of them is proven by a live product — tap a node, see the proof, then start."
          : "Four directions, one ring. Every node leads to a real, live proof — no dead ends, no mini-game."}
      </p>

      <div className="mt-14 grid items-center gap-12 rounded-3xl border hairline bg-ink/85 p-6 backdrop-blur-md md:p-10 lg:grid-cols-2">
        <div>
          <div data-reveal className="relative mx-auto aspect-square w-full max-w-[520px]">
            {/* Filled stage: subtle radial disc + layered rings, never empty */}
            <div
              aria-hidden
              className="absolute inset-[9%] rounded-full border border-[#C6F135]/25"
              style={{
                background:
                  "radial-gradient(circle at 50% 42%, rgba(244,244,245,0.12), rgba(244,244,245,0.04) 42%, rgba(5,5,5,0.6) 76%)",
              }}
            />
            <div aria-hidden className="absolute inset-[19%] rounded-full border border-dashed border-silver-100/20" />
            <div aria-hidden className="absolute inset-[29%] rounded-full border border-silver-100/10" />
            <div aria-hidden className="absolute inset-[37%] rounded-full border border-dashed border-silver-100/10" />
            {/* Orbit dots on the dashed ring */}
            {Array.from({ length: 16 }).map((_, i) => {
              const angle = (i / 16) * Math.PI * 2;
              return (
                <span
                  key={i}
                  aria-hidden
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
                    i % 4 === 0 ? "h-2 w-2 bg-[#C6F135]" : "h-1.5 w-1.5 bg-silver-100/30"
                  }`}
                  style={{
                    left: `${50 + Math.cos(angle) * 31}%`,
                    top: `${50 + Math.sin(angle) * 31}%`,
                  }}
                />
              );
            })}
            {/* Faint spokes to every node + animated beam to the active one */}
            <svg aria-hidden className="absolute inset-0 h-full w-full" viewBox="0 0 100 100">
              {nodes.map((n, i) => {
                const p = nodePos(i);
                return (
                  <line
                    key={n.name}
                    x1="50"
                    y1="50"
                    x2={p.x}
                    y2={p.y}
                    stroke="rgba(232,234,238,0.16)"
                    strokeWidth="0.3"
                  />
                );
              })}
              <line
                x1="50"
                y1="50"
                x2={activePos.x}
                y2={activePos.y}
                stroke="#C6F135"
                strokeWidth="0.55"
                strokeDasharray="1.6 1.6"
                className="beam"
                data-map-beam={node.name}
              />
              <circle cx={activePos.x} cy={activePos.y} r="1.6" fill="none" stroke="#C6F135" strokeWidth="0.35" />
            </svg>

            {nodes.map((n, i) => {
              const p = nodePos(i);
              const isActive = active === i;
              const Icon = n.icon;
              return (
                <button
                  key={n.name}
                  type="button"
                  onClick={() => selectNode(i)}
                  aria-pressed={isActive}
                  aria-label={`Show proof for ${n.name}`}
                  data-map-node={n.name}
                  className="group absolute flex min-h-11 -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2 px-2 py-1"
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                >
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-full border shadow-[0_18px_40px_rgba(0,0,0,0.6)] transition-all duration-500 group-hover:scale-110 md:h-16 md:w-16 ${
                      isActive
                        ? "scale-110 border-[#C6F135] text-[#0B0C0A] ring-2 ring-[#C6F135]/70 ring-offset-2 ring-offset-[#0B0C0A]"
                        : "border-silver-100/50 text-silver-100 group-hover:border-[#C6F135] group-hover:text-[#C6F135]"
                    }`}
                    style={{
                      background: isActive
                        ? "linear-gradient(145deg, #D8FF5C 0%, #C6F135 55%, #a8d62a 100%)"
                        : "radial-gradient(circle at 32% 26%, #3a3d44 0%, #141518 55%, #050505 100%)",
                    }}
                  >
                    <Icon className="h-6 w-6 md:h-7 md:w-7" aria-hidden data-map-icon={n.name} />
                  </span>
                  <span
                    className={`whitespace-nowrap rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.18em] transition ${
                      isActive ? "bg-[#C6F135] text-[#0B0C0A]" : "bg-[#0B0C0A]/85 text-silver-300 group-hover:text-[#C6F135]"
                    }`}
                  >
                    {n.name.toUpperCase()}
                  </span>
                </button>
              );
            })}

            {/* Centre: ST monogram in a solid chrome disc */}
            <div
              aria-hidden
              className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-[#C6F135] shadow-[0_24px_60px_rgba(0,0,0,0.65)] md:h-28 md:w-28"
              style={{
                background:
                  "linear-gradient(145deg, #ffffff 0%, #c9cbd1 42%, #7d8089 68%, #e8eaee 100%)",
              }}
            >
              <span className="display text-3xl font-semibold tracking-[0.08em] text-ink md:text-4xl">ST</span>
              <span className="mt-0.5 text-[8px] font-semibold tracking-[0.26em] text-neutral-600">
                SWAPNIL THITE
              </span>
            </div>
          </div>

          {/* Legend */}
          <ul
            data-map-legend
            className="mx-auto mt-6 flex max-w-[520px] flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[10px] font-medium tracking-[0.18em] text-silver-500"
          >
            <li className="flex items-center gap-2">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-[#C6F135]" /> SELECTED — PROOF OPEN
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full border border-silver-100/60 bg-ink" /> TAP A NODE TO SWITCH
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="inline-block h-0 w-6 border-t-2 border-dashed border-[#C6F135]" /> BEAM = LIVE PROOF
            </li>
          </ul>
        </div>

        <div data-reveal>
          <div ref={proofRef} key={node.name} data-proof={node.name} className="rise rounded-xl border border-[#C6F135]/60 bg-[#141613]/95 p-8 shadow-[0_0_0_1px_rgba(198,241,53,0.18),0_24px_60px_rgba(0,0,0,0.5)] backdrop-blur-md md:p-10">
            <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.28em] text-silver-500">
              <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#C6F135]" />
              <span>
                NODE <span className="text-[#C6F135]">0{active + 1}</span> / 04
                {client ? ` · ${node.service.toUpperCase()}` : ""}
              </span>
            </p>
            <h3 className="display mt-4 text-4xl font-semibold uppercase md:text-5xl">{node.name}</h3>
            <p className="mt-4 leading-relaxed text-silver-300">{node.proof}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={node.href}
                target={node.href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                data-proof-link={node.name}
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C]"
              >
                {node.cta} <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
              <a
                href="#cards"
                data-proof-projects={node.name}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-silver-100/50 px-7 text-xs font-semibold tracking-wider text-silver-100 transition hover:border-[#C6F135] hover:text-[#C6F135]"
              >
                SEE IN PROJECTS
              </a>
              {client && (
                <a
                  href="#services"
                  data-proof-services={node.name}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-dashed border-silver-100/50 px-7 text-xs font-semibold tracking-wider text-silver-100 transition hover:border-[#C6F135] hover:text-[#C6F135]"
                >
                  SEE SERVICES
                </a>
              )}
            </div>
          </div>
          {client && (
            <ol className="mt-6 grid grid-cols-4 overflow-hidden rounded-xl border hairline bg-ink/85 text-center backdrop-blur-md">
              {process.map((step, i) => (
                <li key={step} className={`px-2 py-4 ${i > 0 ? "border-l hairline" : ""}`}>
                  <span className="block text-[10px] font-semibold tracking-[0.25em] text-[#C6F135]">0{i + 1}</span>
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
      <Heading eyebrow="CURRENT DIRECTION / 05" title="Building the next thing." accent="next" light />
      <div data-reveal className="mt-16 border-t border-neutral-300">
        {rows.map(([title, body], i) => (
          <article
            key={title}
            className="grid gap-3 border-b border-neutral-300 py-10 md:grid-cols-[80px_minmax(0,4fr)_minmax(0,6fr)] md:items-baseline md:gap-8"
          >
            <p><span className="display inline-block rounded-full bg-[#C6F135] px-2.5 py-0.5 text-lg font-semibold text-[#0B0C0A]">0{i + 1}</span></p>
            <h3 className="display text-3xl font-semibold uppercase leading-tight md:text-4xl">{title}</h3>
            <p className="max-w-xl leading-relaxed text-neutral-600">{body}</p>
          </article>
        ))}
      </div>
      <p data-reveal className="mt-10 flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.28em] text-neutral-600">
        <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#C6F135] ring-1 ring-[#0B0C0A]/20" />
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
  { name: "Landing Page", price: "9,999", note: "One premium page that sells the offer", popular: false },
  { name: "Business Website", price: "19,999", note: "Multi-page site for a real business", popular: true },
  { name: "AI Chatbot & Automation", price: "14,999", note: "WhatsApp / website assistant, follow-up flows", popular: false },
  { name: "Web App / MVP", price: "49,999", note: "Auth, database, dashboard — a working product", popular: false },
];

export function Pricing() {
  return (
    <section id="pricing" className="relative overflow-hidden bg-[#0B0C0A] px-5 py-28 md:px-14 md:py-32">
      <Heading eyebrow="FREELANCE PRICING" title="Starting prices." accent="prices." />
      <p data-reveal className="mt-5 max-w-xl leading-relaxed text-silver-300">
        Market-rate starting points, no surprises later. Final quote after a short discussion of scope —
        50% advance to start, balance on launch.
      </p>
      <div data-reveal className="relative z-10 mt-12 border-t hairline bg-[#141613] px-4 md:px-6">
        {pricing.map((item, i) => (
          <div
            key={item.name}
            className={`grid gap-2 border-b py-7 md:grid-cols-[70px_minmax(0,4fr)_minmax(0,4fr)_auto] md:items-baseline md:gap-8 ${
              item.popular
                ? "-mx-4 border-[#C6F135] bg-[#C6F135]/[0.06] px-4 shadow-[inset_3px_0_0_#C6F135] md:-mx-6 md:px-6"
                : "hairline"
            }`}
          >
            <p className="display text-lg font-semibold text-[#C6F135]">0{i + 1}</p>
            <h3 className="display flex flex-wrap items-center gap-3 text-3xl font-semibold uppercase leading-tight md:text-4xl">
              {item.name}
              {item.popular && (
                <span className="rounded-full bg-[#C6F135] px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-[#0B0C0A]">
                  MOST POPULAR
                </span>
              )}
            </h3>
            <p className="flex items-start gap-2 text-silver-300">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              {item.note}
            </p>
            <div className="md:text-right">
              <p className="display whitespace-nowrap text-2xl font-semibold text-silver-100 md:text-3xl">
                <span className="mr-2 align-middle text-[11px] font-medium tracking-[0.25em] text-silver-500">FROM</span>
                <span className="text-[#C6F135]">₹</span>
                <span data-countup={item.price}>{item.price}</span>
              </p>
              <a
                href={`https://wa.me/918208811046?text=${encodeURIComponent(`Hi Swapnil, I want a quote for: ${item.name}.`)}`}
                target="_blank"
                rel="noreferrer"
                className={`mt-3 inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[11px] font-semibold tracking-wider transition ${
                  item.popular
                    ? "bg-[#C6F135] text-[#0B0C0A] hover:bg-[#D8FF5C]"
                    : "border hairline text-silver-100 hover:border-[#C6F135] hover:bg-[#C6F135] hover:text-[#0B0C0A]"
                }`}
              >
                <WhatsAppIcon className="h-3.5 w-3.5" /> GET QUOTE
              </a>
            </div>
          </div>
        ))}
      </div>
      <a
        data-reveal
        href="https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20want%20a%20quote%20for%20a%20project."
        target="_blank"
        rel="noreferrer"
        className="mt-10 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C]"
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
            accent="build it."
          />
          <p data-reveal className="mt-6 max-w-xl leading-relaxed text-silver-300">
            {mode === "client"
              ? "Tell me what your business needs. You get a design first, a build second, and a live link at the end — the same process behind every product above."
              : "Internship, collaboration, or a product idea — the fastest way to reach me is WhatsApp or email. Resume is one tap below."}
          </p>

          <p data-reveal className="mt-5 flex items-center gap-2 text-xs font-medium tracking-wide text-silver-300">
            <span aria-hidden className="h-2 w-2 rounded-full bg-[#C6F135]" />
            {mode === "client"
              ? "Open for freelance projects — design first, 50% advance, balance on launch."
              : "Open to remote internships (part-time, can start immediately)."}
          </p>
          <div data-reveal className="mt-10 flex flex-wrap gap-3">
            <a
              href="https://wa.me/918208811046"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C]"
            >
              <WhatsAppIcon /> WHATSAPP
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition hover:border-[#C6F135] hover:text-[#C6F135]"
            >
              <TechLogo name="Gmail" className="h-4 w-4" /> EMAIL ME
            </a>
            <ResumeButton label="VIEW RESUME" className="inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition hover:border-[#C6F135] hover:text-[#C6F135]" />
          </div>

          <div data-reveal className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={copyEmail}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-dashed border-silver-100/40 px-5 text-xs font-medium tracking-wide text-silver-300 transition hover:border-[#C6F135] hover:text-[#C6F135]"
              aria-live="polite"
            >
              {copied ? <Check className="h-4 w-4 text-[#C6F135]" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
              {copied ? "COPIED" : EMAIL}
            </button>
            <a
              href="https://linkedin.com/in/swapnil-thite"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border hairline px-5 text-xs font-semibold tracking-wider text-silver-300 transition hover:border-[#C6F135] hover:bg-[#C6F135] hover:text-[#0B0C0A]"
            >
              <Linkedin className="h-4 w-4" aria-hidden /> LINKEDIN
            </a>
            <a
              href="https://github.com/thiteswapnil1212-hue"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border hairline px-5 text-xs font-semibold tracking-wider text-silver-300 transition hover:border-[#C6F135] hover:bg-[#C6F135] hover:text-[#0B0C0A]"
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

      <footer className="mt-24 flex flex-wrap items-center justify-between gap-4 border-t border-[#C6F135]/30 pt-6 text-[11px] tracking-[0.22em] text-silver-500">
        <span className="flex items-center gap-2.5">
          <span aria-hidden className="h-2 w-2 rounded-full bg-[#C6F135]" />
          SWAPNIL THITE · PUNE, INDIA
        </span>
        <span className="hidden md:inline">{mode === "client" ? "FROM ₹9,999 · DESIGN FIRST · 50% ADVANCE" : "AI & DS · DY PATIL PUNE · CLASS OF 2029"}</span>
        <a href="#hero" className="inline-flex min-h-11 items-center gap-2 font-semibold text-silver-100 transition hover:text-[#C6F135]">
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
      <Heading eyebrow="CREDENTIALS / RECRUITER" title="Verified, not claimed." accent="Verified," />
      <div data-reveal className="mt-12 grid gap-px overflow-hidden rounded-xl border hairline bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
        {credentials.map(([org, what]) => (
          <article key={org} className="group bg-[#141613] p-7 transition hover:bg-[#0B0C0A]">
            <BadgeCheck className="h-6 w-6 text-[#C6F135] transition group-hover:text-[#D8FF5C]" aria-hidden />
            <h3 className="display mt-4 text-2xl font-semibold uppercase">{org}</h3>
            <p className="mt-2 text-sm leading-relaxed text-silver-300">{what}</p>
          </article>
        ))}
      </div>
      <p data-reveal className="mt-6 flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.25em] text-silver-300">
        <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#C6F135]" />
        B.E. AI &amp; DS · DY PATIL PUNE · CLASS OF 2029 · <span className="text-[#C6F135]">CGPA 8.93</span>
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
      <Heading eyebrow="HOW IT WORKS / CLIENT" title="Discuss. Design. Build. Launch." accent="Launch." />
      <ol data-reveal className="mt-12 grid gap-px overflow-hidden rounded-xl border hairline bg-white/10 md:grid-cols-4">
        {processSteps.map(([step, body], i) => (
          <li key={step} className="group bg-[#141613] p-7 transition hover:bg-[#0B0C0A]">
            <span className="display text-4xl font-semibold text-[#C6F135] transition group-hover:text-[#D8FF5C]">0{i + 1}</span>
            <span aria-hidden className="mt-3 block h-0.5 w-8 rounded-full bg-[#C6F135]/50 transition-all group-hover:w-full group-hover:bg-[#C6F135]" />
            <h3 className="display mt-4 text-2xl font-semibold uppercase">{step}</h3>
            <p className="mt-2 text-sm leading-relaxed text-silver-300">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
