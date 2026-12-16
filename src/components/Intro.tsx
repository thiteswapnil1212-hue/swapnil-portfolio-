"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Useful loading intro — ~3.1s premium, never blocking.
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
 * - Once per session (sessionStorage), prefers-reduced-motion = no intro.
 * - Content/SEO is never gated: this is an aria-hidden overlay only, the
 *   page underneath is fully rendered and reachable. The overlay itself is
 *   pointer-events-none (only SKIP takes clicks), so clicks/scroll/keys
 *   reach the page AND finish the intro instantly. Nothing is focus-trapped
 *   or scroll-locked.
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
 *   ssr:false keeps the synchronous session/reduced-motion/mode decision on
 *   the first client frame with no hydration mismatch, and keeps the SSR
 *   HTML purely the real content. A plain import also works (server renders
 *   null) but React will warn about the client-only overlay on hydration.
 */

type Mode = "recruiter" | "client";
type Phase = "hidden" | "showing" | "exiting" | "done";

/** Once-per-session flag. Versioned so a future redesign can replay once. */
const SESSION_KEY = "swapnil-intro-seen-v1";
/** Must match the zustand persist key in lib/store.ts. */
const MODE_STORAGE_KEY = "swapnil-portfolio-mode-v2";
/** Hero portrait both modes paint first (PortraitSlot). */
const PORTRAIT_SRC = "/swapnil-cutout.png";

/* Timeline: assets may settle sooner, but the name/chips need their moment;
   assets may settle later, but the veil never overstays. Exit starts at
   max(asset-settled, FLOOR) capped at EXIT_START_CAP, then EXIT_MS of fade:
   fully gone by 3000 + 450 = 3450ms from mount, worst case. User asked
   2026-12-16 for a longer, richer opening; skip/interaction still instant. */
const FLOOR_MS = 2600;
const EXIT_START_CAP_MS = 3000;
const EXIT_MS = 450;

/* Real-progress weights. Each segment settles only on its load event. */
const WEIGHT_PORTRAIT = 0.55;
const WEIGHT_DISPLAY_FONT = 0.25;
const WEIGHT_FONTS_READY = 0.2;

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
    ["10", "PROJECTS SHOWN"],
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
 * swaps the role line in, no repeat-session or reduced-motion flash.
 * Server render is always hidden (content paints ungated); integrate with
 * dynamic ssr:false so the client decision is the first frame.
 */
function decideInitial(): { show: boolean; mode: Mode } {
  if (typeof window === "undefined") return { show: false, mode: "client" };
  const mode = readModeSync();
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return { show: false, mode };
    }
  } catch {
    /* matchMedia unavailable — treat as no preference */
  }
  try {
    if (window.sessionStorage.getItem(SESSION_KEY)) return { show: false, mode };
  } catch {
    /* storage blocked: cannot remember, so show (marking will fail silently) */
  }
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
          style={{ animationDelay: `${delay + i * 65}ms` }}
        >
          {ch}
        </span>
      ))}
    </span>
  );
}

