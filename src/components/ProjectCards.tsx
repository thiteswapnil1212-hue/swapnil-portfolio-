"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

/** FLIP/modal geometry must settle before paint on the client only. */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
import { createPortal } from "react-dom";
import { ArrowUpRight, Check, ChevronDown, Github, MousePointerClick, X } from "lucide-react";
import { allProjects, projectDetails, type CardProject } from "@/content/projects";
import TechLogo from "@/components/TechLogo";
import { ProjectPreview } from "@/components/ProjectPreview";

/**
 * Recruiter: every project as a proper card, all 10 visible by default.
 * Client: 4 featured builds (Mauli Interior first and biggest, then ANVIX,
 * SkillGrid, CodeQuest AI), the rest under an expandable "More builds" grid;
 * the Doctor Portfolio card is not shown to clients at all.
 * Tap a card -> detail sheet (bottom-sheet on mobile, modal on desktop).
 * 3D tilt + chrome shine on hover (fine pointers only, reduced-motion safe)
 * guides the eye to the tap target; it never blocks the tap.
 */

/** Client featured order — Mauli Interior first. Doctor Portfolio excluded. */
const CLIENT_FEATURED_IDS = ["mauli", "anvix", "skillgrid", "codequest"];
const CLIENT_HIDDEN_IDS = ["doctor"];

