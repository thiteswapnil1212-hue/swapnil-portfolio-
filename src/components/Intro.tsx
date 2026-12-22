"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PORTRAIT_WEBP } from "@/lib/portrait";

/**
 * Useful loading intro — ~2.05s premium, never blocking (Lane G timing).
 *
 * Contract (locked with Swapnil, 2026-12-15):
 * - Chrome ring draws while SWAPNIL THITE assembles letter by letter.
 * - The lime arc is REAL asset progress only: portrait decode + font load
 *   events settle weighted segments of the arc. No timer drives it, no
 *   percentage is ever shown, and if assets are slow the veil still leaves
 *   on schedule with the arc honestly unfinished — it never jumps to full.
 * - The audience (role line + proof chips) is decided SYNCHRONOUSLY in the
 *   state initializer from ?mode= / localStorage, mirroring lib/store.ts,
 *   so the first frame the intro ever paints is already the right audience.
 *   No wrong-audience flash, no scramble, no count-up: chips land on their
 *   final values only (transform/opacity animation, text never changes).
 * - Plays on EVERY page load/refresh (Swapnil, 2026-12-16: "refresh krne
 *   ke baad bhi intro aye") — no once-per-session gate. Only
 *   prefers-reduced-motion = no intro.
 * - Content/SEO is never gated: this is an aria-hidden overlay only, the
 *   page underneath is fully rendered and reachable. The overlay itself is
 *   pointer-events-none (only SKIP takes clicks), so clicks/scroll/keys
 *   reach the page AND finish the intro instantly. Nothing is focus-trapped
 *   or scroll-locked. Visually it is OPAQUE solid charcoal at z-200 from
 *   the first frame (no fade-in), so nav (z-40), sticky pill (z-40),
 *   scroll bar (z-50) and cursor ring (z-70) never show through it; the
 *   only fade is the 450ms exit hand-over to the already-painted hero.
 *
 * Integration (parent applies — this file is the whole lane):
 *   In src/app/page.tsx, OUTSIDE the keyed .mode-fade wrapper (its retained
 *   transform would become the containing block for this fixed overlay):
 *
 *     import dynamic from "next/dynamic";
 *     const Intro = dynamic(() => import("@/components/Intro"), { ssr: false });
 *     // …first child of the returned fragment:
 *     <Intro />
 *
 *   ssr:false keeps the synchronous reduced-motion/mode decision on
 *   the first client frame with no hydration mismatch, and keeps the SSR
 *   HTML purely the real content. A plain import also works (server renders
 *   null) but React will warn about the client-only overlay on hydration.
 */

type Mode = "recruiter" | "client";
type Phase = "hidden" | "showing" | "exiting" | "done";

/** Must match the zustand persist key in lib/store.ts. */
const MODE_STORAGE_KEY = "swapnil-portfolio-mode-v2";
/** Hero portrait both modes paint first (PortraitSlot). */
const PORTRAIT_SRC = PORTRAIT_WEBP;

/* Timeline (Lane G — overlap, not cut): beats are compressed, never
   dropped, and the hero is released INTO the curtain's last 300ms so
   headline rise and curtain lift are one motion. Exit starts at
   max(asset-settled, FLOOR) capped at EXIT_START_CAP, then EXIT_MS of
   curtain: gone by 1600+450=2050ms typical, 1750+450=2200ms worst case
   from mount. Hero release = exit start + (EXIT_MS-300) = 1750ms
   typical / 1900ms worst; with hero delays rescaled below (x0.22) and
   globals' compressed hero/proof delays, headline is readable <=2.6s
   and hero settled <=3.2s. Replays every refresh (user choice, kept);
   skip/interaction still instant. */
const FLOOR_MS = 1600;
const EXIT_START_CAP_MS = 1750;
const EXIT_MS = 450;
/* Hero animations unpause this far into the curtain, leaving exactly
   the curtain's last 300ms for the headline rise to overlap. */
const HERO_RELEASE_MS = EXIT_MS - 300;

/* Real-progress weights. Each segment settles only on its load event. */
const WEIGHT_PORTRAIT = 0.55;
const WEIGHT_DISPLAY_FONT = 0.25;
const WEIGHT_FONTS_READY = 0.2;

/* Staged beats so the ~2s feels earned: ring -> letters -> cycling
   craft words -> proof chips -> curtain. Mode-appropriate, honest. */
const BEAT_WORDS: Record<Mode, string[]> = {
  recruiter: ["NEXT.JS", "AI PRODUCTS", "SUPABASE"],
  client: ["WEBSITES", "AI PRODUCTS", "AUTOMATION"],
};

const ROLE_LINE: Record<Mode, string> = {
  recruiter: "Software Engineering / AI Product Intern",
  client: "Premium Websites & AI Tools · Pune / Remote",
};

/* Final values only, copied from the heroes (dossierStats / client pricing).
   Rendered verbatim from the first frame — never counted up to. */