export default function Intro() {
  const [initial] = useState(decideInitial);
  const [phase, setPhase] = useState<Phase>(initial.show ? "showing" : "hidden");
  /* 0..1, advanced only by real asset-settled events in the effect below. */
  const [progress, setProgress] = useState(0);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const cleanupRef = useRef<(() => void) | null>(null);

  /* Once done (skip, interaction, or natural exit), detach every listener
     and timer — the overlay must leave zero footprint on the page. */
  useEffect(() => {
    if (phase === "done") cleanupRef.current?.();
  }, [phase]);

  useEffect(() => {
    if (!initial.show) return;

    /* Mark seen the moment it shows: a mid-intro reload must not replay it. */
    try {
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* storage blocked — intro may repeat next load, nothing else breaks */
    }

    let cancelled = false;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };
    const startedAt = performance.now();

    const beginExit = () => {
      if (cancelled || phaseRef.current !== "showing") return;
      setPhase("exiting");
      later(() => {
        if (!cancelled) setPhase("done");
      }, EXIT_MS);
    };

    /* Hard cap: gone by ~3.45s even if an asset never settles. The arc is
       left wherever real progress put it — no fake completion. */
    later(beginExit, EXIT_START_CAP_MS);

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

  /* Ring geometry: chrome r=72 (C≈452.4), lime progress r=62 (C≈389.6). */
  const CHROME_C = 2 * Math.PI * 72;
  const LIME_C = 2 * Math.PI * 62;

  return (
    <div
      aria-hidden="true"
      data-intro-phase={phase}
      className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center overflow-hidden"
    >
      {/* Self-contained keyframes (single-file lane; no globals.css edit).
          Backwards fill only: every element's resting state is its final
          state, so text/values are correct even if animation never runs. */}
      <style>{`
        @keyframes intro-veil-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes intro-ring-draw {
          from { stroke-dashoffset: ${CHROME_C.toFixed(1)}; opacity: 0.25; }
          to { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes intro-letter {
          from { opacity: 0; transform: translateY(0.55em) rotate(2deg); }
          to { opacity: 1; transform: translateY(0) rotate(0deg); }
        }
        @keyframes intro-rise {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .intro-chrome-ring {
          stroke-dasharray: ${CHROME_C.toFixed(1)};
          animation: intro-ring-draw 1.7s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .intro-letter {
          display: inline-block;
          animation: intro-letter 0.85s cubic-bezier(0.22, 1, 0.36, 1) backwards;
          will-change: transform, opacity;
        }
        .intro-chrome-text {
          color: #e9ebef;
          background: linear-gradient(105deg, #f5f6f8 0%, #9ba0a8 38%, #e8eaee 55%, #6f747d 78%, #dfe2e7 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .intro-outline-text {
          color: transparent;
          -webkit-text-stroke: 1px rgba(232, 234, 238, 0.55);
        }
        .intro-rise { animation: intro-rise 0.7s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
        @keyframes intro-orbit { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes intro-orbit-rev { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        @keyframes intro-breathe { 0%,100% { transform: scale(1); } 50% { transform: scale(1.035); } }
        @keyframes intro-shine { from { transform: translateX(-130%) skewX(-18deg); } to { transform: translateX(240%) skewX(-18deg); } }
        @keyframes intro-tick { from { opacity: 0; transform: scaleY(0.3); } to { opacity: 1; transform: scaleY(1); } }
        .intro-orbit { animation: intro-orbit 7s linear infinite; transform-origin: 50% 50%; transform-box: fill-box; }
        .intro-orbit-rev { animation: intro-orbit-rev 11s linear infinite; transform-origin: 50% 50%; transform-box: fill-box; }
        .intro-breathe { animation: intro-breathe 3.2s ease-in-out infinite; }
        .intro-shine { animation: intro-shine 1.6s cubic-bezier(0.22,1,0.36,1) 1.15s both; }
        .intro-tick { animation: intro-tick 0.5s cubic-bezier(0.22,1,0.36,1) backwards; transform-origin: center; }
      `}</style>

      {/* Charcoal veil: near-opaque so the assembly reads as the moment,
          fading in fast (140ms) so a post-hydration mount never pops, and
          fading out on exit to hand over to the already-painted hero. */}
      <div
        className="absolute inset-0 transition-opacity duration-[450ms] ease-out"
        style={{
          opacity: exiting ? 0 : 1,
          animation: exiting ? undefined : "intro-veil-in 140ms ease-out both",
          background:
            "radial-gradient(ellipse 80% 65% at 50% 42%, #20231c 0%, #141613 52%, #0b0c0a 85%)",
        }}
      />
      {/* Faint blueprint grid, same whisper as the hero stage. */}
      <div
        className="absolute inset-0 transition-opacity duration-[450ms] ease-out"
        style={{
          opacity: exiting ? 0 : 1,
          backgroundImage:
            "linear-gradient(rgba(205,222,178,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(205,222,178,0.04) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "radial-gradient(ellipse 90% 80% at 50% 45%, black 30%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 80% at 50% 45%, black 30%, transparent 78%)",
        }}
      />

      <div
        className="relative flex flex-col items-center px-5 text-center transition-all duration-[450ms] ease-out"
        style={{
          opacity: exiting ? 0 : 1,
          transform: exiting ? "translateY(-10px) scale(0.99)" : "none",
        }}
      >
        {/* Chrome ring draws; lime arc inside it = real asset progress. */}
        <div className="intro-breathe relative h-36 w-36 sm:h-44 sm:w-44">
          <svg viewBox="0 0 160 160" className="h-full w-full" role="presentation">
            <defs>
              <linearGradient id="intro-chrome" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f5f6f8" />
                <stop offset="38%" stopColor="#9ba0a8" />
                <stop offset="55%" stopColor="#e8eaee" />
                <stop offset="78%" stopColor="#6f747d" />
                <stop offset="100%" stopColor="#dfe2e7" />
              </linearGradient>
            </defs>
            <circle
              cx="80"
              cy="80"
              r="72"
              fill="none"
              stroke="url(#intro-chrome)"
              strokeWidth="2"
              strokeLinecap="round"
              transform="rotate(-90 80 80)"
              className="intro-chrome-ring"
            />
            <circle
              cx="80"
              cy="80"
              r="62"
              fill="none"
              stroke="rgba(220,222,228,0.14)"
              strokeWidth="3.5"
            />
            <circle
              cx="80"
              cy="80"
              r="62"
              fill="none"
              stroke="#c6f135"
              strokeWidth="3.5"
              strokeLinecap="round"
              transform="rotate(-90 80 80)"
              strokeDasharray={LIME_C}
              strokeDashoffset={LIME_C * (1 - progress)}
              style={{
                /* No round-cap dot at zero: arc appears only on real progress. */
                opacity: progress > 0 ? 1 : 0,
                transition:
                  "stroke-dashoffset 350ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out",
                filter: "drop-shadow(0 0 6px rgba(198,241,53,0.55))",
              }}
            />
            <g className="intro-orbit">
              <ellipse cx="80" cy="80" rx="76" ry="30" fill="none" stroke="rgba(198,241,53,0.35)" strokeWidth="1" transform="rotate(-24 80 80)" />
              <circle cx="152" cy="58" r="3" fill="#c6f135" />
            </g>
            <g className="intro-orbit-rev">
              <ellipse cx="80" cy="80" rx="76" ry="34" fill="none" stroke="rgba(220,222,228,0.22)" strokeWidth="1" transform="rotate(28 80 80)" />
              <circle cx="10" cy="96" r="2.2" fill="#e9ebef" />
            </g>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="display flex items-baseline text-4xl font-semibold tracking-tight sm:text-5xl">
              <span className="intro-chrome-text">ST</span>
              <span className="text-[#c6f135]">.</span>
            </span>
            <span className="mt-1 text-[9px] font-semibold tracking-[0.34em] text-[#a9acb3]">
              PUNE · INDIA
            </span>
          </div>
        </div>

        {/* Name assembles; final text is in the DOM from the first frame. */}
        <p className="display relative mt-8 overflow-hidden px-2 py-1 font-semibold uppercase leading-[0.9] tracking-tight">
          <span className="block text-[15vw] sm:inline sm:text-6xl lg:text-7xl">
            <Letters text="SWAPNIL" className="intro-chrome-text" delay={250} />
          </span>{" "}
          <span className="block text-[15vw] sm:inline sm:text-6xl lg:text-7xl">
            <Letters text="THITE" className="intro-outline-text" delay={800} />
          </span>
          <span aria-hidden="true" className="intro-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[rgba(198,241,53,0.16)] to-transparent" />
        </p>

        {/* Correct audience from the first frame (synchronous mode read). */}
        <p
          className="intro-rise mt-5 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#c6f135] sm:text-xs"
          style={{ animationDelay: "1450ms" }}
        >
          {ROLE_LINE[mode]}
        </p>

        {/* Proof chips land staggered on final values only — no count-up. */}
        <div className="mt-6 flex max-w-xl flex-wrap items-center justify-center gap-2">
          {PROOF_CHIPS[mode].map(([value, label], i) => (
            <span
              key={label}
              className="intro-rise inline-flex items-baseline gap-2 rounded-full border border-[rgba(220,222,228,0.16)] bg-[#141613]/85 px-4 py-2.5 text-[11px] font-semibold tracking-[0.16em]"
              style={{ animationDelay: `${1650 + i * 160}ms` }}
            >
              <span className="display text-sm text-[#c6f135]">{value}</span>
              <span className="text-[#d6d8dd]">{label}</span>
            </span>
          ))}
        </div>
        <div className="mt-7 flex items-end gap-1.5" aria-hidden="true">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} className="intro-tick block w-[2px] rounded bg-[rgba(198,241,53,0.55)]" style={{ height: `${6 + (i % 4) * 4}px`, animationDelay: `${1900 + i * 35}ms` }} />
          ))}
        </div>
      </div>

      {/* Non-blocking affordance, stated plainly. */}
      <p
        className="intro-rise absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] inset-x-0 whitespace-nowrap text-center text-[10px] font-semibold tracking-[0.3em] text-[#a9acb3] transition-opacity duration-[450ms]"
        style={{ animationDelay: "2150ms", opacity: exiting ? 0 : undefined }}
      >
        TAP · SCROLL · ANY KEY TO ENTER
      </p>

      {/* SKIP: visible from the first frame (no entrance animation), the one
          element that takes pointer events. tabIndex -1 keeps it out of the
          tab order inside this aria-hidden overlay — keyboard users finish
          with any key, screen-reader users already have the real content. */}
      <button
        type="button"
        tabIndex={-1}
        onClick={() => setPhase("done")}
        className="pointer-events-auto absolute right-5 top-[max(1.25rem,env(safe-area-inset-top))] inline-flex min-h-11 items-center rounded-full border border-[rgba(220,222,228,0.28)] bg-[#0b0c0a]/70 px-5 text-[11px] font-semibold tracking-[0.28em] text-[#f4f4f5] transition-opacity duration-[450ms] hover:border-[#c6f135] hover:text-[#c6f135]"
        style={{ opacity: exiting ? 0 : 1, pointerEvents: exiting ? "none" : "auto" }}
      >
        SKIP
      </button>
    </div>
  );
}
