"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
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
        className={`flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[11px] font-semibold leading-relaxed tracking-[0.3em] ${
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
      <h2 className={`display mt-4 max-w-full pb-[0.08em] text-[clamp(2.25rem,10.5vw,3rem)] font-semibold uppercase leading-[1.02] [overflow-wrap:break-word] [text-wrap:balance] md:text-7xl ${light ? "text-neutral-900" : ""}`}>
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
    tag: "01",
    detail:
      "B.E. Artificial Intelligence & Data Science, DY Patil Institute of Technology, Pimpri Pune. Graduating 2029 · CGPA 8.93.",
    proof: "DY Patil · Pimpri, Pune",
  },
  {
    name: "Product Builder",
    tag: "02",
    detail:
      "ANVIX (adaptive AI assistant) and SkillGrid are live; SkillGrid has ~15 external users. I own idea, flow, design and testing, and build with AI coding agents.",
    proof: "ANVIX · SkillGrid — live below",
  },
  {
    name: "Business Operator",
    tag: "03",
    detail:
      "Runs Mauli Interior, the family furnishing business in Pune/PCMC — website, Google presence, outreach.",
    proof: "Mauli Interior · Moshi / Bhosari",
  },
  {
    name: "Freelance Developer",
    tag: "THE OFFER",
    detail:
      "Websites and AI tools for businesses. Available for client work.",
    proof: "Open for projects — contact below",
  },
];

export function Identity() {
  const mode = usePortfolioStore((s) => s.mode);
  const [selected, setSelected] = useState(1);
  // Recruiter mode must not carry the freelance offer: the Freelance
  // Developer role tab is hidden there (Identity currently mounts only
  // in recruiter mode, so recruiters see three roles).
  const visibleRoles =
    mode === "recruiter" ? roles.filter((r) => r.name !== "Freelance Developer") : roles;
  const role = visibleRoles[Math.min(selected, visibleRoles.length - 1)];
  return (
    <section id="identity" className="relative overflow-hidden px-5 py-14 md:px-14 md:py-20">
      <Heading eyebrow="IDENTITY / 01" title={visibleRoles.length === 4 ? "Four roles. One builder." : "About."} accent="builder." />
      <div className="mt-8 grid items-start gap-8 md:mt-10 lg:gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div data-reveal className="relative mx-auto w-full max-w-[380px]">
          <div aria-hidden className="absolute left-1/2 top-1/2 aspect-square w-[118%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-silver-100/20" />
          {/* Segment ring rotates to the selected role — selection is visible on the portrait stage */}
          <div
            aria-hidden
            className="absolute left-1/2 top-1/2 aspect-square w-[118%] rounded-full transition-transform duration-700 ease-out"
            style={{
              transform: `translate(-50%,-50%) rotate(${selected * (360 / visibleRoles.length)}deg)`,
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
              className="h-full w-full scale-[1.08] object-cover object-[50%_30%] grayscale contrast-[1.05] transition duration-700 group-hover:grayscale-0"
            />
            {/* Top scrim: the event backdrop's giant lettering is clipped
                by the frame/subject in the source photo — fade it into
                the charcoal so it reads as backdrop, not broken signage.
                Stays on hover (colour returns, lettering stays muted). */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-[34%] bg-[linear-gradient(to_bottom,rgba(11,12,10,0.88)_0%,rgba(11,12,10,0.55)_42%,transparent_100%)]"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_80%_at_50%_42%,transparent_55%,rgba(11,12,10,0.45)_100%)]"
            />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-center gap-2.5 bg-[#0B0C0A]/85 px-5 py-3 text-[11px] font-semibold tracking-[0.25em] text-silver-100">
              <span aria-hidden className="h-2 w-2 rounded-full bg-[#C6F135]" />
              AWS BUILDER EVENT
            </figcaption>
          </figure>
          <p className="mt-6 text-center text-[11px] font-medium tracking-[0.28em] text-silver-300">
            SWAPNIL THITE · PUNE, INDIA
          </p>
        </div>

        <div data-reveal>
          <div className="grid gap-3 sm:grid-cols-2" role="tablist" aria-label="Roles">
            {visibleRoles.map((r, i) => (
              <button
                key={r.name}
                role="tab"
                aria-selected={selected === i}
                onClick={() => setSelected(i)}
                className={`relative overflow-hidden rounded-xl border p-6 text-left transition duration-500 hover:-translate-y-1 hover:rotate-[-0.6deg] active:scale-[.97] ${
                  selected === i
                    ? "border-[#C6F135] text-[#0B0C0A]"
                    : "hairline bg-[#141613] hover:border-[#C6F135]/60"
                }`}
              >
                {/* Lime fill slides in from the left on select (back out on
                    deselect) instead of the background swapping instantly. */}
                <span
                  aria-hidden
                  className={`absolute inset-0 bg-[#C6F135] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    selected === i ? "translate-x-0" : "-translate-x-[101%]"
                  }`}
                />
                <span className={`relative text-[10px] font-semibold tracking-[0.28em] transition-colors duration-300 ${selected === i ? "text-[#0B0C0A]/70" : "text-silver-300"}`}>
                  <span className={selected === i ? "text-[#0B0C0A]" : "text-[#C6F135]"}>0{i + 1}</span> · {r.tag}
                </span>
                <span className="display relative mt-3 block text-2xl font-semibold uppercase leading-tight">{r.name}</span>
              </button>
            ))}
          </div>
          <div key={role.name} className="rise mt-3 rounded-xl border hairline bg-[#141613] p-7 md:p-9">
            <h3 className="display pb-[0.06em] text-3xl font-semibold uppercase leading-[1.08] [overflow-wrap:break-word] md:text-4xl">{role.name}</h3>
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
    { name: "Next.js · React · TypeScript", logos: ["Next.js","React","TypeScript"], note: "App Router, server-rendered shell" },
    { name: "Three.js · React Three Fiber · Drei", logos: ["Three.js","React"], note: "Real-time 3D, one canvas" },
    { name: "GSAP · ScrollTrigger · Lenis", logos: ["GSAP"], note: "Scroll animation" },
    { name: "Tailwind CSS · Lucide · Motion", logos: ["Tailwind CSS"], note: "Design system, UI motion" },
  ],
  "Backend & DB": [
    { name: "Supabase · PostgreSQL", logos: ["Supabase","PostgreSQL"], note: "Auth, row level security, realtime" },
    { name: "REST APIs", logos: [], note: "Typed, verified integrations" },
    { name: "Vercel deployment", logos: ["Vercel"], note: "Preview → production" },
  ],
  "AI & Data": [
    { name: "Multi-model AI integration", logos: ["Anthropic"], note: "Per-user inference (ANVIX)" },
    { name: "Prompt systems", logos: [], note: "Generated assistants, structured output" },
    { name: "Data Science fundamentals", logos: ["Python"], note: "B.E. coursework" },
  ],
  Tools: [
    { name: "GitHub · Figma", logos: ["GitHub","Figma"], note: "Reviewed commits" },
    { name: "Blender", logos: ["Blender"], note: "Custom 3D assets" },
    { name: "Playwright · Lighthouse", logos: [], note: "Visual + performance checks" },
  ],
};

/* Claim -> proof: each orbit logo clicks through to a live project that
   actually uses it (stacks as listed on the project cards). GSAP's proof
   is this page's own scroll choreography, so it has no card to open. */
const orbitNodes: {
  label: string;
  logo: string;
  tab: string;
  proofId: string | null;
  proofName: string;
}[] = [
  { label: "Next.js", logo: "nextdotjs", tab: "Frontend & 3D", proofId: "skillgrid", proofName: "SkillGrid" },
  { label: "React", logo: "react", tab: "Frontend & 3D", proofId: "anvix", proofName: "ANVIX" },
  { label: "GSAP", logo: "greensock", tab: "Frontend & 3D", proofId: null, proofName: "this page" },
  { label: "TypeScript", logo: "typescript", tab: "Frontend & 3D", proofId: "skillgrid", proofName: "SkillGrid" },
  { label: "Anthropic", logo: "anthropic", tab: "AI & Data", proofId: "anvix", proofName: "ANVIX" },
  { label: "Supabase", logo: "supabase", tab: "Backend & DB", proofId: "skillgrid", proofName: "SkillGrid" },
];

/* True while the element is on screen — idle animation pauses offscreen. */
function useInView<T extends HTMLElement>(threshold = 0.15) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

/* Latches true the first time the element enters the viewport — for
   one-shot on-view animations (bars, sweeps) that must not replay or
   reverse on scroll-back. Falls back to visible without IO. */
function useSeenOnce<T extends HTMLElement>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

/* The headline tool per category — shown in the orbit centre disc. */
const categoryMain: Record<string, { label: string; logo: string }> = {
  "Frontend & 3D": { label: "Next.js", logo: "nextdotjs" },
  "Backend & DB": { label: "Supabase", logo: "supabase" },
  "AI & Data": { label: "Anthropic", logo: "anthropic" },
  Tools: { label: "GitHub", logo: "github" },
};

export function Toolbox() {
  const [tab, setTab] = useState("Frontend & 3D");
  const [hovered, setHovered] = useState<(typeof orbitNodes)[number] | null>(null);
  const [orbitRef, orbitInView] = useInView<HTMLDivElement>(0.1);
  /* Sliding pill behind the skill-category tabs: measured from the
     selected button so it glides (incl. across wrapped rows) instead
     of the lime background jumping between pills. Null until first
     measure (SSR / first paint), when the selected button keeps its
     own lime background as before. */
  const tabListRef = useRef<HTMLDivElement>(null);
  const tabBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pill, setPill] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  useEffect(() => {
    const measure = () => {
      const btn = tabBtnRefs.current[Object.keys(skillTabs).indexOf(tab)];
      if (btn) {
        setPill({ x: btn.offsetLeft, y: btn.offsetTop, w: btn.offsetWidth, h: btn.offsetHeight });
      }
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => {});
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [tab]);
  const proofTimer = useRef<number | null>(null);
  const main = categoryMain[tab];
  const captionNode =
    hovered ?? orbitNodes.find((n) => n.label === main.label) ?? null;

  useEffect(
    () => () => {
      if (proofTimer.current) window.clearTimeout(proofTimer.current);
    },
    [],
  );

  /* Click a logo -> land on the project that proves it: scroll to its
     card, flash it lime, then open its detail sheet. If the card is
     filtered out of the grid, fall back to the cards section. */
  const openProof = (node: (typeof orbitNodes)[number]) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
    if (proofTimer.current) window.clearTimeout(proofTimer.current);
    if (!node.proofId) {
      // GSAP: the proof is this page — back to the top to watch it move.
      document
        .getElementById("hero")
        ?.scrollIntoView({ behavior, block: "start" });
      return;
    }
    const card = document.querySelector<HTMLElement>(
      `[data-project-card="${node.proofId}"]`,
    );
    if (!card) {
      document
        .querySelector("[data-project-cards]")
        ?.scrollIntoView({ behavior, block: "start" });
      return;
    }
    card.scrollIntoView({ behavior, block: "center" });
    card.classList.remove("toolbox-proof-flash");
    // Restart the flash even on a repeat click.
    void card.offsetWidth;
    card.classList.add("toolbox-proof-flash");
    proofTimer.current = window.setTimeout(
      () => {
        card.classList.remove("toolbox-proof-flash");
        card.click();
      },
      reduced ? 60 : 1000,
    );
  };
  return (
    <section id="toolbox" className="relative overflow-hidden px-5 py-14 md:px-14 md:py-20">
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
        .toolbox-orbit:focus-within .toolbox-orbit-node,
        .toolbox-orbit-paused .toolbox-orbit-rotor,
        .toolbox-orbit-paused .toolbox-orbit-node {
          animation-play-state: paused;
        }
        @keyframes toolbox-proof-flash {
          0% { box-shadow: 0 0 0 3px #C6F135, 0 0 64px rgba(198,241,53,0.55); }
          100% { box-shadow: 0 0 0 0 rgba(198,241,53,0), 0 0 0 rgba(198,241,53,0); }
        }
        .toolbox-proof-flash {
          animation: toolbox-proof-flash 1.1s ease-out;
        }
        @media (prefers-reduced-motion: reduce) {
          .toolbox-orbit-rotor,
          .toolbox-orbit-node,
          .toolbox-proof-flash {
            animation: none;
          }
        }
      `}</style>
      <Heading eyebrow="TOOLBOX / 03" title="Skills." accent="vault" />
      <p data-reveal className="mt-5 max-w-xl rounded-xl bg-ink/85 px-5 py-4 leading-relaxed text-silver-300 backdrop-blur-md">
        Click a logo to open a project that uses it.
      </p>

      <div className="mt-8 grid items-start gap-10 md:mt-10 rounded-3xl border hairline bg-ink/85 p-6 backdrop-blur-md md:p-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div data-reveal>
        <div
          ref={orbitRef}
          className={`toolbox-orbit relative mx-auto aspect-square w-full max-w-[440px] ${orbitInView ? "" : "toolbox-orbit-paused"}`}
        >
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

          {/* Centre disc: liquid-chrome treatment (silver gradient +
              specular highlight + inset rim), lime kept to the ring and
              category label only — never a lime wash. */}
          <div
            data-orbit-center={tab}
            data-skill-disc="centre"
            className="absolute left-1/2 top-1/2 z-10 flex h-32 w-32 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-1.5 rounded-full border border-silver-100/70 text-center shadow-[inset_0_2px_10px_rgba(255,255,255,0.55),inset_0_-14px_28px_rgba(0,0,0,0.45),0_24px_60px_rgba(0,0,0,0.65)] ring-2 ring-[#C6F135]/70 ring-offset-2 ring-offset-[#0B0C0A]"
            style={{
              background:
                "radial-gradient(circle at 30% 22%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 42%), linear-gradient(145deg, #f4f5f7 0%, #c9cbd1 38%, #7d8089 68%, #e8eaee 100%)",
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
            <span className="display text-sm font-semibold uppercase tracking-[0.14em] text-[#0B0C0A]">
              {main.label}
            </span>
            <span className="flex items-center gap-1.5 px-3 text-[9px] font-bold tracking-[0.22em] text-neutral-700">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#7da316]" />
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
                    onClick={() => {
                      setTab(node.tab);
                      openProof(node);
                    }}
                    onMouseEnter={() => {
                      setTab(node.tab);
                      setHovered(node);
                    }}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => {
                      setTab(node.tab);
                      setHovered(node);
                    }}
                    onBlur={() => setHovered(null)}
                    aria-pressed={isActive}
                    aria-label={
                      node.proofId
                        ? `${node.label}: show ${node.tab} skills, click to open ${node.proofName}, a live project using it`
                        : `${node.label}: show ${node.tab} skills, click to scroll to the top and see it in this page`
                    }
                    data-orbit-node={node.label}
                    data-orbit-tab={node.tab}
                    data-orbit-proof={node.proofId ?? "this-page"}
                    className="toolbox-orbit-node group flex min-h-11 flex-col items-center gap-1.5 px-1 py-1"
                  >
                    {/* Chrome disc in both states: active earns the lime
                        ring + lift, inactive sits darker brushed chrome.
                        Logos keep their real colours on the silver. */}
                    <span
                      data-skill-disc={node.label}
                      className={`flex h-14 w-14 items-center justify-center rounded-full border transition-all duration-500 group-hover:scale-110 md:h-[72px] md:w-[72px] ${
                        isActive
                          ? "scale-110 border-silver-100 shadow-[inset_0_2px_8px_rgba(255,255,255,0.65),inset_0_-10px_20px_rgba(0,0,0,0.4),0_18px_40px_rgba(0,0,0,0.6)] ring-2 ring-[#C6F135] ring-offset-2 ring-offset-[#0B0C0A]"
                          : "border-silver-100/50 shadow-[inset_0_1px_6px_rgba(255,255,255,0.4),inset_0_-8px_16px_rgba(0,0,0,0.5),0_18px_40px_rgba(0,0,0,0.6)] group-hover:border-[#C6F135]"
                      }`}
                      style={{
                        background: isActive
                          ? "radial-gradient(circle at 30% 22%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 44%), linear-gradient(145deg, #ffffff 0%, #d6d8dd 36%, #8b9099 68%, #eef0f3 100%)"
                          : "radial-gradient(circle at 30% 22%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 44%), linear-gradient(145deg, #b9bcc3 0%, #6f747d 42%, #3a3d44 74%, #9ba0a8 100%)",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/logos/${node.logo}.svg`}
                        alt={`${node.label} logo`}
                        loading="lazy"
                        data-orbit-logo={node.label}
                        className="h-8 w-8 object-contain transition md:h-9 md:w-9"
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
        {/* Claim -> proof caption: names the project the hovered (or
            selected category's main) logo opens. */}
        <p
          data-orbit-proof-caption={captionNode?.label ?? ""}
          className="mt-4 flex min-h-6 items-center justify-center gap-2.5 text-center text-[11px] font-semibold tracking-[0.22em] text-silver-300"
        >
          <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#C6F135]" />
          {captionNode ? (
            <>
              {captionNode.label.toUpperCase()} → PROOF:{" "}
              <span className="text-[#C6F135]">
                {captionNode.proofId
                  ? captionNode.proofName.toUpperCase()
                  : "THIS PAGE'S SCROLL CHOREOGRAPHY"}
              </span>
            </>
          ) : (
            <>HOVER A LOGO</>
          )}
        </p>
        </div>

        <div data-reveal>
          <div ref={tabListRef} className="relative flex flex-wrap gap-2" role="tablist" aria-label="Skill categories">
            {pill && (
              <span
                aria-hidden
                className="absolute left-0 top-0 rounded-full bg-[#C6F135] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                style={{ width: pill.w, height: pill.h, transform: `translate(${pill.x}px, ${pill.y}px)` }}
              />
            )}
            {Object.keys(skillTabs).map((t, ti) => (
              <button
                key={t}
                ref={(el) => {
                  tabBtnRefs.current[ti] = el;
                }}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`relative z-10 min-h-11 rounded-full px-5 text-xs font-semibold tracking-wider transition active:scale-[.97] ${
                  tab === t
                    ? pill
                      ? "border border-transparent text-[#0B0C0A]"
                      : "border border-transparent bg-[#C6F135] text-[#0B0C0A]"
                    : "border hairline bg-[#0B0C0A]/70 text-silver-300 hover:border-[#C6F135]/70 hover:text-[#C6F135]"
                }`}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>
          <ul key={tab} className="rise mt-6 divide-y divide-white/10 rounded-xl border hairline bg-ink/85 px-4 backdrop-blur-md">
            {skillTabs[tab].map((s, i) => (
              <li key={s.name} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
                <span className="display flex items-center gap-3 text-xl font-medium uppercase tracking-wide text-silver-100 md:text-2xl">
                  <span className="text-sm font-semibold text-[#C6F135]">0{i + 1}</span>
                  {s.logos.length > 0 && (
                    <span className="flex items-center gap-2">
                      {s.logos.map((l) => <TechLogo key={l} name={l} className="h-5 w-5" />)}
                    </span>
                  )}
                  {s.name}
                </span>
                <span className="text-sm text-silver-300">{s.note}</span>
              </li>
            ))}
          </ul>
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
    proof: "ANVIX — live AI assistant. Suggestions and assistants adapt to each user.",
    href: "https://anvix-ai.vercel.app",
    cta: "OPEN ANVIX",
    service: "AI assistant / automation",
  },
  {
    name: "Web Apps",
    icon: LayoutDashboard,
    proof: "SkillGrid — live placement-prep app: 1,152 aptitude + 4,772 company-DSA questions, 90 companies, mock tests, XP, duels. ~15 external users.",
    href: "https://skill-grid-weld.vercel.app",
    cta: "OPEN SKILLGRID",
    service: "Full web app — auth, database, dashboards",
  },
  {
    name: "Business Websites",
    icon: Building2,
    proof: "Mauli Interior, Pune/PCMC — family furnishing business moved online: website + outreach systems.",
    href: "https://mauliinterior-stores-web.vercel.app",
    cta: "OPEN MAULI SITE",
    service: "Business website",
  },
  {
    name: "Automation",
    icon: Workflow,
    proof: "Mauli Interior outreach: email, reply tracking, call lists. Nothing sends without human approval.",
    href: "#contact",
    cta: "ASK ABOUT AUTOMATION",
    service: "Outreach / follow-up automation, human-approved",
  },
];

export function SystemMap() {
  const mode = usePortfolioStore((s) => s.mode);
  const client = mode === "client";
  const [active, setActive] = useState(0);
  /* Cross-slide direction for the proof panel: forward selections
     slide in from the right, backward from the left. */
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const proofRef = useRef<HTMLDivElement>(null);
  const node = nodes[active];
  const selectNode = (i: number) => {
    setSlideDir(i >= active ? 1 : -1);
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
    <section id="map" className="relative overflow-hidden px-5 py-14 md:px-14 md:py-20">
      <Heading eyebrow="SYSTEM MAP / 04" title={client ? "Services, guided." : "Pick your path."} accent={client ? "guided." : "path."} />
      <p data-reveal className="mt-5 max-w-xl rounded-xl bg-ink/85 px-5 py-4 leading-relaxed text-silver-300 backdrop-blur-md">
        {client
          ? "Four services. Tap a node to see an example of each."
          : "Tap a node to see an example."}
      </p>

      <div className="mt-8 grid items-center gap-10 md:mt-10 rounded-3xl border hairline bg-ink/85 p-6 backdrop-blur-md md:p-10 lg:grid-cols-2">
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
              {/* Arc sweep: a lime arc on the node ring rotates to the
                  selected node, so selection travels the ring instead
                  of jumping. Dash = ~72deg of the r=41 circumference. */}
              <circle
                cx="50"
                cy="50"
                r="41"
                fill="none"
                stroke="#C6F135"
                strokeWidth="0.7"
                strokeLinecap="round"
                strokeDasharray="52 206"
                data-map-arc={node.name}
                className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-box:view-box] motion-reduce:transition-none"
                style={{
                  transform: `rotate(${active * 90 - 36}deg)`,
                  transformOrigin: "50% 50%",
                  filter: "drop-shadow(0 0 3px rgba(198,241,53,0.8))",
                }}
              />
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
            className="mx-auto mt-6 flex max-w-[520px] flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[10px] font-medium tracking-[0.18em] text-silver-300"
          >
            <li className="flex items-center gap-2">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-[#C6F135]" /> SELECTED — PROOF OPEN
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="h-2.5 w-2.5 rounded-full border border-silver-100/60 bg-ink" /> TAP A NODE TO SWITCH
            </li>
          </ul>
        </div>

        <div data-reveal>
          <style jsx>{`
            @keyframes map-proof-in-right {
              from { opacity: 0; transform: translateX(44px); }
              to { opacity: 1; transform: translateX(0); }
            }
            @keyframes map-proof-in-left {
              from { opacity: 0; transform: translateX(-44px); }
              to { opacity: 1; transform: translateX(0); }
            }
            .map-proof-slide-right { animation: map-proof-in-right 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }
            .map-proof-slide-left { animation: map-proof-in-left 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }
            @media (prefers-reduced-motion: reduce) {
              .map-proof-slide-right, .map-proof-slide-left { animation: none; }
            }
          `}</style>
          <div ref={proofRef} key={node.name} data-proof={node.name} data-proof-slide={slideDir === 1 ? "right" : "left"} className={`${slideDir === 1 ? "map-proof-slide-right" : "map-proof-slide-left"} relative isolate overflow-hidden rounded-xl border border-[#C6F135]/60 bg-[#141613]/95 p-8 shadow-[0_0_0_1px_rgba(198,241,53,0.18),0_24px_60px_rgba(0,0,0,0.5)] backdrop-blur-md md:p-10`}>
            {/* Filled stage, never a black void (ANVIX panel especially):
                radial chrome/lime light, dot grid, ring echo and an
                oversized watermark of the node name behind the copy. */}
            <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_75%_65%_at_82%_8%,rgba(198,241,53,0.20),transparent_55%),radial-gradient(ellipse_70%_60%_at_8%_100%,rgba(214,216,221,0.14),transparent_60%),linear-gradient(160deg,#1B1E19_0%,#141613_52%,#0B0C0A_100%)]" />
            <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-50 [background-image:radial-gradient(rgba(244,244,245,0.13)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_80%_70%_at_75%_20%,black,transparent_75%)]" />
            <span aria-hidden className="display pointer-events-none absolute -bottom-5 right-2 -z-10 select-none whitespace-nowrap text-[6.5rem] font-semibold uppercase leading-none text-silver-100/[0.07] md:text-[8.5rem]">
              {node.name}
            </span>
            <span aria-hidden className="pointer-events-none absolute -right-16 -top-16 -z-10 h-56 w-56 rounded-full border border-[#C6F135]/25" />
            <span aria-hidden className="pointer-events-none absolute -right-8 -top-8 -z-10 h-40 w-40 rounded-full border border-dashed border-silver-100/15" />
            <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.28em] text-silver-300">
              <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#C6F135]" />
              <span>
                NODE <span className="text-[#C6F135]">0{active + 1}</span> / 04
                {client ? ` · ${node.service.toUpperCase()}` : ""}
              </span>
            </p>
            <h3 className="display mt-4 pb-[0.06em] text-4xl font-semibold uppercase leading-[1.05] [overflow-wrap:break-word] md:text-5xl">{node.name}</h3>
            <p className="mt-4 leading-relaxed text-silver-300">{node.proof}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={node.href}
                target={node.href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                data-proof-link={node.name}
                data-magnetic
                className="btn-shine group inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] active:scale-[.97]"
              >
                {node.cta} <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
              </a>
              <a
                href="#cards"
                data-proof-projects={node.name}
                className="group inline-flex min-h-12 items-center gap-2 rounded-full border border-silver-100/50 px-7 text-xs font-semibold tracking-wider text-silver-100 transition hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97]"
              >
                SEE IN PROJECTS
              </a>
              {client && (
                <a
                  href="#services"
                  data-proof-services={node.name}
                  className="group inline-flex min-h-12 items-center gap-2 rounded-full border border-dashed border-silver-100/50 px-7 text-xs font-semibold tracking-wider text-silver-100 transition hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97]"
                >
                  SEE SERVICES
                </a>
              )}
            </div>
          </div>
          {/* Process lives once, in ClientPlan's detailed stages — no duplicate strip here. */}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- S6 Direction ---------------------------------- */

export function Direction() {
  const mode = usePortfolioStore((s) => s.mode);
  const rows = [
    ["Now Building", "ANVIX and SkillGrid, both live. Fixing before adding features."],
    ["Learning", "DSA and spoken English, daily. Fundamentals alongside AI-assisted building."],
    mode === "client"
      ? ["Open To", "Freelance websites, AI tools and automation. 50% advance, balance on launch."]
      : ["Open To", "Remote part-time internships in AI products and web apps. Available immediately."],
  ];
  return (
    /* Charcoal stage, not a lime wash: deep charcoal field, chrome
       number discs, lime only as the accent word + hairline ticks. */
    <section
      id="direction"
      data-current-focus="charcoal"
      className="relative overflow-hidden border-y hairline bg-[#141613] px-5 py-14 text-silver-100 md:px-14 md:py-20"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 80% 60% at 18% 0%, rgba(214,216,221,0.09) 0%, rgba(20,22,19,0) 55%), linear-gradient(180deg, #191b17 0%, #141613 45%, #0B0C0A 100%)",
      }}
    >
      <Heading eyebrow="CURRENT DIRECTION / 05" title="Current focus." accent="focus." />
      <div data-reveal className="mt-8 border-t hairline md:mt-10">
        {rows.map(([title, body], i) => (
          <article
            key={title}
            className="group grid gap-3 border-b hairline py-7 transition-colors duration-500 hover:bg-white/[0.025] md:py-8 md:grid-cols-[80px_minmax(0,4fr)_minmax(0,6fr)] md:items-baseline md:gap-8"
          >
            <p>
              <span
                aria-hidden
                className="display inline-flex h-11 w-11 items-center justify-center rounded-full border border-silver-100/60 text-base font-semibold text-[#0B0C0A] shadow-[inset_0_1px_6px_rgba(255,255,255,0.6),inset_0_-6px_12px_rgba(0,0,0,0.35)] transition duration-500 group-hover:ring-2 group-hover:ring-[#C6F135]/80 group-hover:ring-offset-2 group-hover:ring-offset-[#141613]"
                style={{
                  background:
                    "radial-gradient(circle at 30% 22%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 44%), linear-gradient(145deg, #ffffff 0%, #c9cbd1 42%, #7d8089 72%, #e8eaee 100%)",
                }}
              >
                0{i + 1}
              </span>
            </p>
            <h3 className="display text-3xl font-semibold uppercase leading-tight text-silver-100 md:text-4xl">{title}</h3>
            <p className="max-w-xl leading-relaxed text-silver-300">{body}</p>
          </article>
        ))}
      </div>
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

/* Durations match ClientPlan/Experiences package timelines.
   durationWeeks is the upper bound, only for relative bar length. */
const pricing = [
  { name: "Landing Page", price: "9,999", note: "One page, one offer", popular: false, duration: "5–7 days", durationWeeks: 1 },
  { name: "Business Website", price: "19,999", note: "Multi-page business site", popular: true, duration: "2–3 weeks", durationWeeks: 3 },
  { name: "AI Chatbot & Automation", price: "14,999", note: "WhatsApp/website assistant + follow-up flows", popular: false, duration: "1–2 weeks", durationWeeks: 2 },
  { name: "Web App / MVP", price: "49,999", note: "Auth, database, dashboard — a working product", popular: false, duration: "4–8 weeks", durationWeeks: 8 },
];

function PricingRow({ item, i }: { item: (typeof pricing)[number]; i: number }) {
  const [rowRef, seen] = useSeenOnce<HTMLDivElement>(0.35);
  return (
    <div
      ref={rowRef}
      data-pricing-row={item.name}
      data-pricing-seen={seen || undefined}
      className={`grid gap-2 px-3 py-6 transition-colors duration-300 md:grid-cols-[70px_minmax(0,4fr)_minmax(0,4fr)_auto] md:items-start md:gap-8 md:px-5 ${
        item.popular
          ? "relative z-10 my-2 rounded-2xl border-2 border-[#C6F135] bg-[#C6F135]/[0.09] shadow-[0_18px_50px_rgba(198,241,53,0.18)]"
          : "border-b hairline hover:bg-white/[0.03]"
      }`}
    >
      <p className="display text-lg font-semibold text-[#C6F135]">0{i + 1}</p>
      <h3 className="display flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 text-[1.65rem] font-semibold uppercase leading-[1.08] [overflow-wrap:break-word] sm:text-3xl md:text-4xl">
        <span className="min-w-0">{item.name}</span>
        {item.popular && (
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#C6F135] px-3.5 py-1.5 text-[11px] font-bold tracking-[0.2em] text-[#0B0C0A] shadow-[0_8px_24px_rgba(198,241,53,0.4)] ring-1 ring-[#D8FF5C]">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden /> RECOMMENDED
          </span>
        )}
      </h3>
      <div className="min-w-0">
        <p className="flex items-start gap-2 text-silver-300">
          {/* Check draws itself on view, sequenced row by row. */}
          <svg className="mt-0.5 h-4 w-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden data-pricing-check={item.name}>
            <path
              d="M2.5 8.5 L6 12 L13.5 4"
              stroke="#C6F135"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              className="transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ strokeDashoffset: seen ? 0 : 1, transitionDelay: seen ? `${i * 220}ms` : "0ms" }}
            />
          </svg>
          {item.note}
        </p>
        {/* Duration bar: length is relative to the longest package
            (8 weeks); the label carries the real timeline. */}
        <div className="mt-4" data-pricing-duration={item.duration}>
          <p className="flex items-baseline justify-between gap-3 text-[10px] font-semibold tracking-[0.22em] text-silver-300">
            {/* Label-roll: each label rolls up into its slot on view. */}
            <span className="inline-block overflow-hidden pb-px">
              <span className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" style={{ transform: seen ? "translateY(0)" : "translateY(110%)", transitionDelay: seen ? `${i * 220 + 120}ms` : "0ms" }}>DURATION</span>
            </span>
            <span className="inline-block overflow-hidden pb-px">
              <span className="inline-block text-[#C6F135] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" style={{ transform: seen ? "translateY(0)" : "translateY(110%)", transitionDelay: seen ? `${i * 220 + 240}ms` : "0ms" }}>{item.duration.toUpperCase()}</span>
            </span>
          </p>
          <div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#C6F135] transition-[width] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ width: seen ? `${(item.durationWeeks / 8) * 100}%` : "0%" }}
            />
          </div>
        </div>
        {/* 50/50 split: both halves grow from the centre seam on view. */}
        <div className="mt-3" data-pricing-split="50/50">
          <div aria-hidden className="flex h-1.5 gap-1 overflow-hidden">
            <div
              className="h-full w-1/2 origin-right rounded-l-full bg-[#C6F135] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ transform: seen ? "scaleX(1)" : "scaleX(0)" }}
            />
            <div
              className="h-full w-1/2 origin-left rounded-r-full bg-silver-100/70 transition-transform delay-150 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ transform: seen ? "scaleX(1)" : "scaleX(0)" }}
            />
          </div>
          <p className="mt-1.5 flex justify-between gap-3 text-[10px] font-semibold tracking-[0.18em] text-silver-300">
            <span className="inline-block overflow-hidden pb-px"><span className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" style={{ transform: seen ? "translateY(0)" : "translateY(110%)", transitionDelay: seen ? `${i * 220 + 360}ms` : "0ms" }}><span className="text-[#C6F135]">50%</span> ADVANCE</span></span>
            <span className="inline-block overflow-hidden pb-px"><span className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" style={{ transform: seen ? "translateY(0)" : "translateY(110%)", transitionDelay: seen ? `${i * 220 + 480}ms` : "0ms" }}><span className="text-silver-100">50%</span> ON LAUNCH</span></span>
          </p>
        </div>
      </div>
      <div className="min-w-0 md:text-right">
        {/* Price is static text — never counted up. Wraps as its own
            line on phones: name, badge and price never overlap. */}
        <p className={`display font-semibold leading-none sm:whitespace-nowrap ${item.popular ? "text-[2rem] text-[#C6F135] md:text-4xl" : "text-[1.7rem] text-silver-100 md:text-3xl"}`}>
          <span className="mr-2 align-middle text-[11px] font-medium tracking-[0.25em] text-silver-300">FROM</span>
          <span className="text-[#C6F135]">₹</span>
          <span>{item.price}</span>
        </p>
        <a
          href={`https://wa.me/918208811046?text=${encodeURIComponent(`Hi Swapnil, I want a quote for: ${item.name}.`)}`}
          target="_blank"
          rel="noreferrer"
          data-magnetic
          className={`btn-shine group mt-3 inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[11px] font-semibold tracking-wider transition active:scale-[.97] ${
            item.popular
              ? "bg-[#C6F135] text-[#0B0C0A] hover:bg-[#D8FF5C]"
              : "border hairline text-silver-100 hover:border-[#C6F135] hover:bg-[#C6F135] hover:text-[#0B0C0A]"
          }`}
        >
          <WhatsAppIcon className="h-3.5 w-3.5" /> GET QUOTE <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
        </a>
      </div>
    </div>
  );
}

export function Pricing() {
  return (
    <section id="pricing" className="relative overflow-hidden bg-[#0B0C0A]/55 px-5 py-14 md:px-14 md:py-20">
      <Heading eyebrow="FREELANCE PRICING" title="Starting prices." accent="prices." />
      <p data-reveal className="mt-5 max-w-xl leading-relaxed text-silver-300">
        Final quote after a scope discussion.
      </p>
      <div data-reveal className="relative z-10 mt-8 border-t hairline bg-[#141613] px-2 py-2 md:px-3">
        {pricing.map((item, i) => (
          <PricingRow key={item.name} item={item} i={i} />
        ))}
      </div>
      {/* Mobile sticky decision bar: recommended package stays readable
          while scrolling prices — name wraps, price keeps its own
          column, RECOMMENDED + CTA on their own row. No truncation. */}
      <div data-pricing-sticky-bar className="sticky bottom-3 z-20 mt-6 rounded-2xl border-2 border-[#C6F135] bg-[#0B0C0A]/95 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-md md:hidden">
        <div className="flex items-start justify-between gap-4">
          <p className="display min-w-0 text-xl font-semibold uppercase leading-[1.1] [overflow-wrap:break-word]">Business Website</p>
          <p className="display shrink-0 text-right text-2xl font-semibold leading-none text-[#C6F135]">
            <span className="mb-1 block text-[9px] font-medium tracking-[0.25em] text-silver-300">FROM</span>
            ₹19,999
          </p>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#C6F135] px-3 py-1.5 text-[10px] font-bold tracking-[0.18em] text-[#0B0C0A]">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden /> RECOMMENDED
          </span>
          <a href="https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20want%20a%20quote%20for%3A%20Business%20Website." target="_blank" rel="noreferrer" className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#C6F135] px-4 text-[11px] font-semibold tracking-wider text-[#C6F135] active:scale-[.97]">
            <WhatsAppIcon className="h-3.5 w-3.5" /> GET QUOTE
          </a>
        </div>
      </div>
      <div data-reveal className="relative z-10 mt-8 grid gap-5 md:grid-cols-2">
        <article className="rounded-2xl border hairline bg-[#141613] p-7">
          <p className="text-[10px] font-semibold tracking-[0.28em] text-silver-300">
            OPTIONAL ADD-ON · AFTER LAUNCH
          </p>
          <h3 className="display mt-3 flex flex-wrap items-baseline gap-x-3 text-2xl font-semibold uppercase leading-tight">
            Monthly Care Plan
            <span className="text-[#C6F135]">₹999<span className="text-base text-silver-300">/month</span></span>
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-silver-300">
            Updates, backups, small fixes, monthly uptime check. Cancel any month.
          </p>
        </article>
        <article className="rounded-2xl border hairline bg-[#141613] p-7">
          <p className="text-[10px] font-semibold tracking-[0.28em] text-silver-300">
            OPTIONAL ADD-ON · CONTENT
          </p>
          <h3 className="display mt-3 flex flex-wrap items-baseline gap-x-3 text-2xl font-semibold uppercase leading-tight">
            Copywriting
            <span className="text-[#C6F135]">from ₹2,999</span>
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-silver-300">
            Headline, services and about copy in clear English, from a short conversation.
          </p>
        </article>
      </div>
    </section>
  );
}

/* ----------------------- Client-only: Mauli case study ----------------------- */
/* Coordinator: mount in client mode (e.g. after SystemMap, before ClientPlan).
   Honest facts only — no invented enquiry or sales numbers. */

const mauliCaseStudy = [
  {
    step: "The Problem",
    frameLabel: "01 · THE PROBLEM",
    body: "Family furnishing business — shop in Moshi, workshop in Bhosari, Pune/PCMC. It ran on walk-ins, calls and word of mouth: no website, weak Google presence.",
  },
  {
    step: "What Was Built",
    frameLabel: "02 · WHAT WAS BUILT",
    body: "Website, Google listing, and email/call outreach with reply tracking. Nothing sends without approval.",
  },
  {
    step: "The Result",
    frameLabel: "03 · THE RESULT",
    body: "Live website and Google listing, with WhatsApp and call enquiry buttons.",
  },
];

/* Proof-stage choreography per step: the chrome frame re-tilts, the real
   screenshot's tone lifts from muted (offline) to full colour (live),
   and the lime highlight ring travels down the page as the story moves
   Problem -> Built -> Result. Literal class strings only. */
const mauliFrameTilt = ["-rotate-[1.4deg]", "rotate-[0.7deg]", "-rotate-[0.5deg]"];
const mauliFrameTone = [
  "grayscale-[55%] brightness-[0.72]",
  "grayscale-0 brightness-100",
  "grayscale-0 brightness-105 saturate-[1.08]",
];
const mauliRingPos = [
  "inset-x-[6%] top-[7%] h-[34%]",
  "inset-x-[6%] top-[36%] h-[34%]",
  "inset-x-[6%] top-[65%] h-[28%]",
];
const mauliRailFill = ["h-1/3", "h-2/3", "h-full"];
/* Screenshot zooms to the claim each step makes: Problem = the hero
   offer at the top, Built = the services middle, Result = the
   enquiry/CTA zone at the bottom. Literal classes only. */
const mauliZoom = [
  "scale-[1.12] origin-[50%_16%]",
  "scale-[1.28] origin-[50%_48%]",
  "scale-[1.24] origin-[50%_84%]",
];

export function MauliCaseStudy() {
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);

  /* Scroll drives the story: whichever step crosses the viewport's
     centre band becomes active and re-aims the proof frame. Hover,
     click and keyboard focus select a step directly; the next scroll
     crossing takes over again. */
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const i = stepRefs.current.indexOf(entry.target as HTMLElement);
            if (i >= 0) setActiveStep(i);
          }
        }
      },
      { rootMargin: "-38% 0px -48% 0px", threshold: 0 },
    );
    stepRefs.current.forEach((el) => {
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const active = mauliCaseStudy[activeStep];
  return (
    /* overflow-x-clip (not hidden): hidden creates a scroll container
       that silently breaks the sticky proof frame below. */
    <section id="case-study" className="relative overflow-x-clip px-5 py-14 md:px-14 md:py-20">
      <Heading eyebrow="CASE STUDY / CLIENT" title="Mauli Interior, online." accent="online." />
      <p data-reveal className="mt-5 max-w-xl leading-relaxed text-silver-300">
        My family&apos;s business, moved online.
      </p>
      <div className="mt-10 grid min-w-0 items-start gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
        {/* Proof stage: real screenshot of the live site in a tilted
            chrome browser frame; sticky on desktop while steps scroll. */}
        <div data-reveal className="relative min-w-0 lg:sticky lg:top-28">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-[radial-gradient(ellipse_70%_60%_at_50%_42%,rgba(198,241,53,0.14),transparent_70%)]"
          />
          <figure
            data-mauli-frame
            data-mauli-active-step={activeStep + 1}
            className={`relative overflow-hidden rounded-2xl border border-silver-100/40 bg-[#141613] shadow-[0_36px_90px_rgba(0,0,0,0.65)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:rotate-0 motion-reduce:transition-none ${mauliFrameTilt[activeStep]}`}
          >
            {/* Browser chrome bar */}
            <div className="flex items-center gap-3 border-b hairline bg-[linear-gradient(180deg,#2b2e33_0%,#17181c_55%,#0B0C0A_100%)] px-4 py-3">
              <span aria-hidden className="flex shrink-0 items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-silver-100/40" />
                <span className="h-2.5 w-2.5 rounded-full bg-silver-100/25" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#C6F135]" />
              </span>
              <span className="min-w-0 flex-1 truncate rounded-full bg-[#0B0C0A] px-3.5 py-1.5 text-[11px] font-medium tracking-wide text-silver-300 ring-1 ring-white/10">
                mauliinterior-stores-web.vercel.app
              </span>
              <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#C6F135] px-2.5 py-1 text-[9px] font-bold tracking-[0.2em] text-[#0B0C0A]">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#0B0C0A]" />
                LIVE
              </span>
            </div>
            <div className="relative overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/projects/mauli.jpg"
                alt="Screenshot of the live Mauli Interior website"
                loading="lazy"
                data-mauli-zoom={activeStep + 1}
                className={`aspect-[16/10] w-full object-cover object-top transition-[filter,transform] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:scale-100 motion-reduce:transition-none ${mauliFrameTone[activeStep]} ${mauliZoom[activeStep]}`}
              />
              {/* Highlight ring travels down the screenshot per step */}
              <span
                aria-hidden
                className={`pointer-events-none absolute rounded-xl border-2 border-[#C6F135] shadow-[0_0_36px_rgba(198,241,53,0.45),inset_0_0_36px_rgba(198,241,53,0.12)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${mauliRingPos[activeStep]}`}
              />
              <span
                key={active.frameLabel}
                className="rise pointer-events-none absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] rounded-full bg-[#0B0C0A]/90 px-3.5 py-2 text-[9px] font-semibold leading-relaxed tracking-[0.18em] text-[#C6F135] ring-1 ring-[#C6F135]/60 sm:text-[10px]"
              >
                {active.frameLabel}
              </span>
            </div>
            <figcaption className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 border-t hairline bg-[#0B0C0A] px-4 py-3">
              <span className="flex items-center gap-1.5" role="group" aria-label="Case study steps">
                {mauliCaseStudy.map((item, i) => (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveStep(i)}
                    aria-pressed={activeStep === i}
                    aria-label={`Show step ${i + 1}: ${item.step}`}
                    data-mauli-dot={i + 1}
                    className={`flex min-h-8 min-w-8 items-center justify-center rounded-full text-[10px] font-bold tracking-widest transition active:scale-[.94] motion-reduce:transition-none ${
                      activeStep === i
                        ? "bg-[#C6F135] text-[#0B0C0A]"
                        : "border border-silver-100/30 text-silver-300 hover:border-[#C6F135] hover:text-[#C6F135]"
                    }`}
                  >
                    0{i + 1}
                  </button>
                ))}
              </span>
            </figcaption>
          </figure>
        </div>

        {/* Steps: scroll / hover / click / focus to select */}
        <div data-reveal className="relative min-w-0">
          <span aria-hidden className="absolute bottom-4 left-0 top-4 hidden w-px bg-white/10 sm:block" />
          <span
            aria-hidden
            className={`absolute left-0 top-4 hidden w-px bg-[#C6F135] shadow-[0_0_12px_rgba(198,241,53,0.8)] transition-[height] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:block ${mauliRailFill[activeStep]}`}
            style={{ maxHeight: "calc(100% - 2rem)" }}
          />
          <div className="space-y-4 sm:pl-6">
            {mauliCaseStudy.map((item, i) => {
              const isActive = activeStep === i;
              return (
                <article
                  key={item.step}
                  ref={(el) => {
                    stepRefs.current[i] = el;
                  }}
                  data-mauli-step={i + 1}
                  data-mauli-step-active={isActive || undefined}
                  onClick={() => setActiveStep(i)}
                  onMouseEnter={() => setActiveStep(i)}
                  className={`group relative cursor-pointer overflow-hidden rounded-2xl border p-7 transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:translate-y-0 motion-reduce:transition-none md:p-8 ${
                    isActive
                      ? "-translate-y-1 border-[#C6F135] bg-[#0B0C0A] shadow-[0_24px_60px_rgba(0,0,0,0.55),0_0_0_1px_rgba(198,241,53,0.35),0_18px_50px_rgba(198,241,53,0.14)]"
                      : "hairline bg-[#141613] hover:-translate-y-0.5 hover:border-[#C6F135]/60"
                  }`}
                >
                  {/* Lime edge grows on the active step */}
                  <span
                    aria-hidden
                    className={`absolute inset-y-0 left-0 w-1 origin-top bg-[#C6F135] shadow-[0_0_16px_rgba(198,241,53,0.9)] transition-transform duration-500 motion-reduce:transition-none ${
                      isActive ? "scale-y-100" : "scale-y-0 group-hover:scale-y-50"
                    }`}
                  />
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span
                      aria-hidden
                      className={`display flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-semibold transition duration-500 motion-reduce:transition-none ${
                        isActive
                          ? "bg-[#C6F135] text-[#0B0C0A] shadow-[0_10px_28px_rgba(198,241,53,0.45)]"
                          : "border border-[#C6F135]/50 text-[#C6F135]"
                      }`}
                    >
                      0{i + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveStep(i)}
                      onFocus={() => setActiveStep(i)}
                      aria-pressed={isActive}
                      className="min-h-11 text-left"
                    >
                      <span className={`display block text-2xl font-semibold uppercase leading-tight transition-colors duration-300 motion-reduce:transition-none ${isActive ? "text-[#C6F135]" : ""}`}>
                        {item.step}
                      </span>
                    </button>
                    <span
                      aria-hidden
                      className={`ml-auto text-[9px] font-semibold tracking-[0.22em] transition-colors duration-300 motion-reduce:transition-none ${
                        isActive ? "text-[#C6F135]" : "text-silver-300/70"
                      }`}
                    >
                      {isActive ? "SHOWING ON SCREEN" : "TAP TO PREVIEW"}
                    </span>
                  </div>
                  <span
                    aria-hidden
                    className={`mt-4 block h-0.5 rounded-full transition-all duration-500 motion-reduce:transition-none ${
                      isActive ? "w-full bg-[#C6F135]" : "w-8 bg-[#C6F135]/50 group-hover:w-16"
                    }`}
                  />
                  <p className="mt-4 text-sm leading-relaxed text-silver-300">{item.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
      <div data-reveal className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
        <a
          href="https://mauliinterior-stores-web.vercel.app"
          target="_blank"
          rel="noreferrer"
          data-magnetic
          className="btn-shine group inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] active:scale-[.97]"
        >
          OPEN THE LIVE SITE <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
        </a>
        <a
          href="#contact"
          className="group inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider text-silver-100 transition hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97]"
        >
          BUILD MINE LIKE THIS <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
        </a>
      </div>
    </section>
  );
}

/* --------------------------- Hire me on (client only) --------------------------- */
/* Verified live profiles only (2026-12-16) — all 7 platforms. */
const HIRE_PLATFORMS: Array<{ name: string; href: string; logo?: string; mono?: string; note: string }> = [
  { name: "Fiverr", href: "https://www.fiverr.com/swapnil__1212_/build-a-modern-business-or-portfolio-website-for-you", logo: "/logos/fiverr.svg", note: "Website gig" },
  { name: "Upwork", href: "https://www.upwork.com/freelancers/~01e7d272b1c2030501", logo: "/logos/upwork.svg", note: "Web developer & AI chatbot builder" },
  { name: "Freelancer", href: "https://www.freelancer.com/u/SwapnilThite", logo: "/logos/freelancer.svg", note: "@SwapnilThite" },
  { name: "PeoplePerHour", href: "https://www.peopleperhour.com/freelancer/swapnil-thite-web-developer-and-ai-chatbot-zxnvyxvv", logo: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAGPUlEQVRYhbWXa2yWZxnHf9f9PM97ol1hUMEipbyFrrREOiysUEGjThmwQsTozszoBzVKlkmU6D6oQaam6k7JggecpJtKzGIQ3RezDDcxc445A02pRHqgHZQCfXt4D8/hvvzwUhDTdq3AP7mTJ7mv6/r9n/vOfRJmoH3gbq+qWOo4yVqrblWozkMgRoXnbCQ9QHt/9/FTjRBOt6ZMJ2g4Pa9GSdyn4rZYldqY8ZIGh4KCYvDEJUTIRzYnSIfgHg4J2hae/mfndRk4v5wFCX3vblQfTph4mR8ovkZYBcVBiaEIiqKA4OJIAk88stZmUD0wHETfu+3M2/0zNpBpmLMpZp2n4sarzhYskR9ASTnOykacVWsw6Wpk9hxQwV7KEHZ2Efz1TYK3jxMyhCFBwsTIRXo6IHyk8vRbh6ZtYGRNyZfj6rSiXrwwVkDmLcT9zOfxWj6FWbR4qkEj6u4j96s/kPvZC4Q6iCcpFA1ykexa3PXGU1MmA4yt9b4UNpdqYe1sHWso1fxXd6jt69GZKuzp10v379L+9Ao9m27Ugeom7a5avXNKeL7Z2Rh+JJ4PNpRorimlwb69oVo7Y/hVWR3Z+xPtT6+8bKLR765ctWVC+OiHWeB/zOnSOxNaaHY13P/d8DrI12jk8Z9qf3qFDlSv1jPpxp6eRbdXjHPN+Ec8xW4vKYvDII/5+Hach3c77zpf01TJ1z9Hct1dhJqlxJhFxjOPjfcJQP4TLI3FOUYgpba0HOeZN6H8fWjvv4gOPoP29SArmnA+/UWk5JYpYfbsWfL79hO2n8KpX07yC5/FvGce9p0BLqy/B6uXsGrG8oSr0uP7RLSZb+l2NNqI6vPfLg79uR4N7qvRwh1ovsnVXANa+No9qr4/+YwPDenw5s16IT1fB9OVej69UIfuulft8Kiqqo7+4Ofan67VzNLVemZJwx4Ac7CemBi2YQUpmwV37nAA7JHfQG8nUppCkjGktAT76mHsyX9M+vfhkZeJOt7ASAojMYykCE4eJXj1KADJ+zfjModAA4xoyx8hZramSSPU4ivUrYPy4jqX7EXEBXEs4oC4FsGH7PCkBnQkg1w+BoQIQREidLiYYyrm461aSaR5BK2pr6xbahDqxJW4WmD5+ivFpHEjknIRzSPGR8IsZvES5LaGSQ24a5sxt9yKkAUiIIeTmIvXtPpKTGzdB1BCksbEY45bZ1ylEtFib0Xt1Wr1G5CdzyIVaSSZwtSvxv3mfqRs7qQGTHoZye8/iVNdjUnGcKuWMevJVkxV5ZUYp6YKAQwKEq4Qu5VjYuR2DRXZ8yd4/0evrZrNQOYilC8ENzYp/L+luSx6fgApn48kk9f0BUf/xtCDDyLiEamOuOjVvWBCpcqKbQaSZAqprJqkEwRbbKrGqPIcRiEEHb04I9D/I80MIQQkRTFCq2uEHlQAhb6TN92A7TqNEKJYVO1x40e0E2pBDNDx2k03EP39dYyAr2Fgw5EOc6qLfyt04Am0H4XB3psG14Gz2LdexxMHJew81nuu09SfwBc4hKOQGUFf+eVNMxD8/kVs5ixxRxAND20C3wAULAc0ZERiwKGn4WLfDYfr4ABB27O4MY8swZi1hQNw+ThOHOaUjTiABwwOoL94FFRvqAH/x4+h57pJxQ3ihG3zui50XDEAUAjYoz7dkhB4+SD8dm90o+Bh2xNEL/2a+Kw4WS30+WH0nQkD85vYotvwdZuovVtUD+657ltR8PwPNbe2RAtNszW4o8wfbihtmdJttJWd+klR3SZqN6G29V7VwZlfSnWwT8PHd2jhg676G0o0Wj9bR9eUPvq/vAmv5VELO42hFRFP8wrlC+DuryAfegDKKydKuarBXvSVF7AvPo2+04frJbCBBgXf7E4dzf1oWgYAtIUWFZ4QjyUEoD4wuwzqmmF5M1TUIqW3FmNHLxZ30Y6/wInX4FIGMYDjEuW02w+cR1JH/N9NxJnyaZbdQkVM+IZjeAiXUiKBQFF7OXP82hoBShHqCbiK+oxoQNvQGHvn/pkzkzGm9TgtbKbWdXlAlC0IteISL4IvpzvFJasRBVE6EQ77BdriL9H+brWnZWBcJ+qJLa2iJhaj1gbUGcMuBaMRraq0R0J7z0k6l53Cn27N/wClZBcXLaClcQAAAABJRU5ErkJggg==", note: "Web developer & AI chatbot" },
  { name: "Truelancer", href: "https://www.truelancer.com/freelancer/tluser287d132", logo: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBwgSEgkIBwgVCgkLDRYXFhIXDRUdFRUWIB0iIhgVHxcYHy0gJB0rHRocJTEhJSkrLi4uFyszOD8sNyg5LisBCgoKDgwNGhAQFy0mHyUrNy0tKy4vLTcrNzcsNzcwLi0rLSstLS0tLS0tLy0tNy0rLS0tKys3Ny0rKystKy0rK//AABEIADAAMAMBEQACEQEDEQH/xAAaAAABBQEAAAAAAAAAAAAAAAABAAMFBgcE/8QALRAAAQMCBAIJBQAAAAAAAAAAAwABAgQFBhESQSGBEyIxNFJUcZKxBxVRYYL/xAAaAQEAAgMBAAAAAAAAAAAAAAAAAwQCBQYB/8QAJhEAAgIBAwEJAQAAAAAAAAAAAAECAwQFESFBExQVIjEzNFFSEv/aAAwDAQACEQMRAD8A2t3QAQCQCQCQBZ3QENiuoKOnMUE9E2y4t6qxjRUrEmUNSslXjuUXyZ/9/ufm5e51te71/RyfiOR+2Jr/AHLzcvc6yWPU+g8Qyf2wvf7lvVy9zrLu9S6DxHJ/bGpYluPZCrk/9Oo5V09ImazsnrNmh4SqTEpgGqJ6ySzzfmtTkRUbGkdTptkrMdSk+RrGvdKjl8sssT3UR6t8WRl2vZlt/wCjjf5OWtuAhs+p+v8AjdRzuUUT040rGcAbm5ernl+lB2zmWpYvZHeB9lLEqTNbwT3Sn5/LrW5Xus6zSfixHMX0xiUxgU0NZJPHJubLGiSjPdk2oVysocY+pCWDBA46TXR+kn4Nm9VLZkt8RKOJpMY+azl/RU/qVZIDqImCPSM0OxuxsuCU+ZckWoR7KxbejG/pnYxkqJFMPUMMM8nbg+fBLfKj3AXa2Pf0Rb77gYUtR7W/Rz8G3JeVZLXEiXL0qM/NXwydwlTGHTBBUQ0Ei75tzdR3yUp7ouadVKqhRkuSZUJeEgKtj62TMGEwjeZRy2bjkrGPLaWzNXqtLsq3iuUDAFrmEM5mG8Cklu3HJMmSctkNKpcKt5LllqVc2gkAXZABAB2bdAJmbZAFAFmQH//Z", note: "Pune, India" },
  { name: "Contra", href: "https://contra.com/63_swapnil_thite_iujic3qr", logo: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAMAAAD04JH5AAAAOVBMVEVHcEz6+vr///////////////////8TFh////8BAw2Gh4paW2Dn5+jHx8mlpqk/QUdsbXEuMDd/gIPhe7B1AAAAB3RSTlMA/CiazGQOauS6vwAABBBJREFUeJztm9ly6yAMQI03TAJe+P+PvZDUcbBZJNmG6Z0qL2lngg4SiE2qKkf6umtaNtwkrG26uq/CUjftXbo3aZs6qP62rrvCvAh9l0f7G6E76m8y6jfS7M2fyfqbMMcNdYbBt5f2myB7/62wTX9m/6/SrCEh5/h3pDs1AKWSnq84qc84YBR6/aqForXRnJmBk3isXx/iSWvjNRdpBmBSfAMIog+MCXpiCNAuwEhrpe2rmvZLufBvAD6RhyFxDo7CBaCaoCMOAfncA8y0sdxUtCGgBHcBOHEmtsRlYOEHANpMZBXpZ2YE7AGoJiABsKcPgDYKSAAvA+wBOCeZgALAFu4DEBPFBBSAnw4fLECKBQQAxbkfgC+EcIgHYLMIAWz/uRNgFEELUKYiGkCuynwAHD8OsQAfB/gB8E7AAnwc4AfABwMkgNw0+QHEgnQCDkBOIgFgFiUcAQ5Ai5QF0OEIBeAoCgEg5yIGQHEOAuCYgIgAUAsMwAwDBAEcQLpaIgBmXYQTgAHkEw6A2ZxAAY76YwCGAGoDIIBHfxQAbgMYgE9/HABsAxCAEh4NCQDoSIQA7OcfDAA4GwEAo7f5NICJSICYmASQOqA/DWAI0utCCsBZ/7AAkLUxDiBH7/CDA5j9QcINUQA5h1sGAhg3PKJGiACwR6T7YAA7H2NGCAOoaPcRAFyIR3hChgCk5gn9cABrhOB08APIMakeBRDxgxdg9IX+cwCmQ9rrhyOAHJf44KMB2KEwy+OE2APIMRx5TgJYK8xqj+AAMDUDe08DsAjTKEMAtvPglogA1hHCMcMXgFn1caI3AEMe/Wzy+q68AFI/UKI/zYxPpPgBTghLyfDzWf+8GuCE/AH8AfwfAMlZeJiVXoDigYgeinUqEnPhhuVAKM6yGBkAHViMfpbjWwHscuzuCI4bEjACYUNiVuKdPu+WDOgJ/JbsedgPZd2UHnsfBLhjW+7rfRjAnsuKHkysqJQf7j2aWSPEzuYIAOrhdCh+PE8ZIcMFhRF17oqGn7yiGc5dUkEeLwD7geAdWJ5ruqH8RWX5q9ryl9Xlr+vLP1iUf7Kxj1b7p6m8j1bln+3e6VMgC2CeTlEnI/fpIv/T7cAgj9eARwoyAOz5HtUiOoEhBXBzAgMghQObzHR1EovGptHg03iiFsDnUl2cyITPJvuFqVyfkFwqma18Ol84oZHQ1pUpnbSs1t+Z1HppWm/xxObiqd3E5PZpn9yOTKJbpbkqvZ+W1WzT+y8qcKAEQSv1VSUehFXAStuTq3wuK3Khlvkwp8xnpul/l9xdUehErDB5Vx0ShyE7X+q11hyWLnbLXu65ylb22ZcueCxf8lm86DV/2WdzqADvu5xG6HwV6IVLv98IRYvfX47IXv7/DzwO8KLvZA4+AAAAAElFTkSuQmCC", note: "Commission-free hiring" },
  { name: "Guru", href: "https://www.guru.com/freelancers/swapnil-thite", logo: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAMAAAD04JH5AAAAkFBMVEX///80NDNJhMQwMC8tLSwqKinKysofHx1EgcMnJyb7+/vw8PA4ODf19fVQUE/4+Pjo6OhfX15FRUTz9/unp6fS0tK+vr7h4eHY2Nhubm0+Pj16enqUlJOhoaFLS0pmZmXo7/eYt9x3odGysrG70OiIrNaEhITX4u9sm89WjslglMuwx+PI2eymwOATExGMjIvA+X75AAAFQklEQVR4nO2a2WKqMBCGi0lQtgjIIjtKa9Xa8v5vdxKtmoWqIJ6rfDetIMyfmclkkvbtTaFQKBQKhUKhUCgUCoViIOZiUdf15+Hw+VnXi4X5H0xaelAEunX6UK/W6+1+N5lMdrvdfrtefR3q14pwGmxDCG3cOPSjuZoRJidmx99329Vh8TL7boaARgEoc+mFenc2f4Go2K0O9UvsmxnSzqBkTi99SwKOGibb71dIyA3tipHTaNf7DgEnDavPse3HJWAEgHJJri3WXS44adiN7YUCaSwopxdXfwo4Shg1HxPICYAevfh1QwAJxPowmnkz0HhAeRJwoVPC5H0k+3FiiAIwvf6+X38QSEHa7iayitnHSEEIPSTY12BCbyxIBT5CK/L7astrmK3r0/PuMgytJ+wHKRTtazDo+KJZv6+JJ87290f7TlT5tqb5STQfZt4MEJDsAxxfvmC5zOjMz+/9rxtmxwRwMwDBsXyCjTtIQGHL9jV0dsA8yjzPyxpGQ/21oxJma5oAVnKNHkyG+KAwOsYP89+7umcgCAAyfNbBi689UUAd4GRs9hh5l4XbNOz4iRsphlY4v/b9c3aAtGAfqz9mu5p+gRd+rJ/97GuMfVi2nu+XXnuO/9U+ebnRsA+a7yv6IxPqZ9vTfsiOH3nhm7UM40u45xU7OwDmc4xmgOnz8QNlv47FZS38NgEMOl+dgDwzXTF/pr0EzFkHpoX0rOBfmDmSALGA/PQSEDEjRHIC8xGg65NU7UKxghq9BLAtAMC6eNvyhABLAnQshAB4fewTF6TXF0A/Eu7e9UDkixGAxVs/CiYIZKYLhWxzMwfmRSqmIGQK+INkzBiAIcwDnRcAuELgZnIJhaIT7+MmrBHocYkwr7ib3PB0T1pBodE3ABSLN2JsWCtLzFRCjRlevDG4GkWAwJPS+CFivhlBuGDioKfnm9C+liG3wNwzEOMSZ82wxZgo4HxAVkKcx5fZHCZ0swahdpmlZpxjwEUfJbFjWU/sGi2hIQaGnTXxb8abUZtUSRudZqATN5ktJB+QC2Rf5ISGACfBuc1zrJMFKwwSDITcA0b7TDd4JpCmNIDGFOAsbyI9DPWoyTMMpgaUvuY399/+CJEn9uUnFQjReJOWCEm2j8OvhmV+B9bGllvjO8C0fTr8DFHV0R3fAMAkHNH8G53eaUeD+pd5ww/GyD4eK8ddoe4avVeMb54SF9i4FwnSpOOg97L3MFaUldrf+UjqAM6iMXOvgzhqy78E4DwaWvMfx2o2/l8Cys2Lh2/GTQWmN0oCMtLshU5YtlK1l4Gal78kCed08X1wGqab5ejHtvpGkw5K/pZgpG3vnehN3LzjnOS2F8pgvHx0oh5l+OoFPNZq4G66jkmO3eaxI4OgWx30gzEywYzKjuCTPtf2sVclhMrDKWkOO85SSEP4vP1cHj40bK8N9GVsOXOCY8VhVGQYyXFCA7vxK1Yrrj4QpkmwdCTnzi09x5roB5D23w+xCF05LTPVjbXO0VtfkADsZxIhToQd6NS7U2jNZa7xkQBa16nmYyz5fREAVfTAaNy85GoGgPnAU1KL32Ii/9E+Z5mxx2vk9yH7UmKfOwUCsHp8Ss350wkAh+wP5hvuHWnRq7LGGecDe8BcaNjxo96zycnZXARl74qkc6eUQypaw/6hC1U9+2SXPQRD3qAmR2e3UyDvVw7YIygonZI+qoA96bN7FWX2BAolg3cZIXNaDHGP17jez/TMT//TtSvR9MpPj78XWDrDU7usJfOi8H/8j4FCoVAoFAqFQqFQKBSK/vwD33RSJwjhb0wAAAAASUVORK5CYII=", note: "Web developer profile" },
];

export function HireMeOn() {
  return (
    <section id="hire-me" className="relative z-10 mx-auto w-full max-w-6xl overflow-hidden px-5 py-16 md:py-24" aria-label="Hire me on freelance platforms">
      <Heading eyebrow="HIRE ME ON / 09" title="Hire me on your platform." accent="platform" />
      <p data-reveal className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400">
        Hire through a platform, or WhatsApp me directly.
      </p>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {HIRE_PLATFORMS.map((p) => (
          <a
            key={p.name}
            href={p.href}
            target="_blank"
            rel="noopener noreferrer"
            data-reveal
            className="group flex flex-col items-start gap-3 rounded-2xl border border-white/10 bg-[#111310]/90 p-5 backdrop-blur-sm transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-[#C6F135] hover:bg-[#141613] hover:shadow-[0_28px_60px_rgba(0,0,0,0.6),0_16px_44px_rgba(198,241,53,0.16)] focus-visible:-translate-y-1.5 focus-visible:border-[#C6F135] active:scale-[0.97] motion-reduce:translate-y-0 motion-reduce:transition-none"
          >
            {p.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[linear-gradient(145deg,rgba(255,255,255,0.14),rgba(255,255,255,0.04)_55%,rgba(0,0,0,0.35))] shadow-[0_10px_24px_rgba(0,0,0,0.45)] transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 group-hover:border-[#C6F135]/70 group-hover:shadow-[0_18px_36px_rgba(0,0,0,0.55),0_10px_28px_rgba(198,241,53,0.35)] group-focus-visible:-translate-y-1 motion-reduce:translate-y-0 motion-reduce:transition-none"><img src={p.logo} alt={`${p.name} logo`} className="h-6 w-6 object-contain transition duration-500 group-hover:scale-110 motion-reduce:transition-none" loading="lazy" /></span>
            ) : (
              <span aria-hidden className="flex h-7 items-center rounded-md border border-white/15 px-1.5 text-[10px] font-bold tracking-widest text-zinc-300">{p.mono}</span>
            )}
            <span className="flex items-center gap-1 text-sm font-semibold text-zinc-100">
              {p.name}
              <ArrowUpRight className="h-3.5 w-3.5 text-[#C6F135] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
            </span>
            <span className="text-xs leading-relaxed text-zinc-500">{p.note}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------- S7 Contact ----------------------------------- */

const EMAIL = "thiteswapnil1212@gmail.com";

/* Type-in text for the enquiry preview: characters land one by one
   once the line is active (form in view / field filled), trailing the
   visitor's own typing by a beat. Full text stays in aria-label;
   reduced motion renders it whole, instantly. */
function TypeInText({
  text,
  active,
  className,
}: {
  text: string;
  active: boolean;
  className?: string;
}) {
  const [count, setCount] = useState(0);
  const textRef = useRef(text);
  textRef.current = text;
  useEffect(() => {
    if (!active) {
      setCount(0);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(textRef.current.length);
      return;
    }
    const id = window.setInterval(() => {
      setCount((c) => {
        if (c >= textRef.current.length) {
          window.clearInterval(id);
          return c;
        }
        return c + 1;
      });
    }, 16);
    return () => window.clearInterval(id);
  }, [active, text.length]);
  const shown = active ? text.slice(0, count) : "";
  const typing = active && count < text.length;
  return (
    <span className={className} aria-label={active ? text : undefined}>
      <span aria-hidden>{shown}</span>
      {typing && <span aria-hidden className="contact-caret" />}
    </span>
  );
}

export function Contact() {
  const mode = usePortfolioStore((s) => s.mode);
  const [copied, setCopied] = useState(false);
  /* Handoff feedback: the form never submits — clicking only opens
     WhatsApp / the email app with the message ready. `opening` swaps
     the button label briefly; `handoff` keeps an honest status panel
     (check-draw + "press send there") until a field is edited. */
  const [opening, setOpening] = useState<"whatsapp" | "email" | null>(null);
  const [handoff, setHandoff] = useState<{ kind: "whatsapp" | "email"; n: number } | null>(null);
  const openingTimer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (openingTimer.current) window.clearTimeout(openingTimer.current);
    },
    [],
  );
  const markHandoff = (kind: "whatsapp" | "email") => {
    setOpening(kind);
    setHandoff((prev) => ({ kind, n: (prev?.n ?? 0) + 1 }));
    if (openingTimer.current) window.clearTimeout(openingTimer.current);
    openingTimer.current = window.setTimeout(() => setOpening(null), 2600);
  };
  const [enquiry, setEnquiry] = useState({ name: "", business: "", need: "", budget: "" });
  /* Selects carry defaults, so progress counts them only once the
     visitor actually confirms/changes them — ring starts at 0/4. */
  const [enquiryTouched, setEnquiryTouched] = useState({ need: false, budget: false });
  /* Preview type-in starts when the form first scrolls into view. */
  const [previewRef, previewSeen] = useSeenOnce<HTMLDivElement>(0.35);

  /* No fake backend: the form only composes a message. Sending happens in
     WhatsApp or the visitor's own email app, under their control. */
  const enquiryMessage = [
    "Hi Swapnil, I want a quote for a project.",
    enquiry.name.trim() && `Name: ${enquiry.name.trim()}`,
    enquiry.business.trim() && `Business: ${enquiry.business.trim()}`,
    enquiry.need && `I need: ${enquiry.need}`,
    enquiry.budget && `Budget: ${enquiry.budget}`,
  ]
    .filter(Boolean)
    .join("\n");
  const enquiryWhatsApp = `https://wa.me/918208811046?text=${encodeURIComponent(enquiryMessage)}`;
  const enquiryMailto = `mailto:${EMAIL}?subject=${encodeURIComponent("Project enquiry — website / AI tool")}&body=${encodeURIComponent(enquiryMessage)}`;
  /* Editing any field makes the composed message new again, so the
     previous handoff confirmation no longer applies. */
  const [enquiryErrors, setEnquiryErrors] = useState<{ name?: string; business?: string }>({});
  const enquiryValid = Boolean(enquiry.name.trim() && enquiry.business.trim());
  const enquiryFilled =
    (enquiry.name.trim() ? 1 : 0) +
    (enquiry.business.trim() ? 1 : 0) +
    (enquiryTouched.need ? 1 : 0) +
    (enquiryTouched.budget ? 1 : 0);
  const previewLines = [
    { label: "Name", value: enquiry.name.trim(), filled: Boolean(enquiry.name.trim()) },
    { label: "Business", value: enquiry.business.trim(), filled: Boolean(enquiry.business.trim()) },
    { label: "I need", value: enquiry.need, filled: enquiryTouched.need },
    { label: "Budget", value: enquiry.budget, filled: enquiryTouched.budget },
  ];
  const updateEnquiry = (patch: Partial<typeof enquiry>) => {
    setEnquiry({ ...enquiry, ...patch });
    if (patch.need !== undefined) setEnquiryTouched((t) => ({ ...t, need: true }));
    if (patch.budget !== undefined) setEnquiryTouched((t) => ({ ...t, budget: true }));
    setHandoff(null);
    setEnquiryErrors((prev) => ({
      ...prev,
      ...(patch.name !== undefined && patch.name.trim() ? { name: undefined } : {}),
      ...(patch.business !== undefined && patch.business.trim() ? { business: undefined } : {}),
    }));
  };
  const validateEnquiry = (e: MouseEvent) => {
    const errors: { name?: string; business?: string } = {};
    if (!enquiry.name.trim()) errors.name = "Add your name.";
    if (!enquiry.business.trim()) errors.business = "Add business name and area.";
    setEnquiryErrors(errors);
    if (errors.name || errors.business) {
      e.preventDefault();
      document.getElementById(errors.name ? "enquiry-name" : "enquiry-business")?.focus();
      return false;
    }
    return true;
  };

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
    <section id="contact" className="relative overflow-x-clip px-5 pb-16 pt-14 md:px-14 md:pt-20">
      {/* Check-draw for the handoff status panel. Literal CSS only —
          never interpolate inside styled-jsx (build hang). */}
      <style jsx>{`
        .contact-check-circle {
          stroke-dasharray: 1;
          stroke-dashoffset: 1;
          transform: rotate(-90deg);
          transform-origin: center;
          animation: contact-check-draw 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .contact-check-mark {
          stroke-dasharray: 1;
          stroke-dashoffset: 1;
          animation: contact-check-draw 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.45s forwards;
        }
        @keyframes contact-check-draw {
          to { stroke-dashoffset: 0; }
        }
        /* Type-in caret trailing the preview text. */
        .contact-caret {
          display: inline-block;
          width: 2px;
          height: 0.95em;
          margin-left: 2px;
          vertical-align: -0.12em;
          background: #c6f135;
          animation: contact-caret-blink 0.8s steps(1) infinite;
        }
        @keyframes contact-caret-blink {
          0%, 55% { opacity: 1; }
          56%, 100% { opacity: 0; }
        }
        /* Send ring: a lime halo breathing off the WhatsApp send pill
           once the enquiry is valid; one wider burst on handoff. The
           ring is a sibling of the pill (btn-shine clips its inside). */
        .contact-send-ring {
          animation: contact-send-ring 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        .contact-send-ring--burst {
          animation: contact-send-burst 0.9s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes contact-send-ring {
          0% { transform: scale(1); opacity: 0.65; }
          70%, 100% { transform: scale(1.07, 1.28); opacity: 0; }
        }
        @keyframes contact-send-burst {
          0% { transform: scale(1); opacity: 0.9; }
          100% { transform: scale(1.14, 1.55); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .contact-check-circle,
          .contact-check-mark,
          .contact-caret,
          .contact-send-ring,
          .contact-send-ring--burst {
            animation: none;
          }
          .contact-check-circle,
          .contact-check-mark {
            stroke-dashoffset: 0;
          }
          .contact-send-ring,
          .contact-send-ring--burst {
            opacity: 0.45;
          }
        }
      `}</style>
      <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <Heading
            eyebrow="CLOSING LOOP / 06"
            title={mode === "client" ? "Have a project? Let's build it." : "Contact."}
            accent="build it."
          />
          <p data-reveal className="mt-6 max-w-xl leading-relaxed text-silver-300">
            {mode === "client"
              ? "Use the form below, or WhatsApp me directly."
              : "Open to remote part-time internships. WhatsApp or email is fastest."}
          </p>
          <div data-reveal className="mt-10 flex flex-wrap gap-3">
            <a
              href="https://wa.me/918208811046"
              target="_blank"
              rel="noreferrer"
              data-magnetic
              className="btn-shine group inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] active:scale-[.97]"
            >
              <WhatsAppIcon /> WHATSAPP <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="group inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97]"
            >
              <TechLogo name="Gmail" className="h-4 w-4" /> EMAIL ME <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
            </a>
            <span data-magnetic className="inline-flex">
              <ResumeButton label="VIEW RESUME" className="btn-shine inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97]" />
            </span>
          </div>

          <div data-reveal className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={copyEmail}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-dashed border-silver-100/40 px-5 text-xs font-medium tracking-wide text-silver-300 transition hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97]"
              aria-live="polite"
            >
              {copied ? <Check className="h-4 w-4 text-[#C6F135]" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
              {copied ? "COPIED" : EMAIL}
            </button>
            <a
              href="https://linkedin.com/in/swapnil-thite"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border hairline px-5 text-xs font-semibold tracking-wider text-silver-300 transition hover:border-[#C6F135] hover:bg-[#C6F135] hover:text-[#0B0C0A] active:scale-[.97]"
            >
              <Linkedin className="h-4 w-4" aria-hidden /> LINKEDIN
            </a>
            <a
              href="https://github.com/thiteswapnil1212-hue"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border hairline px-5 text-xs font-semibold tracking-wider text-silver-300 transition hover:border-[#C6F135] hover:bg-[#C6F135] hover:text-[#0B0C0A] active:scale-[.97]"
            >
              <Github className="h-4 w-4" aria-hidden /> GITHUB
            </a>
          </div>
        </div>

        {/* Loop-ring ellipse is 175% of the portrait width: cap the
            portrait at 54vw (300px desktop) so the whole ellipse stays
            inside the section instead of clipping at its edges. */}
        <div data-reveal data-contact-loop-ring className="relative mx-auto w-[min(300px,54vw)] lg:mr-10">
          <PortraitSlot
            label={"SWAPNIL\nTHITE"}
            sub="Pune, India"
            className="aspect-[3/4] w-full"
          />
        </div>
      </div>

      {mode === "client" && (
        <div data-reveal className="relative isolate mt-12">
          {/* Lime beam runs behind the form card only: the opaque card
              (relative z-10) masks its middle, so the beam shows at the
              edges and never crosses the inputs. */}
          <span
            aria-hidden
            data-contact-beam
            className="pointer-events-none absolute -inset-x-8 top-1/2 z-0 h-[3px] -translate-y-1/2 -rotate-2 rounded-full bg-[linear-gradient(90deg,transparent,rgba(198,241,53,0.9)_18%,rgba(198,241,53,0.9)_82%,transparent)] shadow-[0_0_24px_rgba(198,241,53,0.55)] [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]"
          />
          <div className="relative z-10 rounded-2xl border hairline bg-[#141613] p-7 shadow-[0_30px_80px_rgba(0,0,0,0.55)] md:p-9">
          <h3 className="display text-3xl font-semibold uppercase leading-tight">
            Tell me about your <span className="accent-word text-[#C6F135]">project.</span>
          </h3>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-silver-300">
            This form opens WhatsApp or email with your message ready. Nothing is submitted here.
          </p>
          <div className="relative z-10 mt-7 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="enquiry-name" className="text-[10px] font-semibold tracking-[0.28em] text-silver-300">
                YOUR NAME
              </label>
              <input
                id="enquiry-name"
                type="text"
                autoComplete="name"
                placeholder="e.g. Rahul Patil"
                value={enquiry.name}
                onChange={(e) => updateEnquiry({ name: e.target.value })}
                aria-invalid={Boolean(enquiryErrors.name)}
                aria-describedby={enquiryErrors.name ? "enquiry-name-error" : undefined}
                className={`mt-2 min-h-12 w-full rounded-xl border bg-[#0B0C0A] px-4 text-silver-100 placeholder:text-silver-300 focus:outline-none ${enquiryErrors.name ? "border-red-400 focus:border-red-400" : "hairline focus:border-[#C6F135]"}`}
              />
              {enquiryErrors.name && <p id="enquiry-name-error" role="alert" className="mt-2 text-xs text-red-300">{enquiryErrors.name}</p>}
            </div>
            <div>
              <label htmlFor="enquiry-business" className="text-[10px] font-semibold tracking-[0.28em] text-silver-300">
                YOUR BUSINESS
              </label>
              <input
                id="enquiry-business"
                type="text"
                autoComplete="organization"
                placeholder="e.g. Patil Furniture, Moshi"
                value={enquiry.business}
                onChange={(e) => updateEnquiry({ business: e.target.value })}
                aria-invalid={Boolean(enquiryErrors.business)}
                aria-describedby={enquiryErrors.business ? "enquiry-business-error" : undefined}
                className={`mt-2 min-h-12 w-full rounded-xl border bg-[#0B0C0A] px-4 text-silver-100 placeholder:text-silver-300 focus:outline-none ${enquiryErrors.business ? "border-red-400 focus:border-red-400" : "hairline focus:border-[#C6F135]"}`}
              />
              {enquiryErrors.business && <p id="enquiry-business-error" role="alert" className="mt-2 text-xs text-red-300">{enquiryErrors.business}</p>}
            </div>
            <div>
              <label htmlFor="enquiry-need" className="text-[10px] font-semibold tracking-[0.28em] text-silver-300">
                WHAT DO YOU NEED?
              </label>
              <select
                id="enquiry-need"
                value={enquiry.need}
                onChange={(e) => updateEnquiry({ need: e.target.value })}
                className="mt-2 min-h-12 w-full rounded-xl border hairline bg-[#0B0C0A] px-4 text-silver-100 focus:border-[#C6F135] focus:outline-none"
              >
                <option value="" disabled>Select a service</option>
                <option>Landing Page (from ₹9,999)</option>
                <option>Business Website (from ₹19,999)</option>
                <option>AI Chatbot &amp; Automation (from ₹14,999)</option>
                <option>Web App / MVP (from ₹49,999)</option>
                <option>Monthly Care Plan (₹999/month)</option>
                <option>Copywriting (from ₹2,999)</option>
                <option>Something else</option>
              </select>
            </div>
            <div>
              <label htmlFor="enquiry-budget" className="text-[10px] font-semibold tracking-[0.28em] text-silver-300">
                YOUR BUDGET
              </label>
              <select
                id="enquiry-budget"
                value={enquiry.budget}
                onChange={(e) => updateEnquiry({ budget: e.target.value })}
                className="mt-2 min-h-12 w-full rounded-xl border hairline bg-[#0B0C0A] px-4 text-silver-100 focus:border-[#C6F135] focus:outline-none"
              >
                <option value="" disabled>Select a budget</option>
                <option>Under ₹10,000</option>
                <option>₹10,000 – ₹20,000</option>
                <option>₹20,000 – ₹50,000</option>
                <option>₹50,000+</option>
                <option>Not sure yet</option>
              </select>
            </div>
          </div>
          {/* Live preview: the exact message being composed, building
              line by line as fields fill. Ring = fields confirmed. */}
          <div
            ref={previewRef}
            data-enquiry-preview={enquiryFilled}
            data-contact-typein={previewSeen ? "running" : "waiting"}
            className="mt-7 flex flex-col items-start gap-5 rounded-xl border border-[#C6F135]/30 bg-[#0B0C0A] p-5 min-[480px]:flex-row md:p-6"
          >
            <div className="relative h-16 w-16 shrink-0" role="img" aria-label={`Enquiry ${enquiryFilled} of 4 fields complete`}>
              <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" fill="none" aria-hidden>
                <circle cx="32" cy="32" r="27" stroke="rgba(244,244,245,0.14)" strokeWidth="5" />
                <circle
                  cx="32"
                  cy="32"
                  r="27"
                  stroke="#C6F135"
                  strokeWidth="5"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={1}
                  className="transition-[stroke-dashoffset] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                  style={{ strokeDashoffset: 1 - enquiryFilled / 4 }}
                />
              </svg>
              <span aria-hidden className="display absolute inset-0 flex items-center justify-center text-base font-semibold text-silver-100">
                {enquiryFilled}<span className="text-silver-300">/4</span>
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold tracking-[0.28em] text-silver-300">
                MESSAGE PREVIEW
              </p>
              <p className="mt-2.5 min-h-5 text-sm leading-relaxed text-silver-100">
                <TypeInText
                  text="Hi Swapnil, I want a quote for a project."
                  active={previewSeen}
                />
              </p>
              <ul className="mt-1.5 space-y-1.5">
                {previewLines.map((line) => (
                  <li
                    key={line.label}
                    data-preview-line={line.label}
                    data-preview-filled={line.filled || undefined}
                    className={`flex items-start gap-2 text-sm leading-relaxed transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      line.filled ? "translate-x-0 text-silver-100 opacity-100" : "translate-x-1 text-silver-300 opacity-45"
                    }`}
                  >
                    <Check
                      aria-hidden
                      className={`mt-0.5 h-4 w-4 shrink-0 transition-opacity duration-500 motion-reduce:transition-none ${line.filled ? "text-[#C6F135] opacity-100" : "opacity-0"}`}
                    />
                    <span className="min-w-0 break-words">
                      <span className={line.filled ? "text-[#C6F135]" : ""}>{line.label}:</span>{" "}
                      {line.filled && line.value ? (
                        <TypeInText text={line.value} active={line.filled} />
                      ) : (
                        "—"
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <span className="relative inline-flex">
              {/* Send ring: breathes once the enquiry can actually send,
                  bursts on handoff. Sibling of the pill so btn-shine's
                  overflow clip never cuts it. */}
              {enquiryValid && (
                <span
                  key={handoff?.kind === "whatsapp" ? `burst-${handoff.n}` : "ready"}
                  aria-hidden
                  data-contact-send-ring={handoff?.kind === "whatsapp" ? "burst" : "ready"}
                  className={`pointer-events-none absolute inset-0 rounded-full border-2 border-[#C6F135] ${
                    handoff?.kind === "whatsapp" ? "contact-send-ring--burst" : "contact-send-ring"
                  }`}
                />
              )}
            <a
              href={enquiryWhatsApp}
              target="_blank"
              rel="noreferrer"
              data-magnetic
              onClick={(e) => { if (validateEnquiry(e)) markHandoff("whatsapp"); }}
              data-enquiry-whatsapp={enquiryValid ? "ready" : "incomplete"}
              className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-xs font-semibold tracking-wider transition-all duration-500 active:scale-[.97] motion-reduce:transition-none sm:min-w-[248px] ${
                enquiryValid
                  ? "btn-shine bg-[#C6F135] text-[#0B0C0A] shadow-[0_14px_40px_rgba(198,241,53,0.35)] hover:bg-[#D8FF5C]"
                  : "border border-silver-100/35 text-silver-300 hover:border-[#C6F135]/60 hover:text-silver-100"
              }`}
            >
              {opening === "whatsapp" ? (
                <>
                  <Check className="h-4 w-4" aria-hidden /> OPENING WHATSAPP…
                </>
              ) : (
                <>
                  <WhatsAppIcon /> SEND VIA WHATSAPP <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                </>
              )}
            </a>
            </span>
            <a
              href={enquiryMailto}
              onClick={(e) => { if (validateEnquiry(e)) markHandoff("email"); }}
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider text-silver-100 transition hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97] sm:min-w-[248px]"
            >
              {opening === "email" ? (
                <>
                  <Check className="h-4 w-4 text-[#C6F135]" aria-hidden /> OPENING EMAIL…
                </>
              ) : (
                <>
                  <TechLogo name="Gmail" className="h-4 w-4" /> SEND VIA EMAIL INSTEAD <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                </>
              )}
            </a>
          </div>
          {handoff && (
            <div
              key={`${handoff.kind}-${handoff.n}`}
              role="status"
              aria-live="polite"
              className="rise mt-6 flex items-start gap-4 rounded-xl border border-[#C6F135]/50 bg-[#C6F135]/[0.06] px-5 py-4"
            >
              <svg className="mt-0.5 h-9 w-9 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden>
                <circle className="contact-check-circle" cx="18" cy="18" r="16" stroke="#C6F135" strokeWidth="2" pathLength={1} />
                <path
                  className="contact-check-mark"
                  d="M11 18.5 L16 23.5 L25 13"
                  stroke="#C6F135"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                />
              </svg>
              <div>
                <p className="text-sm font-semibold tracking-wide text-[#C6F135]">
                  {handoff.kind === "whatsapp" ? "Opening WhatsApp…" : "Opening your email app…"}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-silver-300">
                  Press send in{" "}
                  {handoff.kind === "whatsapp" ? "WhatsApp" : "your email app"} to deliver it.
                  If it did not open, tap the button again.
                </p>
              </div>
            </div>
          )}
          <p className="mt-5 text-xs leading-relaxed text-silver-300">
            Prefer to just talk? WhatsApp +91 82088 11046, or email {EMAIL}.
          </p>
          </div>
        </div>
      )}

      <footer className="mt-16 border-t border-[#C6F135]/30 pt-8">
        <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-6">
          <div>
            <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] text-silver-100">
              <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#C6F135]" />
              {mode === "client"
                ? "SWAPNIL THITE — WEB DESIGN & AI PRODUCTS"
                : "SWAPNIL THITE — SOFTWARE ENGINEERING / AI PRODUCT INTERN"}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-silver-300">
              {mode === "client"
                ? "Pune/PCMC in person · remote across India."
                : "Pune, India."}
              <span className="block">Replies within a day.</span>
            </p>
            <a
              href={`mailto:${EMAIL}`}
              className="mt-2 inline-block text-sm font-medium text-silver-300 transition hover:text-[#C6F135]"
            >
              {EMAIL}
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://linkedin.com/in/swapnil-thite"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border hairline px-5 text-xs font-semibold tracking-wider text-silver-300 transition hover:border-[#C6F135] hover:bg-[#C6F135] hover:text-[#0B0C0A] active:scale-[.97]"
            >
              <Linkedin className="h-4 w-4" aria-hidden /> LINKEDIN
            </a>
            <a
              href="https://github.com/thiteswapnil1212-hue"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border hairline px-5 text-xs font-semibold tracking-wider text-silver-300 transition hover:border-[#C6F135] hover:bg-[#C6F135] hover:text-[#0B0C0A] active:scale-[.97]"
            >
              <Github className="h-4 w-4" aria-hidden /> GITHUB
            </a>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t hairline pt-5 text-[11px] tracking-[0.22em] text-silver-300">
          <span>{mode === "client" ? "" : "AI & DS · DY PATIL PUNE · CLASS OF 2029"}</span>
          <a href="#hero" className="group inline-flex min-h-11 items-center gap-2 font-semibold text-silver-100 transition hover:text-[#C6F135] active:scale-[.97]">
            BACK TO TOP <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transition-none" aria-hidden />
          </a>
        </div>
      </footer>
    </section>
  );
}


/* ------------------------- Recruiter-only: Credentials ------------------------ */
/* Exact titles + IDs as issued (GitHub README). No public verification URLs
   exist for these, so IDs are shown as text only — never as fake links. */

const credentials: { org: string; title: string; kind: string; id?: string }[] = [
  { org: "JPMorgan Chase", title: "Quantitative Research Job Simulation", kind: "Virtual program", id: "FYjX368nh6AJkgBiP" },
  { org: "Goldman Sachs", title: "Credit Risk Virtual Experience Program", kind: "Virtual program" },
  { org: "Deloitte", title: "Technology Virtual Experience Program", kind: "Virtual program", id: "698a02ac22bd8ef07d9885ce" },
  { org: "Anthropic", title: "AI Fluency: Framework & Foundations", kind: "Credential", id: "akfyr22eegfb" },
  { org: "Anthropic", title: "Claude 101", kind: "Credential", id: "aa34ifgqyq58" },
  { org: "HP LIFE", title: "Data Science & Analytics", kind: "Credential", id: "6614150f-45b9-4668-bc26-0f80b0768d74" },
  { org: "HP LIFE", title: "AI for Beginners", kind: "Credential", id: "5ba2ee3-eca9-4718-861d-d6f29a25223d" },
  { org: "Hackathons", title: "Smart India Hackathon internal round · CodeQuest · SkillPath builds", kind: "Team builds" },
  { org: "Patent application in process", title: "Smart Cinema — application returned for corrections, awaiting guide review. No patent number claimed.", kind: "College CEPL team project" },
];

function CredentialCard({ c, i }: { c: (typeof credentials)[number]; i: number }) {
  const [cardRef, seen] = useSeenOnce<HTMLElement>(0.3);
  /* Column stagger (3-col grid) so the sweep travels row by row,
     left to right, as each row enters. */
  const delay = `${(i % 3) * 160}ms`;
  return (
    <article
      ref={cardRef}
      data-credential={c.org}
      data-credential-seen={seen || undefined}
      className="group relative isolate overflow-hidden bg-[#141613] p-7 transition hover:bg-[#0B0C0A]"
    >
      {/* Lime verification sweep behind the text — IDs stay fully
          readable throughout; nothing flips or masks. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:hidden"
        style={{
          transform: seen ? "translateX(101%)" : "translateX(-101%)",
          transitionDelay: delay,
          background:
            "linear-gradient(100deg, transparent 20%, rgba(198,241,53,0.16) 50%, transparent 80%)",
        }}
      />
      <div className="flex items-center justify-between gap-3">
        <svg className="h-6 w-6 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="#C6F135"
            strokeWidth="1.8"
            pathLength={1}
            strokeDasharray={1}
            className="transition-[stroke-dashoffset] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ strokeDashoffset: seen ? 0 : 1, transitionDelay: delay }}
          />
          <path
            d="M8.2 12.4 L10.8 15 L15.8 9.4"
            stroke="#C6F135"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            className="transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{
              strokeDashoffset: seen ? 0 : 1,
              transitionDelay: seen ? `calc(${delay} + 450ms)` : delay,
            }}
          />
        </svg>
        <span className="rounded-full border border-[#C6F135]/50 px-2.5 py-1 text-[9px] font-semibold tracking-[0.18em] text-[#C6F135]">
          {c.kind.toUpperCase()}
        </span>
      </div>
      <h3 className="display mt-4 pb-[0.06em] text-2xl font-semibold uppercase leading-[1.12] [overflow-wrap:break-word]">{c.org}</h3>
      <p className="mt-2 text-sm leading-relaxed text-silver-300">{c.title}</p>
      {c.id ? (
        <p className="mt-4 break-all border-t hairline pt-3 font-mono text-[11px] leading-relaxed tracking-wide text-silver-300">
          <span className="font-sans font-semibold tracking-[0.2em] text-[#C6F135]">ID </span>
          {c.id}
        </p>
      ) : (
        <p className="mt-4 border-t hairline pt-3 text-[11px] font-medium tracking-[0.14em] text-silver-300">
          NO CREDENTIAL ID LISTED
        </p>
      )}
    </article>
  );
}

export function Credentials() {
  return (
    <section id="credentials" className="relative overflow-hidden px-5 py-14 md:px-14 md:py-20">
      <Heading eyebrow="CREDENTIALS / RECRUITER" title="Credentials." accent="Verified," />
      <p data-reveal className="mt-5 max-w-xl leading-relaxed text-silver-300">
        Exact titles and IDs as issued. No public verification link exists for these, so none is shown.
      </p>
      <div data-reveal className="mt-8 grid gap-px overflow-hidden rounded-xl border hairline bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
        {credentials.map((c, i) => (
          <CredentialCard key={`${c.org}-${c.title}`} c={c} i={i} />
        ))}
      </div>
    </section>
  );
}

/* --------------------- Recruiter-only: Backend / AI evidence --------------------- */
/* Coordinator mount point: import { BackendEvidence } from "@/components/Sections"
   and mount in recruiter mode only — suggested after <Toolbox /> (or before
   <Credentials />). Not mounted from this file; page.tsx owns the flow. */

const backendEvidence = [
  {
    title: "Auth & access control",
    body: "Supabase Auth + row-level security in ANVIX and SkillGrid. ANVIX account deletion: type-to-confirm, fails closed.",
  },
  {
    title: "Database schema",
    body: "SkillGrid: 1,152 aptitude + 4,772 company-DSA questions (90 companies), attempts, XP, leaderboards. ANVIX: per-user assistants and chats.",
  },
  {
    title: "API routes",
    body: "Next.js server routes: AI chat, per-user inference, grading, code verdicts, XP, certificates.",
  },
  {
    title: "AI systems, honestly scoped",
    body: "ANVIX: per-user inference, generated assistants, multi-model routing. StockSense and CodeQuest use deterministic rules where correctness matters.",
  },
  {
    title: "Testing",
    body: "ANVIX: 1,389 tests. SkillGrid: 159 tests.",
  },
  {
    title: "How the code gets written",
    body: "Built with AI coding agents. My role: idea, flow, design, testing, live verification.",
  },
];

/* Request journey, in order: UI -> API -> Supabase (Auth/RLS) -> AI models.
   One-liners and details are the existing evidence copy, condensed —
   no new claims. */
const backendFlow = [
  {
    title: "UI",
    sub: "BROWSER · REACT UI",
    packet: "SEND REQUEST",
    line: "React UI in the browser.",
    detail:
      "Server-rendered shell on Vercel. Secrets and grading logic stay server-side.",
  },
  {
    title: "API",
    sub: "NEXT.JS API ROUTES",
    packet: "AUTH + QUERY",
    line: "Grading, XP and inference run server-side.",
    detail:
      "AI chat, inference, grading, code verdicts, XP and certificates run here, not in the browser.",
  },
  {
    title: "SUPABASE",
    sub: "AUTH · POSTGRES · RLS",
    packet: "USER CONTEXT",
    line: "Auth + row-level security; users see only their own data.",
    detail:
      "Row-level security limits each user to their own data. ANVIX account deletion is type-to-confirm and fails closed.",
  },
  {
    title: "AI MODELS",
    sub: "AI MODELS + CODE JUDGE",
    packet: "RESPONSE ↩",
    line: "Multi-model routing in ANVIX; graded code verdicts in SkillGrid.",
    detail:
      "ANVIX routes between models per user. Where a wrong answer matters, StockSense and CodeQuest use fixed rules instead.",
  },
];

/* Flow node -> matching evidence card(s) below, by index into
   backendEvidence: UI -> how it gets built (idea/flow/design),
   API -> API routes, Supabase -> auth + schema, AI -> AI systems.
   Testing is cross-cutting, so it dims with the rest on select. */
const backendEvidenceForFlow: number[][] = [[5], [2], [0, 1], [3]];

const BACKEND_STEP_MS = 1900;

export function BackendEvidence() {
  const [activeStep, setActiveStep] = useState(0);
  const [pinned, setPinned] = useState<number | null>(null);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [flowRef, flowInView] = useInView<HTMLDivElement>(0.2);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  /* Pulse advances only while on screen, unpinned, and motion is allowed. */
  useEffect(() => {
    if (!flowInView || pinned !== null || reducedMotion) return;
    const id = window.setInterval(() => {
      if (!document.hidden) {
        setActiveStep((s) => (s + 1) % backendFlow.length);
      }
    }, BACKEND_STEP_MS);
    return () => window.clearInterval(id);
  }, [flowInView, pinned, reducedMotion]);

  const shownStep = hoveredStep ?? pinned ?? activeStep;
  const shown = backendFlow[shownStep];
  /* Select/hover (not the auto-pulse) spotlights the matching
     evidence card(s); the rest dim until hover/selection clears. */
  const spotlightStep = hoveredStep ?? pinned;
  const spotlightCards =
    spotlightStep === null ? null : backendEvidenceForFlow[spotlightStep];

  return (
    <section id="backend-evidence" className="relative overflow-hidden px-5 py-14 md:px-14 md:py-20">
      <Heading eyebrow="BACKEND & AI / RECRUITER" title="Backend & AI." accent="hood." />
      <p data-reveal className="mt-5 max-w-xl leading-relaxed text-silver-300">
        How ANVIX and SkillGrid are built.
      </p>

      <div
        ref={flowRef}
        data-reveal
        data-backend-flow={reducedMotion ? "numbered-steps" : pinned !== null ? "pinned" : flowInView ? "running" : "paused-offscreen"}
        className="mt-8 rounded-2xl border hairline bg-[#141613] p-6 md:p-8"
      >
        {/* Lime pulse travels UI -> API -> Supabase (Auth/RLS) -> AI models;
            the node it leaves is lit, the next lights on arrival. Clicking
            a node pins it and shows its detail; reduced motion gets the
            same journey as numbered steps with every line visible. */}
        <style jsx global>{`
          @keyframes backend-pulse-y {
            from { top: 0; opacity: 0; }
            15% { opacity: 1; }
            85% { opacity: 1; }
            to { top: calc(100% - 8px); opacity: 0; }
          }
          @keyframes backend-pulse-x {
            from { left: 0; opacity: 0; }
            15% { opacity: 1; }
            85% { opacity: 1; }
            to { left: calc(100% - 8px); opacity: 0; }
          }
          .backend-pulse-dot {
            animation: backend-pulse-y 1900ms linear forwards;
          }
          @media (min-width: 768px) {
            .backend-pulse-dot {
              animation-name: backend-pulse-x;
            }
          }
          @media (prefers-reduced-motion: reduce) {
            .backend-pulse-dot {
              animation: none;
              display: none;
            }
          }
        `}</style>

        {reducedMotion ? (
          <ol className="grid gap-3 md:grid-cols-4" aria-label="Request journey, step by step">
            {backendFlow.map((node, i) => (
              <li key={node.title}>
                <button
                  type="button"
                  onClick={() => setPinned(pinned === i ? null : i)}
                  onMouseEnter={() => setHoveredStep(i)}
                  onMouseLeave={() => setHoveredStep(null)}
                  onFocus={() => setHoveredStep(i)}
                  onBlur={() => setHoveredStep(null)}
                  aria-pressed={pinned === i}
                  data-backend-node={node.title}
                  className={`flex min-h-11 w-full flex-col items-start gap-1.5 rounded-xl border bg-[#0B0C0A] p-4 text-left transition ${
                    pinned === i
                      ? "border-[#C6F135] ring-2 ring-[#C6F135]/60"
                      : "border-[#C6F135]/35 hover:border-[#C6F135]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C6F135] text-[11px] font-bold text-[#0B0C0A]">
                      {i + 1}
                    </span>
                    <span className="display text-lg font-semibold uppercase tracking-wide text-silver-100">
                      {node.title}
                    </span>
                  </span>
                  <span className="text-[10px] font-semibold tracking-[0.2em] text-[#C6F135]">{node.sub}</span>
                  <span className="text-sm leading-relaxed text-silver-300">{node.line}</span>
                  <span
                    data-backend-packet={node.packet}
                    className="mt-1 inline-flex items-center gap-1.5 rounded-full border hairline bg-[#141613] px-2.5 py-1 text-[8px] font-bold tracking-[0.18em] text-silver-300"
                  >
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135]" />
                    PACKET OUT · {node.packet}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <div
            role="group"
            aria-label="Architecture: a request travels from the browser UI to Next.js API routes, to Supabase (auth, Postgres with row-level security), and to AI models and the code judge. Click a node for detail."
            className="flex flex-col md:flex-row md:items-stretch"
          >
            {backendFlow.map((node, i) => {
              const lit = shownStep === i;
              return (
                <div key={node.title} className="contents">
                  {i > 0 && (
                    <div
                      aria-hidden
                      className="relative mx-auto h-10 w-px shrink-0 bg-[#C6F135]/30 md:mx-1 md:my-auto md:h-px md:w-14 md:flex-none"
                    >
                      {pinned === null && flowInView && activeStep === i - 1 && (
                        <span
                          key={activeStep}
                          className="backend-pulse-dot absolute left-[calc(50%-4px)] top-0 h-2 w-2 rounded-full bg-[#C6F135] shadow-[0_0_14px_rgba(198,241,53,0.95)] md:left-0 md:top-[calc(50%-4px)]"
                        />
                      )}
                      {/* Packet caption riding the wire: what the pulse is
                          carrying out of the previous node. Lights lime
                          while that packet is in flight. */}
                      <span
                        data-backend-packet={backendFlow[i - 1].packet}
                        className={`pointer-events-none absolute left-[calc(50%+10px)] top-1/2 z-10 -translate-y-1/2 whitespace-nowrap rounded-full border bg-[#0B0C0A] px-2 py-0.5 text-[8px] font-bold tracking-[0.18em] transition-colors duration-500 md:left-1/2 md:-translate-x-1/2 ${
                          shownStep === i - 1
                            ? "border-[#C6F135] text-[#C6F135] shadow-[0_0_16px_rgba(198,241,53,0.35)]"
                            : "hairline text-silver-300"
                        }`}
                      >
                        {backendFlow[i - 1].packet}
                      </span>
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] leading-none text-[#C6F135] md:-right-1 md:bottom-auto md:left-auto md:top-1/2 md:-translate-y-1/2 md:translate-x-0">
                        <span className="md:hidden">▾</span>
                        <span className="hidden md:inline">▸</span>
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setPinned(pinned === i ? null : i);
                      setActiveStep(i);
                    }}
                    onMouseEnter={() => setHoveredStep(i)}
                    onMouseLeave={() => setHoveredStep(null)}
                    onFocus={() => setHoveredStep(i)}
                    onBlur={() => setHoveredStep(null)}
                    aria-pressed={pinned === i}
                    aria-label={`Step ${i + 1}: ${node.title}. ${node.line} Click for detail.`}
                    data-backend-node={node.title}
                    data-backend-lit={lit || undefined}
                    className={`flex min-h-11 flex-col items-start gap-1.5 rounded-xl border bg-[#0B0C0A] p-4 text-left transition-all duration-500 md:flex-1 ${
                      lit
                        ? "border-[#C6F135] shadow-[0_0_36px_rgba(198,241,53,0.35)] ring-2 ring-[#C6F135]/60"
                        : "border-[#C6F135]/35 hover:border-[#C6F135]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition ${
                          lit ? "bg-[#C6F135] text-[#0B0C0A]" : "border border-[#C6F135]/50 text-[#C6F135]"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span className={`display text-lg font-semibold uppercase tracking-wide transition ${lit ? "text-[#C6F135]" : "text-silver-100"}`}>
                        {node.title}
                      </span>
                      <span
                        aria-hidden
                        className={`h-2 w-2 rounded-full transition ${lit ? "bg-[#C6F135] shadow-[0_0_12px_rgba(198,241,53,1)]" : "bg-silver-100/25"}`}
                      />
                    </span>
                    <span className="text-[10px] font-semibold tracking-[0.2em] text-[#C6F135]">{node.sub}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* One-line explanation for the lit node; click pins the full detail. */}
        <div
          data-backend-detail={shown.title}
          aria-live={pinned !== null ? "polite" : "off"}
          className="mt-5 rounded-xl border border-[#C6F135]/30 bg-[#0B0C0A] px-5 py-4"
        >
          {reducedMotion && spotlightStep === null ? (
            <p className="text-sm leading-relaxed text-silver-300">
              Click any numbered step for its detail.
            </p>
          ) : (
            <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-[11px] font-semibold tracking-[0.25em] text-[#C6F135]">
                STEP {shownStep + 1} / {backendFlow.length} · {shown.title}
              </span>
              <span key={shown.title} className="rise text-sm leading-relaxed text-silver-100">
                {shown.line}
              </span>
              <span
                key={`packet-${shown.title}`}
                data-backend-packet-caption={shown.packet}
                className="rise inline-flex items-center gap-1.5 rounded-full border border-[#C6F135]/50 bg-[#141613] px-2.5 py-1 text-[8px] font-bold tracking-[0.18em] text-[#C6F135]"
              >
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135] shadow-[0_0_8px_rgba(198,241,53,0.9)]" />
                PACKET OUT · {shown.packet}
                {shownStep < backendFlow.length - 1
                  ? ` → ${backendFlow[shownStep + 1].title}`
                  : " → UI"}
              </span>
            </p>
          )}
          {pinned !== null && (
            <div className="rise">
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-silver-300">{shown.detail}</p>
              {!reducedMotion && (
                <button
                  type="button"
                  onClick={() => setPinned(null)}
                  className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#C6F135]/60 px-5 text-[11px] font-semibold tracking-wider text-[#C6F135] transition hover:bg-[#C6F135] hover:text-[#0B0C0A] active:scale-[.97]"
                >
                  ▸ RESUME FLOW
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div data-reveal className="mt-6 grid gap-px overflow-hidden rounded-xl border hairline bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
        {backendEvidence.map((item, i) => {
          const spotlighted = spotlightCards?.includes(i) ?? false;
          const dimmed = spotlightCards !== null && !spotlighted;
          return (
          <article
            key={item.title}
            data-backend-evidence={item.title}
            data-backend-spotlight={spotlighted || undefined}
            className={`group relative p-7 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              spotlighted
                ? "z-10 bg-[#0B0C0A] opacity-100 ring-2 ring-inset ring-[#C6F135] shadow-[inset_0_0_36px_rgba(198,241,53,0.10)]"
                : dimmed
                  ? "bg-[#141613] opacity-35 saturate-50"
                  : "bg-[#141613] opacity-100 hover:bg-[#0B0C0A]"
            }`}
          >
            <span className="display text-3xl font-semibold text-[#C6F135]">0{i + 1}</span>
            <h3 className="display mt-3 text-xl font-semibold uppercase leading-tight">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-silver-300">{item.body}</p>
          </article>
          );
        })}
      </div>
    </section>
  );
}

/* Process appears once only — ClientPlan.tsx holds the detailed stages. */
