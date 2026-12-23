"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

/** FLIP geometry must settle before paint on the client only. */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { ArrowUpRight, Github, MessageCircle, MousePointerClick } from "lucide-react";
import { allProjects, type CardProject } from "@/content/projects";
import { usePortfolioStore } from "@/lib/store";
import TechLogo from "@/components/TechLogo";
import { ProjectPreview } from "@/components/ProjectPreview";
/* The exact same detail sheet the project grid opens — one modal, two
   entry points, so ring and grid can never drift apart. Numbering and
   order also come from the grid's canonical list, and the ONE
   RING | GRID toggle (in ProjectCards, under the work heading)
   coordinates over the shared WORK_VIEW_EVENT. */
import {
  DetailSheet,
  clientResult,
  WORK_VIEW_EVENT,
  captureFlipRects,
  orderedProjects,
  playFlip,
  type FlipRect,
  type WorkViewDetail,
} from "@/components/ProjectCards";

/**
 * Project ring — ALL 10 projects on one elliptical 3D ring.
 * No arrow buttons: drag / swipe rotates the ring continuously and it
 * snaps to the nearest project on release; the 01–10 chips below (or a
 * tap on a side card, or ←/→ keys when the ring is focused) jump
 * straight to a project by the shortest way round. A tap on the FRONT
 * card opens the same project detail sheet as the grid below.
 *
 * Ring is primary in both modes, all 10 (client Mauli first,
 * recruiter ANVIX > SkillGrid > StockSense first — orderedProjects).
 * No heading/toggle here (Lane F duplicate): the work heading + the
 * one toggle live in WorkCards/ProjectCards directly above, and this
 * section is pulled up into that section's bottom padding so heading,
 * toggle and ring read as one chapter. Cards FLIP between views.
 *
 * `pos` is the ring rotation in project-steps and is deliberately
 * unbounded (…-1, 0, 1, 2…): the active project is pos wrapped into
 * 0–9, so the ring can spin either way forever without a seam.
 */

/**
 * Horizontal drag distance that rotates the ring by one project.
 * ~320px is the visual front→side card spacing (sin(36°) × 165% of the
 * 330px card), so the ring tracks the finger 1:1: one normal swipe =
 * one project. The old 170px made the ring move ~2× faster than the
 * finger, and with the velocity projection a single swipe skipped 3.
 */
const STEP_PX = 320;
/** Movement (px) under which a pointer gesture is a tap, not a drag. */
const TAP_PX = 10;

/**
 * Soft-clamp drag travel in project-steps: the first step tracks the
 * finger 1:1, travel beyond it is damped to 30% — a long deliberate
 * drag can still reach a second project, but one gesture can no longer
 * fling the ring three cards round.
 */
function dampSteps(raw: number): number {
  const abs = Math.abs(raw);
  if (abs <= 1) return raw;
  return Math.sign(raw) * (1 + (abs - 1) * 0.3);
}

function statusLabel(p: CardProject): string {
  // Honest status only: StockSense carries its own "in build" badge and
  // must never read LIVE; private/team builds say so instead of a link.
  if (p.badge) return p.badge.toUpperCase();
  if (p.liveUrl) return "LIVE SITE";
  if (p.githubUrl) return "ON GITHUB";
  return (p.note ?? p.groupLabel).toUpperCase();
}

