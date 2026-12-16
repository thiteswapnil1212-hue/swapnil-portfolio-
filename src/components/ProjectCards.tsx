"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

/** FLIP/modal geometry must settle before paint on the client only. */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
import { createPortal } from "react-dom";
import { ArrowUpRight, Check, ChevronDown, Github, MessageCircle, MousePointerClick, X } from "lucide-react";
import { allProjects, projectDetails, type CardProject } from "@/content/projects";
import TechLogo from "@/components/TechLogo";
import { ProjectPreview } from "@/components/ProjectPreview";
import { usePortfolioStore } from "@/lib/store";

/**
 * Recruiter: every project as a proper card, all 10 visible by default.
 * Client: 4 featured builds (Mauli Interior first and biggest, then ANVIX,
 * SkillGrid, CodeQuest AI), the rest under an expandable "More builds" grid —
 * all 10 shown, Doctor Portfolio included with a PRIVATE label.
 * Tap a card -> detail sheet (bottom-sheet on mobile, modal on desktop).
 * 3D tilt + chrome shine on hover (fine pointers only, reduced-motion safe)
 * guides the eye to the tap target; it never blocks the tap.
 */

/** Client featured order — Mauli Interior first; all 10 shown in client mode. */
const CLIENT_FEATURED_IDS = ["mauli", "anvix", "skillgrid", "codequest"];
/** Same WhatsApp number as Nav/Hero/ClientPlan — client modal CTA. */
const WHATSAPP_URL =
  "https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20saw%20your%20portfolio%20and%20want%20a%20website%20like%20this.";
/** Client copy never shows test counts (recruiter detail, not a client result). */
const clientResult = (result: string) =>
  result.replace(/\s*·\s*[\d,]+ tests passing/i, "").replace(/,\s*[\d,]+ tests passing/i, "");

type Filter = "all" | "flagship" | "hackathon" | "products" | "experiments";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "ALL 10 PROJECTS" },
  { id: "flagship", label: "FLAGSHIP" },
  { id: "hackathon", label: "HACKATHON" },
  { id: "products", label: "PRODUCTS" },
  { id: "experiments", label: "EXPERIMENTS" },
];

/* Count eyebrow: full wording from sm up; on mobile a short
   "SHOWING 10/10 · TAP A CARD" on ONE nowrap line (the long form
   orphan-wrapped "DETAILS" onto its own line at phone width). */
function ShowingEyebrow({ shown, total, noun }: { shown: number; total: number; noun: string }) {
  return (
    <>
      <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#C6F135]" />
      <span className="whitespace-nowrap sm:hidden">
        SHOWING <span className="text-[#C6F135]">{shown}/{total}</span> · TAP A CARD
      </span>
      <span className="hidden whitespace-nowrap sm:inline">
        SHOWING <span className="text-[#C6F135]">{shown}</span> OF {total} {noun} · TAP A CARD FOR DETAILS
      </span>
    </>
  );
}

/**
 * Last-row balance for the 2-up (sm) / 3-up (xl) card grids.
 * The grid runs on double tracks (sm:4, xl:6) and every card spans 2,
 * which is pixel-identical in width to the old sm:2 / xl:3 tracks
 * (same gaps), so card size, tilt and the modal FLIP rect never change.
 * The double track only buys placement: a lone last card (e.g. Smart
 * Cinema, 10th of 10 at xl; any odd count at sm) sits centred in its
 * row instead of stranded at the left edge, and a 2-card last row at
 * xl (Experiments filter, client More builds) centres as a pair.
 * Applies to the grid-item wrapper only — never the tilting card.
 */
function lastRowClass(index: number, count: number): string {
  const classes = ["sm:col-span-2", "xl:col-span-2"];
  const isLast = index === count - 1;
  // sm (2-up): odd count leaves one card in the last row -> centre it.
  if (isLast && count % 2 === 1) classes.push("sm:col-start-2");
  // xl (3-up): remainder 1 -> centre the lone card; remainder 2 ->
  // start the pair one track in so it centres as a pair. The explicit
  // xl:col-start-auto cancels any sm col-start leaking into xl.
  if (count % 3 === 1) classes.push(isLast ? "xl:col-start-3" : "xl:col-start-auto");
  else if (count % 3 === 2)
    classes.push(index === count - 2 ? "xl:col-start-2" : "xl:col-start-auto");
  else classes.push("xl:col-start-auto");
  return classes.join(" ");
}

