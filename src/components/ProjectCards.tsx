"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Github } from "lucide-react";
import { allProjects, type CardProject } from "@/content/projects";

/**
 * EVERY project as a proper card — nothing hidden behind drag or a list.
 * Filter tabs do real work; card order follows the audience
 * (recruiter: depth first, client: business proof first).
 */

type Filter = "all" | "flagship" | "hackathon" | "products" | "experiments";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "ALL 10" },
  { id: "flagship", label: "FLAGSHIP" },
  { id: "hackathon", label: "HACKATHON" },
  { id: "products", label: "PRODUCTS" },
  { id: "experiments", label: "EXPERIMENTS" },
];

function Card({ p, variant }: { p: CardProject; variant: "recruiter" | "client" }) {
  return (
    <article
      data-project-card={p.id}
      className="group flex flex-col overflow-hidden rounded-2xl border hairline bg-[#0a0a0b] transition duration-500 hover:-translate-y-1.5 hover:border-silver-100/70 hover:shadow-[0_30px_70px_rgba(0,0,0,0.6)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden border-b hairline">
        {p.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={p.image}
            alt={`${p.name} live website screenshot`}
            loading="lazy"
            className="h-full w-full object-cover object-top grayscale-[0.35] transition duration-700 group-hover:scale-[1.04] group-hover:grayscale-0"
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
          {p.liveUrl && (
            <a href={p.liveUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-silver-100 px-5 text-[11px] font-semibold tracking-wider text-ink transition hover:bg-white">
              LIVE DEMO <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          )}
          {p.githubUrl && (
            <a href={p.githubUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-full border hairline px-5 text-[11px] font-semibold tracking-wider transition hover:border-silver-100">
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

export default function ProjectCards({ variant }: { variant: "recruiter" | "client" }) {
  const [filter, setFilter] = useState<Filter>("all");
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
        <span className="ml-auto text-[11px] tracking-[0.22em] text-silver-500">SHOWING {rows.length} CARDS</span>
      </div>
      <div key={`${variant}-${filter}`} className="rise mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((p) => (
          <Card key={p.id} p={p} variant={variant} />
        ))}
      </div>
    </div>
  );
}
