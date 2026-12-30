"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

/** FLIP/modal geometry must settle before paint on the client only. */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
import { createPortal } from "react-dom";
import { ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, Github, LayoutGrid, MessageCircle, MousePointerClick, Orbit, X } from "lucide-react";
import { allProjects, projectDetails, type CardProject } from "@/content/projects";
import TechLogo from "@/components/TechLogo";
import { ProjectPreview } from "@/components/ProjectPreview";
import { usePortfolioStore } from "@/lib/store";

/**
 * Recruiter: every project as a proper card, all 10 visible by default.
 * Client: 4 featured builds (Mauli Interior first and biggest, then ANVIX,
 * Doctor Portfolio, SkillGrid), the rest under an expandable "More builds" grid —
 * all 10 shown, Doctor Portfolio included with its PRIVATE · CONCEPT badge.
 * Tap a card -> detail sheet (bottom-sheet on mobile, modal on desktop).
 * The RESULT proof bar is always visible on every card (never hover-only).
 * PROBLEM over the screenshot: hover/focus on desktop, but ALWAYS visible
 * on phones for the client featured cards (touch has no hover to reveal it).
 * Client: RING primary (all 10, Mauli first), grid the secondary
 * toggle — this file owns the ONE RING | GRID toggle; ProjectRing
 * below has no second heading/toggle; the two coordinate over
 * WORK_VIEW_EVENT and cards FLIP between views.
 * Recruiter (ring restored 2026-12-30, Swapnil): RING primary like
 * client (ANVIX first), grid secondary — ANVIX + SkillGrid big first,
 * the next five as normal cards, Doctor / VisionSwipe / Smart Cinema
 * in a small "also built" row.
 * 3D tilt + chrome shine on hover (fine pointers only, reduced-motion safe)
 * guides the eye to the tap target; it never blocks the tap.
 */

/** Client featured order — Mauli Interior first; all 10 shown in client mode. */
/* Mauli first (real business), then client-relevant: AI product, client
   work, live web app. Hackathon builds sit under More builds. */
const CLIENT_FEATURED_IDS = ["mauli", "anvix", "doctor", "skillgrid"];
/** Same WhatsApp number as Nav/Hero/ClientPlan — client modal CTA. */
const WHATSAPP_URL =
  "https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20saw%20your%20portfolio%20and%20want%20a%20website%20like%20this.";
/** Client copy never shows test counts or early user counts (recruiter
 *  detail, not a client result) — and ANVIX gets a real result line,
 *  not a bare "Live" once its test count is stripped. */
export const clientResult = (p: CardProject) =>
  p.id === "anvix"
    ? "Live AI assistant — suggestions and assistants adapt to each user."
    : p.result
        .replace(/\s*·\s*[\d,]+ tests passing/i, "")
        .replace(/,\s*[\d,]+ tests passing/i, "")
        .replace(/\s*·\s*~[\d,]+ external users/i, "");
/** Same rule for the detail sheet's Built line in client mode. */
const clientBuilt = (built: string) =>
  built.replace(/\s*~[\d,]+ external users so far\./i, "");

/**
 * Canonical project order + numbering per audience — the ONE numbering
 * every surface shares: grid card badge, ring card/chips/ACTIVE line and
 * the detail sheet counter all read position in this list, so a project
 * is "03 / 10" everywhere (the sheet's prev/next still cycles whatever
 * filtered set is on screen, but its counter never renumbers).
 * Recruiter: recruiterRank order. Client: featured 4 first, then the
 * rest by clientRank — exactly the client grid's visual order.
 */
export function orderedProjects(mode: "recruiter" | "client"): CardProject[] {
  if (mode === "recruiter")
    return [...allProjects].sort((a, b) => a.recruiterRank - b.recruiterRank);
  const featured = CLIENT_FEATURED_IDS.map((id) =>
    allProjects.find((p) => p.id === id),
  ).filter((p): p is CardProject => Boolean(p));
  const more = allProjects
    .filter((p) => !CLIENT_FEATURED_IDS.includes(p.id))
    .sort((a, b) => a.clientRank - b.clientRank);
  return [...featured, ...more];
}

/* ---- The ONE RING | GRID toggle (here; ring cards in ProjectRing) ---- */
export type WorkView = "grid" | "ring";
/** Document-coordinate rect, so FLIP deltas survive the scroll jump
    between the grid section and the ring section. */
export type FlipRect = { left: number; top: number; width: number; height: number };
export const WORK_VIEW_EVENT = "portfolio:work-view";
export type WorkViewDetail = {
  view: WorkView;
  /** Outgoing cards' rects by project id — incoming cards FLIP from them. */
  rects: Record<string, FlipRect>;
  source: "cards" | "ring";
  /** Scroll the incoming view into place (false when the user is already
      looking at the toggle that switched). */
  scroll?: boolean;
  /** Ring asked to replay the full grid -> ring morph. */
  replay?: boolean;
};

export function captureFlipRects(
  root: ParentNode | null,
  selector: string,
  attr: string,
): Record<string, FlipRect> {
  const rects: Record<string, FlipRect> = {};
  if (!root) return rects;
  root.querySelectorAll<HTMLElement>(selector).forEach((el) => {
    const id = el.getAttribute(attr);
    if (!id) return;
    const r = el.getBoundingClientRect();
    if (r.width > 0)
      rects[id] = {
        left: r.left + window.scrollX,
        top: r.top + window.scrollY,
        width: r.width,
        height: r.height,
      };
  });
  return rects;
}

/**
 * FLIP-ish entrance: start the incoming card offset/scaled toward where
 * its outgoing twin sat, then settle to identity. Travel is capped —
 * grid and ring live in different sections, so an uncapped delta would
 * fling cards in from off-screen; capped, it reads as one morph.
 * WAAPI only: inline transforms (ring placement, card tilt) are the
 * animation's end state, never overwritten.
 */
