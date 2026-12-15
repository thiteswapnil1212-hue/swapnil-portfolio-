"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, Check, Github, MousePointerClick, X } from "lucide-react";
import { allProjects, projectDetails, type CardProject } from "@/content/projects";

/**
 * EVERY project as a proper card, all 10 visible by default.
 * Tap a card -> detail sheet (bottom-sheet on mobile, modal on desktop).
 * 3D tilt + chrome shine on hover (fine pointers only, reduced-motion safe)
 * guides the eye to the tap target; it never blocks the tap.
 */

type Filter = "all" | "flagship" | "hackathon" | "products" | "experiments";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "ALL 10 PROJECTS" },
  { id: "flagship", label: "FLAGSHIP" },
  { id: "hackathon", label: "HACKATHON" },
  { id: "products", label: "PRODUCTS" },
  { id: "experiments", label: "EXPERIMENTS" },
];

/** Pointer tilt that writes CSS vars directly — no React re-render per move. */
function useTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg) translateY(-6px)`;
    el.style.setProperty("--shine-x", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--shine-y", `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return { ref, onMove, onLeave };
}

function Card({
  p,
  variant,
  onOpen,
}: {
  p: CardProject;
  variant: "recruiter" | "client";
  onOpen: (p: CardProject) => void;
}) {
  const tilt = useTilt<HTMLElement>();
  return (
    <article
      ref={tilt.ref}
      data-project-card={p.id}
      onPointerMove={tilt.onMove}
      onPointerLeave={tilt.onLeave}
      onClick={() => onOpen(p)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(p);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View details: ${p.name}`}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border hairline bg-[#0a0a0b] transition-[border-color,box-shadow] duration-500 [transform-style:preserve-3d] will-change-transform hover:border-silver-100/70 hover:shadow-[0_30px_70px_rgba(0,0,0,0.6)]"
    >
      {/* Chrome shine follows the pointer — shows the card is interactive */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(420px circle at var(--shine-x,50%) var(--shine-y,50%), rgba(244,245,247,0.14), transparent 65%)",
        }}
      />
      <div className="relative aspect-[16/10] overflow-hidden border-b hairline">
        {p.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={p.image}
            alt={`${p.name} live website screenshot`}
            loading="lazy"
            className="h-full w-full object-cover object-top grayscale-[0.35] transition duration-700 group-hover:scale-[1.05] group-hover:grayscale-0"
          />
        ) : (
          <div aria-hidden className="blueprint relative flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_70%_80%_at_50%_40%,#232529_0%,#0a0a0b_75%)]">
            <span className="display metallic-text text-7xl font-semibold tracking-tight">{p.monogram}</span>
            <span className="absolute inset-[12%] rounded-[50%] border border-silver-100/25 [transform:rotate(-14deg)_scaleY(0.42)]" />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-ink/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-silver-100">
          {p.groupLabel.toUpperCase()}
        </span>
        {p.liveUrl && (
          <span className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-ink/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-silver-100">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-silver-100" /> LIVE
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="display text-3xl font-semibold uppercase leading-none">{p.name}</h3>
        <p className="mt-3 text-sm leading-relaxed text-silver-300">{p.oneLiner}</p>
        {variant === "recruiter" && (
          <p className="mt-3 border-l-2 border-silver-100/40 pl-3 text-sm leading-relaxed text-silver-500">
            {p.contribution}
          </p>
        )}
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${p.name} stack`}>
          {p.stack.map((s) => (
            <li key={s} className="rounded-full border hairline px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] text-silver-300">
              {s.toUpperCase()}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
          <span className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-silver-100 px-5 text-[11px] font-semibold tracking-wider text-ink">
            <MousePointerClick className="h-3.5 w-3.5" aria-hidden /> VIEW DETAILS
          </span>
          {p.liveUrl && (
            <a
              href={p.liveUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border hairline px-5 text-[11px] font-semibold tracking-wider transition hover:border-silver-100"
            >
              LIVE DEMO <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          )}
          {p.githubUrl && (
            <a
              href={p.githubUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border hairline px-5 text-[11px] font-semibold tracking-wider transition hover:border-silver-100"
            >
              <Github className="h-3.5 w-3.5" aria-hidden /> {(p.githubLabel ?? "GitHub").toUpperCase()}
            </a>
          )}
          {!p.liveUrl && !p.githubUrl && (
            <span className="text-[10px] font-semibold tracking-[0.2em] text-silver-500">{(p.note ?? "").toUpperCase()}</span>
          )}
        </div>
      </div>
    </article>
  );
}

function DetailSheet({ p, onClose }: { p: CardProject; onClose: () => void }) {
  const detail = projectDetails[p.id];
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      data-project-detail={p.id}
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${p.name} details`}
    >
      <div
        className="rise max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-t-3xl border hairline bg-[#0a0a0b] shadow-[0_40px_120px_rgba(0,0,0,0.8)] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/9] overflow-hidden border-b hairline">
          {p.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.image} alt={`${p.name} live website screenshot`} className="h-full w-full object-cover object-top" />
          ) : (
            <div aria-hidden className="blueprint relative flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_70%_80%_at_50%_40%,#232529_0%,#0a0a0b_75%)]">
              <span className="display metallic-text text-8xl font-semibold tracking-tight">{p.monogram}</span>
              <span className="absolute inset-[14%] rounded-[50%] border border-silver-100/25 [transform:rotate(-14deg)_scaleY(0.42)]" />
            </div>
          )}
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Close details"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-ink/85 text-silver-100 transition hover:bg-silver-100 hover:text-ink"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
          <span className="absolute left-4 top-4 rounded-full bg-ink/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-silver-100">
            {p.groupLabel.toUpperCase()}
          </span>
        </div>

        <div className="p-6 md:p-9">
          <h3 className="display text-4xl font-semibold uppercase leading-none md:text-5xl">{p.name}</h3>
          <p className="mt-3 text-base leading-relaxed text-silver-300">{p.oneLiner}</p>

          <div className="mt-7 grid gap-6 md:grid-cols-2">
            <div>
              <h4 className="text-[11px] font-semibold tracking-[0.28em] text-silver-500">THE PROBLEM</h4>
              <p className="mt-2 text-sm leading-relaxed text-silver-300">{detail?.problem}</p>
            </div>
            <div>
              <h4 className="text-[11px] font-semibold tracking-[0.28em] text-silver-500">WHAT WAS BUILT</h4>
              <p className="mt-2 text-sm leading-relaxed text-silver-300">{detail?.built}</p>
            </div>
          </div>

          <h4 className="mt-7 text-[11px] font-semibold tracking-[0.28em] text-silver-500">MY CONTRIBUTION</h4>
          <p className="mt-2 border-l-2 border-silver-100/40 pl-3 text-sm leading-relaxed text-silver-300">{p.contribution}</p>

          <h4 className="mt-7 text-[11px] font-semibold tracking-[0.28em] text-silver-500">KEY FEATURES</h4>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {(detail?.features ?? []).map((f) => (
              <li key={f} className="flex gap-2 text-sm leading-relaxed text-silver-300">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-silver-100" aria-hidden /> {f}
              </li>
            ))}
          </ul>

          <h4 className="mt-7 text-[11px] font-semibold tracking-[0.28em] text-silver-500">STACK</h4>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {p.stack.map((s) => (
              <li key={s} className="rounded-full border hairline px-3 py-1.5 text-[10px] font-medium tracking-[0.14em] text-silver-300">
                {s.toUpperCase()}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t hairline pt-6">
            {p.liveUrl && (
              <a href={p.liveUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-silver-100 px-7 text-xs font-semibold tracking-wider text-ink transition hover:bg-white">
                OPEN LIVE DEMO <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            )}
            {p.githubUrl && (
              <a href={p.githubUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition hover:border-silver-100">
                <Github className="h-4 w-4" aria-hidden /> {(p.githubLabel ?? "GitHub").toUpperCase()}
              </a>
            )}
            {!p.liveUrl && !p.githubUrl && (
              <span className="text-[11px] font-semibold tracking-[0.2em] text-silver-500">{(p.note ?? "").toUpperCase()}</span>
            )}
            <button onClick={onClose} className="ml-auto inline-flex min-h-12 items-center rounded-full border hairline px-6 text-xs font-semibold tracking-wider text-silver-300 transition hover:border-silver-100 hover:text-silver-100">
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
  const [selected, setSelected] = useState<CardProject | null>(null);
  const rows = useMemo(() => {
    const list = allProjects.filter((p) => filter === "all" || p.group === filter);
    return [...list].sort((a, b) =>
      variant === "client" ? a.clientRank - b.clientRank : a.recruiterRank - b.recruiterRank,
    );
  }, [filter, variant]);

  return (
    <div data-reveal>
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter project cards">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`min-h-11 rounded-full px-5 text-[11px] font-semibold tracking-wider transition ${
              filter === f.id ? "bg-silver-100 text-ink" : "border hairline text-silver-500 hover:border-silver-100 hover:text-silver-100"
            }`}
          >
            {f.label}
          </button>
        ))}
        <span className="ml-auto text-[11px] tracking-[0.22em] text-silver-500">
          SHOWING {rows.length} OF 10 PROJECTS · TAP A CARD FOR DETAILS
        </span>
      </div>
      <div key={`${variant}-${filter}`} className="rise mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 [perspective:1200px]">
        {rows.map((p) => (
          <Card key={p.id} p={p} variant={variant} onOpen={setSelected} />
        ))}
      </div>
      {selected && createPortal(<DetailSheet p={selected} onClose={() => setSelected(null)} />, document.body)}
    </div>
  );
}