const PROOF_CHIPS: Record<Mode, ReadonlyArray<readonly [string, string]>> = {
  recruiter: [
    ["8.93", "CGPA"],
    ["2029", "CLASS OF"],
    ["3+", "LIVE PRODUCTS"],
    ["10", "TOTAL BUILDS"],
  ],
  client: [
    ["₹9,999", "FROM"],
    ["50%", "ADVANCE"],
    ["10", "BUILDS SHOWN"],
    ["LIVE", "PREVIEW"],
  ],
};

/**
 * Audience, read synchronously — same precedence as lib/store.ts:
 * ?mode= deep link wins, then the persisted toggle, then the client-first
 * default. Invalid values are ignored, storage failures fall through.
 */
function readModeSync(): Mode {
  try {
    const path = window.location.pathname;
    if (path === "/recruiter" || path === "/recruiter/") return "recruiter";
    const fromUrl = new URLSearchParams(window.location.search).get("mode");
    if (fromUrl === "recruiter" || fromUrl === "client") return fromUrl;
  } catch {
    /* malformed URL — fall through to storage */
  }
  try {
    const raw = window.localStorage.getItem(MODE_STORAGE_KEY);
    if (raw) {
      const stored = (JSON.parse(raw) as { state?: { mode?: unknown } })?.state?.mode;
      if (stored === "recruiter" || stored === "client") return stored;
    }
  } catch {
    /* private mode / corrupt value — fall through to default */
  }
  return "client";
}

/**
 * The whole show/hide + audience decision, made once in the state
 * initializer so the first client render is already correct: no effect
 * swaps the role line in, no reduced-motion flash. Every load shows it.
 * Server render is always hidden (content paints ungated); integrate with
 * dynamic ssr:false so the client decision is the first frame.
 */
function decideInitial(): { show: boolean; mode: Mode } {
  if (typeof window === "undefined") return { show: false, mode: "client" };
  const mode = readModeSync();
  /* Layout failsafe already revealed the hero (intro chunk arrived
     after its 3.2s deadline, or the user interacted first): never
     re-cover a page the reader is already looking at. */
  if ((window as unknown as { __introFailsafe?: boolean }).__introFailsafe) {
    return { show: false, mode };
  }
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return { show: false, mode };
    }
  } catch {
    /* matchMedia unavailable — treat as no preference */
  }
  /* No session gate: intro plays on every load/refresh. */
  return { show: true, mode };
}

function Letters({
  text,
  className,
  delay,
}: {
  text: string;
  className: string;
  delay: number;
}) {
  return (
    <span>
      {text.split("").map((ch, i) => (
        <span
          key={i}
          className={`intro-letter ${className}`}
          style={{ animationDelay: `${delay + i * 45}ms` }}
        >
          {ch}
        </span>
      ))}
    </span>
  );
}

/* FLIP morph (anim1): on natural exit the intro chrome ring travels to
   the hero portrait's orbit ring (Experiences marks the slot wrapper
   data-hero-ring-target; PortraitSlot's arc is 175% of slot width,
   scaleY 0.42, tilted -14deg). A fixed clone does the travelling so
   the curtain/content transforms are untouched. Guarded: if the hero
   ring centre is off-viewport (mobile client portrait below the fold)
   or anything measures implausibly, no clone — the lime hairline on
   the curtain lip carries the continuity instead. Skip/interaction
   stays instant with no morph. Reduced motion never shows the intro. */
type RingFlip = {
  size: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  scaleX: number;
  scaleY: number;
};