export function playFlip(el: HTMLElement, from: FlipRect | undefined, delay: number) {
  if (prefersReducedMotion()) return;
  const r = el.getBoundingClientRect();
  if (r.width === 0) return;
  const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));
  // No outgoing twin (filtered grid): still enter visibly from below-centre
  // instead of popping into the ring.
  let dx = from
    ? from.left + from.width / 2 - (r.left + window.scrollX + r.width / 2)
    : clamp(window.innerWidth / 2 - (r.left + r.width / 2), 240);
  let dy = from
    ? from.top + from.height / 2 - (r.top + window.scrollY + r.height / 2)
    : 240;
  const mag = Math.hypot(dx, dy);
  if (mag > 240) { dx = (dx / mag) * 240; dy = (dy / mag) * 240; }
  const scale = from ? Math.max(0.72, Math.min(1.12, from.width / r.width)) : 0.72;
  const computed = getComputedStyle(el).transform;
  const end = computed && computed !== "none" ? computed : "translate(0px, 0px) scale(1)";
  const endOpacity = getComputedStyle(el).opacity;
  el.getAnimations().forEach((a) => {
    if (a.id === "work-flip") a.cancel();
  });
  const tilt = dx < 0 ? 4 : -4;
  const anim = el.animate(
    [
      {
        transform: `translate(${dx}px, ${dy}px) rotate(${tilt}deg) scale(${scale}) ${end}`,
        opacity: 0.12,
        filter: "brightness(1.7) drop-shadow(0 0 22px rgba(198,241,53,0.75))",
        offset: 0,
      },
      {
        // Arc apex: card lifts above the straight line, straightens and
        // glows — this is the beat that makes the morph readable.
        transform: `translate(${dx * 0.38}px, ${dy * 0.38 - 48}px) rotate(${-tilt * 0.45}deg) scale(1.07) ${end}`,
        opacity: 1,
        filter: "brightness(1.35) drop-shadow(0 18px 34px rgba(198,241,53,0.45))",
        offset: 0.48,
      },
      {
        transform: `translate(0px, -14px) rotate(0deg) scale(1.025) ${end}`,
        opacity: 1,
        filter: "brightness(1.15) drop-shadow(0 0 16px rgba(198,241,53,0.35))",
        offset: 0.82,
      },
      { transform: end, opacity: endOpacity, filter: "brightness(1)", offset: 1 },
    ],
    {
      duration: 680,
      delay,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "backwards",
    },
  );
  anim.id = "work-flip";
}