function Card({
  p,
  variant,
  number,
  total,
  eager,
  featured = false,
  className = "",
  onOpen,
}: {
  p: CardProject;
  variant: "recruiter" | "client";
  /** Stable position in the set shown for this variant, so the count is obvious. */
  number: number;
  total: number;
  eager: boolean;
  featured?: boolean;
  className?: string;
  onOpen: (p: CardProject, from: DOMRect) => void;
}) {
  const detail = projectDetails[p.id];
  const open = (el: HTMLElement) => onOpen(p, el.getBoundingClientRect());
  return (
    <article
      data-project-card={p.id}
      data-cursor="view"
      data-card-number={number}
      data-tilt3d
      onClick={(e) => open(e.currentTarget)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open(e.currentTarget);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View details: ${p.name}`}
      className={`group relative flex cursor-pointer flex-col rounded-2xl border hairline bg-[#141613] transition-[border-color,box-shadow] duration-500 [transform-style:preserve-3d] will-change-transform hover:z-30 hover:border-[#C6F135] hover:shadow-[0_24px_60px_rgba(0,0,0,0.55),0_0_0_1px_rgba(198,241,53,0.35)] focus:z-30 focus:border-[#C6F135] focus:outline-none ${featured ? "border-[#C6F135]/60" : ""} ${className}`}
    >
      {/* Back plate: visible card thickness when tilted */}
      <span aria-hidden className="absolute inset-0 -z-10 rounded-2xl border border-white/10 bg-[#17181c] [transform:translateZ(-22px)]" />
      {/* Chrome shine sweep follows the pointer across the raised layers */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-30 rounded-2xl [transform:translateZ(85px)]"
        style={{
          opacity: "var(--shine-opacity, 0)",
          background:
            "radial-gradient(480px circle at var(--shine-x,50%) var(--shine-y,50%), rgba(198,241,53,0.20), transparent 62%), linear-gradient(115deg, transparent 30%, rgba(216,255,92,0.10) 48%, transparent 66%)",
        }}
      />
      <div className={`relative m-3 mb-0 aspect-[16/10] overflow-hidden rounded-xl border hairline bg-[#0B0C0A] shadow-[0_18px_40px_rgba(0,0,0,0.55)] [transform:translateZ(45px)] ${p.image ? "px-0 pb-[34px] pt-[38px]" : ""}`}>
        {p.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={p.image}
            alt={`${p.name} website screenshot`}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className="h-full w-full origin-top object-cover object-top grayscale-[0.35] transition duration-700 ease-out group-hover:scale-[1.09] group-hover:grayscale-0 group-focus-visible:scale-[1.09] group-focus-visible:grayscale-0 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <ProjectPreview id={p.id} name={p.name} decorative />
        )}
        {/* Problem -> Result slide-up on hover/focus: the screenshot zooms
            behind it, so the card answers "why / what came of it" before
            the tap. Real detail/result copy only; tap still opens sheet. */}
        {detail && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 translate-y-[105%] bg-gradient-to-t from-[#0B0C0A]/95 via-[#0B0C0A]/85 to-transparent px-4 pb-11 pt-10 opacity-0 transition duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:transition-none"
          >
            <p className="line-clamp-2 text-[11px] leading-snug text-silver-300">
              <span className="font-semibold tracking-[0.18em] text-[#C6F135]">PROBLEM </span>
              {detail.problem}
            </p>
            <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-silver-100">
              <span className="font-semibold tracking-[0.18em] text-[#C6F135]">RESULT → </span>
              {variant === "client" ? clientResult(p.result) : p.result}
            </p>
          </div>
        )}
        {/* Numbered badge across the set shown for this variant */}
        <span
          aria-hidden
          className="absolute bottom-3 left-3 z-20 rounded-full bg-[#C6F135] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#0B0C0A] shadow-[0_10px_24px_rgba(0,0,0,0.5)]"
        >
          {String(number).padStart(2, "0")} / {total}
        </span>
        {featured && (
          <span
            aria-hidden
            className="absolute bottom-3 right-3 z-20 rounded-full border border-[#C6F135]/70 bg-[#0B0C0A]/85 px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#C6F135] shadow-[0_10px_24px_rgba(0,0,0,0.5)]"
          >
            FEATURED
          </span>
        )}
      </div>
      <span className="absolute left-6 top-6 z-20 rounded-full border border-[#C6F135]/70 bg-[#0B0C0A]/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#C6F135] shadow-[0_10px_24px_rgba(0,0,0,0.5)] [transform:translateZ(68px)]">
        {p.groupLabel.toUpperCase()}
      </span>
      {(p.badge ?? (p.liveUrl ? "LIVE" : p.id === "doctor" ? "PRIVATE" : null)) && (
        <span className="absolute right-6 top-6 z-20 flex items-center gap-1.5 rounded-full border border-[#C6F135]/40 bg-[#0B0C0A]/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-silver-100 shadow-[0_10px_24px_rgba(0,0,0,0.5)] [transform:translateZ(68px)]">
          <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6F135]" /> {(p.badge ?? (p.liveUrl ? "LIVE" : "PRIVATE")).toUpperCase()}
        </span>
      )}
      <div className="flex flex-1 flex-col p-6 [transform-style:preserve-3d]">
        <h3 className="card-title display text-3xl font-semibold uppercase leading-none transition-all duration-500 [transform:translateZ(62px)] group-hover:tracking-[0.03em] group-hover:text-[#D8FF5C]">{p.name}</h3>
        <p className="mt-3 text-sm leading-relaxed text-silver-300 [transform:translateZ(38px)]">{p.oneLiner}</p>
        {variant === "recruiter" && (
          <p className="mt-3 border-l-2 border-[#C6F135]/60 pl-3 text-sm leading-relaxed text-silver-300 [transform:translateZ(30px)]">
            {p.contribution}
          </p>
        )}
        <ul className="mt-4 flex flex-wrap gap-1.5 [transform:translateZ(26px)]" aria-label={`${p.name} stack`}>
          {p.stack.map((s) => (
            <li key={s} className="inline-flex items-center gap-1.5 rounded-full border hairline px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] text-silver-300 transition group-hover:border-[#C6F135]/40">
              <TechLogo name={s} className="h-3.5 w-3.5" /> {s.toUpperCase()}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-6 [transform:translateZ(48px)]">
          <span className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#C6F135] px-5 text-[11px] font-semibold tracking-wider text-[#0B0C0A] transition-[background-color,transform] duration-300 group-hover:bg-[#D8FF5C] group-active:scale-[.97] motion-reduce:transition-none motion-reduce:group-active:scale-100">
            <MousePointerClick className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden /> VIEW DETAILS
          </span>
          {p.liveUrl && (
            <a
              href={p.liveUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="group/cta inline-flex min-h-11 items-center gap-1.5 rounded-full border hairline px-5 text-[11px] font-semibold tracking-wider transition-[border-color,color,transform] duration-300 hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none"
            >
              {p.badge && p.badge !== "LIVE" ? "OPEN DEMO" : "LIVE DEMO"} <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5 motion-reduce:transition-none" aria-hidden />
            </a>
          )}
          {variant !== "client" && p.githubUrl && (
            <a
              href={p.githubUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="group/cta inline-flex min-h-11 items-center gap-1.5 rounded-full border hairline px-5 text-[11px] font-semibold tracking-wider transition-[border-color,color,transform] duration-300 hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none"
            >
              <Github className="h-3.5 w-3.5" aria-hidden /> {(p.githubLabel ?? "GitHub").toUpperCase()}
            </a>
          )}
          {!p.liveUrl && (variant === "client" || !p.githubUrl) && p.note && (
            <span className="text-[10px] font-semibold tracking-[0.2em] text-silver-300">{p.note.toUpperCase()}</span>
          )}
        </div>
      </div>
    </article>
  );
}

type ArchNode = { label: string; sub?: string };

/**
 * Architecture flow per project, drawn only from what the card/detail copy
 * already states (stack, features, honest status) — a simplified system
 * flow, not a deployment diagram. If the content data later grows an
 * `arch` / `architecture` field (string[], node objects, or "A -> B -> C"),
 * that data wins over this fallback.
 */
const ARCH_FLOWS: Record<string, ArchNode[]> = {
  anvix: [
    { label: "User chats", sub: "real conversations, per account" },
    { label: "Next.js app + API routes", sub: "realtime chat surface" },
    { label: "Per-user inference", sub: "needs inferred from own behaviour" },
    { label: "Multi-model AI routing", sub: "no single-provider lock-in" },
    { label: "Supabase", sub: "auth · Postgres · row-level security" },
    { label: "Personalised assistants", sub: "proposed under “For you”" },
  ],
  skillgrid: [
    { label: "Student practises", sub: "company-wise DSA + aptitude" },
    { label: "Next.js + TypeScript UI", sub: "mock tests · duels · daily plan" },
    { label: "Server routes", sub: "grading + XP where client can't tamper" },
    { label: "Question banks", sub: "1,152 aptitude + 4,772 DSA / 90 companies" },
    { label: "Supabase", sub: "auth · database · row-level security" },
    { label: "XP · leaderboards · results", sub: "feedback loop back to the student" },
  ],
  mauli: [
    { label: "Customer finds the shop", sub: "Google presence · referrals" },
    { label: "Premium website", sub: "real product photos" },
    { label: "Enquiry", sub: "WhatsApp and calls — where the shop works" },
    { label: "Human-approved outreach", sub: "email reply-tracking + call follow-ups" },
    { label: "Shop + workshop", sub: "real Pune/PCMC furnishing business" },
  ],
  codequest: [
    { label: "Learner starts a mission", sub: "level-by-level DSA practice" },
    { label: "Mission UI (Next.js)", sub: "gamified progression" },
    { label: "Deterministic rules engine", sub: "adaptive practice — honestly not an LLM" },
    { label: "Next level unlocked", sub: "consistency over homework feel" },
  ],
  skillpath: [
    { label: "Student enters portal", sub: "adaptive learning path" },
    { label: "Code arena (Next.js)", sub: "practice surface" },
    { label: "In-browser execution", sub: "Python / JS run without a judge service" },
    { label: "Viva flow", sub: "explain and defend the solution" },
    { label: "Mentor feedback", sub: "what to learn next" },
  ],
  nirman: [
    { label: "Infrastructure project data", sub: "registry of monitored projects" },
    { label: "Monitoring views (TypeScript)", sub: "typed data model across views" },
    { label: "Risk analysis", sub: "planned / in progress — not finished" },
    { label: "Team review", sub: "SIH internal-round build" },
  ],
  stocksense: [
    { label: "Trader writes a plan", sub: "before any order" },
    { label: "Pre-trade guardrail", sub: "pass / resize / stop" },
    { label: "Deterministic engines", sub: "risk + cost — reproducible, not prediction" },
    { label: "Journal + audit trail", sub: "every verdict reviewable" },
    { label: "Reviewed trade", sub: "public site runs on demo data" },
  ],
  doctor: [
    { label: "Patient visits", sub: "mobile-first" },
    { label: "Premium portfolio website", sub: "fast pages, no heavy backend" },
    { label: "Trust + contact", sub: "private client engagement" },
  ],
  visionswipe: [
    { label: "Hand in front of camera", sub: "touch-free input" },
    { label: "MediaPipe hand tracking", sub: "landmark detection" },
    { label: "Gesture detection (OpenCV)", sub: "Python pipeline" },
    { label: "Gesture-to-action mapping", sub: "no custom model training claimed" },
    { label: "System control", sub: "working experiment on GitHub" },
  ],
  smartcinema: [
    { label: "Cinema operations", sub: "room for smart automation" },
    { label: "Smart cinema system", sub: "college CEPL team build" },
    { label: "System documentation", sub: "build taken to patent paperwork" },
    { label: "Patent application", sub: "corrections pending guide review" },
  ],
};

function normalizeArch(raw: unknown): ArchNode[] | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    const parts = raw.split(/\s*(?:->|→|>)\s*/).filter(Boolean);
    return parts.length > 1 ? parts.map((label) => ({ label })) : null;
  }
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray((raw as { nodes?: unknown }).nodes)
      ? ((raw as { nodes: unknown[] }).nodes as unknown[])
      : null;
  if (!list || list.length === 0) return null;
  const nodes: ArchNode[] = [];
  for (const item of list) {
    if (typeof item === "string") nodes.push({ label: item });
    else if (item && typeof item === "object") {
      const o = item as Record<string, unknown>;
      const label = o.label ?? o.title ?? o.name;
      if (typeof label === "string" && label) {
        const sub = o.sub ?? o.detail ?? o.desc ?? o.description;
        nodes.push({ label, sub: typeof sub === "string" ? sub : undefined });
      }
    }
  }
  return nodes.length > 0 ? nodes : null;
}

/** Vertical SVG flow: readable at phone width, scrolls with the sheet. */
function ArchitectureDiagram({ p }: { p: CardProject }) {
  const detail = projectDetails[p.id] as unknown as Record<string, unknown> | undefined;
  const fromData =
    normalizeArch(detail?.arch) ??
    normalizeArch(detail?.architecture) ??
    normalizeArch((p as unknown as Record<string, unknown>).arch) ??
    normalizeArch((p as unknown as Record<string, unknown>).architecture);
  const nodes: ArchNode[] =
    fromData ??
    ARCH_FLOWS[p.id] ?? [
      { label: "User", sub: p.oneLiner },
      { label: p.name, sub: p.stack.join(" · ") },
      { label: "Result", sub: p.result },
    ];
  const W = 680;
  const boxW = 540;
  const boxH = 62;
  const gap = 34;
  const H = nodes.length * boxH + (nodes.length - 1) * gap + 8;
  const x = (W - boxW) / 2;
  return (
    <figure className="mt-3 overflow-hidden rounded-2xl border hairline bg-[#101110] px-2 py-4 sm:px-6">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mx-auto block h-auto w-full max-w-xl"
        role="img"
        aria-label={`${p.name} architecture flow: ${nodes.map((n) => n.label).join(", then ")}`}
      >
        <defs>
          <marker id="arch-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#C6F135" />
          </marker>
        </defs>
        {nodes.map((n, i) => {
          const y = 4 + i * (boxH + gap);
          const last = i === nodes.length - 1;
          return (
            <g key={`${n.label}-${i}`}>
              {i > 0 && (
                <line
                  x1={W / 2}
                  y1={y - gap + 4}
                  x2={W / 2}
                  y2={y - 6}
                  stroke="#C6F135"
                  strokeWidth="2"
                  markerEnd="url(#arch-arrow)"
                />
              )}
              <rect
                x={x}
                y={y}
                width={boxW}
                height={boxH}
                rx="14"
                fill={last ? "#1C2410" : "#171914"}
                stroke={last ? "#C6F135" : "rgba(198,241,53,0.35)"}
                strokeWidth={last ? 1.6 : 1}
              />
              <circle cx={x + 34} cy={y + boxH / 2} r="15" fill="#C6F135" />
              <text
                x={x + 34}
                y={y + boxH / 2 + 5}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill="#0B0C0A"
                fontFamily="ui-monospace, monospace"
              >
                {i + 1}
              </text>
              <text x={x + 66} y={n.sub ? y + 27 : y + 38} fontSize="19" fontWeight="600" fill="#F2F4EC">
                {n.label}
              </text>
              {n.sub && (
                <text x={x + 66} y={y + 48} fontSize="14.5" fill="#AEB4A4">
                  {n.sub}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 px-2 text-center text-[11px] leading-relaxed text-silver-300">
        {fromData
          ? "Architecture — how the pieces connect, top to bottom."
          : "Simplified flow from this project's actual stack and features — not a deployment diagram."}
      </figcaption>
    </figure>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <h4 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.28em] text-[#C6F135]">
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135]" />
      {children}
    </h4>
  );
}

export function DetailSheet({
  p,
  from,
  onClose,
  variant,
}: {
  p: CardProject;
  /** Rect of the tapped card — the sheet expands out of it (FLIP). */
  from: DOMRect | null;
  onClose: () => void;
  /** Client = simple sheet (result, live demo, WhatsApp); recruiter = full.
      Omitted (project ring) falls back to the current audience mode. */
  variant?: "recruiter" | "client";
}) {
  const mode = usePortfolioStore((s) => s.mode);
  const isClient = (variant ?? mode) === "client";
  const detail = projectDetails[p.id];
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const [isClosing, setIsClosing] = useState(false);
  const isDemo = Boolean(p.badge && p.badge !== "LIVE");
  const liveLabel = isDemo ? "OPEN DEMO" : "OPEN LIVE SITE";
  const liveDisplay = p.liveUrl ? p.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "") : null;
  const whatsappCta = (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noreferrer"
      className="group/cta inline-flex min-h-12 items-center gap-2 rounded-full border border-[#C6F135]/70 px-7 text-xs font-semibold tracking-wider text-[#C6F135] transition-[background-color,color,transform] duration-300 hover:bg-[#C6F135] hover:text-[#0B0C0A] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none"
    >
      <MessageCircle className="h-4 w-4" aria-hidden /> WHATSAPP — GET A QUOTE
    </a>
  );

  // Expand-from-card: start the panel exactly over the tapped card
  // (translated + scaled), then play to identity in ~0.45s. Closing
  // reverses into the card. Reduced motion: plain appear/disappear.
  // The transform is cleared once settled so nothing transformed sits
  // between the finger/wheel and the inner scroll region.
  useIsoLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel || prefersReducedMotion()) return;
    panel.style.transformOrigin = "center";
    if (from) {
      const to = panel.getBoundingClientRect();
      const dx = from.left + from.width / 2 - (to.left + to.width / 2);
      const dy = from.top + from.height / 2 - (to.top + to.height / 2);
      const sx = Math.max(from.width / to.width, 0.2);
      const sy = Math.max(from.height / to.height, 0.2);
      panel.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
      panel.style.opacity = "0.4";
    } else {
      // No card rect (e.g. keyboard/programmatic open): gentle rise-in,
      // mirrored by the exit below so enter/exit feel like one motion.
      panel.style.transform = "translateY(16px) scale(0.97)";
      panel.style.opacity = "0";
    }
    if (backdropRef.current) backdropRef.current.style.opacity = "0";
    let clearTimer = 0;
    const raf = requestAnimationFrame(() => {
      panel.style.transition =
        "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease";
      panel.style.transform = "translate(0, 0) scale(1, 1)";
      panel.style.opacity = "1";
      if (backdropRef.current) {
        backdropRef.current.style.transition = "opacity 0.35s ease";
        backdropRef.current.style.opacity = "1";
      }
      clearTimer = window.setTimeout(() => {
        if (closing.current) return;
        panel.style.transition = "";
        panel.style.transform = "";
        panel.style.opacity = "";
      }, 500);
    });
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(clearTimer);
    };
  }, [from]);

  const requestClose = () => {
    if (closing.current) return;
    const panel = panelRef.current;
    if (!panel || prefersReducedMotion()) {
      onClose();
      return;
    }
    closing.current = true;
    // Lock interaction for the exit so a second tap/Escape/backdrop click
    // can't re-trigger or fight the animation; unmount follows the motion.
    setIsClosing(true);
    panel.style.transformOrigin = "center";
    panel.style.willChange = "transform, opacity";
    panel.style.transition =
      "transform 0.38s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease";
    if (from) {
      // Reverse of the expand: shrink back into the tapped card.
      const to = panel.getBoundingClientRect();
      const dx = from.left + from.width / 2 - (to.left + to.width / 2);
      const dy = from.top + from.height / 2 - (to.top + to.height / 2);
      panel.style.transform = `translate(${dx}px, ${dy}px) scale(${Math.max(from.width / to.width, 0.2)}, ${Math.max(from.height / to.height, 0.2)})`;
    } else {
      panel.style.transform = "translateY(14px) scale(0.96)";
    }
    panel.style.opacity = "0";
    if (backdropRef.current) {
      backdropRef.current.style.transition = "opacity 0.36s ease";
      backdropRef.current.style.opacity = "0";
    }
    // Unmount only after the exit finishes — never mid-motion.
    window.setTimeout(onClose, 395);
  };

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    // Body scroll lock: html + body, restored exactly on close. Lenis is
    // kept out of the sheet separately via data-lenis-prevent below —
    // without it Lenis preventDefaults every wheel event on the window
    // and the sheet can never scroll (the reported bug).
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        requestClose();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", onKey);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
    // requestClose reads refs + onClose; bind once per sheet.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={backdropRef}
      data-project-detail={p.id}
      data-closing={isClosing || undefined}
      data-lenis-prevent
      className={`fixed inset-0 z-[80] flex items-end justify-center overscroll-contain bg-black/75 backdrop-blur-sm sm:items-center sm:p-6 ${isClosing ? "pointer-events-none" : ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
      onWheel={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-label={`${p.name} details`}
    >
      <div
        ref={panelRef}
        className="flex max-h-[94svh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-[#C6F135]/40 bg-[#141613] shadow-[0_40px_120px_rgba(0,0,0,0.8)] sm:max-h-[90svh] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Always-visible bar: name, live link, scroll hint, close. */}
        <div className="flex shrink-0 items-center gap-3 border-b hairline bg-[#141613] px-4 py-3 sm:px-6">
          <span className="hidden shrink-0 rounded-full border border-[#C6F135]/70 bg-[#0B0C0A]/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#C6F135] sm:inline-block">
            {p.groupLabel.toUpperCase()}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold uppercase tracking-wider text-silver-100">
            {p.name}
          </span>
          <span aria-hidden className="hidden shrink-0 items-center gap-1 text-[10px] font-semibold tracking-[0.2em] text-silver-300 md:flex">
            SCROLL <ChevronDown className="h-3.5 w-3.5 animate-bounce text-[#C6F135] motion-reduce:animate-none" />
          </span>
          {p.liveUrl && (
            <a
              href={p.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="group/cta inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-[#C6F135] px-4 text-[11px] font-semibold tracking-wider text-[#0B0C0A] transition-[background-color,transform] duration-300 hover:bg-[#D8FF5C] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none sm:px-5"
            >
              {isDemo ? "DEMO" : "LIVE SITE"} <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5 motion-reduce:transition-none" aria-hidden />
            </a>
          )}
          <button
            ref={closeRef}
            onClick={requestClose}
            aria-label="Close details"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border hairline bg-[#0B0C0A]/85 text-silver-100 transition-[background-color,color,transform] duration-300 hover:bg-[#C6F135] hover:text-[#0B0C0A] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        {/* THE scroll region. data-lenis-prevent (wheel + touch) keeps
            Lenis from swallowing events; overscroll-contain stops the
            page behind from chaining; pan-y lets touch drags scroll. */}
        <div
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          data-modal-scroll
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-gutter:stable] [touch-action:pan-y] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#C6F135]/60 [&::-webkit-scrollbar-track]:bg-[#101110] [&::-webkit-scrollbar]:w-2"
          style={{ scrollbarColor: "rgba(198,241,53,0.6) #101110", scrollbarWidth: "thin" }}
        >
          <div className="relative aspect-[16/9] overflow-hidden border-b hairline">
            {p.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.image}
                alt={`${p.name} website screenshot`}
                draggable={false}
                className="h-full w-full select-none object-cover object-top"
              />
            ) : (
              <ProjectPreview id={p.id} name={p.name} />
            )}
            {(p.badge ?? (p.liveUrl ? "LIVE" : p.id === "doctor" ? "PRIVATE" : null)) && (
              <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full border border-[#C6F135]/40 bg-[#0B0C0A]/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-silver-100">
                <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6F135]" />
                {(p.badge ?? (p.liveUrl ? "LIVE" : "PRIVATE")).toUpperCase()}
              </span>
            )}
          </div>

          <div className="p-6 md:p-9">
            <h3 className="card-title display text-4xl font-semibold uppercase leading-none md:text-5xl">
              {p.name}
              <span aria-hidden className="mt-3 block h-1 w-14 rounded-full bg-[#C6F135]" />
            </h3>
            <p className="mt-3 text-base leading-relaxed text-silver-300">{p.oneLiner}</p>

            {/* Live URL first and prominent — not buried at the bottom. */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {p.liveUrl && (
                <a
                  href={p.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group/cta inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] shadow-[0_14px_36px_rgba(198,241,53,0.25)] transition-[background-color,transform] duration-300 hover:bg-[#D8FF5C] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none"
                >
                  {liveLabel} <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5 motion-reduce:transition-none" aria-hidden />
                </a>
              )}
              {!isClient && p.githubUrl && (
                <a
                  href={p.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group/cta inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition-[border-color,color,transform] duration-300 hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none"
                >
                  <Github className="h-4 w-4" aria-hidden /> {(p.githubLabel ?? "GitHub").toUpperCase()}
                </a>
              )}
              {isClient && whatsappCta}
              {!p.liveUrl && (isClient || !p.githubUrl) && p.note && (
                <span className="text-[11px] font-semibold tracking-[0.2em] text-silver-300">
                  {p.note.toUpperCase()}
                </span>
              )}
            </div>
            {!isClient && liveDisplay && (
              <p className="mt-3 break-all font-mono text-xs text-silver-300">
                <span className="font-semibold tracking-[0.18em] text-[#C6F135]">{isDemo ? "DEMO URL " : "LIVE URL "}</span>
                {liveDisplay}
              </p>
            )}

            {isClient && (
              <div className="mt-8 rounded-2xl border border-[#C6F135]/40 bg-[#101110] p-5">
                <SectionTitle>RESULT</SectionTitle>
                <p className="mt-2 text-base leading-relaxed text-silver-100">{clientResult(p.result)}</p>
              </div>
            )}

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div>
                <SectionTitle>THE PROBLEM</SectionTitle>
                <p className="mt-2 text-sm leading-relaxed text-silver-300">{detail?.problem}</p>
              </div>
              <div>
                <SectionTitle>WHAT WAS BUILT</SectionTitle>
                <p className="mt-2 text-sm leading-relaxed text-silver-300">{detail?.built}</p>
              </div>
            </div>

            {!isClient && (
            <div className="mt-8">
              <SectionTitle>MY CONTRIBUTION</SectionTitle>
              <p className="mt-2 border-l-2 border-[#C6F135]/70 pl-3 text-sm leading-relaxed text-silver-300">
                {p.contribution}
              </p>
            </div>
            )}

            <div className="mt-8">
              <SectionTitle>KEY FEATURES</SectionTitle>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {(detail?.features ?? []).map((f) => (
                  <li key={f} className="flex gap-2 text-sm leading-relaxed text-silver-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden /> {f}
                  </li>
                ))}
              </ul>
            </div>

            {!isClient && (
            <>
            <div className="mt-8">
              <SectionTitle>ARCHITECTURE</SectionTitle>
              <ArchitectureDiagram p={p} />
            </div>

            <div className="mt-8">
              <SectionTitle>TECH STACK</SectionTitle>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {p.stack.map((s) => (
                  <li
                    key={s}
                    className="inline-flex items-center gap-2 rounded-full border border-[#C6F135]/30 px-3 py-1.5 text-[10px] font-medium tracking-[0.14em] text-silver-300"
                  >
                    <TechLogo name={s} className="h-4 w-4" /> {s.toUpperCase()}
                  </li>
                ))}
              </ul>
              {p.stackWhy && (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-silver-300">
                  <span className="font-semibold text-silver-100">Why this stack: </span>
                  {p.stackWhy}
                </p>
              )}
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div>
                <SectionTitle>ROLE</SectionTitle>
                <p className="mt-2 text-sm leading-relaxed text-silver-300">{p.role}</p>
              </div>
              <div>
                <SectionTitle>RESULT</SectionTitle>
                <p className="mt-2 text-sm leading-relaxed text-silver-300">{p.result}</p>
              </div>
            </div>

            <div className="mt-8">
              <SectionTitle>HOW IT WAS BUILT</SectionTitle>
              <p className="mt-2 text-sm leading-relaxed text-silver-300">{p.aiNote}</p>
            </div>
            </>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t hairline pt-6">
              {p.liveUrl && (
                <a
                  href={p.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group/cta inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition-[background-color,transform] duration-300 hover:bg-[#D8FF5C] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none"
                >
                  {liveLabel} <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5 motion-reduce:transition-none" aria-hidden />
                </a>
              )}
              {!isClient && p.githubUrl && (
                <a
                  href={p.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group/cta inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition-[border-color,color,transform] duration-300 hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none"
                >
                  <Github className="h-4 w-4" aria-hidden /> {(p.githubLabel ?? "GitHub").toUpperCase()}
                </a>
              )}
              {isClient && whatsappCta}
              <button
                onClick={requestClose}
                className="ml-auto inline-flex min-h-12 items-center rounded-full border hairline px-6 text-xs font-semibold tracking-wider text-silver-300 transition-[border-color,background-color,color,transform] duration-300 hover:border-[#C6F135] hover:bg-[#C6F135] hover:text-[#0B0C0A] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProjectCards({ variant }: { variant: "recruiter" | "client" }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [moreOpen, setMoreOpen] = useState(false);
  const [selected, setSelected] = useState<{ p: CardProject; from: DOMRect } | null>(null);
  const openCard = (p: CardProject, from: DOMRect) => setSelected({ p, from });
  // Filter FLIP: rects captured before the filter changes; survivors glide
  // to their new cells in ~0.4s, entrants fade/scale in. Transform lives on
  // a wrapper so it never fights the card's own 3D tilt transform.
  const gridRef = useRef<HTMLDivElement>(null);
  const prevRects = useRef<Map<string, DOMRect> | null>(null);
  const captureRects = () => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion()) return;
    prevRects.current = new Map(
      Array.from(grid.querySelectorAll<HTMLElement>("[data-flip-id]")).map((el) => [
        el.dataset.flipId as string,
        el.getBoundingClientRect(),
      ]),
    );
  };
  // Sliding lime pill behind the active filter chip: measured from the
  // active button's offset box (transform-proof, so the press scale and
  // chip wrap on mobile don't throw it off) and glided via transform.
  const chipRefs = useRef(new Map<Filter, HTMLButtonElement>());
  const [pill, setPill] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const measurePill = useCallback(() => {
    const el = chipRefs.current.get(filter);
    if (!el) return;
    setPill((prev) => {
      const next = { left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight };
      return prev && prev.left === next.left && prev.top === next.top && prev.width === next.width && prev.height === next.height
        ? prev
        : next;
    });
  }, [filter]);
  useIsoLayoutEffect(measurePill, [measurePill]);
  useEffect(() => {
    window.addEventListener("resize", measurePill);
    // Chip widths can shift once webfonts land; re-measure then too.
    document.fonts?.ready.then(measurePill).catch(() => {});
    return () => window.removeEventListener("resize", measurePill);
  }, [measurePill]);

  // Client set: all 10 shown; featured 4 first (Mauli biggest), remaining
  // 6 (Doctor Portfolio included, PRIVATE-labelled) under "More builds".
  const clientFeatured = useMemo(
    () =>
      CLIENT_FEATURED_IDS.map((id) => allProjects.find((p) => p.id === id)).filter(
        (p): p is CardProject => Boolean(p),
      ),
    [],
  );
  const clientMore = useMemo(
    () =>
      allProjects
        .filter((p) => !CLIENT_FEATURED_IDS.includes(p.id))
        .sort((a, b) => a.clientRank - b.clientRank),
    [],
  );
  const clientTotal = clientFeatured.length + clientMore.length;

  const rows = useMemo(() => {
    const list = allProjects.filter(
      (p) =>
        filter === "all" ||
        p.group === filter ||
        // PRODUCTS includes the flagship products, not only group:"products".
        (filter === "products" && (p.id === "anvix" || p.id === "skillgrid")),
    );
    return [...list].sort((a, b) => a.recruiterRank - b.recruiterRank);
  }, [filter]);
  // Stable badge number per project in the set shown for this variant.
  const numberById = useMemo(() => {
    const ordered =
      variant === "client"
        ? [...clientFeatured, ...clientMore]
        : [...allProjects].sort((a, b) => a.recruiterRank - b.recruiterRank);
    return new Map(ordered.map((p, i) => [p.id, i + 1]));
  }, [variant, clientFeatured, clientMore]);

  useIsoLayoutEffect(() => {
    const prev = prevRects.current;
    const grid = gridRef.current;
    if (!prev || !grid) return;
    prevRects.current = null;
    grid.querySelectorAll<HTMLElement>("[data-flip-id]").forEach((el, i) => {
      const before = prev.get(el.dataset.flipId as string);
      const after = el.getBoundingClientRect();
      el.style.transition = "none";
      if (!before) {
        // Entering card: fade + settle from slightly small.
        el.style.opacity = "0";
        el.style.transform = "scale(0.96) translateY(10px)";
      } else {
        const dx = before.left - after.left;
        const dy = before.top - after.top;
        if (!dx && !dy) return;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      }
      // Stagger by position so a filter change cascades instead of
      // every card jumping at once (capped so big grids stay snappy).
      const delay = Math.min(i * 45, 360);
      requestAnimationFrame(() => {
        el.style.transition =
          "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease";
        el.style.transitionDelay = `${delay}ms`;
        el.style.transform = "";
        el.style.opacity = "";
        window.setTimeout(() => {
          el.style.transition = "";
          el.style.transitionDelay = "";
        }, 500 + delay);
      });
    });
  }, [rows]);

  const detail = selected
    ? createPortal(
        <DetailSheet p={selected.p} from={selected.from} variant={variant} onClose={() => setSelected(null)} />,
        document.body,
      )
    : null;

  if (variant === "client") {
    // Mauli spans widest; ANVIX beside it; SkillGrid + CodeQuest share row two.
    const featuredSpans = [
      "sm:col-span-2 xl:col-span-4",
      "xl:col-span-2",
      "xl:col-span-3",
      "sm:col-span-2 xl:col-span-3",
    ];
    return (
      // No scroll-reveal wrapper here on purpose: the cards must never sit
      // behind a GSAP opacity gate. They render visible, full stop.
      <div data-project-cards>
        <p className="flex items-center gap-2.5 text-[10px] font-semibold tracking-[0.18em] text-silver-300 sm:text-[11px] sm:tracking-[0.22em]">
          <ShowingEyebrow shown={moreOpen ? clientTotal : clientFeatured.length} total={clientTotal} noun="BUILDS" />
        </p>
        <div
          data-cards-grid
          data-cards-count={clientFeatured.length}
          className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-6"
        >
          {clientFeatured.map((p, i) => (
            <Card
              key={p.id}
              p={p}
              variant={variant}
              number={numberById.get(p.id) ?? i + 1}
              total={clientTotal}
              eager={i < 3}
              featured
              className={featuredSpans[i] ?? ""}
              onOpen={openCard}
            />
          ))}
        </div>
        <button
          type="button"
          aria-expanded={moreOpen}
          aria-controls="client-more-builds"
          onClick={() => setMoreOpen((open) => !open)}
          className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition-[border-color,color,transform] duration-300 hover:border-[#C6F135] hover:text-[#C6F135] focus-visible:border-[#C6F135] focus-visible:text-[#C6F135] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none"
        >
          {moreOpen ? "HIDE MORE BUILDS" : `MORE BUILDS (${clientMore.length})`}
          <ChevronDown
            className={`h-4 w-4 transition duration-300 ${moreOpen ? "rotate-180 text-[#C6F135]" : ""}`}
            aria-hidden
          />
        </button>
        {moreOpen && (
          <div
            id="client-more-builds"
            data-cards-grid
            data-cards-count={clientMore.length}
            className="mt-6 grid gap-6 sm:grid-cols-4 xl:grid-cols-6"
          >
            {clientMore.map((p, i) => (
              // Staggered rise on expand (.rise is reduced-motion safe).
              // lastRowClass centres the final row (Smart Cinema ends it).
              <div key={p.id} className={`rise h-full ${lastRowClass(i, clientMore.length)}`} style={{ animationDelay: `${i * 45}ms` }}>
                <Card
                  p={p}
                  variant={variant}
                  number={numberById.get(p.id) ?? clientFeatured.length + i + 1}
                  total={clientTotal}
                  eager={false}
                  className="h-full"
                  onOpen={openCard}
                />
              </div>
            ))}
          </div>
        )}
        {detail}
      </div>
    );
  }

  return (
    // No scroll-reveal wrapper here on purpose: the cards must never sit
    // behind a GSAP opacity gate. They render visible, full stop.
    <div data-project-cards>
      <div className="relative isolate flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter project cards">
        {/* Lime pill slides to the active chip (x + y, so wrapped rows work);
            hidden until first measured so it never flashes at the origin. */}
        <span
          aria-hidden
          className="absolute left-0 top-0 z-0 rounded-full bg-[#C6F135] shadow-[0_10px_28px_rgba(198,241,53,0.28)] transition-[transform,width,height,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={
            pill
              ? { width: pill.width, height: pill.height, transform: `translate(${pill.left}px, ${pill.top}px)`, opacity: 1 }
              : { width: 0, height: 0, opacity: 0 }
          }
        />
        {FILTERS.map((f) => (
          <button
            key={f.id}
            ref={(el) => {
              if (el) chipRefs.current.set(f.id, el);
              else chipRefs.current.delete(f.id);
            }}
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => { captureRects(); setFilter(f.id); }}
            className={`relative z-10 min-h-11 rounded-full border px-5 text-[11px] font-semibold tracking-wider transition-[color,border-color,transform] duration-300 active:scale-[.97] motion-reduce:transition-none motion-reduce:active:scale-100 ${
              filter === f.id
                ? "border-transparent text-[#0B0C0A]"
                : "hairline text-silver-300 hover:border-[#C6F135]/70 hover:text-[#C6F135]"
            }`}
          >
            {f.label}
          </button>
        ))}
        <span className="ml-auto flex basis-full items-center gap-2.5 text-[10px] font-semibold tracking-[0.18em] text-silver-300 sm:basis-auto sm:text-[11px] sm:tracking-[0.22em]">
          <ShowingEyebrow shown={rows.length} total={10} noun="PROJECTS" />
        </span>
      </div>
      <div
        ref={gridRef}
        data-cards-grid
        data-cards-count={rows.length}
        className="mt-6 grid gap-6 sm:grid-cols-4 xl:grid-cols-6"
      >
        {rows.length === 0 && (
          <div
            data-empty-filter
            role="status"
            className="flex flex-col items-center gap-5 rounded-2xl border border-dashed border-[#C6F135]/40 bg-[#141613] px-6 py-14 text-center sm:col-span-4 xl:col-span-6"
          >
            <p className="text-sm leading-relaxed text-silver-300">
              Nothing in this category — view all projects instead.
            </p>
            <button
              type="button"
              onClick={() => { captureRects(); setFilter("all"); }}
              className="group/cta inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#C6F135] px-6 text-[11px] font-semibold tracking-wider text-[#0B0C0A] transition-[background-color,transform] duration-300 hover:bg-[#D8FF5C] active:scale-[.97] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              VIEW ALL
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5 motion-reduce:transition-none"
                aria-hidden
              />
            </button>
          </div>
        )}
        {rows.map((p, i) => (
          <div key={p.id} data-flip-id={p.id} className={`h-full will-change-transform ${lastRowClass(i, rows.length)}`}>
            <Card
              p={p}
              variant={variant}
              number={numberById.get(p.id) ?? i + 1}
              total={allProjects.length}
              eager={i < 3}
              className="h-full"
              onOpen={openCard}
            />
          </div>
        ))}
      </div>
      {detail}
    </div>
  );
}