function RingCard({
  project,
  client,
  number,
  offset,
  dragging,
  swaying,
  settled,
  onSelect,
}: {
  project: CardProject;
  client: boolean;
  /** 1-based position in the ring, shown as 01–10. */
  number: number;
  /** Signed distance from the front of the ring, in (-5, 5]. 0 = front. */
  offset: number;
  dragging: boolean;
  /** Idle sway drives the transform per-frame (anim 8): the 650ms
   *  settle transition must be off or it smears the sway flat. */
  swaying: boolean;
  /** Lane D settle state: ring at rest on an integer step — front card
   *  gets a slight scale lift + stronger lime edge (read signal). */
  settled: boolean;
  onSelect: () => void;
}) {
  const active = Math.abs(offset) < 0.5;
  const theta = (offset / allProjects.length) * Math.PI * 2;
  const sin = Math.sin(theta);
  const cos = Math.cos(theta);
  const depth = (cos + 1) / 2; // 1 at the front, 0 at the back
  const scale = 0.64 + depth * 0.4 + (settled && Math.abs(offset) < 0.5 ? 0.02 : 0); // front ≈1.04 (1.06 settled), back ≈0.64
  const lift = ((1 - cos) / 2) * -142; // back of the ring rides higher
  // Side/back cards fade out with ring distance so the ones clipped by
  // the section edge dissolve instead of ending in a hard cut, and so
  // back-card text never bleeds through as readable ghost copy behind
  // the front card: |offset| 1 stays readable (it is a tap target),
  // 2 drops to a faint blurred silhouette (~14% opacity, was ~35%),
  // 3+ is effectively gone. All terms are continuous in offset, so
  // dragging never pops.
  const dist = Math.abs(offset);
  const fade = Math.max(0, 1 - Math.max(0, dist - 0.6) / 1.55);
  const cardOpacity = (0.04 + depth * 0.96) * (0.12 + 0.88 * fade);
  // Blur only past the side cards: 0 at |offset| <= 1.25 (front/side
  // stay crisp), ~1.8px at 2, capped 6px at the back — enough that
  // ghost titles/body copy are illegible, not just dim.
  const blur = Math.min(6, Math.max(0, dist - 1.25) * 2.4);
  return (
    <article
      onClick={onSelect}
      data-ring-card={project.id}
      data-ring-index={number - 1}
      className={`group absolute left-1/2 top-[20px] flex h-[452px] md:top-[24px] w-[min(80vw,330px)] cursor-pointer select-none flex-col rounded-xl border bg-[#141613] p-5 [transform-style:preserve-3d] ${
        dragging || swaying
          ? ""
          : "transition-[transform,opacity,filter,border-color,box-shadow] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      } ${
        active
          ? settled
            ? "border-[#C6F135] shadow-[0_30px_70px_rgba(0,0,0,0.6),0_0_0_2px_rgba(198,241,53,0.55),0_18px_50px_rgba(198,241,53,0.18)]"
            : "border-[#C6F135] shadow-[0_30px_70px_rgba(0,0,0,0.6),0_0_0_1px_rgba(198,241,53,0.35)]"
          : "border-chrome-line hover:border-[#C6F135]/60"
      }`}
      style={{
        transform: `translateX(calc(-50% + ${sin * 165}%)) translateY(${lift}px) rotateY(${sin * -34}deg) scale(${scale})`,
        zIndex: Math.round(depth * 20),
        opacity: cardOpacity,
        filter: `brightness(${0.3 + depth * 0.7}) saturate(${0.35 + depth * 0.65}) blur(${blur}px)`,
      }}
      aria-hidden={Math.abs(offset) > 2}
    >
      <div className={`relative aspect-[16/10] shrink-0 overflow-hidden rounded-lg border hairline bg-[#0B0C0A] ${project.image ? "pb-[34px] pt-[38px]" : ""}`}>
        {project.image ? (
          /* Real live-site screenshot: desaturated around the ring,
             full colour at the front. */
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={project.image}
            alt={`${project.name} live website screenshot`}
            loading="lazy"
            draggable={false}
            className={`h-full w-full origin-top object-cover object-top transition duration-700 ease-out motion-reduce:transition-none ${
              active ? "grayscale-0 group-hover:scale-[1.06]" : "grayscale"
            }`}
          />
        ) : (
          /* No real screenshot exists — designed concept preview, never
             a fake screenshot (same treatment as the project cards). */
          <ProjectPreview id={project.id} name={project.name} decorative />
        )}
        <span
          className={`absolute left-3 top-3 flex items-center gap-1.5 rounded-full border bg-[#0B0C0A]/80 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] ${
            active ? "border-[#C6F135]/70 text-[#C6F135]" : "border-silver-100/30 text-silver-100"
          }`}
        >
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135]" />
          {statusLabel(project)}
        </span>
        <span
          aria-hidden
          className="absolute bottom-3 left-3 rounded-full bg-[#C6F135] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#0B0C0A]"
        >
          {String(number).padStart(2, "0")} / {allProjects.length}
        </span>
        {active && (
          /* Front card is the tap target for the detail sheet — say so,
             same affordance language as the grid's VIEW DETAILS pill. */
          <span
            aria-hidden
            className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-[#C6F135] px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#0B0C0A]"
          >
            <MousePointerClick className="h-3 w-3" aria-hidden /> TAP FOR DETAILS
          </span>
        )}
      </div>
      <h3
        className={`card-title display mt-4 text-[28px] font-semibold uppercase leading-[1.02] transition-colors duration-500 motion-reduce:transition-none ${
          active ? "text-[#D8FF5C]" : ""
        }`}
      >
        {project.name}
      </h3>
      <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-relaxed text-silver-300">
        {project.oneLiner}
      </p>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium tracking-[0.2em] text-silver-500">
        {project.stack.map((t) => (
          <span key={t} className="inline-flex items-center gap-1.5">
            <TechLogo name={t} className="h-3.5 w-3.5" />
            {t.toUpperCase()}
          </span>
        ))}
      </p>
      {/* Top feature — front card only. The fixed-height slot is always
          reserved (empty on side/back cards, where it just merges into
          the mt-auto gap above the proof bar) so cards never shift or
          resize as the ring rotates. */}
      <p
        aria-hidden={!active}
        className={`mt-2 line-clamp-2 min-h-[34px] text-[12.5px] leading-snug text-silver-100 transition-opacity duration-500 motion-reduce:transition-none ${
          active ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="font-semibold tracking-[0.16em] text-[#C6F135]">TOP FEATURE </span>
        {project.features[0]}
      </p>
      {/* Proof bar — always visible, same RESULT line as the grid card. */}
      <p
        data-proof-bar
        className={`mt-auto line-clamp-3 rounded-xl border px-3 py-2.5 text-[13px] leading-snug ${
          active
            ? "border-[#C6F135]/40 bg-[#0B0C0A]/70 text-silver-100"
            : "border-white/10 text-silver-500"
        }`}
      >
        <span className="font-semibold tracking-[0.16em] text-[#C6F135]">RESULT </span>
        {client ? clientResult(project) : project.result}
      </p>
    </article>
  );
}

let deepLinkConsumed = false;

export default function ProjectRing() {
  const mode = usePortfolioStore((s) => s.mode);
  // Canonical order/numbering — identical to grid badge + sheet counter.
  const ordered = useMemo(() => orderedProjects(mode), [mode]);
  const count = ordered.length;
  const [pos, setPos] = useState(0);
  const [dragging, setDragging] = useState(false);
  /* Anim 8 — idle sway: until the first real interaction the ring
     breathes ±0.05 steps on a slow sine, so it reads as draggable
     before anyone touches it. `sway` is added to pos only for card
     offsets; index/active/aria stay on the settled pos. The first
     drag/tap/key/chip folds the current sway into pos (no jump)
     and sway never resumes. Reduced motion: no sway at all. */
  const [sway, setSway] = useState(0);
  const [swayActive, setSwayActive] = useState(false);
  const swayRef = useRef(0);
  const interactedRef = useRef(false);
  /* Lane D: hover/focus pauses idle sway (read signal) without the
     permanent stopSway — sway eases to 0 and resumes on leave/blur. */
  const swayPausedRef = useRef(false);
  const stopSway = useCallback(() => {
    if (interactedRef.current) return;
    interactedRef.current = true;
    if (swayRef.current) setPos((p) => p + swayRef.current);
    swayRef.current = 0;
    setSway(0);
    setSwayActive(false);
  }, []);
  /* Detail sheet opened from the front card — same {project, from-rect}
     shape the grid passes, so the sheet expands out of the ring card. */
  const [selected, setSelected] = useState<{ p: CardProject; from: DOMRect | null } | null>(null);
  const dragStart = useRef<{ x: number; pos: number } | null>(null);
  const velocity = useRef(0); // px per ms, smoothed — flicks register at any refresh rate
  const lastX = useRef(0);
  const lastT = useRef(0);
  const draggedAt = useRef(0);
  /** When a tap was already resolved in onPointerUp, so the synthetic
   *  click that may still land on the card can't act a second time. */
  const tapHandledAt = useRef(0);
  const ringRef = useRef<HTMLDivElement>(null);
  /* RING | GRID: ring shows by default; the one toggle in
     ProjectCards switches views. Incoming cards FLIP from the grid
     rects handed over the event; switching back hands ring rects
     to the grid. */
  const [visible, setVisible] = useState(true);
  const visibleRef = useRef(true);
  visibleRef.current = visible;
  const sectionRef = useRef<HTMLElement>(null);
  const pendingFlip = useRef<{ rects: Record<string, FlipRect>; scroll: boolean; focus: boolean } | null>(null);
  const switchToGrid = useCallback((scroll = true) => {
    const rects = captureFlipRects(ringRef.current, "[data-ring-card]", "data-ring-card");
    setVisible(false);
    window.history.replaceState(null, "", "#cards");
    window.dispatchEvent(
      new CustomEvent<WorkViewDetail>(WORK_VIEW_EVENT, {
        detail: { view: "grid", rects, source: "ring", scroll },
      }),
    );
  }, []);
  useEffect(() => {
    const onView = (e: Event) => {
      const detail = (e as CustomEvent<WorkViewDetail>).detail;
      if (!detail || detail.source !== "cards") return;
      if (detail.view === "ring") {
        pendingFlip.current = { rects: detail.rects, scroll: detail.scroll !== false, focus: detail.scroll !== false };
        setVisible(true);
      } else if (visibleRef.current) {
        // Grid toggle switched back: hand over ring rects for its FLIP
        // (no scroll — the user is already at that toggle), then hide.
        switchToGrid(false);
      }
    };
    // #cards links mean the grid: switch back instead of jumping to the
    // collapsed grid section while the ring is showing.
    const onAnchor = (e: MouseEvent) => {
      if (!visibleRef.current) return;
      const anchor = (e.target as HTMLElement).closest?.('a[href="#cards"]');
      if (!anchor) return;
      e.preventDefault();
      switchToGrid(true);
    };
    window.addEventListener(WORK_VIEW_EVENT, onView);
    document.addEventListener("click", onAnchor);
    // Ring is the default view in both modes; #cards deep link opens grid.
    if (window.location.hash === "#cards") setVisible(false);
    return () => {
      window.removeEventListener(WORK_VIEW_EVENT, onView);
      document.removeEventListener("click", onAnchor);
    };
  }, [switchToGrid]);
  useIsoLayoutEffect(() => {
    if (!visible || !pendingFlip.current) return;
    const { rects, scroll, focus } = pendingFlip.current;
    pendingFlip.current = null;
    // Land on the section top (scroll-padding clears the fixed header)
    // so the heading is readable and the flying cards settle below it —
    // centring the ring pushed the heading under the header (Lane A).
    // Manual toggle/replay (focus=true) glide there smoothly and the
    // FLIP starts mid-glide; auto morph (scroll=false) never moves the
    // page — the compact stage is already in the viewport (Lane D);
    // deep-link (focus=false) lands instantly, no long glide from top.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (scroll)
      sectionRef.current?.scrollIntoView({
        behavior: "auto",
        block: "start",
      });
    if (focus)
      document
        .querySelector<HTMLElement>('[data-work-view-option="ring"]')
        ?.focus({ preventScroll: true });
    ringRef.current
      ?.querySelectorAll<HTMLElement>("[data-ring-card]")
      .forEach((el, i) =>
        playFlip(el, rects[el.dataset.ringCard as string], Math.min(i * 18, 162)),
      );
  }, [visible]);

  /* Entry animation: ring is primary/default now, so when the section
     first scrolls into view the cards arc in once (staggered playFlip
     from below-centre). Once per mount, reduced-motion safe, no scroll
     hijack — it only animates what is already on screen. */
  const enteredRef = useRef(false);
  useEffect(() => {
    if (!visible || enteredRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const section = sectionRef.current;
    if (!section) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || enteredRef.current) return;
      enteredRef.current = true;
      io.disconnect();
      ringRef.current
        ?.querySelectorAll<HTMLElement>("[data-ring-card]")
        .forEach((el, i) => playFlip(el, undefined, Math.min(i * 18, 162)));
    }, { threshold: 0.12 });
    io.observe(section);
    return () => io.disconnect();
  }, [visible]);

  /* Idle sway loop (anim 8): runs only while the ring is the visible
     view, on screen, tab visible, and untouched. Starts 750ms after
     the view opens so the grid->ring FLIP settles first, amplitude
     ramps in over 1.2s, ~30fps is plenty for a 5.6s sine. */
  useEffect(() => {
    if (!visible || interactedRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let inView = false;
    let last = 0;
    const startAt = performance.now() + 900; // after the 850ms FLIP settles
    const io =
      "IntersectionObserver" in window && sectionRef.current
        ? new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }, { threshold: 0.15 })
        : null;
    if (io && sectionRef.current) io.observe(sectionRef.current);
    else inView = true;
    let pausedTotal = 0;
    let pauseStart = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (interactedRef.current || document.hidden || !inView || now < startAt) return;
      if (now - last < 33) return;
      last = now;
      if (swayPausedRef.current) {
        if (!pauseStart) pauseStart = now;
        /* Ease sway to centre so cards rest readable, transition back on. */
        const eased = swayRef.current * 0.82;
        swayRef.current = Math.abs(eased) < 0.001 ? 0 : eased;
        setSway(swayRef.current);
        if (!swayRef.current) setSwayActive(false);
        return;
      }
      if (pauseStart) {
        pausedTotal += now - pauseStart;
        pauseStart = 0;
      }
      const t = (now - startAt - pausedTotal) / 1000;
      const ramp = Math.min(1, t / 1.2);
      const next = Math.sin((t / 5.6) * Math.PI * 2) * 0.05 * ramp;
      swayRef.current = next;
      setSwayActive(true);
      setSway(next);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      /* Leaving ring view untouched: park at the settled pos so the
         grid FLIP rects are measured from un-swayed cards; sway may
         resume on return since no drag ever happened. */
      if (!interactedRef.current) {
        swayRef.current = 0;
        setSway(0);
        setSwayActive(false);
      }
    };
  }, [visible]);

  const index = ((Math.round(pos) % count) + count) % count;
  const active = ordered[index];

  /* Lane D deep link: ?project=<id> (e.g. /recruiter?project=skillgrid)
     rotates that project to the front and opens its detail sheet once,
     after the intro cover lifts (modal z-80 sits under intro z-200).
     Consume-once across the mode-hydration remount via a module flag;
     the param is cleared so close/refresh never reopens it. */
  useEffect(() => {
    if (deepLinkConsumed) return;
    const id = new URLSearchParams(window.location.search).get("project");
    if (!id) return;
    const i = ordered.findIndex((p) => p.id === id);
    if (i < 0) return;
    let cancelled = false;
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      const introDone =
        document.documentElement.classList.contains("intro-done") ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!introDone && tries < 60) return;
      window.clearInterval(timer);
      if (cancelled || deepLinkConsumed) return;
      deepLinkConsumed = true;
      const url = new URL(window.location.href);
      url.searchParams.delete("project");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      stopSway();
      setPos(i);
      setSelected({ p: ordered[i], from: null });
    }, 100);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
    // ordered identity changes on mode hydration remount — re-arm there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  /** Rotate to project i by the shortest way round the ring. */
  const goTo = (i: number) => {
    stopSway();
    setPos((p) => {
      let delta = i - (((Math.round(p) % count) + count) % count);
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      return Math.round(p) + delta;
    });
  };
  const move = (dir: number) => {
    stopSway();
    setPos((p) => Math.round(p) + dir);
  };

  /** Open the detail sheet for project i, expanding from its ring card. */
  const openDetail = (i: number, cardEl?: HTMLElement | null) => {
    const el =
      cardEl ??
      ringRef.current?.querySelector<HTMLElement>(`[data-ring-index="${i}"]`);
    if (el) setSelected({ p: ordered[i], from: el.getBoundingClientRect() });
  };

  /** Chip tap: rotate AND bring the ring into view — the chips sit below
   *  the cards, so without this the selected card comes to the front
   *  above the viewport and the tap looks like it did nothing. */
  const selectFromChip = (i: number) => {
    goTo(i);
    ringRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  /** Signed ring offset of project i from the current rotation
   *  (settled pos + idle sway until first interaction). */
  const offsetOf = (i: number) => {
    let offset = i - (pos + sway);
    offset -= Math.round(offset / count) * count;
    return offset;
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      data-work-view={visible ? "ring" : "grid"}
      aria-hidden={!visible}
      // No scroll-mt: html scroll-padding-top (80px) already clears the
      // fixed header; stacking both left a dead gap above the heading.
      className={`relative overflow-hidden px-5 pb-24 pt-2 md:px-14 md:pb-28 md:pt-2 ${visible ? "" : "hidden"}`}
    >
      {/* No heading/toggle here — one chapter header above (Lane F).
          ACTIVE line only: order + how to drive the ring. */}
      <p data-reveal className="text-xs font-semibold tracking-[0.22em] text-silver-500">
        ACTIVE{" "}
        <span className="text-[#C6F135]">{String(index + 1).padStart(2, "0")}</span>/
        {String(count).padStart(2, "0")} — {active.name.toUpperCase()}
        <span className="hidden sm:inline"> · DRAG / SWIPE / TAP A NUMBER · TAP FRONT CARD FOR DETAILS</span>
      </p>

      <div
        ref={ringRef}
        data-reveal
        data-cursor="drag"
        className="relative mx-auto mt-0 h-[488px] max-w-6xl cursor-grab touch-pan-y select-none [-webkit-touch-callout:none] [-webkit-user-select:none] md:[mask-image:linear-gradient(to_right,transparent_0%,black_9%,black_91%,transparent_100%)] md:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_9%,black_91%,transparent_100%)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C6F135]/60 active:cursor-grabbing [perspective:1400px] md:mt-2 md:h-[516px]"
        style={{ touchAction: "pan-y" }}
        tabIndex={0}
        role="group"
        aria-label={`Project ring with all ${count} projects, showing ${active.name}. Drag or swipe to rotate, tap the front card or press Enter for details, or use the numbered buttons below.`}
        onDragStart={(e) => e.preventDefault()}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") swayPausedRef.current = true; }}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") swayPausedRef.current = false; }}
        onFocus={() => { swayPausedRef.current = true; }}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) swayPausedRef.current = false; }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); move(1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); }
          if (e.key === "Home") { e.preventDefault(); goTo(0); }
          if (e.key === "End") { e.preventDefault(); goTo(count - 1); }
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            stopSway();
            openDetail(index);
          }
        }}
        onPointerDown={(e) => {
          /* First touch ends the idle sway for good; capture the
             sway-inclusive pos so the drag starts exactly where the
             cards are, with no jump. */
          ringRef.current?.querySelectorAll<HTMLElement>("[data-ring-card]").forEach((el)=>el.getAnimations().forEach((a)=>{if(a.id==="work-flip")a.cancel();}));
          const startPos = pos + swayRef.current;
          stopSway();
          dragStart.current = { x: e.clientX, pos: startPos };
          lastX.current = e.clientX;
          lastT.current = performance.now();
          velocity.current = 0;
          setDragging(true);
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragStart.current) return;
          const now = performance.now();
          const dt = Math.max(now - lastT.current, 1);
          // Smoothed velocity: the raw last-segment value spikes when a
          // move event lands 1ms after the previous one, and that spike
          // used to fling the ring extra cards on release.
          velocity.current =
            velocity.current * 0.7 + ((e.clientX - lastX.current) / dt) * 0.3;
          lastX.current = e.clientX;
          lastT.current = now;
          // The ring follows the finger live — drag IS the rotation,
          // damped past the first project so one gesture ≈ one card.
          setPos(
            dragStart.current.pos -
              dampSteps((e.clientX - dragStart.current.x) / STEP_PX),
          );
        }}
        onPointerUp={(e) => {
          if (!dragStart.current) return;
          const dx = e.clientX - dragStart.current.x;
          const startPos = dragStart.current.pos;
          dragStart.current = null;
          setDragging(false);
          if (Math.abs(dx) <= TAP_PX) {
            // A tap, not a drag. Pointer capture retargets the click to
            // this container, so the card's own onClick never fires —
            // resolve the tapped card here: FRONT card opens the detail
            // sheet, a side card rotates to the front. "Front" is judged
            // against the position when the finger went down, so a tap
            // mid-settle still targets the card the user saw in front.
            tapHandledAt.current = Date.now();
            setPos(Math.round(startPos));
            const card = document
              .elementFromPoint(e.clientX, e.clientY)
              ?.closest<HTMLElement>("[data-ring-index]");
            const i = card ? Number(card.dataset.ringIndex) : NaN;
            if (!Number.isInteger(i)) return;
            const front = ((Math.round(startPos) % count) + count) % count;
            if (i === front) openDetail(i, card);
            else goTo(i);
            return;
          }
          draggedAt.current = Date.now();
          // Snap to the nearest project. A flick still helps a short
          // swipe reach the next card, but the projection is capped at
          // ±0.45 of a step (and a finger that paused before lifting
          // carries no momentum) — it can tip the snap, never skip cards.
          const stale = performance.now() - lastT.current > 80;
          const flick = stale
            ? 0
            : Math.max(
                -0.45,
                Math.min(0.45, (velocity.current * 90) / STEP_PX),
              );
          setPos(Math.round(pos - flick));
        }}
        onPointerCancel={() => {
          dragStart.current = null;
          setDragging(false);
          setPos((p) => Math.round(p));
        }}
      >
        {ordered.map((p, i) => (
          <RingCard
            key={p.id}
            project={p}
            client={mode === "client"}
            number={i + 1}
            offset={offsetOf(i)}
            dragging={dragging}
            swaying={swayActive}
            settled={!dragging && !swayActive && Number.isInteger(pos)}
            onSelect={() => {
              // Fallback for clicks that reach the card directly (the
              // pointer path above normally resolves taps first, since
              // pointer capture retargets the click to the container).
              // Never after a drag, never twice for one tap.
              if (Date.now() - draggedAt.current <= 250) return;
              if (Date.now() - tapHandledAt.current <= 400) return;
              stopSway();
              if (i === index) openDetail(i);
              else goTo(i);
            }}
          />
        ))}
      </div>

      {/* Actions are separate from drag so they can never fire by accident.
          Projects with no public link say so instead of a dead button. */}
      <div className="mt-2 flex min-h-12 scroll-mb-28 flex-wrap items-center justify-center gap-3">
        {active.liveUrl && (
          <a
            href={active.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="group relative inline-flex min-h-12 items-center gap-2 overflow-hidden rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px hover:bg-[#D8FF5C] hover:shadow-[0_12px_34px_rgba(198,241,53,0.35)] active:scale-[.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[320%] group-focus-visible:translate-x-[320%] motion-reduce:hidden"
            />
            <span className="relative">{active.badge === "Live" ? "LIVE SITE" : "OPEN DEMO"}</span>{" "}
            <ArrowUpRight
              className="relative h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
              aria-hidden
            />
          </a>
        )}
        {mode !== "client" && active.githubUrl && (
          <a
            href={active.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
          >
            <Github className="h-4 w-4" aria-hidden />{" "}
            {(active.githubLabel ?? "GitHub").toUpperCase()}
          </a>
        )}
        {mode === "client" && (
          <a href="https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20saw%20your%20portfolio%20and%20want%20a%20website%20like%20this%20(package%2002%20Business)." target="_blank" rel="noreferrer" data-ring-client-strip className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#C6F135]/60 px-6 text-xs font-semibold tracking-wider text-[#C6F135] transition hover:bg-[#C6F135] hover:text-[#0B0C0A] active:scale-[.97] motion-reduce:transition-none">
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden /> LIKE THIS — BUSINESS FROM ₹19,999 → WHATSAPP
          </a>
        )}
        {!active.liveUrl && (mode === "client" || !active.githubUrl) && (
          <p className="inline-flex min-h-12 items-center rounded-full border hairline px-7 text-xs font-semibold tracking-wider text-silver-500">
            {(active.note ?? active.groupLabel).toUpperCase()} — NO PUBLIC LINK
          </p>
        )}
      </div>

      {/* Numbered chips: every project reachable in one tap, no arrows. */}
      <div
        className="mx-auto mt-6 flex max-w-4xl scroll-mb-28 flex-wrap justify-center gap-2"
        role="tablist"
        aria-label={`All ${count} projects`}
      >
        {ordered.map((p, i) => (
          <button
            key={p.id}
            role="tab"
            aria-selected={i === index}
            aria-label={`Show project ${i + 1} of ${count}: ${p.name}`}
            onClick={() => selectFromChip(i)}
            className={`relative min-h-11 rounded-full border px-3.5 py-2 text-[11px] font-semibold tracking-wider transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[.97] motion-reduce:transition-none motion-reduce:active:scale-100 ${
              i === index
                ? "border-[#C6F135] text-[#0B0C0A]"
                : "hairline text-silver-500 hover:-translate-y-px hover:border-[#C6F135]/70 hover:text-[#C6F135] motion-reduce:hover:translate-y-0"
            }`}
          >
            {i === index && (
              <motion.span
                layoutId="ring-chip-pill"
                aria-hidden
                className="absolute -inset-px rounded-full bg-[#C6F135] shadow-[0_8px_26px_rgba(198,241,53,0.32)]"
                transition={{ type: "spring", stiffness: 380, damping: 34, mass: 0.9 }}
              />
            )}
            <span className="relative">
              {String(i + 1).padStart(2, "0")} {p.name.toUpperCase()}
            </span>
          </button>
        ))}
      </div>

      {selected &&
        createPortal(
          <DetailSheet
            p={selected.p}
            from={selected.from}
            onClose={() => setSelected(null)}
          />,
          document.body,
        )}
    </section>
  );
}