/** Segmented RING | GRID control — rendered once, here only. */
export function WorkViewToggle({
  view,
  onChange,
}: {
  view: WorkView;
  onChange: (view: WorkView) => void;
}) {
  const options: { id: WorkView; label: string; Icon: typeof LayoutGrid }[] = [
    { id: "ring", label: "RING", Icon: Orbit },
    { id: "grid", label: "GRID", Icon: LayoutGrid },
  ];
  return (
    <div
      role="group"
      aria-label="Project view: ring or grid"
      data-work-view-toggle
      className="inline-flex shrink-0 items-center gap-1 rounded-full border hairline bg-[#0B0C0A]/70 p-1"
    >
      {options.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={view === id}
          data-work-view-option={id}
          onClick={() => onChange(id)}
          className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[11px] font-semibold tracking-wider transition-[background-color,color,transform] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.97] motion-reduce:transition-none motion-reduce:active:scale-100 ${
            view === id
              ? "bg-[#C6F135] text-[#0B0C0A] shadow-[0_10px_28px_rgba(198,241,53,0.28)]"
              : "text-silver-300 hover:text-[#C6F135]"
          }`}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden /> {label}
        </button>
      ))}
    </div>
  );
}

type Filter = "all" | "flagship" | "hackathon" | "products" | "experiments";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "ALL (10)" },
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
      <span aria-hidden className="eyebrow-rule" />
      <span className="whitespace-nowrap sm:hidden">
        SHOWING <span className="eyebrow-chapter">{shown}/{total}</span> · TAP A CARD
      </span>
      <span className="hidden whitespace-nowrap sm:inline">
        SHOWING <span className="eyebrow-chapter">{shown}</span> OF {total} {noun} · TAP A CARD FOR DETAILS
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

/**
 * Desktop-only fill for the ANVIX featured card. At xl it sits beside
 * Mauli (span 4 vs span 2), so the row stretches ANVIX well past its
 * own content (~350px on a wide desktop) and the mt-auto proof bar
 * left that stretch as a black void. The card's real architecture
 * flow (same data as the detail sheet diagram — no invented metrics)
 * fills it instead: compact at its minimum so it never stretches the
 * row itself at narrow xl widths, flex-1 + justify-between spreads
 * the nodes over whatever stretch wider screens give. Below xl there is no
 * stretch (Mauli takes its own row), so it stays hidden there.
 */
function FeaturedArchitectureFill({ p }: { p: CardProject }) {
  return (
    <div className="mt-4 hidden flex-1 flex-col rounded-xl border hairline bg-[#0B0C0A]/60 px-4 py-3 [transform:translateZ(28px)] xl:flex">
      <p className="flex items-baseline justify-between gap-3">
        <span className="lockup-label font-semibold text-silver-300">
          HOW IT WORKS
        </span>
        {p.liveLabel && (
          <span className="truncate font-mono text-[10px] text-silver-300">{p.liveLabel}</span>
        )}
      </p>
      <ol className="relative mt-2.5 flex flex-1 flex-col justify-between gap-1">
        {/* Connector line behind the node dots, top node to bottom node. */}
        <span
          aria-hidden
          className="absolute bottom-2 left-[5px] top-2 w-px bg-gradient-to-b from-[#C6F135]/50 via-[#C6F135]/25 to-[#C6F135]"
        />
        {p.architecture.map((node, i) => (
          <li key={node.label} className="relative flex items-start gap-3">
            <span
              aria-hidden
              className={`mt-0.5 h-[11px] w-[11px] shrink-0 rounded-full border-2 ${
                i === p.architecture.length - 1
                  ? "border-[#C6F135] bg-[#C6F135]"
                  : "border-[#C6F135]/70 bg-[#0B0C0A]"
              }`}
            />
            <span className="min-w-0">
              <span className="block text-xs font-semibold leading-tight text-silver-100">
                {node.label}
              </span>
              <span className="block text-[10px] leading-[1.3] text-silver-300">{node.detail}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Card({
  p,
  variant,
  number,
  total,
  featured = false,
  className = "",
  onOpen,
}: {
  p: CardProject;
  variant: "recruiter" | "client";
  /** Stable position in the set shown for this variant, so the count is obvious. */
  number: number;
  total: number;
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
      /* NOT role="button": the card contains real links (live/GitHub),
         and a link inside a button is invalid + breaks screen readers.
         Mouse/tap anywhere opens via onClick; keyboard/AT use the real
         DETAILS button below. tabIndex -1 only so marquee/toolbox
         shortcuts can focus-flash the card programmatically. */
      tabIndex={-1}
      className={`group relative flex scroll-mb-28 cursor-pointer flex-col rounded-2xl border hairline bg-[#141613] transition-[border-color,box-shadow] duration-500 [transform-style:preserve-3d] will-change-transform hover:z-30 hover:border-[#C6F135] hover:shadow-[0_24px_60px_rgba(0,0,0,0.55),0_0_0_1px_rgba(198,241,53,0.35)] focus-within:z-30 focus-within:border-[#C6F135] focus:outline-none ${featured ? "border-[#C6F135]/60" : ""} ${className}`}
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
            loading="lazy"
            decoding="async"
            fetchPriority="low"
            className="h-full w-full origin-top object-cover object-top grayscale-[0.35] transition duration-700 ease-out group-hover:scale-[1.09] group-hover:grayscale-0 group-focus-within:scale-[1.09] group-focus-within:grayscale-0 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <ProjectPreview id={p.id} name={p.name} decorative />
        )}
        {/* PROBLEM over the screenshot. Desktop: slide-up on hover/
            focus-within. Featured (client) cards below md: always
            visible — phones have no hover, so hover-only would hide it
            entirely. pb-12 reserves the bottom strip for the numbering
            + FEATURED badges (z-20) so they never cover the text.
            The RESULT is never hover-only either: proof bar below. */}
        {detail && (
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#0B0C0A]/95 via-[#0B0C0A]/85 to-transparent px-4 pb-12 pt-12 transition duration-500 ease-out motion-reduce:transition-none md:pb-11 md:pt-10 ${
              featured
                ? "translate-y-0 opacity-100 md:translate-y-[105%] md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100"
                : "translate-y-[105%] opacity-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100"
            }`}
          >
            <p className="line-clamp-2 text-[11px] leading-snug text-silver-300">
              <span className="font-semibold tracking-[0.18em] text-[#C6F135]">PROBLEM </span>
              {detail.problem}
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
      {/* max-w reserves room for the status badge opposite: Smart Cinema's
          "COLLEGE CEPL" is ~330px at this size,
          wider than the card, so it used to run under the CONCEPT badge
          and read as cut off. Capped, it wraps to two lines instead. */}
      <span className="absolute left-6 top-6 z-20 max-w-[calc(100%-9.25rem)] rounded-full border border-[#C6F135]/70 bg-[#0B0C0A]/85 px-3 py-1 text-[10px] font-semibold leading-snug tracking-[0.18em] text-[#C6F135] shadow-[0_10px_24px_rgba(0,0,0,0.5)] [transform:translateZ(68px)]">
        {p.groupLabel.toUpperCase()}
      </span>
      <span className="absolute right-6 top-6 z-20 flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#C6F135]/40 bg-[#0B0C0A]/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-silver-100 shadow-[0_10px_24px_rgba(0,0,0,0.5)] [transform:translateZ(68px)]">
        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6F135]" /> {p.badge.toUpperCase()}
      </span>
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
        {featured && p.id === "anvix" && <FeaturedArchitectureFill p={p} />}
        {/* Proof bar — ALWAYS visible (touch has no hover): the one true
            result line, bottom-aligned across the row via mt-auto so
            proof + CTAs line up card to card. */}
        <div className="mt-auto pt-5 [transform:translateZ(34px)]">
          <p
            data-proof-bar
            className="flex items-start gap-2.5 rounded-xl border border-[#C6F135]/40 bg-[#0B0C0A]/70 px-3.5 py-3"
          >
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
            <span className="text-[13px] leading-snug text-silver-100">
              <span className="font-semibold tracking-[0.16em] text-[#C6F135]">RESULT </span>
              {variant === "client" ? clientResult(p) : p.result}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-4 [transform:translateZ(48px)]">
          {/* The card's real keyboard/AT control. Opens from the whole
              card's rect so the sheet morphs out of the card, not the pill. */}
          <button
            type="button"
            data-card-details
            aria-label={`View details: ${p.name}`}
            onClick={(e) => {
              e.stopPropagation();
              open(
                e.currentTarget.closest<HTMLElement>("[data-project-card]") ??
                  e.currentTarget,
              );
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#C6F135] px-5 text-[11px] font-semibold tracking-wider text-[#0B0C0A] transition-[background-color,transform] duration-300 hover:bg-[#D8FF5C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141613] active:scale-[.97] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <MousePointerClick className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden /> DETAILS
          </button>
          {p.liveUrl && (
            <a
              href={p.liveUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="group/cta inline-flex min-h-11 items-center gap-1.5 rounded-full border hairline px-5 text-[11px] font-semibold tracking-wider transition-[border-color,color,transform] duration-300 hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none"
            >
              {p.badge === "Live" ? "LIVE SITE" : "OPEN DEMO"} <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5 motion-reduce:transition-none" aria-hidden />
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

/** Recruiter "also built" row (P1): the three weakest builds stay
 *  visible and tappable, but at a fraction of a full card's height —
 *  ANVIX/SkillGrid carry the section. Same detail sheet on tap. */
function CompactCard({
  p,
  number,
  total,
  onOpen,
}: {
  p: CardProject;
  number: number;
  total: number;
  onOpen: (p: CardProject, from: DOMRect) => void;
}) {
  const open = (el: HTMLElement) => onOpen(p, el.getBoundingClientRect());
  return (
    <article
      data-project-card={p.id}
      data-compact-card={p.id}
      data-cursor="view"
      data-card-number={number}
      onClick={(e) => open(e.currentTarget)}
      tabIndex={-1}
      className="group relative flex h-full cursor-pointer gap-4 rounded-2xl border hairline bg-[#141613] p-4 transition-[border-color,box-shadow] duration-500 hover:border-[#C6F135] hover:shadow-[0_18px_44px_rgba(0,0,0,0.5)] focus-within:border-[#C6F135] focus:outline-none sm:p-5"
    >
      <span
        aria-hidden
        className="display flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#C6F135]/40 bg-[#0B0C0A] text-lg font-semibold text-[#C6F135]"
      >
        {p.monogram}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold tracking-[0.18em] text-silver-300">
          <span className="font-mono eyebrow-chapter">
            {String(number).padStart(2, "0")} / {total}
          </span>
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#7d838d]" />
          {p.badge.toUpperCase()}
        </p>
        <h3 className="card-title display mt-1.5 text-xl font-semibold uppercase leading-none text-silver-100 transition-colors duration-300 group-hover:text-[#D8FF5C]">
          {p.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-silver-300">{p.oneLiner}</p>
        <p className="mt-2 text-[12px] leading-snug text-silver-100">
          <span className="font-semibold tracking-[0.14em] text-silver-300">RESULT </span>
          {p.result}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-card-details
            aria-label={`View details: ${p.name}`}
            onClick={(e) => {
              e.stopPropagation();
              open(e.currentTarget.closest<HTMLElement>("[data-project-card]") ?? e.currentTarget);
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#C6F135]/60 px-4 text-[11px] font-semibold tracking-wider text-[#C6F135] transition-[background-color,color,transform] duration-300 hover:bg-[#C6F135] hover:text-[#0B0C0A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.97] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <MousePointerClick className="h-3.5 w-3.5" aria-hidden /> DETAILS
          </button>
          {p.githubUrl && (
            <a
              href={p.githubUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border hairline px-4 text-[11px] font-semibold tracking-wider transition-[border-color,color,transform] duration-300 hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none"
            >
              <Github className="h-3.5 w-3.5" aria-hidden /> GITHUB
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

type ArchNode = { label: string; sub?: string };

/** Architecture comes from the card data (architecture field) — one copy only. */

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
    fromData ?? [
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
          ? "Architecture."
          : "Simplified flow."}
      </figcaption>
    </figure>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <h4 className="flex items-center gap-3.5 lockup-label font-semibold text-silver-300">
      <span aria-hidden className="eyebrow-rule" />
      {children}
    </h4>
  );
}

export function DetailSheet({
  p: initialProject,
  from,
  onClose,
  variant,
  navList,
  onNavigate,
}: {
  p: CardProject;
  /** Rect of the tapped card — the sheet expands out of it (FLIP). */
  from: DOMRect | null;
  onClose: () => void;
  /** Client = simple sheet (result, live demo, WhatsApp); recruiter = full.
      Omitted (project ring) falls back to the current audience mode. */
  variant?: "recruiter" | "client";
  /** Ordered projects prev/next cycles through — the grid passes its
      currently visible/filtered set. Omitted (project ring): all projects
      in the current mode's rank order, matching the ring's own order. */
  navList?: CardProject[];
  /** Controlled navigation: the grid keeps `selected` in sync. Omitted
      (project ring): the sheet tracks the current project itself. */
  onNavigate?: (p: CardProject) => void;
}) {
  const mode = usePortfolioStore((s) => s.mode);
  const isClient = (variant ?? mode) === "client";
  const [internalProject, setInternalProject] = useState<CardProject | null>(null);
  const p = onNavigate ? initialProject : (internalProject ?? initialProject);
  /* Canonical numbering (same as card badge / ring): the counter shows
     this project's stable number, even when prev/next cycles a filtered
     subset. navPos below is only for cycling that subset. */
  const canonical = useMemo(
    () => orderedProjects(isClient ? "client" : "recruiter"),
    [isClient],
  );
  const canonicalIndex = Math.max(
    0,
    canonical.findIndex((item) => item.id === p.id),
  );
  const navProjects = useMemo(() => {
    const list = navList && navList.length > 0 ? navList : canonical;
    // The open project is always cyclable, even if a caller passes a
    // list that somehow excludes it.
    return list.some((item) => item.id === p.id) ? list : [p, ...list];
  }, [navList, canonical, p]);
  const navTotal = navProjects.length;
  const navIndex = Math.max(
    0,
    navProjects.findIndex((item) => item.id === p.id),
  );
  const prevProject = navTotal > 1 ? navProjects[(navIndex - 1 + navTotal) % navTotal] : null;
  const nextProject = navTotal > 1 ? navProjects[(navIndex + 1) % navTotal] : null;
  const [navPhase, setNavPhase] = useState<{ dir: 1 | -1; stage: "out" | "inFrom" | "in" } | null>(
    null,
  );
  const navTimers = useRef<number[]>([]);
  const navBusy = useRef(false);
  const navigateRef = useRef<((dir: 1 | -1) => void) | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number; t: number } | null>(null);
  const suppressClickUntil = useRef(0);
  const currentIdRef = useRef(p.id);
  useEffect(() => {
    currentIdRef.current = p.id;
  }, [p.id]);
  // Preload neighbour screenshots so a prev/next swap never flashes blank.
  useEffect(() => {
    if (navTotal < 2) return;
    [prevProject, nextProject].forEach((item) => {
      if (item?.image) {
        const img = new Image();
        img.src = item.image;
      }
    });
    // prev/next are derived from navIndex + navProjects.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navIndex, navProjects, navTotal]);
  useEffect(
    () => () => {
      navTimers.current.forEach((id) => window.clearTimeout(id));
    },
    [],
  );
  const detail = projectDetails[p.id];
  const shotRef = useRef<HTMLImageElement>(null);
  /* Screenshot pan: slow Ken-Burns drift down the screenshot on open and
     on every prev/next swap, so the modal shows more than the hero crop
     of the site. One pass, then it rests (fill forwards); hovering the
     screenshot pauses it. Reduced motion: static screenshot. The start
     scale also continues the card->modal morph (card image is zoomed on
     hover, modal image settles from a similar zoom). */
  useEffect(() => {
    const img = shotRef.current;
    if (!img || prefersReducedMotion()) return;
    const anim = img.animate(
      [
        { transform: "scale(1.14) translateY(2.5%)" },
        { transform: "scale(1.08) translateY(-3.5%)" },
      ],
      { duration: 8000, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" },
    );
    anim.id = "shot-pan";
    return () => anim.cancel();
  }, [p.id]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const [isClosing, setIsClosing] = useState(false);

  // Prev/next: slide the scroll content out toward the travel direction,
  // swap the project (scroll back to top), slide the new content in from
  // the opposite side. Header/footer stay put. Reduced motion: instant
  // swap, no transform. Wraps around at both ends of the visible set.
  const navigate = (dir: 1 | -1) => {
    if (closing.current || navBusy.current || navTotal < 2) return;
    const next = navProjects[(navIndex + dir + navTotal) % navTotal];
    if (!next || next.id === p.id) return;
    const swap = () => {
      if (onNavigate) onNavigate(next);
      else setInternalProject(next);
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
    };
    if (prefersReducedMotion()) {
      swap();
      return;
    }
    navBusy.current = true;
    setNavPhase({ dir, stage: "out" });
    const later = (fn: () => void, ms: number) => {
      navTimers.current.push(window.setTimeout(fn, ms));
    };
    later(() => {
      if (closing.current) {
        navBusy.current = false;
        setNavPhase(null);
        return;
      }
      swap();
      setNavPhase({ dir, stage: "inFrom" });
      // Double rAF: the offset start state must paint before transitioning.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (closing.current) return;
          setNavPhase({ dir, stage: "in" });
          later(() => {
            setNavPhase(null);
            navBusy.current = false;
          }, 300);
        }),
      );
    }, 180);
  };
  useEffect(() => {
    navigateRef.current = navigate;
  });
  const navContentStyle = !navPhase
    ? undefined
    : navPhase.stage === "out"
      ? {
          transform: `translateX(${-navPhase.dir * 24}px)`,
          opacity: 0,
          transition: "transform 0.18s ease-in, opacity 0.18s ease-in",
          willChange: "transform, opacity",
        }
      : navPhase.stage === "inFrom"
        ? {
            transform: `translateX(${navPhase.dir * 24}px)`,
            opacity: 0,
            transition: "none",
            willChange: "transform, opacity",
          }
        : {
            transform: "translateX(0)",
            opacity: 1,
            transition: "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease",
            willChange: "transform, opacity",
          };
  const isDemo = p.badge !== "Live";
  const liveLabel = isDemo ? "OPEN DEMO" : "OPEN LIVE SITE";
  const liveDisplay = p.liveUrl ? p.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "") : null;
  const whatsappCta = (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noreferrer"
      className="group/cta inline-flex min-h-12 items-center gap-2 rounded-full border border-[#C6F135]/70 px-7 text-xs font-semibold tracking-wider text-[#C6F135] transition-[background-color,color,transform] duration-300 hover:bg-[#C6F135] hover:text-[#0B0C0A] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none"
    >
      <MessageCircle className="h-4 w-4" aria-hidden /> WHATSAPP QUOTE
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
    // A pending prev/next swap must never land mid-exit.
    navTimers.current.forEach((id) => window.clearTimeout(id));
    navTimers.current = [];
    navBusy.current = false;
    setNavPhase(null);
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
    // After prev/next, shrink into the CURRENT project's card when it is
    // on screen; otherwise fall back to the originally tapped card rect.
    const cardRect = document
      .querySelector<HTMLElement>(`[data-project-card="${p.id}"]`)
      ?.getBoundingClientRect();
    const target =
      cardRect && cardRect.width > 0 && cardRect.bottom > 0 && cardRect.top < window.innerHeight
        ? cardRect
        : from;
    if (target) {
      // Reverse of the expand: shrink back into the card.
      const to = panel.getBoundingClientRect();
      const dx = target.left + target.width / 2 - (to.left + to.width / 2);
      const dy = target.top + target.height / 2 - (to.top + to.height / 2);
      panel.style.transform = `translate(${dx}px, ${dy}px) scale(${Math.max(target.width / to.width, 0.2)}, ${Math.max(target.height / to.height, 0.2)})`;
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
      if (
        (e.key === "ArrowLeft" || e.key === "ArrowRight") &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        e.preventDefault();
        navigateRef.current?.(e.key === "ArrowRight" ? 1 : -1);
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
      // Focus returns to the card of the project last viewed (prev/next
      // may have moved past the tapped card), else the tapped element.
      // Focus returns to the DETAILS button of the project last viewed
      // (the card itself is no longer a tab stop — links live inside it).
      const detailsBtn = document.querySelector<HTMLElement>(
        `[data-project-card="${currentIdRef.current}"] [data-card-details]`,
      );
      if (detailsBtn && detailsBtn.getClientRects().length > 0)
        detailsBtn.focus({ preventScroll: true });
      else if (previouslyFocused && previouslyFocused.getClientRects().length > 0)
        previouslyFocused.focus({ preventScroll: true });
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
        onClickCapture={(e) => {
          // The click trailing a swipe must not fire the CTA under it.
          if (Date.now() < suppressClickUntil.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        onTouchStart={(e) => {
          if (e.touches.length !== 1) {
            touchStart.current = null;
            return;
          }
          const t = e.touches[0];
          touchStart.current = { x: t.clientX, y: t.clientY, t: Date.now() };
        }}
        onTouchEnd={(e) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start || e.changedTouches.length !== 1) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - start.x;
          const dy = t.clientY - start.y;
          // Horizontal-dominant swipe only — vertical drags stay scrolling
          // (the scroll region is touch-action: pan-y).
          if (
            Date.now() - start.t < 700 &&
            Math.abs(dx) > 56 &&
            Math.abs(dx) > Math.abs(dy) * 1.6
          ) {
            suppressClickUntil.current = Date.now() + 400;
            navigate(dx < 0 ? 1 : -1);
          }
        }}
        onTouchCancel={() => {
          touchStart.current = null;
        }}
      >
        {/* Always-visible bar: name, live link, scroll hint, close. */}
        <div className="flex shrink-0 items-center gap-3 border-b hairline bg-[#141613] px-4 py-3 sm:px-6">
          <span className="hidden shrink-0 rounded-full border border-[#C6F135]/70 bg-[#0B0C0A]/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#C6F135] sm:inline-block">
            {p.groupLabel.toUpperCase()}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold uppercase tracking-wider text-silver-100">
            {p.name}
          </span>
          <span aria-hidden className="hidden shrink-0 font-mono text-[10px] font-semibold tracking-[0.2em] text-silver-300 min-[420px]:inline">
            <span className="text-[#C6F135]">{String(canonicalIndex + 1).padStart(2, "0")}</span>
            {" / "}
            {String(canonical.length).padStart(2, "0")}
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
          ref={scrollRef}
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          data-modal-scroll
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-gutter:stable] [touch-action:pan-y] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#C6F135]/60 [&::-webkit-scrollbar-track]:bg-[#101110] [&::-webkit-scrollbar]:w-2"
          style={{ scrollbarColor: "rgba(198,241,53,0.6) #101110", scrollbarWidth: "thin" }}
        >
          {/* Prev/next slide wrapper: only the content moves, the header
              and footer bars stay fixed. Transform exists only mid-swap. */}
          <div style={navContentStyle}>
          <div
            className="relative aspect-[16/9] overflow-hidden border-b hairline"
            onPointerEnter={() =>
              shotRef.current?.getAnimations().forEach((a) => a.pause())
            }
            onPointerLeave={() =>
              shotRef.current?.getAnimations().forEach((a) => a.play())
            }
          >
            {p.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={shotRef}
                src={p.image}
                alt={`${p.name} website screenshot`}
                draggable={false}
                className="h-full w-full select-none object-cover object-top will-change-transform"
              />
            ) : (
              <ProjectPreview id={p.id} name={p.name} />
            )}
            <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full border border-[#C6F135]/40 bg-[#0B0C0A]/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-silver-100">
              <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6F135]" />
              {p.badge.toUpperCase()}
            </span>
          </div>

          <div className="p-6 md:p-9">
            <h3 className="card-title display text-4xl font-semibold uppercase leading-none md:text-5xl">
              {p.name}
              <span aria-hidden className="mt-3 block h-1 w-14 rounded-full bg-[#C6F135]" />
            </h3>
            <p className="mt-3 text-base leading-relaxed text-silver-300">{p.oneLiner}</p>

            {/* Proof bar — same always-visible result line as the card,
                first thing under the one-liner in both modes. */}
            <p
              data-proof-bar
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#C6F135]/40 bg-[#0B0C0A]/70 px-4 py-3.5"
            >
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span className="text-[15px] leading-snug text-silver-100">
                <span className="font-semibold tracking-[0.16em] text-[#C6F135]">RESULT </span>
                {isClient ? clientResult(p) : p.result}
              </span>
            </p>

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

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div>
                <SectionTitle>PROBLEM</SectionTitle>
                <p className="mt-2 text-sm leading-relaxed text-silver-300">{detail?.problem}</p>
              </div>
              <div>
                <SectionTitle>BUILT</SectionTitle>
                <p className="mt-2 text-sm leading-relaxed text-silver-300">{isClient && detail ? clientBuilt(detail.built) : detail?.built}</p>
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
              <SectionTitle>FEATURES</SectionTitle>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2 text-sm leading-relaxed text-silver-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden /> {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Client version of the recruiter STACK + ROLE below: plain
                "Built with" chips (the same 2–3 stack names, no stackWhy
                jargon) and one short role line, in the same spot. */}
            {isClient && (
            <div className="mt-8">
              <SectionTitle>BUILT WITH</SectionTitle>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={`${p.name} built with`}>
                {p.stack.map((s) => (
                  <li
                    key={s}
                    className="inline-flex items-center gap-2 rounded-full border border-[#C6F135]/30 px-3 py-1.5 text-[10px] font-medium tracking-[0.14em] text-silver-300"
                  >
                    <TechLogo name={s} className="h-4 w-4" /> {s.toUpperCase()}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm leading-relaxed text-silver-300">
                <span className="font-semibold text-silver-100">My role: </span>
                {p.role}
              </p>
            </div>
            )}

            {!isClient && (
            <>
            <div className="mt-8">
              <SectionTitle>ARCHITECTURE</SectionTitle>
              <ArchitectureDiagram p={p} />
            </div>

            <div className="mt-8">
              <SectionTitle>STACK</SectionTitle>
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

            <div className="mt-8">
              <SectionTitle>ROLE</SectionTitle>
              <p className="mt-2 text-sm leading-relaxed text-silver-300">{p.role}</p>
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

        {/* Prev/next bar: always visible, thumb-reachable on mobile,
            never crowds the header. Cycles the visible/filtered set. */}
        {navTotal > 1 && (
          <div className="flex shrink-0 items-center justify-between gap-3 border-t hairline bg-[#141613] px-4 py-2.5 sm:px-6">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label={prevProject ? `Previous project: ${prevProject.name}` : "Previous project"}
              className="group/nav inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border hairline px-4 text-[11px] font-semibold tracking-wider text-silver-100 transition-[border-color,color,transform] duration-300 hover:border-[#C6F135] hover:text-[#C6F135] focus-visible:border-[#C6F135] focus-visible:text-[#C6F135] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none sm:px-5"
            >
              <ChevronLeft className="h-4 w-4 transition-transform duration-300 ease-out group-hover/nav:-translate-x-0.5 motion-reduce:transition-none" aria-hidden />
              PREV
            </button>
            <div className="flex min-w-0 flex-col items-center gap-1.5">
              <span aria-hidden className="font-mono text-[11px] font-semibold tracking-[0.22em] text-silver-300">
                <span className="text-[#C6F135]">{canonicalIndex + 1}</span> / {canonical.length}
              </span>
              <span aria-hidden className="h-1 w-16 overflow-hidden rounded-full bg-white/10 sm:w-24">
                <span
                  className="block h-full rounded-full bg-[#C6F135] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                  style={{ width: `${((canonicalIndex + 1) / canonical.length) * 100}%` }}
                />
              </span>
              <span className="sr-only" aria-live="polite">
                {p.name}, project {canonicalIndex + 1} of {canonical.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate(1)}
              aria-label={nextProject ? `Next project: ${nextProject.name}` : "Next project"}
              className="group/nav inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border hairline px-4 text-[11px] font-semibold tracking-wider text-silver-100 transition-[border-color,color,transform] duration-300 hover:border-[#C6F135] hover:text-[#C6F135] focus-visible:border-[#C6F135] focus-visible:text-[#C6F135] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none sm:px-5"
            >
              NEXT
              <ChevronRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover/nav:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProjectCards({ variant }: { variant: "recruiter" | "client" }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [moreOpen, setMoreOpen] = useState(false);
  /* More Builds smooth height: the grid stays mounted through the close
     animation (moreMounted) while its wrapper height animates 0 <-> full
     via WAAPI, then unmounts / releases to auto height + visible overflow
     so card hover shadows are never clipped once settled. Reduced
     motion: instant mount/unmount. Interrupting mid-close reopens from
     the current height. */
  const [moreMounted, setMoreMounted] = useState(false);
  const moreWrapRef = useRef<HTMLDivElement>(null);
  const moreAnimRef = useRef<Animation | null>(null);
  const moreEnteringRef = useRef(false);
  const toggleMore = () => {
    if (moreOpen) {
      setMoreOpen(false);
    } else {
      if (!moreMounted) moreEnteringRef.current = true;
      setMoreMounted(true);
      setMoreOpen(true);
    }
  };
  useIsoLayoutEffect(() => {
    const el = moreWrapRef.current;
    if (!moreMounted || !el) return;
    const entering = moreEnteringRef.current;
    moreEnteringRef.current = false;
    if (prefersReducedMotion()) {
      moreAnimRef.current?.cancel();
      moreAnimRef.current = null;
      el.style.height = "";
      el.style.overflow = "";
      el.style.opacity = "";
      if (!moreOpen) setMoreMounted(false);
      return;
    }
    /* Measure BEFORE cancelling a running animation: cancel reverts
       height to the inline start value, losing the current position
       when a close is interrupted by a reopen (and vice versa). A fresh
       mount measures full height, so entering starts from 0. */
    const from = entering ? 0 : el.offsetHeight;
    const fromOpacity = entering
      ? 0
      : Number.parseFloat(getComputedStyle(el).opacity) || 0;
    moreAnimRef.current?.cancel();
    moreAnimRef.current = null;
    const to = moreOpen ? el.scrollHeight : 0;
    if (from === to) {
      if (!moreOpen) setMoreMounted(false);
      return;
    }
    el.style.height = `${from}px`;
    el.style.overflow = "hidden";
    const anim = el.animate(
      [
        { height: `${from}px`, opacity: fromOpacity },
        { height: `${to}px`, opacity: moreOpen ? 1 : 0 },
      ],
      { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    moreAnimRef.current = anim;
    anim.onfinish = () => {
      moreAnimRef.current = null;
      el.style.height = "";
      el.style.overflow = "";
      el.style.opacity = "";
      if (!moreOpen) setMoreMounted(false);
    };
    /* No cancel in cleanup: the next run measures the live animated
       height first, then cancels (see above). */
    return () => {
      anim.onfinish = null;
    };
  }, [moreOpen, moreMounted]);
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
    // Lane F: chips only mount in grid view, so this must re-run when
    // `view` flips ring -> grid (effect below) — measuring only on
    // filter change left the lime pill unmeasured and the selected
    // ALL (10) chip ink-on-charcoal, i.e. invisible.
    const el = chipRefs.current.get(filter);
    if (!el || el.offsetWidth === 0) return;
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
  // 6 (Doctor Portfolio included, PRIVATE · CONCEPT) under "More builds".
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
  // Stable badge number per project — canonical numbering, identical in
  // grid, ring and detail sheet (see orderedProjects).
  const numberById = useMemo(
    () => new Map(orderedProjects(variant).map((p, i) => [p.id, i + 1])),
    [variant],
  );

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

  // Prev/next cycles exactly what is on screen: the recruiter filter's
  // rows, or the client featured set (all 10 once "More builds" is open).
  const visibleProjects =
    variant === "client"
      ? moreOpen
        ? [...clientFeatured, ...clientMore]
        : clientFeatured
      : rows;
  /* ---- RING | GRID toggle (the only one, both modes) ----
     Ring is primary/default; the ProjectRing section below shows until
     GRID is chosen here. Switching captures
     the outgoing cards' rects and hands them over WORK_VIEW_EVENT so
     the incoming view FLIPs each card from its twin's position. */
  /* Ring primary/default in BOTH modes (recruiter since 2026-12-30). */
  const [view, setView] = useState<WorkView>("ring");
  // Grid mount re-measure for the filter pill (Lane F ALL-chip fix):
  // layout effect runs after chips mount, rAF catches font/layout settle.
  useIsoLayoutEffect(() => {
    if (view !== "grid") return;
    measurePill();
    const raf = requestAnimationFrame(measurePill);
    return () => cancelAnimationFrame(raf);
  }, [view, measurePill]);
  const viewRef = useRef<WorkView>("ring");
  viewRef.current = view;
  const rootRef = useRef<HTMLDivElement>(null);
  const pendingViewFlip = useRef<{ rects: Record<string, FlipRect>; scroll: boolean } | null>(null);
  const switchView = useCallback((next: WorkView) => {
    if (next === viewRef.current) return;
    // H2: one symmetric 850ms FLIP both ways; no staged exit, toggle
    // stays live so reversal mid-flight captures live rects.
    const rects = next === "ring"
      ? captureFlipRects(rootRef.current, "[data-flip-id]", "data-flip-id")
      : {};
    setView(next);
    window.history.replaceState(null, "", next === "ring" ? "#work" : "#cards");
    window.dispatchEvent(
      new CustomEvent<WorkViewDetail>(WORK_VIEW_EVENT, {
        detail: { view: next, rects, source: "cards", scroll: true },
      }),
    );
  }, []);
  // Ring's own toggle (and its #cards anchor) switches back to grid.
  useEffect(() => {
    const onView = (e: Event) => {
      const detail = (e as CustomEvent<WorkViewDetail>).detail;
      if (!detail || detail.source !== "ring") return;
      if (detail.view === "grid" && viewRef.current !== "grid") {
        pendingViewFlip.current = { rects: detail.rects, scroll: detail.scroll !== false };
        setView("grid");
      }
    };
    // #work links (hero CTA, live-products stat) mean the ring: show it
    // instead of jumping to a hidden section.
    const onAnchor = (e: MouseEvent) => {
      if (viewRef.current !== "grid") return;
      const anchor = (e.target as HTMLElement).closest?.('a[href="#work"]');
      if (!anchor) return;
      e.preventDefault();
      switchView("ring");
    };
    window.addEventListener(WORK_VIEW_EVENT, onView);
    document.addEventListener("click", onAnchor);
    // Deep link / refresh on #work opens straight in ring view (the ring
    // section shows + scrolls itself; no FLIP, nothing was on screen).
    if (window.location.hash === "#cards") setView("grid");
    return () => {
      window.removeEventListener(WORK_VIEW_EVENT, onView);
      document.removeEventListener("click", onAnchor);
    };
  }, [variant, switchView]);
  // Arriving back in grid view: bring the toggle into view and FLIP each
  // card in from where its ring twin sat.
  useIsoLayoutEffect(() => {
    if (view !== "grid" || !pendingViewFlip.current) return;
    const { rects, scroll } = pendingViewFlip.current;
    pendingViewFlip.current = null;
    if (scroll) {
      rootRef.current?.scrollIntoView({
        behavior: "auto",
        block: "start",
      });
      // Focus follows the view so keyboard users land on the toggle they
      // can switch back with, not on <body> where the ring toggle was.
      rootRef.current
        ?.querySelector<HTMLElement>('[data-work-view-option="grid"]')
        ?.focus({ preventScroll: true });
    }
    gridRef.current
      ?.querySelectorAll<HTMLElement>("[data-flip-id]")
      .forEach((el, i) =>
        playFlip(el, rects[el.dataset.flipId as string], Math.min(i * 18, 162)),
      );
  }, [view]);

  /* Toolbox logo / external proof links open a project directly —
     ring view has no grid card to click (2026-12-26 audit). */
  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<{ id?: string }>).detail?.id;
      const p = allProjects.find((x) => x.id === id);
      if (!p) return;
      const from =
        rootRef.current?.getBoundingClientRect() ??
        new DOMRect(window.innerWidth / 2 - 160, window.innerHeight / 2 - 200, 320, 400);
      setSelected({ p, from });
    };
    window.addEventListener("portfolio:open-project", onOpen);
    return () => window.removeEventListener("portfolio:open-project", onOpen);
  }, []);

  const detail = selected
    ? createPortal(
        <DetailSheet
          p={selected.p}
          from={selected.from}
          variant={variant}
          navList={visibleProjects}
          onNavigate={(next) =>
            setSelected((sel) => (sel ? { ...sel, p: next } : sel))
          }
          onClose={() => setSelected(null)}
        />,
        document.body,
      )
    : null;

  if (variant === "client") {
    // Mauli spans widest; ANVIX beside it; Doctor + SkillGrid share row two.
    const featuredSpans = [
      "sm:col-span-2 xl:col-span-4",
      "xl:col-span-2",
      "xl:col-span-3",
      "sm:col-span-2 xl:col-span-3",
    ];
    return (
      // No scroll-reveal wrapper here on purpose: the cards must never sit
      // behind a GSAP opacity gate. They render visible, full stop.
      <div ref={rootRef} data-project-cards data-work-view={view} className="scroll-mt-24">
        <div className="flex flex-wrap items-center gap-3">
          <WorkViewToggle view={view} onChange={switchView} />
          <span aria-live="polite" className={`text-[10px] font-semibold tracking-[0.22em] ${"text-silver-500"}`}>
            {view === "ring" ? "RING — DRAG THROUGH ALL 10 BUILDS" : "GRID — FEATURED FIRST, MORE BELOW"}
          </span>
        </div>
        {/* Ring view: toggle row only — ring cards follow directly in
            ProjectRing (no stub text, no second toggle/heading). */}
        {view === "ring" ? null : (<>
        <p className="mt-6 flex items-center gap-2.5 text-[10px] font-semibold tracking-[0.18em] text-silver-300 sm:text-[11px] sm:tracking-[0.22em]">
          <ShowingEyebrow shown={moreOpen ? clientTotal : clientFeatured.length} total={clientTotal} noun="BUILDS" />
        </p>
        <div
          ref={gridRef}
          data-cards-grid
          data-cards-count={clientFeatured.length}
          className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-6"
        >
          {clientFeatured.map((p, i) => (
            <div key={p.id} data-flip-id={p.id} className={`h-full will-change-transform ${featuredSpans[i] ?? ""}`}>
            <Card
              key={p.id}
              p={p}
              variant={variant}
              number={numberById.get(p.id) ?? i + 1}
              total={clientTotal}
              featured
              className="h-full"
              onOpen={openCard}
            />
            </div>
          ))}
        </div>
        <button
          type="button"
          aria-expanded={moreOpen}
          aria-controls="client-more-builds"
          onClick={toggleMore}
          /* scroll-mb clears the fixed sticky CTA pill (outside this
             file) when the button is scrolled/focused into view. */
          className="mt-8 inline-flex min-h-12 scroll-mb-24 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition-[border-color,color,transform] duration-300 hover:border-[#C6F135] hover:text-[#C6F135] focus-visible:border-[#C6F135] focus-visible:text-[#C6F135] active:scale-[.97] motion-reduce:active:scale-100 motion-reduce:transition-none"
        >
          {moreOpen ? "HIDE" : `MORE BUILDS (${clientMore.length})`}
          <ChevronDown
            className={`h-4 w-4 transition duration-300 ${moreOpen ? "rotate-180 text-[#C6F135]" : ""}`}
            aria-hidden
          />
        </button>
        {moreMounted && (
          <div
            ref={moreWrapRef}
            id="client-more-builds"
            aria-hidden={!moreOpen}
            inert={!moreOpen}
            className="pt-6"
          >
          <div
            data-cards-grid
            data-cards-count={clientMore.length}
            className="grid gap-6 sm:grid-cols-4 xl:grid-cols-6"
          >
            {clientMore.map((p, i) => (
              // Staggered rise on expand (.rise is reduced-motion safe).
              // lastRowClass centres the final row (Smart Cinema ends it).
              <div key={p.id} data-flip-id={p.id} className={`rise h-full will-change-transform ${lastRowClass(i, clientMore.length)}`} style={{ animationDelay: `${i * 45}ms` }}>
                <Card
                  p={p}
                  variant={variant}
                  number={numberById.get(p.id) ?? clientFeatured.length + i + 1}
                  total={clientTotal}
                  className="h-full"
                  onOpen={openCard}
                />
              </div>
            ))}
          </div>
          </div>
        )}
        </>)}
        {detail}
      </div>
    );
  }

  /* P1 tiers (filter "all"): ANVIX + SkillGrid big, next five normal,
     Doctor/VisionSwipe/Smart Cinema compact. A filter shows its set
     as normal cards — the tiering is about the default read. */
  const recruiterFeatured = rows.filter((p) => p.id === "anvix" || p.id === "skillgrid");
  const recruiterAlsoBuilt = rows.filter((p) =>
    ["doctor", "visionswipe", "smartcinema"].includes(p.id),
  );
  const recruiterMain = rows.filter(
    (p) => !recruiterFeatured.includes(p) && !recruiterAlsoBuilt.includes(p),
  );
  const tiered = filter === "all";

  return (
    // No scroll-reveal wrapper here on purpose: the cards must never sit
    // behind a GSAP opacity gate. They render visible, full stop.
    // Recruiter ring primary (2026-12-30): toggle row only in ring
    // view — ring cards follow in ProjectRing; grid below is secondary.
    <div ref={rootRef} data-project-cards data-work-view={view} className="scroll-mt-24">
      <div className="flex flex-wrap items-center gap-3">
        <WorkViewToggle view={view} onChange={switchView} />
        <span aria-live="polite" className="text-[10px] font-semibold tracking-[0.22em] text-silver-500">
          {view === "ring" ? "RING — DRAG THROUGH ALL 10 PROJECTS" : "GRID — FEATURED FIRST, ALSO BUILT BELOW"}
        </span>
      </div>
      {view === "ring" ? null : (<>
      <div className="relative isolate mt-6 flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter project cards">
        {/* Lime pill slides to the active chip (x + y, so wrapped rows work);
            hidden until first measured so it never flashes at the origin. */}
        <span
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-0 rounded-full bg-[#C6F135] shadow-[0_10px_28px_rgba(198,241,53,0.28)] transition-[transform,width,height,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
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
                ? pill
                  ? "border-transparent text-[#0B0C0A]"
                  : "border-[#C6F135] bg-[#C6F135] text-[#0B0C0A]"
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
              No projects here.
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
        {(tiered ? recruiterFeatured : rows).map((p, i) => (
          <div
            key={p.id}
            data-flip-id={p.id}
            className={`h-full will-change-transform ${
              tiered ? "sm:col-span-2 xl:col-span-3" : lastRowClass(i, rows.length)
            }`}
          >
            <Card
              p={p}
              variant={variant}
              number={numberById.get(p.id) ?? i + 1}
              total={allProjects.length}
              featured={tiered}
              className="h-full"
              onOpen={openCard}
            />
          </div>
        ))}
        {tiered &&
          recruiterMain.map((p, i) => (
            <div key={p.id} data-flip-id={p.id} className={`h-full will-change-transform ${lastRowClass(i, recruiterMain.length)}`}>
              <Card
                p={p}
                variant={variant}
                number={numberById.get(p.id) ?? i + 1}
                total={allProjects.length}
                className="h-full"
                onOpen={openCard}
              />
            </div>
          ))}
      </div>
      {tiered && recruiterAlsoBuilt.length > 0 && (
        <>
          <p className="mt-10 flex items-center gap-2.5 text-[10px] font-semibold tracking-[0.22em] text-silver-300 sm:text-[11px]">
            <span aria-hidden className="eyebrow-rule" />
            ALSO BUILT <span className="eyebrow-chapter">/ {recruiterAlsoBuilt.length}</span>
          </p>
          <div
            data-also-built
            data-cards-count={recruiterAlsoBuilt.length}
            className="mt-4 grid gap-4 lg:grid-cols-3"
          >
            {recruiterAlsoBuilt.map((p, i) => (
              <div key={p.id} data-flip-id={p.id} className="h-full will-change-transform">
                <CompactCard
                  p={p}
                  number={numberById.get(p.id) ?? i + 1}
                  total={allProjects.length}
                  onOpen={openCard}
                />
              </div>
            ))}
          </div>
        </>
      )}
      </>)}
      {detail}
    </div>
  );
}