type Filter = "all" | "flagship" | "hackathon" | "products" | "experiments";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "ALL 10 PROJECTS" },
  { id: "flagship", label: "FLAGSHIP" },
  { id: "hackathon", label: "HACKATHON" },
  { id: "products", label: "PRODUCTS" },
  { id: "experiments", label: "EXPERIMENTS" },
];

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
      <div className="relative m-3 mb-0 aspect-[16/10] overflow-hidden rounded-xl border hairline shadow-[0_18px_40px_rgba(0,0,0,0.55)] [transform:translateZ(45px)]">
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
              {p.result}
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
      {(p.badge ?? (p.liveUrl ? "LIVE" : null)) && (
        <span className="absolute right-6 top-6 z-20 flex items-center gap-1.5 rounded-full border border-[#C6F135]/40 bg-[#0B0C0A]/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-silver-100 shadow-[0_10px_24px_rgba(0,0,0,0.5)] [transform:translateZ(68px)]">
          <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6F135]" /> {(p.badge ?? "LIVE").toUpperCase()}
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
          <span className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#C6F135] px-5 text-[11px] font-semibold tracking-wider text-[#0B0C0A] transition group-hover:bg-[#D8FF5C]">
            <MousePointerClick className="h-3.5 w-3.5" aria-hidden /> VIEW DETAILS
          </span>
          {p.liveUrl && (
            <a
              href={p.liveUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border hairline px-5 text-[11px] font-semibold tracking-wider transition hover:border-[#C6F135] hover:text-[#C6F135]"
            >
              {p.badge && p.badge !== "LIVE" ? "OPEN DEMO" : "LIVE DEMO"} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          )}
          {p.githubUrl && (
            <a
              href={p.githubUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border hairline px-5 text-[11px] font-semibold tracking-wider transition hover:border-[#C6F135] hover:text-[#C6F135]"
            >
              <Github className="h-3.5 w-3.5" aria-hidden /> {(p.githubLabel ?? "GitHub").toUpperCase()}
            </a>
          )}
          {!p.liveUrl && !p.githubUrl && (
            <span className="text-[10px] font-semibold tracking-[0.2em] text-silver-300">{(p.note ?? "").toUpperCase()}</span>
          )}
        </div>
      </div>
    </article>
  );
}

function DetailSheet({
  p,
  from,
  onClose,
}: {
  p: CardProject;
  /** Rect of the tapped card — the sheet expands out of it (FLIP). */
  from: DOMRect | null;
  onClose: () => void;
}) {
  const detail = projectDetails[p.id];
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  // Expand-from-card: start the panel exactly over the tapped card
  // (translated + scaled), then play to identity in ~0.45s. Closing
  // reverses into the card. Reduced motion: plain appear/disappear.
  useIsoLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel || !from || prefersReducedMotion()) return;
    const to = panel.getBoundingClientRect();
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const sx = Math.max(from.width / to.width, 0.2);
    const sy = Math.max(from.height / to.height, 0.2);
    panel.style.transformOrigin = "center";
    panel.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
    panel.style.opacity = "0.4";
    if (backdropRef.current) backdropRef.current.style.opacity = "0";
    const raf = requestAnimationFrame(() => {
      panel.style.transition =
        "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease";
      panel.style.transform = "translate(0, 0) scale(1, 1)";
      panel.style.opacity = "1";
      if (backdropRef.current) {
        backdropRef.current.style.transition = "opacity 0.35s ease";
        backdropRef.current.style.opacity = "1";
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [from]);

  const requestClose = () => {
    if (closing.current) return;
    const panel = panelRef.current;
    if (!panel || !from || prefersReducedMotion()) {
      onClose();
      return;
    }
    closing.current = true;
    const to = panel.getBoundingClientRect();
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    panel.style.transition =
      "transform 0.28s cubic-bezier(0.55, 0, 0.55, 0.2), opacity 0.24s ease";
    panel.style.transform = `translate(${dx}px, ${dy}px) scale(${Math.max(from.width / to.width, 0.2)}, ${Math.max(from.height / to.height, 0.2)})`;
    panel.style.opacity = "0.3";
    if (backdropRef.current) backdropRef.current.style.opacity = "0";
    window.setTimeout(onClose, 280);
  };

  useEffect(() => {
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
    // requestClose reads refs + onClose; bind once per sheet.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={backdropRef}
      data-project-detail={p.id}
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={requestClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${p.name} details`}
    >
      <div
        ref={panelRef}
        className="max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border border-[#C6F135]/40 bg-[#141613] shadow-[0_40px_120px_rgba(0,0,0,0.8)] will-change-transform sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/9] overflow-hidden border-b hairline">
          {p.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.image} alt={`${p.name} website screenshot`} className="h-full w-full object-cover object-top" />
          ) : (
            <ProjectPreview id={p.id} name={p.name} />
          )}
          <button
            ref={closeRef}
            onClick={requestClose}
            aria-label="Close details"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#0B0C0A]/85 text-silver-100 transition hover:bg-[#C6F135] hover:text-[#0B0C0A]"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
          <span className="absolute left-4 top-4 rounded-full border border-[#C6F135]/70 bg-[#0B0C0A]/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-[#C6F135]">
            {p.groupLabel.toUpperCase()}
          </span>
        </div>

        <div className="p-6 md:p-9">
          <h3 className="card-title display text-4xl font-semibold uppercase leading-none md:text-5xl">
            {p.name}
            <span aria-hidden className="mt-3 block h-1 w-14 rounded-full bg-[#C6F135]" />
          </h3>
          <p className="mt-3 text-base leading-relaxed text-silver-300">{p.oneLiner}</p>

          <div className="mt-7 grid gap-6 md:grid-cols-2">
            <div>
              <h4 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.28em] text-[#C6F135]"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135]" />THE PROBLEM</h4>
              <p className="mt-2 text-sm leading-relaxed text-silver-300">{detail?.problem}</p>
            </div>
            <div>
              <h4 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.28em] text-[#C6F135]"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135]" />WHAT WAS BUILT</h4>
              <p className="mt-2 text-sm leading-relaxed text-silver-300">{detail?.built}</p>
            </div>
          </div>

          <h4 className="mt-7 flex items-center gap-2 text-[11px] font-semibold tracking-[0.28em] text-[#C6F135]"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135]" />MY CONTRIBUTION</h4>
          <p className="mt-2 border-l-2 border-[#C6F135]/70 pl-3 text-sm leading-relaxed text-silver-300">{p.contribution}</p>

          <div className="mt-7 grid gap-6 md:grid-cols-2">
            <div>
              <h4 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.28em] text-[#C6F135]"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135]" />ROLE</h4>
              <p className="mt-2 text-sm leading-relaxed text-silver-300">{p.role}</p>
            </div>
            <div>
              <h4 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.28em] text-[#C6F135]"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135]" />RESULT</h4>
              <p className="mt-2 text-sm leading-relaxed text-silver-300">{p.result}</p>
            </div>
          </div>

          <h4 className="mt-7 flex items-center gap-2 text-[11px] font-semibold tracking-[0.28em] text-[#C6F135]"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135]" />HOW IT WAS BUILT</h4>
          <p className="mt-2 text-sm leading-relaxed text-silver-300">{p.aiNote}</p>

          <h4 className="mt-7 flex items-center gap-2 text-[11px] font-semibold tracking-[0.28em] text-[#C6F135]"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135]" />KEY FEATURES</h4>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {(detail?.features ?? []).map((f) => (
              <li key={f} className="flex gap-2 text-sm leading-relaxed text-silver-300">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden /> {f}
              </li>
            ))}
          </ul>

          <h4 className="mt-7 flex items-center gap-2 text-[11px] font-semibold tracking-[0.28em] text-[#C6F135]"><span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135]" />STACK</h4>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {p.stack.map((s) => (
              <li key={s} className="inline-flex items-center gap-2 rounded-full border border-[#C6F135]/30 px-3 py-1.5 text-[10px] font-medium tracking-[0.14em] text-silver-300">
                <TechLogo name={s} className="h-4 w-4" /> {s.toUpperCase()}
              </li>
            ))}
          </ul>
          {p.stackWhy && (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-silver-300">
              <span className="font-semibold text-silver-100">Why this stack: </span>{p.stackWhy}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t hairline pt-6">
            {p.liveUrl && (
              <a href={p.liveUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C]">
                {p.badge && p.badge !== "LIVE" ? "OPEN DEMO" : "OPEN LIVE DEMO"} <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            )}
            {p.githubUrl && (
              <a href={p.githubUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition hover:border-[#C6F135] hover:text-[#C6F135]">
                <Github className="h-4 w-4" aria-hidden /> {(p.githubLabel ?? "GitHub").toUpperCase()}
              </a>
            )}
            {!p.liveUrl && !p.githubUrl && (
              <span className="text-[11px] font-semibold tracking-[0.2em] text-silver-300">{(p.note ?? "").toUpperCase()}</span>
            )}
            <button onClick={requestClose} className="ml-auto inline-flex min-h-12 items-center rounded-full border hairline px-6 text-xs font-semibold tracking-wider text-silver-300 transition hover:border-[#C6F135] hover:bg-[#C6F135] hover:text-[#0B0C0A]">
              CLOSE
            </button>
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

  // Client set: Doctor Portfolio removed; featured 4 first (Mauli biggest),
  // remaining builds keep client-rank order under "More builds".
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
        .filter((p) => !CLIENT_FEATURED_IDS.includes(p.id) && !CLIENT_HIDDEN_IDS.includes(p.id))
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
    grid.querySelectorAll<HTMLElement>("[data-flip-id]").forEach((el) => {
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
      requestAnimationFrame(() => {
        el.style.transition =
          "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease";
        el.style.transform = "";
        el.style.opacity = "";
      });
    });
  }, [rows]);

  const detail = selected
    ? createPortal(
        <DetailSheet p={selected.p} from={selected.from} onClose={() => setSelected(null)} />,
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
        <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] text-silver-300">
          <span aria-hidden className="h-2 w-2 rounded-full bg-[#C6F135]" />
          SHOWING <span className="text-[#C6F135]">{moreOpen ? clientTotal : clientFeatured.length}</span> OF {clientTotal} BUILDS · TAP A CARD FOR DETAILS
        </p>
        <div
          data-cards-grid
          data-cards-count={clientFeatured.length}
          className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-6"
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
          className="mt-10 inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition hover:border-[#C6F135] hover:text-[#C6F135] focus-visible:border-[#C6F135] focus-visible:text-[#C6F135]"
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
            className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
          >
            {clientMore.map((p, i) => (
              // Staggered rise on expand (.rise is reduced-motion safe).
              <div key={p.id} className="rise h-full" style={{ animationDelay: `${i * 45}ms` }}>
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
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter project cards">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => { captureRects(); setFilter(f.id); }}
            className={`min-h-11 rounded-full px-5 text-[11px] font-semibold tracking-wider transition ${
              filter === f.id ? "bg-[#C6F135] text-[#0B0C0A]" : "border hairline text-silver-300 hover:border-[#C6F135]/70 hover:text-[#C6F135]"
            }`}
          >
            {f.label}
          </button>
        ))}
        <span className="ml-auto flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] text-silver-300">
          <span aria-hidden className="h-2 w-2 rounded-full bg-[#C6F135]" />
          SHOWING <span className="text-[#C6F135]">{rows.length}</span> OF 10 PROJECTS · TAP A CARD FOR DETAILS
        </span>
      </div>
      <div
        ref={gridRef}
        data-cards-grid
        data-cards-count={rows.length}
        className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
      >
        {rows.map((p, i) => (
          <div key={p.id} data-flip-id={p.id} className="h-full will-change-transform">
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
