"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { projects, indexProjects, type Project, type ProjectGroup } from "@/content/projects";
import { usePortfolioStore } from "@/lib/store";

function ProjectCard({ project, offset, dragPx, onSelect }: { project: Project; offset: number; dragPx: number; onSelect: () => void }) {
  const active = offset === 0;
  const transform = `translateX(${offset * 108}%) rotateY(${offset * -38}deg) scale(${active ? 1 : 0.82})`;
  return (
    <article
      onClick={onSelect}
      className={`absolute left-1/2 top-0 w-[min(78vw,360px)] cursor-pointer select-none rounded-xl border bg-panel p-5 [transform-style:preserve-3d] ${dragPx === 0 ? "transition-all duration-700" : ""} ${
        active ? "border-silver-100/80" : "border-chrome-line [filter:brightness(0.62)]"
      }`}
      style={{ transform: `translateX(calc(-50% + ${offset * 108}% + ${dragPx}px)) rotateY(${offset * -38 + dragPx * -0.06}deg) scale(${active ? 1.04 : 0.82})`, zIndex: active ? 3 : 1 }}
      aria-hidden={!active}
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg border hairline">
        {/* Real live-site screenshot: desaturated in the monochrome frame,
            full colour when the card is active. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={project.image}
          alt={`${project.name} live website screenshot`}
          loading="lazy"
          className={`h-full w-full object-cover object-top transition duration-700 ${
            active ? "grayscale-0" : "grayscale"
          }`}
        />
        <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-silver-100">
          LIVE SITE
        </span>
      </div>
      <h3 className="display mt-5 text-4xl font-semibold uppercase">{project.name}</h3>
      <p className="mt-2 min-h-12 text-sm leading-relaxed text-silver-300">{project.oneLiner}</p>
      <p className="mt-4 text-[11px] font-medium tracking-[0.2em] text-silver-500">{project.stack.join(" · ").toUpperCase()}</p>
      {active && <p className="mt-4 border-t hairline pt-4 text-sm leading-relaxed text-silver-500">{project.detail}</p>}
    </article>
  );
}

export default function ProjectRing() {
  const mode = usePortfolioStore((s) => s.mode);
  const ordered = useMemo(() => {
    const list = [...projects];
    if (mode === "client") list.sort((a, b) => (a.id === "mauli" ? -1 : b.id === "mauli" ? 1 : 0));
    return list;
  }, [mode]);
  const [index, setIndex] = useState(0);
  const [dragPx, setDragPx] = useState(0);
  const dragX = useRef<number | null>(null);
  const velocity = useRef(0);
  const draggedAt = useRef(0);
  const lastX = useRef(0);
  const active = ordered[Math.min(index, ordered.length - 1)];
  const move = (dir: number) => setIndex((i) => (i + dir + ordered.length) % ordered.length);

  return (
    <section id="work" className="relative overflow-hidden px-5 py-28 md:px-14 md:py-36">
      <div data-reveal>
        <p className="text-[11px] font-medium tracking-[0.3em] text-silver-500">SELECTED WORK / 02</p>
        <h2 className="display mt-4 text-6xl font-semibold uppercase leading-none md:text-8xl">Drag the ring.</h2>
        <p className="mt-5 text-xs font-medium tracking-[0.22em] text-silver-500">
          ACTIVE {String(index + 1).padStart(2, "0")}/03 — {active.name.toUpperCase()} · DRAG / SWIPE / ARROWS
        </p>
      </div>

      <div
        data-reveal
        className="relative mx-auto mt-14 h-[560px] max-w-5xl cursor-grab touch-pan-y active:cursor-grabbing [perspective:1200px] md:h-[600px]"
        onPointerDown={(e) => {
          dragX.current = e.clientX;
          lastX.current = e.clientX;
          velocity.current = 0;
        }}
        onPointerMove={(e) => {
          if (dragX.current === null) return;
          velocity.current = e.clientX - lastX.current;
          lastX.current = e.clientX;
          // Ring follows the finger live — drag IS the selector.
          setDragPx(Math.max(-220, Math.min(220, e.clientX - dragX.current)));
        }}
        onPointerUp={(e) => {
          if (dragX.current === null) return;
          const dx = e.clientX - dragX.current;
          // Inertia: a fast flick changes project even on a short drag,
          // then the ring snaps to the selected card.
          if (Math.abs(dx) > 10) draggedAt.current = Date.now();
          if (Math.abs(dx) > 48 || Math.abs(velocity.current) > 14) {
            move(dx + velocity.current * 4 < 0 ? 1 : -1);
          }
          dragX.current = null;
          setDragPx(0);
        }}
        onPointerCancel={() => {
          dragX.current = null;
          setDragPx(0);
        }}
      >
        {ordered.map((p, i) => {
          let offset = i - index;
          if (offset > 1) offset -= ordered.length;
          if (offset < -1) offset += ordered.length;
          return <ProjectCard key={p.id} project={p} offset={offset} dragPx={dragPx} onSelect={() => { if (Date.now() - draggedAt.current > 250) setIndex(i); }} />;
        })}
      </div>

      {/* Actions are separate from drag/flip so they can never be triggered by accident. */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <button onClick={() => move(-1)} aria-label="Previous project" className="flex h-12 w-12 items-center justify-center rounded-full border hairline transition hover:border-silver-100">
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </button>
        <a href={active.liveUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-silver-100 px-7 text-xs font-semibold tracking-wider text-ink transition hover:bg-white">
          LIVE DEMO <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
        {active.githubUrl && (
          <a href={active.githubUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition hover:border-silver-100">
            <Github className="h-4 w-4" aria-hidden /> {(active.githubLabel ?? "GitHub").toUpperCase()}
          </a>
        )}
        <button onClick={() => move(1)} aria-label="Next project" className="flex h-12 w-12 items-center justify-center rounded-full border hairline transition hover:border-silver-100">
          <ArrowRight className="h-5 w-5" aria-hidden />
        </button>
      </div>
      <div className="mt-6 flex justify-center gap-2" role="tablist" aria-label="Projects">
        {ordered.map((p, i) => (
          <button key={p.id} role="tab" aria-selected={i === index} onClick={() => setIndex(i)} className={`rounded-full px-4 py-2 text-[11px] font-semibold tracking-wider transition ${i === index ? "bg-silver-100 text-ink" : "border hairline text-silver-500"}`}>
            {String(i + 1).padStart(2, "0")} {p.name.toUpperCase()}
          </button>
        ))}
      </div>

      <ProjectIndex mode={mode} />
    </section>
  );
}


const FILTERS: { id: ProjectGroup | "all"; label: string }[] = [
  { id: "all", label: "ALL" },
  { id: "hackathon", label: "HACKATHON" },
  { id: "products", label: "PRODUCTS" },
  { id: "experiments", label: "EXPERIMENTS" },
];

function ProjectIndex({ mode }: { mode: string }) {
  const [filter, setFilter] = useState<ProjectGroup | "all">("all");
  const [hover, setHover] = useState<string | null>(null);
  const rows = useMemo(() => {
    let list = indexProjects.filter((p) => filter === "all" || p.group === filter);
    // Mode decides what a visitor meets first: clients see business proof,
    // recruiters see hackathon/product depth.
    if (mode === "client") list = [...list].sort((a, b) => a.clientRank - b.clientRank);
    return list;
  }, [filter, mode]);
  return (
    <div data-reveal className="relative z-10 mx-auto mt-24 max-w-5xl rounded-xl bg-[#070708]/95 px-4 py-8 md:px-8">
      <p className="text-[11px] font-medium tracking-[0.3em] text-silver-500">FULL PROJECT INDEX / {String(indexProjects.length + 3).padStart(2, "0")} BUILDS</p>
      <h3 className="display mt-3 text-4xl font-semibold uppercase md:text-5xl">Everything else I have built.</h3>
      <div className="mt-7 flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
        {FILTERS.map((f) => (
          <button key={f.id} role="tab" aria-selected={filter === f.id} onClick={() => setFilter(f.id)}
            className={`rounded-full px-4 py-2 text-[11px] font-semibold tracking-wider transition ${filter === f.id ? "bg-silver-100 text-ink" : "border hairline text-silver-500 hover:border-silver-100 hover:text-silver-100"}`}>
            {f.label}
          </button>
        ))}
        <span className="ml-auto self-center text-[11px] tracking-[0.22em] text-silver-500">SHOWING {rows.length}</span>
      </div>
      <div className="mt-6 border-t hairline">
        {rows.map((p, i) => (
          <article key={p.id} onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)}
            className={`group relative grid gap-3 border-b hairline px-3 py-6 transition duration-300 md:grid-cols-[64px_1fr_auto] md:items-center md:gap-6 ${hover === p.id ? "bg-silver-100/[0.06]" : ""}`}>
            <span className={`display text-3xl font-semibold transition ${hover === p.id ? "metallic-text" : "text-silver-500"}`}>{String(i + 4).padStart(2, "0")}</span>
            <div>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h4 className="display text-2xl font-semibold uppercase md:text-3xl">{p.name}</h4>
                <span className="text-[10px] font-semibold tracking-[0.22em] text-silver-500">{p.groupLabel.toUpperCase()}</span>
              </div>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-silver-300">{p.oneLiner}</p>
              <p className="mt-2 text-[10px] font-medium tracking-[0.2em] text-silver-500">{p.stack.join(" · ").toUpperCase()}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {p.liveUrl && (
                <a href={p.liveUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1 rounded-full bg-silver-100 px-4 text-[11px] font-semibold tracking-wider text-ink transition hover:bg-white">
                  LIVE <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              )}
              {p.githubUrl && (
                <a href={p.githubUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1 rounded-full border hairline px-4 text-[11px] font-semibold tracking-wider transition hover:border-silver-100">
                  <Github className="h-3.5 w-3.5" aria-hidden /> GITHUB
                </a>
              )}
              {!p.liveUrl && !p.githubUrl && (
                <span className="text-[10px] font-semibold tracking-[0.2em] text-silver-500">{(p.note ?? "").toUpperCase()}</span>
              )}
            </div>
            <span aria-hidden className={`absolute left-0 top-0 h-full w-[3px] bg-silver-100 transition-transform duration-300 ${hover === p.id ? "scale-y-100" : "scale-y-0"}`} />
          </article>
        ))}
      </div>
    </div>
  );
}
