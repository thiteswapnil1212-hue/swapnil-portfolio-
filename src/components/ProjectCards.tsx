"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, Check, Github, MousePointerClick, X } from "lucide-react";
import { allProjects, projectDetails, type CardProject } from "@/content/projects";
import TechLogo from "@/components/TechLogo";
import { ProjectPreview } from "@/components/ProjectPreview";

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

function Card({
  p,
  variant,
  number,
  eager,
  onOpen,
}: {
  p: CardProject;
  variant: "recruiter" | "client";
  /** Stable 1–10 position in the full set, so the count is always obvious. */
  number: number;
  eager: boolean;
  onOpen: (p: CardProject) => void;
}) {
  return (
    <article
      data-project-card={p.id}
      data-card-number={number}
      data-tilt3d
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
      className="group relative flex cursor-pointer flex-col rounded-2xl border hairline bg-[#0a0a0b] [transform-style:preserve-3d] will-change-transform hover:z-30 focus:z-30"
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
            "radial-gradient(480px circle at var(--shine-x,50%) var(--shine-y,50%), rgba(244,245,247,0.22), transparent 62%), linear-gradient(115deg, transparent 30%, rgba(244,245,247,0.10) 48%, transparent 66%)",
        }}
      />
      <div className="relative m-3 mb-0 aspect-[16/10] overflow-hidden rounded-xl border hairline shadow-[0_18px_40px_rgba(0,0,0,0.55)] [transform:translateZ(45px)]">
        {p.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={p.image}
            alt={`${p.name} live website screenshot`}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            className="h-full w-full object-cover object-top grayscale-[0.35] transition duration-700 group-hover:scale-[1.05] group-hover:grayscale-0"
          />
        ) : (
          <ProjectPreview id={p.id} name={p.name} decorative />
        )}
        {/* Numbered badge: 01–10 across the full set, visible in every filter */}
        <span
          aria-hidden
          className="absolute bottom-3 left-3 z-20 rounded-full bg-ink/85 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.18em] text-silver-100 shadow-[0_10px_24px_rgba(0,0,0,0.5)]"
        >
          {String(number).padStart(2, "0")} / {allProjects.length}
        </span>
      </div>
      <span className="absolute left-6 top-6 z-20 rounded-full bg-ink/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-silver-100 shadow-[0_10px_24px_rgba(0,0,0,0.5)] [transform:translateZ(68px)]">
        {p.groupLabel.toUpperCase()}
      </span>
      {p.liveUrl && (
        <span className="absolute right-6 top-6 z-20 flex items-center gap-1.5 rounded-full bg-ink/85 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-silver-100 shadow-[0_10px_24px_rgba(0,0,0,0.5)] [transform:translateZ(68px)]">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-silver-100" /> LIVE
        </span>
      )}
      <div className="flex flex-1 flex-col p-6 [transform-style:preserve-3d]">
        <h3 className="display text-3xl font-semibold uppercase leading-none [transform:translateZ(62px)]">{p.name}</h3>
        <p className="mt-3 text-sm leading-relaxed text-silver-300 [transform:translateZ(38px)]">{p.oneLiner}</p>
        {variant === "recruiter" && (
          <p className="mt-3 border-l-2 border-silver-100/40 pl-3 text-sm leading-relaxed text-silver-500 [transform:translateZ(30px)]">
            {p.contribution}
          </p>
        )}
        <ul className="mt-4 flex flex-wrap gap-1.5 [transform:translateZ(26px)]" aria-label={`${p.name} stack`}>
          {p.stack.map((s) => (
            <li key={s} className="inline-flex items-center gap-1.5 rounded-full border hairline px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] text-silver-300">
              <TechLogo name={s} className="h-3.5 w-3.5" /> {s.toUpperCase()}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-6 [transform:translateZ(48px)]">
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
            <ProjectPreview id={p.id} name={p.name} />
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
              <li key={s} className="inline-flex items-center gap-2 rounded-full border hairline px-3 py-1.5 text-[10px] font-medium tracking-[0.14em] text-silver-300">
                <TechLogo name={s} className="h-4 w-4" /> {s.toUpperCase()}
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
  // Stable badge number per project in the full 10, independent of filter.
  const numberById = useMemo(() => {
    const ordered = [...allProjects].sort((a, b) =>
      variant === "client" ? a.clientRank - b.clientRank : a.recruiterRank - b.recruiterRank,
    );
    return new Map(ordered.map((p, i) => [p.id, i + 1]));
  }, [variant]);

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
      <div
        key={`${variant}-${filter}`}
        data-cards-grid
        data-cards-count={rows.length}
        className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
      >
        {rows.map((p, i) => (
          <Card
            key={p.id}
            p={p}
            variant={variant}
            number={numberById.get(p.id) ?? i + 1}
            eager={i < 3}
            onOpen={setSelected}
          />
        ))}
      </div>
      {selected && createPortal(<DetailSheet p={selected} onClose={() => setSelected(null)} />, document.body)}
    </div>
  );
}