export default function Intro() {
  const [initial] = useState(decideInitial);
  const [phase, setPhase] = useState<Phase>(initial.show ? "showing" : "hidden");
  const [ringFlip, setRingFlip] = useState<RingFlip | null>(null);
  const [ringFlipActive, setRingFlipActive] = useState(false);
  const ringRef = useRef<HTMLDivElement>(null);
  /* 0..1, advanced only by real asset-settled events in the effect below. */
  const [progress, setProgress] = useState(0);
  const [beat, setBeat] = useState(0);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const cleanupRef = useRef<(() => void) | null>(null);

  /* Once done (skip, interaction, or natural exit), detach every listener
     and timer — the overlay must leave zero footprint on the page. */
  useEffect(() => {
    if (phase === "done") cleanupRef.current?.();
  }, [phase]);

  useEffect(() => {
    /* Hand over from the SSR pre-intro cover (layout.tsx #intro-cover,
       z-199) — this overlay is z-200 and already opaque, so removing
       the cover now is seamless. Also runs when reduced-motion hid the
       intro, so the cover never traps the page. */
    document.getElementById("intro-cover")?.remove();
    if (!initial.show) { document.documentElement.classList.add("intro-done"); return; }

    let cancelled = false;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };
    const startedAt = performance.now();

    /* Lane G: hero letter/word delays are authored inline in
       Experiences.tsx (up to 1350ms, outside this lane) and were
       stacked AFTER the curtain — the 4.3-5.4s settle. Rescale them
       x0.22 in place while the animations are still paused behind
       the curtain (html.intro-armed), preserving the relative
       stagger: max delay 1350->297ms, opacity full at +385ms of the
       700ms rise = readable <=2.6s even at the exit cap, settled
       ~1.0s after release. Idempotent (dataset flag) and re-run at exit,
       because hydrateMode may remount the hero after Intro mounts. */
    const rescaleHeroDelays = () => {
      document
        .querySelectorAll<HTMLElement>("#hero .letter-rise")
        .forEach((el) => {
          if (el.dataset.laneGRescaled) return;
          const ms = parseFloat(el.style.animationDelay);
          if (!Number.isFinite(ms)) return;
          el.dataset.laneGRescaled = "1";
          el.style.animationDelay = `${Math.round(ms * 0.22)}ms`;
        });
    };
    rescaleHeroDelays();

    const beginExit = () => {
      if (cancelled || phaseRef.current !== "showing") return;
      /* FLIP measure BEFORE any exit transform applies: intro ring rect
         vs hero slot rect. Hero chrome ellipse is ~1.645x slot width
         wide and ~0.69x tall (arc 175% x r188/400, scaleY 0.42);
         intro chrome diameter is 0.8x its box (r80/200). Only morph
         when the destination centre is on-screen — otherwise the
         curtain-lip hairline is the continuity (see render). */
      try {
        const from = ringRef.current?.getBoundingClientRect();
        const target = document
          .querySelector<HTMLElement>("[data-hero-ring-target]")
          ?.getBoundingClientRect();
        if (from && target && from.width > 80 && target.width > 80) {
          const toCx = target.left + target.width / 2;
          const toCy = target.top + target.height / 2;
          if (
            toCx > 0 && toCx < window.innerWidth &&
            toCy > 0 && toCy < window.innerHeight
          ) {
            setRingFlip({
              size: from.width,
              fromX: from.left + from.width / 2 - from.width / 2,
              fromY: from.top + from.height / 2 - from.width / 2,
              toX: toCx - from.width / 2,
              toY: toCy - from.width / 2,
              scaleX: (target.width * 1.645) / (from.width * 0.8),
              scaleY: (target.width * 0.691) / (from.width * 0.8),
            });
            /* Clone mounts at the intro rect first, then transitions. */
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                if (!cancelled) setRingFlipActive(true);
              }),
            );
          }
        }
      } catch {
        /* measurement failed — hairline fallback, exit proceeds */
      }
      /* Release hero text animations into the curtain's last 300ms:
         headline rises as the lip passes it — overlap, not a cut
         followed by a second entrance. */
      rescaleHeroDelays();
      later(() => {
        document.documentElement.classList.add("intro-done");
      }, HERO_RELEASE_MS);
      setPhase("exiting");
      later(() => {
        if (!cancelled) setPhase("done");
      }, EXIT_MS);
    };

    /* Hard cap: gone by ~2.2s even if an asset never settles. The arc is
       left wherever real progress put it — no fake completion. */
    later(beginExit, EXIT_START_CAP_MS);
    /* Craft-word beats land after the name assembles. */
    later(() => setBeat(1), 800);
    later(() => setBeat(2), 1200);

    /* --- Real progress: settle weighted segments on load events only. --- */
    let settledWeight = 0;
    const settle = (weight: number) => {
      if (cancelled) return;
      settledWeight = Math.min(1, settledWeight + weight);
      setProgress(settledWeight);
      if (settledWeight >= 0.999) {
        /* Everything real is in: leave once the assembly has had its floor. */
        const remaining = FLOOR_MS - (performance.now() - startedAt);
        later(beginExit, Math.max(0, remaining));
      }
    };

    const portrait = new Image();
    portrait.src = PORTRAIT_SRC;
    if (typeof portrait.decode === "function") {
      /* decode() resolves when the hero portrait can actually paint;
         rejection (missing/broken file) still settles — never hang on it. */
      portrait.decode().then(
        () => settle(WEIGHT_PORTRAIT),
        () => settle(WEIGHT_PORTRAIT),
      );
    } else {
      portrait.onload = () => settle(WEIGHT_PORTRAIT);
      portrait.onerror = () => settle(WEIGHT_PORTRAIT);
    }

    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.load('600 100px "Clash Display"').then(
        () => settle(WEIGHT_DISPLAY_FONT),
        () => settle(WEIGHT_DISPLAY_FONT),
      );
      document.fonts.ready.then(
        () => settle(WEIGHT_FONTS_READY),
        () => settle(WEIGHT_FONTS_READY),
      );
    } else {
      settle(WEIGHT_DISPLAY_FONT + WEIGHT_FONTS_READY);
    }

    /* --- Any interaction finishes instantly; nothing is intercepted. --- */
    const finishInstantly = () => {
      if (phaseRef.current === "showing" || phaseRef.current === "exiting") {
        rescaleHeroDelays();
        document.documentElement.classList.add("intro-done");
        setPhase("done");
      }
    };
    const startScrollY = window.scrollY;
    const onScroll = () => {
      /* Delta guard: scroll restoration / Lenis settling must not kill it. */
      if (Math.abs(window.scrollY - startScrollY) > 6) finishInstantly();
    };
    const passive = { passive: true } as const;
    window.addEventListener("pointerdown", finishInstantly, passive);
    window.addEventListener("wheel", finishInstantly, passive);
    window.addEventListener("touchmove", finishInstantly, passive);
    window.addEventListener("keydown", finishInstantly, passive);
    window.addEventListener("scroll", onScroll, passive);

    const cleanup = () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("pointerdown", finishInstantly);
      window.removeEventListener("wheel", finishInstantly);
      window.removeEventListener("touchmove", finishInstantly);
      window.removeEventListener("keydown", finishInstantly);
      window.removeEventListener("scroll", onScroll);
    };
    cleanupRef.current = cleanup;
    return cleanup;
    // Runs once for the mount that decided to show; initial is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === "hidden" || phase === "done") return null;

  const exiting = phase === "exiting";
  const mode = initial.mode;

  /* Ring geometry: chrome r=80 (C=502.7), lime progress r=68 (C=427.3). */
  const LIME_C = 427.3;
  /* Lime end-dot sits exactly where real progress put the arc — no fake %. */
  const dotAngle = ((progress * 360 - 90) * Math.PI) / 180;
  const dotX = 100 + 68 * Math.cos(dotAngle);
  const dotY = 100 + 68 * Math.sin(dotAngle);

  /* Portal to body: <main className="relative z-10"> caps this overlay
     stacking context at 10, so nav/pill (z-40, outside main) painted
     over the intro despite z-[200] inside. */
  return createPortal(
    <>
    <div
      aria-hidden="true"
      data-intro-phase={phase}
      className="pointer-events-none fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-[#0B0C0A] will-change-transform"
      style={{
        transform: exiting ? "translateY(-101%)" : "translateY(0)",
        borderBottomLeftRadius: exiting ? "50% 4.5rem" : "0",
        borderBottomRightRadius: exiting ? "50% 4.5rem" : "0",
        transition: "transform 450ms cubic-bezier(0.76, 0, 0.24, 1), border-radius 450ms cubic-bezier(0.76, 0, 0.24, 1)",
      }}
    >
      {/* Self-contained keyframes (single-file lane; no globals.css edit).
          Backwards fill only: every element's resting state is its final
          state, so text/values are correct even if animation never runs. */}
      <style>{`
        @keyframes intro-ring-draw {
          from { stroke-dashoffset: 502.7; opacity: 0.25; }
          to { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes intro-letter {
          0% { opacity: 0; transform: translateY(0.7em) rotate(2.5deg); }
          55% { opacity: 1; }
          100% { opacity: 1; transform: translateY(0) rotate(0deg); }
        }
        @keyframes intro-chrome-sweep {
          from { background-position: 120% 50%; }
          to { background-position: -80% 50%; }
        }
        @keyframes intro-rise {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .intro-chrome-ring {
          stroke-dasharray: 502.7;
          filter: drop-shadow(0 0 6px rgba(233,235,239,0.35));
          animation: intro-ring-draw 1.3s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .intro-letter {
          display: inline-block;
          animation: intro-letter 0.7s cubic-bezier(0.22, 1, 0.36, 1) backwards, intro-chrome-sweep 1.6s cubic-bezier(0.22, 1, 0.36, 1) both;
          will-change: transform, opacity;
        }
        .intro-chrome-text {
          color: #e9ebef;
          background: linear-gradient(105deg, #6f747d 0%, #9ba0a8 22%, #ffffff 42%, #e8eaee 52%, #8b9099 68%, #dfe2e7 100%);
          background-size: 220% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .intro-outline-text {
          color: transparent;
          -webkit-text-stroke: 1px rgba(232, 234, 238, 0.55);
        }
        .intro-rise { animation: intro-rise 0.55s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
        @keyframes intro-orbit { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes intro-orbit-rev { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        @keyframes intro-breathe { 0%,100% { transform: scale(1); } 50% { transform: scale(1.035); } }
        @keyframes intro-shine { from { transform: translateX(-130%) skewX(-18deg); opacity: 1; } 70% { opacity: 1; } to { transform: translateX(340%) skewX(-18deg); opacity: 0; } }
        @keyframes intro-tick { from { opacity: 0; transform: scaleY(0.3); } to { opacity: 1; transform: scaleY(1); } }
        .intro-orbit { animation: intro-orbit 7s linear infinite; transform-origin: 50% 50%; transform-box: fill-box; }
        .intro-orbit-rev { animation: intro-orbit-rev 11s linear infinite; transform-origin: 50% 50%; transform-box: fill-box; }
        .intro-breathe { animation: intro-breathe 3.2s ease-in-out infinite; }
        .intro-shine { animation: intro-shine 1.2s cubic-bezier(0.22,1,0.36,1) 0.8s both; }
        .intro-tick { animation: intro-tick 0.5s cubic-bezier(0.22,1,0.36,1) backwards; transform-origin: center; }
        @keyframes intro-ghost { from { opacity: 0; transform: translate(-50%,-50%) scale(0.94); } to { opacity: 1; transform: translate(-50%,-50%) scale(1); } }
        @keyframes intro-frame { from { opacity: 0; transform: scale(1.015); } to { opacity: 1; transform: scale(1); } }
        @keyframes intro-spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes intro-pulse-dot { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }
        .intro-ghost {
          color: transparent;
          -webkit-text-stroke: 1px rgba(232,234,238,0.09);
          animation: intro-ghost 1.2s cubic-bezier(0.22,1,0.36,1) both;
        }
        .intro-frame { animation: intro-frame 0.8s cubic-bezier(0.22,1,0.36,1) both; }
        .intro-spin-slow { animation: intro-spin-slow 26s linear infinite; }
        .intro-dial { animation: intro-spin-slow 40s linear infinite; transform-origin: 50% 50%; transform-box: fill-box; }
        .intro-pulse-dot { animation: intro-pulse-dot 1.4s ease-in-out infinite; }
        @keyframes intro-spark {
          0% { opacity: 0; transform: translate(-50%,-50%) scale(0.4); }
          18% { opacity: 1; }
          100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1); }
        }
        .intro-spark { animation: intro-spark 1.1s cubic-bezier(0.22,1,0.36,1) backwards; }
        @keyframes intro-word {
          0% { opacity: 0; transform: translateY(10px); letter-spacing: 0.55em; }
          100% { opacity: 1; transform: translateY(0); letter-spacing: 0.34em; }
        }
        .intro-word { animation: intro-word 0.5s cubic-bezier(0.22,1,0.36,1) both; }
        @keyframes intro-scan { from { transform: translateX(-40vw); opacity: 0; } 25% { opacity: 1; } to { transform: translateX(40vw); opacity: 0; } }
        .intro-scan { animation: intro-scan 1.2s cubic-bezier(0.76,0,0.24,1) 0.2s both; }
        /* SKIP contract: fully visible by 400ms from first frame — no
           staged delay. Hairlines flank it and draw in on the same
           400ms beat, so the exit affordance reads from the start. */
        @keyframes intro-skip-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        .intro-skip { animation: intro-skip-in 400ms cubic-bezier(0.22,1,0.36,1) 0ms both; }
        @keyframes intro-hairline-in { from { transform: scaleX(0); opacity: 0; } to { transform: scaleX(1); opacity: 1; } }
        .intro-hairline-l { transform-origin: right; animation: intro-hairline-in 400ms cubic-bezier(0.22,1,0.36,1) 0ms both; }
        .intro-hairline-r { transform-origin: left; animation: intro-hairline-in 400ms cubic-bezier(0.22,1,0.36,1) 0ms both; }
      `}</style>

      {/* Charcoal veil: fully opaque from frame 1 (root is solid #0B0C0A
          too) — nav/sticky pill stay covered; fades only on exit. */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: "#0B0C0A",
          backgroundImage:
            "radial-gradient(ellipse 85% 70% at 50% 42%, #23261e 0%, #141613 55%, #0B0C0A 88%)",
        }}
      />
      {/* Faint blueprint grid, same whisper as the hero stage. */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(205,222,178,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(205,222,178,0.04) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse 90% 80% at 50% 45%, black 30%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 80% at 50% 45%, black 30%, transparent 78%)",
        }}
      />

      <div aria-hidden="true" className="intro-scan pointer-events-none absolute left-1/2 top-[44%] h-px w-56 bg-gradient-to-r from-transparent via-[rgba(198,241,53,0.55)] to-transparent" />
      {/* Ghost monogram + concentric stage rings fill the empty field. */}
      <span
        aria-hidden="true"
        className="display intro-ghost pointer-events-none absolute left-1/2 top-1/2 select-none text-[62vw] font-semibold leading-none tracking-tighter sm:text-[30rem] lg:text-[36rem]"
      >
        ST
      </span>
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[44%] h-[min(92vw,44rem)] w-[min(92vw,44rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[rgba(220,222,228,0.07)]" />
      <div aria-hidden="true" className="intro-spin-slow pointer-events-none absolute left-1/2 top-[44%] h-[min(108vw,54rem)] w-[min(108vw,54rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[rgba(198,241,53,0.10)]" />
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[40%] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(198,241,53,0.13)_0%,transparent_68%)] sm:h-96 sm:w-96" />

      {/* Editorial frame + corner ticks + side labels (desktop field). */}
      <div aria-hidden="true" className="intro-frame pointer-events-none absolute inset-3 border border-[rgba(220,222,228,0.10)] transition-opacity duration-[450ms] sm:inset-5" style={{ opacity: exiting ? 0 : 1 }}>
        <span className="absolute -left-px -top-px h-5 w-5 border-l-2 border-t-2 border-[#C6F135]" />
        <span className="absolute -right-px -top-px h-5 w-5 border-r-2 border-t-2 border-[#C6F135]" />
        <span className="absolute -bottom-px -left-px h-5 w-5 border-b-2 border-l-2 border-[#C6F135]" />
        <span className="absolute -bottom-px -right-px h-5 w-5 border-b-2 border-r-2 border-[#C6F135]" />
      </div>
      <p aria-hidden="true" className="intro-rise absolute left-9 top-9 hidden text-[10px] font-semibold tracking-[0.32em] text-[#a9acb3] sm:block" style={{ animationDelay: "350ms", opacity: exiting ? 0 : undefined }}>
        EST. PUNE <span className="text-[#C6F135]">·</span> INDIA
      </p>
      <p aria-hidden="true" className="absolute left-10 top-1/2 hidden -translate-y-1/2 text-[10px] font-semibold tracking-[0.42em] text-[#7d8087] [writing-mode:vertical-rl] lg:block">
        PORTFOLIO — DESIGN · BUILD · SHIP
      </p>
      <p aria-hidden="true" className="absolute right-10 top-1/2 hidden -translate-y-1/2 rotate-180 text-[10px] font-semibold tracking-[0.42em] text-[#7d8087] [writing-mode:vertical-rl] lg:block">
        {mode === "recruiter" ? "RECRUITER EDITION" : "CLIENT EDITION"}
      </p>

      <div
        className="relative z-10 flex max-h-full w-full max-w-5xl flex-col items-center px-4 pb-[7.75rem] pt-5 text-center sm:px-5 sm:pb-0 sm:pt-0"
        style={{
          opacity: exiting ? 0 : 1,
          transform: exiting ? "translateY(-56px) scale(0.985)" : "none",
          transition: "transform 450ms cubic-bezier(0.76, 0, 0.24, 1), opacity 300ms ease-out",
        }}
      >
        {/* Chrome ring draws; lime arc inside it = real asset progress. */}
        <div ref={ringRef} data-intro-ring className="intro-breathe relative h-[min(24dvh,10rem)] w-[min(24dvh,10rem)] shrink-0 transition-opacity duration-200 sm:h-60 sm:w-60 lg:h-72 lg:w-72" style={{ opacity: exiting && ringFlip ? 0 : 1 }}>
          {Array.from({ length: 14 }).map((_, i) => {
            const a = (i / 14) * Math.PI * 2;
            const d = 58 + (i % 3) * 16;
            return (
              <span key={i} aria-hidden="true" className="intro-spark pointer-events-none absolute left-1/2 top-1/2 z-10 h-1 w-1 rounded-full bg-[#C6F135]" style={{ ["--dx" as string]: `${Math.round(Math.cos(a) * d)}px`, ["--dy" as string]: `${Math.round(Math.sin(a) * d)}px`, animationDelay: `${450 + i * 45}ms`, boxShadow: "0 0 8px rgba(198,241,53,0.9)" }} />
            );
          })}
          <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" role="presentation">
            <defs>
              <linearGradient id="intro-chrome" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f5f6f8" />
                <stop offset="38%" stopColor="#9ba0a8" />
                <stop offset="55%" stopColor="#e8eaee" />
                <stop offset="78%" stopColor="#6f747d" />
                <stop offset="100%" stopColor="#dfe2e7" />
              </linearGradient>
            </defs>
            {/* Outer dashed dial + tick ring, slowly turning. */}
            <g className="intro-dial">
              <circle cx="100" cy="100" r="97" fill="none" stroke="rgba(198,241,53,0.22)" strokeWidth="1" strokeDasharray="2 7" />
              {Array.from({ length: 60 }).map((_, i) => {
                const a = (i * 6 * Math.PI) / 180;
                const long = i % 15 === 0;
                const r1 = long ? 86 : 89.5;
                return (
                  <line
                    key={i}
                    x1={100 + r1 * Math.cos(a)}
                    y1={100 + r1 * Math.sin(a)}
                    x2={100 + 93 * Math.cos(a)}
                    y2={100 + 93 * Math.sin(a)}
                    stroke={long ? "rgba(198,241,53,0.75)" : "rgba(220,222,228,0.28)"}
                    strokeWidth={long ? 1.6 : 1}
                  />
                );
              })}
            </g>
            <circle cx="100" cy="100" r="56" fill="none" stroke="rgba(220,222,228,0.12)" strokeWidth="1" strokeDasharray="1 5" />
            <circle
              cx="100"
              cy="100"
              r="80"
              fill="none"
              stroke="url(#intro-chrome)"
              strokeWidth="2.5"
              strokeLinecap="round"
              transform="rotate(-90 100 100)"
              className="intro-chrome-ring"
            />
            <circle cx="100" cy="100" r="68" fill="none" stroke="rgba(220,222,228,0.14)" strokeWidth="5" />
            <circle
              cx="100"
              cy="100"
              r="68"
              fill="none"
              stroke="#C6F135"
              strokeWidth="5"
              strokeLinecap="round"
              transform="rotate(-90 100 100)"
              strokeDasharray={LIME_C}
              strokeDashoffset={LIME_C * (1 - progress)}
              style={{
                opacity: progress > 0 ? 1 : 0,
                transition:
                  "stroke-dashoffset 450ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out",
                filter: "drop-shadow(0 0 8px rgba(198,241,53,0.6))",
              }}
            />
            {progress > 0 && (
              <circle cx={dotX} cy={dotY} r="4.5" fill="#C6F135" style={{ filter: "drop-shadow(0 0 7px rgba(198,241,53,0.9))", transition: "cx 450ms cubic-bezier(0.22,1,0.36,1), cy 450ms cubic-bezier(0.22,1,0.36,1)" }} />
            )}
            <g className="intro-orbit">
              <ellipse cx="100" cy="100" rx="94" ry="37" fill="none" stroke="rgba(198,241,53,0.38)" strokeWidth="1" transform="rotate(-24 100 100)" />
              <circle cx="186" cy="62" r="3.6" fill="#C6F135" />
            </g>
            <g className="intro-orbit-rev">
              <ellipse cx="100" cy="100" rx="94" ry="42" fill="none" stroke="rgba(220,222,228,0.24)" strokeWidth="1" transform="rotate(28 100 100)" />
              <circle cx="183" cy="144" r="2.6" fill="#e9ebef" />
            </g>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="display flex items-baseline text-4xl font-semibold tracking-tight sm:text-6xl lg:text-7xl">
              <span className="intro-chrome-text">ST</span>
              <span className="text-[#C6F135]">.</span>
            </span>
            <span className="mt-1.5 text-[9px] font-semibold tracking-[0.38em] text-[#a9acb3] sm:text-[10px]">
              PUNE · INDIA
            </span>
          </div>
        </div>

        {/* Name assembles; final text is in the DOM from the first frame. */}
        <p className="display relative mt-4 overflow-hidden px-2 py-1 font-semibold uppercase leading-[0.88] tracking-tight sm:mt-7">
          <span className="block text-[min(13.5vw,8.5dvh)] sm:inline sm:text-7xl lg:text-8xl xl:text-[7.75rem]">
            <Letters text="SWAPNIL" className="intro-chrome-text" delay={120} />
          </span>{" "}
          <span className="block text-[min(13.5vw,8.5dvh)] sm:inline sm:text-7xl lg:text-8xl xl:text-[7.75rem]">
            <Letters text="THITE" className="intro-outline-text" delay={420} />
          </span>
          <span aria-hidden="true" className="intro-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[rgba(198,241,53,0.16)] to-transparent" />
        </p>

        {/* Correct audience from the first frame (synchronous mode read). */}
        <div className="intro-rise mt-3 flex max-w-full items-center gap-2.5 px-1 sm:mt-5 sm:gap-4 sm:px-0" style={{ animationDelay: "850ms" }}>
          <span aria-hidden="true" className="h-px w-5 shrink-0 bg-gradient-to-r from-transparent to-[rgba(198,241,53,0.7)] sm:w-20" />
          <p className="min-w-0 text-center text-[10px] font-semibold uppercase leading-relaxed tracking-[0.22em] text-[#C6F135] sm:text-[13px] sm:tracking-[0.3em]">
            {ROLE_LINE[mode]}
          </p>
          <span aria-hidden="true" className="h-px w-5 shrink-0 bg-gradient-to-l from-transparent to-[rgba(198,241,53,0.7)] sm:w-20" />
        </div>

        {/* Cycling craft word + beat dots: the middle beat. */}
        <div className="intro-rise mt-3 flex h-6 items-center gap-3 sm:mt-4" style={{ animationDelay: "650ms" }}>
          <span key={beat} className="intro-word text-[11px] font-semibold uppercase text-[#e9ebef] sm:text-xs">
            {BEAT_WORDS[mode][beat]}
          </span>
          <span aria-hidden="true" className="flex gap-1.5">
            {BEAT_WORDS[mode].map((_, i) => (
              <span key={i} className="h-1 w-4 rounded-full transition-all duration-500" style={{ backgroundColor: i <= beat ? "#C6F135" : "rgba(220,222,228,0.22)" }} />
            ))}
          </span>
        </div>

        {/* Proof chips land staggered on final values only — no count-up. */}
        <div className="mt-4 grid w-full max-w-[21rem] grid-cols-2 gap-2 sm:mt-5 sm:flex sm:max-w-2xl sm:flex-wrap sm:items-center sm:justify-center sm:gap-2.5">
          {PROOF_CHIPS[mode].map(([value, label], i) => (
            <span
              key={label}
              className="intro-rise inline-flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[rgba(220,222,228,0.18)] bg-[#141613]/90 px-2 py-2.5 text-[10px] font-semibold tracking-[0.08em] shadow-[0_10px_36px_rgba(0,0,0,0.45)] min-[400px]:gap-2 min-[400px]:px-3 min-[400px]:tracking-[0.12em] sm:gap-2.5 sm:px-5 sm:py-3 sm:text-[11px] sm:tracking-[0.18em]"
              style={{ animationDelay: `${950 + i * 80}ms` }}
            >
              <span aria-hidden="true" className="intro-pulse-dot hidden h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6F135] min-[400px]:block" />
              <span className="display text-sm text-[#C6F135] sm:text-base">{value}</span>
              <span className="text-[#d6d8dd]">{label}</span>
            </span>
          ))}
        </div>
        <div className="mt-5 hidden items-end gap-1.5 sm:flex" aria-hidden="true">
          {Array.from({ length: 36 }).map((_, i) => {
            const centre = 1 - Math.abs(i - 17.5) / 18;
            return (
              <span key={i} className="intro-tick block w-[2px] rounded" style={{ height: `${5 + Math.round(centre * 15)}px`, backgroundColor: i % 9 === 4 ? "#C6F135" : "rgba(198,241,53,0.45)", animationDelay: `${1150 + i * 12}ms` }} />
            );
          })}
        </div>
      </div>

      {/* Lime hairline rides the curtain's bottom lip during exit —
          the continuity fallback when no FLIP morph runs (hero ring
          off-viewport): it draws outward from centre as the curtain
          lifts, handing the eye to the hero's lime accents. */}
      <div aria-hidden="true" data-intro-hairline className="absolute inset-x-0 bottom-0 z-10 h-[3px] origin-center bg-gradient-to-r from-transparent via-[#C6F135] to-transparent" style={{ opacity: exiting ? 1 : 0, transform: exiting ? "scaleX(1)" : "scaleX(0.2)", transition: "opacity 200ms ease-out, transform 450ms cubic-bezier(0.76, 0, 0.24, 1)", boxShadow: "0 0 18px rgba(198,241,53,0.65)" }} />

      {/* Non-blocking affordance, stated plainly. */}
      <p
        className="intro-rise absolute bottom-[max(4.75rem,calc(env(safe-area-inset-bottom)+4.25rem))] inset-x-0 z-10 whitespace-nowrap text-center text-[10px] font-semibold tracking-[0.32em] text-[#a9acb3] transition-opacity duration-[450ms]"
        style={{ animationDelay: "1350ms", opacity: exiting ? 0 : undefined }}
      >
        TAP · SCROLL · ANY KEY TO ENTER
      </p>

      {/* SKIP: small, bottom-centre, clearly tappable (44px), visible
          by 400ms, flanked by hairlines that draw in with it. */}
      <div
        data-intro-skip="visible-by-400ms"
        className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 transition-opacity duration-[450ms]"
        style={{ opacity: exiting ? 0 : 1, pointerEvents: exiting ? "none" : undefined }}
      >
        <span
          aria-hidden="true"
          className="intro-hairline-l h-px w-10 bg-gradient-to-l from-[rgba(198,241,53,0.75)] to-transparent sm:w-16"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => { document.querySelectorAll<HTMLElement>("#hero .letter-rise").forEach((el) => { if (!el.dataset.laneGRescaled) { const ms = parseFloat(el.style.animationDelay); if (Number.isFinite(ms)) { el.dataset.laneGRescaled = "1"; el.style.animationDelay = `${Math.round(ms * 0.22)}ms`; } } }); document.documentElement.classList.add("intro-done"); setPhase("done"); }}
          className="intro-skip pointer-events-auto inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[rgba(220,222,228,0.28)] bg-[#141613]/90 px-5 text-[10px] font-semibold tracking-[0.3em] text-[#d6d8dd] transition-colors duration-300 hover:border-[#C6F135] hover:text-[#C6F135] active:scale-95"
          style={{ pointerEvents: exiting ? "none" : "auto" }}
        >
          SKIP <span aria-hidden="true" className="text-[#C6F135]">→</span>
        </button>
        <span
          aria-hidden="true"
          className="intro-hairline-r h-px w-10 bg-gradient-to-r from-[rgba(198,241,53,0.75)] to-transparent sm:w-16"
        />
      </div>
    </div>
    {/* FLIP clone: chrome + lime ring only (ST/dial fade with the
        content), travelling from the intro ring rect to the hero
        orbit ellipse as the curtain lifts, fading into the real
        hero ring over the last ~150ms. Sibling of the curtain, not a
        child: fixed inside its transform + overflow-hidden would
        be clipped and carried up with it. */}
    {exiting && ringFlip && (
      <div
        aria-hidden="true"
        data-intro-ring-flip
        className="pointer-events-none fixed left-0 top-0 z-[201] will-change-transform"
        style={{
          width: ringFlip.size,
          height: ringFlip.size,
          opacity: ringFlipActive ? 0 : 1,
          transform: ringFlipActive
            ? `translate(${ringFlip.toX}px, ${ringFlip.toY}px) rotate(-14deg) scale(${ringFlip.scaleX}, ${ringFlip.scaleY})`
            : `translate(${ringFlip.fromX}px, ${ringFlip.fromY}px) rotate(0deg) scale(1, 1)`,
          transition:
            "transform 450ms cubic-bezier(0.76, 0, 0.24, 1), opacity 150ms ease-out 300ms",
        }}
      >
        <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" role="presentation">
          <defs>
            <linearGradient id="intro-flip-chrome" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f5f6f8" />
              <stop offset="38%" stopColor="#9ba0a8" />
              <stop offset="55%" stopColor="#e8eaee" />
              <stop offset="78%" stopColor="#6f747d" />
              <stop offset="100%" stopColor="#dfe2e7" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="80" fill="none" stroke="url(#intro-flip-chrome)" strokeWidth="2.5" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 6px rgba(233,235,239,0.35))" }} />
          <circle cx="100" cy="100" r="68" fill="none" stroke="#C6F135" strokeWidth="5" strokeLinecap="round" strokeDasharray={LIME_C} strokeDashoffset={LIME_C * (1 - progress)} transform="rotate(-90 100 100)" style={{ opacity: progress > 0 ? 1 : 0, filter: "drop-shadow(0 0 8px rgba(198,241,53,0.6))" }} />
        </svg>
      </div>
    )}
    </>,
    document.body,
  );
}
