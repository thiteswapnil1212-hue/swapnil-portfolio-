"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { projects, type Project } from "@/content/projects";
import { usePortfolioStore } from "@/lib/store";
import TechLogo from "@/components/TechLogo";

function ProjectCard({ project, offset, dragPx, onSelect }: { project: Project; offset: number; dragPx: number; onSelect: () => void }) {
  const active = offset === 0;
  const transform = `translateX(${offset * 108}%) rotateY(${offset * -38}deg) scale(${active ? 1 : 0.82})`;
  return (
    <article
      onClick={onSelect}
      className={`group absolute left-1/2 top-0 w-[min(78vw,360px)] cursor-pointer select-none rounded-xl border bg-[#141613] p-5 [transform-style:preserve-3d] ${dragPx === 0 ? "transition-all duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" : ""} ${
        active ? "border-[#C6F135] shadow-[0_30px_70px_rgba(0,0,0,0.6),0_0_0_1px_rgba(198,241,53,0.35)]" : "border-chrome-line [filter:brightness(0.62)] hover:border-[#C6F135]/60"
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
          draggable={false}
          className={`h-full w-full origin-top object-cover object-top transition duration-700 ease-out motion-reduce:transition-none ${
            active ? "grayscale-0 group-hover:scale-[1.06]" : "grayscale"
          }`}
        />
        <span
          className={`absolute left-3 top-3 flex items-center gap-1.5 rounded-full border bg-[#0B0C0A]/80 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] ${
            active ? "border-[#C6F135]/70 text-[#C6F135]" : "border-silver-100/30 text-silver-100"
          }`}
        >
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135]" /> LIVE SITE
        </span>
      </div>
      <h3 className={`card-title display mt-5 text-4xl font-semibold uppercase transition-all duration-500 motion-reduce:transition-none group-hover:tracking-[0.03em] ${active ? "text-[#D8FF5C]" : ""}`}>{project.name}</h3>
      <p className="mt-2 min-h-12 text-sm leading-relaxed text-silver-300">{project.oneLiner}</p>
      <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium tracking-[0.2em] text-silver-500">
        {project.stack.map((t) => (
          <span key={t} className="inline-flex items-center gap-1.5"><TechLogo name={t} className="h-3.5 w-3.5" />{t.toUpperCase()}</span>
        ))}
      </p>
      {active && <p className="mt-4 border-t border-[#C6F135]/40 pt-4 text-sm leading-relaxed text-silver-300">{project.detail}</p>}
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
  const velocity = useRef(0); // px per ms, timed — flicks register at any refresh rate
  const draggedAt = useRef(0);
  const lastX = useRef(0);
  const lastT = useRef(0);
  const active = ordered[Math.min(index, ordered.length - 1)];
  const move = (dir: number) => setIndex((i) => (i + dir + ordered.length) % ordered.length);
  /** Snap threshold: release past this (or flick fast) to change project. */
  const SNAP_PX = 56;
  const preview =
    Math.abs(dragPx) > SNAP_PX * 0.6
      ? ordered[(index + (dragPx < 0 ? 1 : -1) + ordered.length) % ordered.length]
      : null;

  return (
    <section id="work" className="relative overflow-hidden px-5 py-20 md:px-14 md:py-24">
      <div data-reveal>
        <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.3em] text-silver-300">
          <span aria-hidden className="h-2 w-2 rounded-full bg-[#C6F135]" />
          FLAGSHIP SHOWCASE <span className="text-[#C6F135]">/ 02</span>
        </p>
        <h2 className="display mt-4 text-6xl font-semibold uppercase leading-none md:text-8xl">
          Drag the <span className="accent-word text-[#C6F135]">flagship</span> ring.
        </h2>
        <p className="mt-5 text-xs font-semibold tracking-[0.22em] text-silver-500">
          ACTIVE <span className="text-[#C6F135]">{String(index + 1).padStart(2, "0")}</span>/03 — {active.name.toUpperCase()} · DRAG / SWIPE / ARROWS
        </p>
      </div>

      <div
        data-reveal
        className="relative mx-auto mt-10 h-[500px] max-w-5xl cursor-grab touch-pan-y select-none [-webkit-touch-callout:none] [-webkit-user-select:none] active:cursor-grabbing [perspective:1200px] md:h-[540px]"
        style={{ touchAction: "pan-y" }}
        tabIndex={0}
        role="group"
        aria-label={`Flagship ring, showing ${active.name}. Drag, swipe, or use arrow keys.`}
        onDragStart={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
        onPointerDown={(e) => {
          dragX.current = e.clientX;
          lastX.current = e.clientX;
          lastT.current = performance.now();
          velocity.current = 0;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (dragX.current === null) return;
          const now = performance.now();
          const dt = Math.max(now - lastT.current, 1);
          velocity.current = (e.clientX - lastX.current) / dt;
          lastX.current = e.clientX;
          lastT.current = now;
          // Ring follows the finger live — drag IS the selector. Past the
          // snap threshold it resists (rubber-band), signalling the release
          // point instead of sliding away unbounded.
          const raw = e.clientX - dragX.current;
          const eased =
            Math.abs(raw) <= SNAP_PX
              ? raw
              : Math.sign(raw) * (SNAP_PX + (Math.abs(raw) - SNAP_PX) * 0.45);
          setDragPx(Math.max(-220, Math.min(220, eased)));
        }}
        onPointerUp={(e) => {
          if (dragX.current === null) return;
          const dx = e.clientX - dragX.current;
          // Snap: past threshold, or a fast flick (>0.45px/ms) even on a
          // short drag, changes project; otherwise the ring springs back.
          if (Math.abs(dx) > 10) draggedAt.current = Date.now();
          if (Math.abs(dx) > SNAP_PX || Math.abs(velocity.current) > 0.45) {
            move(dx + velocity.current * 120 < 0 ? 1 : -1);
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
        {/* Release preview: names the project the snap will land on. */}
        {preview && (
          <p
            aria-live="polite"
            className="pointer-events-none absolute left-1/2 top-2 z-30 -translate-x-1/2 rounded-full border border-[#C6F135]/60 bg-[#0B0C0A]/90 px-4 py-1.5 text-[10px] font-semibold tracking-[0.2em] text-[#C6F135]"
          >
            RELEASE FOR {preview.name.toUpperCase()}
          </p>
        )}
        {/* Arrows ride ON TOP of the side cards (z-30, solid fill) at the
            stage edges — fully visible/clickable, never half-covered. */}
        <button
          onClick={() => move(-1)}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label="Previous project"
          className="absolute left-1 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-[#C6F135]/60 bg-[#0B0C0A]/90 shadow-[0_16px_40px_rgba(0,0,0,0.65)] transition hover:bg-[#C6F135] hover:text-[#0B0C0A] motion-reduce:transition-none sm:left-3 md:left-6"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </button>
        <button
          onClick={() => move(1)}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label="Next project"
          className="absolute right-1 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-[#C6F135]/60 bg-[#0B0C0A]/90 shadow-[0_16px_40px_rgba(0,0,0,0.65)] transition hover:bg-[#C6F135] hover:text-[#0B0C0A] motion-reduce:transition-none sm:right-3 md:right-6"
        >
          <ArrowRight className="h-5 w-5" aria-hidden />
        </button>
      </div>

      {/* Actions are separate from drag/flip so they can never be triggered by accident. */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <a href={active.liveUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C]">
          LIVE DEMO <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
        {active.githubUrl && (
          <a href={active.githubUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition hover:border-[#C6F135] hover:text-[#C6F135]">
            <Github className="h-4 w-4" aria-hidden /> {(active.githubLabel ?? "GitHub").toUpperCase()}
          </a>
        )}
      </div>
      <div className="mt-6 flex justify-center gap-2" role="tablist" aria-label="Projects">
        {ordered.map((p, i) => (
          <button key={p.id} role="tab" aria-selected={i === index} onClick={() => setIndex(i)} className={`rounded-full px-4 py-2 text-[11px] font-semibold tracking-wider transition ${i === index ? "bg-[#C6F135] text-[#0B0C0A]" : "border hairline text-silver-500 hover:border-[#C6F135]/70 hover:text-[#C6F135]"}`}>
            {String(i + 1).padStart(2, "0")} {p.name.toUpperCase()}
          </button>
        ))}
      </div>

    </section>
  );
}

