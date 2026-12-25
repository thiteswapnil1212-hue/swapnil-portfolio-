"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Entry lane (2026-12-25): Name-mask + Proof-first hybrid.
 *
 * One memorable moment, then proof — never a second show:
 * - SWAPNIL THITE rises through a clip mask (chrome + outline), the role
 *   line and proof chips land inside the same timeline, then the name
 *   block FLIP-travels into the hero lockup (recruiter h1 / client name
 *   plate, marked data-entry-name-target) while the portrait settles and
 *   the curtain fades. The sculpture stays ambient, never the entry hero.
 * - Budgets: client <=1.8s, recruiter <=1.2s, repeat visit in the same
 *   session = 0.4s micro-entry (sessionStorage). SKIP always visible,
 *   tap/scroll/key ends instantly, prefers-reduced-motion = no entry.
 * - Overlay only (aria-hidden, pointer-events-none except SKIP): hero
 *   content is server-rendered underneath, SEO/LCP never gated, no
 *   scroll lock, no layout shift after settle.
 * - Audience decided synchronously (?mode= / persisted / route), same
 *   precedence as lib/store.ts, so frame one is the right audience.
 *   No sound, no fake counter, no mode-door.
 */

type Mode = "recruiter" | "client";
type Phase = "hidden" | "showing" | "exiting" | "done";

const MODE_STORAGE_KEY = "swapnil-portfolio-mode-v2";
const SEEN_KEY = "swapnil-entry-seen-v1";

/* Exit start + exit duration = total budget per audience. */
const TIMING = {
  client: { exitStart: 1350, exit: 450 },
  recruiter: { exitStart: 750, exit: 450 },
  repeat: { exitStart: 120, exit: 280 },
} as const;

const ROLE_LINE: Record<Mode, string> = {
  recruiter: "Software Engineering / AI Product Intern",
  client: "Premium Websites & AI Tools · Pune / Remote",
};

/* Proof inside the entry, final values only — the same facts the hero
   and proof strip carry (10 PRs verified 2026-12-24 night). */
const PROOF_CHIPS: Record<Mode, ReadonlyArray<readonly [string, string]>> = {
  recruiter: [
    ["3", "LIVE PRODUCTS"],
    ["10", "PRS IN REVIEW"],
    ["1,389", "ANVIX TESTS"],
    ["APK", "DIRECT DOWNLOAD"],
  ],
  client: [
    ["₹9,999", "FROM"],
    ["3", "LIVE BUILDS"],
    ["2 DAYS", "FREE MOCKUP"],
    ["10", "PRODUCTS"],
  ],
};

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

function decideInitial(): { show: boolean; mode: Mode; repeat: boolean } {
  if (typeof window === "undefined") return { show: false, mode: "client", repeat: false };
  const mode = readModeSync();
  if ((window as unknown as { __introFailsafe?: boolean }).__introFailsafe) {
    return { show: false, mode, repeat: false };
  }
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return { show: false, mode, repeat: false };
    }
  } catch {
    /* matchMedia unavailable — treat as no preference */
  }
  let repeat = false;
  try {
    repeat = window.sessionStorage.getItem(SEEN_KEY) === "1";
    window.sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* storage unavailable — full entry, still capped */
  }
  return { show: true, mode, repeat };
}

/** One masked line: letters rise through the clip, stagger per letter. */
function MaskedLine({
  text,
  className,
  delay,
  fast,
}: {
  text: string;
  className: string;
  delay: number;
  fast: boolean;
}) {
  return (
    <span className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
      {text.split("").map((ch, i) => (
        <span
          key={i}
          className={`entry-letter ${className}`}
          style={{ animationDelay: `${delay + i * (fast ? 18 : 38)}ms` }}
        >
          {ch}
        </span>
      ))}
    </span>
  );
}

type NameFlip = { dx: number; dy: number; scale: number };

export default function Intro() {
  const [initial, setInitial] = useState<{ show: boolean; mode: Mode; repeat: boolean }>({
    show: false,
    mode: "client",
    repeat: false,
  });
  const [delayScale, setDelayScale] = useState(1);
  const [phase, setPhase] = useState<Phase>("hidden");
  const [flip, setFlip] = useState<NameFlip | null>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const cleanupRef = useRef<(() => void) | null>(null);

  const timing = initial.repeat ? TIMING.repeat : TIMING[initial.mode];

  useEffect(() => {
    if (phase === "done") cleanupRef.current?.();
  }, [phase]);

  useEffect(() => {
    const decided = decideInitial();
    setInitial(decided);
    document.getElementById("intro-cover")?.remove();
    if (!decided.show) {
      document.documentElement.classList.add("intro-done");
      return;
    }
    setPhase("showing");
    phaseRef.current = "showing";
    /* Entry clock runs from navigation, not mount: if hydration was
       slow, beats compress instead of pushing the total past budget. */
    const budget = decided.repeat ? TIMING.repeat : TIMING[decided.mode];
    const elapsed = performance.now();
    const minHold = decided.repeat ? 40 : decided.mode === "recruiter" ? 220 : 350;
    const exitIn = Math.max(minHold, budget.exitStart - elapsed);
    setDelayScale(Math.min(1, Math.max(0.3, exitIn / budget.exitStart)));

    let cancelled = false;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    /* Hero letter/proof delays are authored for a standalone entrance;
       compress them so proof lands inside the entry budget, not after. */
    const rescaleHeroDelays = () => {
      document.querySelectorAll<HTMLElement>("#hero .letter-rise").forEach((el) => {
        if (el.dataset.entryRescaled) return;
        const ms = parseFloat(el.style.animationDelay);
        if (!Number.isFinite(ms)) return;
        el.dataset.entryRescaled = "1";
        el.style.animationDelay = `${Math.round(ms * 0.22)}ms`;
      });
      document.querySelectorAll<HTMLElement>("#hero [data-proof-node]").forEach((el, i) => {
        const li = el.closest("li") as HTMLElement | null;
        if (li && !li.dataset.entryRescaled) {
          li.dataset.entryRescaled = "1";
          li.style.setProperty("--proof-delay", `${i * 90}ms`);
        }
      });
    };
    rescaleHeroDelays();

    const beginExit = () => {
      if (cancelled || phaseRef.current !== "showing") return;
      /* FLIP: intro name block -> hero lockup. Measure before any exit
         transform. Guarded: off-viewport or implausible target = plain
         curtain fade, the lime hairline carries continuity. */
      try {
        const from = nameRef.current?.getBoundingClientRect();
        const target = document
          .querySelector<HTMLElement>("[data-entry-name-target]")
          ?.getBoundingClientRect();
        if (from && target && from.width > 80 && target.width > 40) {
          const toCx = target.left + target.width / 2;
          const toCy = target.top + target.height / 2;
          if (toCx > 0 && toCx < window.innerWidth && toCy > -40 && toCy < window.innerHeight) {
            setFlip({
              dx: toCx - (from.left + from.width / 2),
              dy: toCy - (from.top + from.height / 2),
              scale: Math.min(1, Math.max(0.08, target.width / from.width)),
            });
            document.documentElement.classList.add("entry-travelling");
          }
        }
      } catch {
        /* measurement failed — fade fallback */
      }
      rescaleHeroDelays();
      document.documentElement.classList.add("entry-settling");
      /* Release hero into the exit so headline/portrait settle in the
         same timeline as the travelling name — overlap, not a cut. */
      later(() => document.documentElement.classList.add("intro-done"), 90);
      setPhase("exiting");
      later(() => {
        if (!cancelled) {
          document.documentElement.classList.remove("entry-travelling", "entry-settling");
          setPhase("done");
        }
      }, timing.exit);
    };

    later(beginExit, exitIn);

    const finishInstantly = () => {
      if (phaseRef.current === "showing" || phaseRef.current === "exiting") {
        rescaleHeroDelays();
        document.documentElement.classList.add("intro-done");
        document.documentElement.classList.remove("entry-travelling", "entry-settling");
        setPhase("done");
      }
    };
    const startScrollY = window.scrollY;
    const onScroll = () => {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === "hidden" || phase === "done") return null;

  const exiting = phase === "exiting";
  const mode = initial.mode;
  const fast = initial.repeat || mode === "recruiter";
  const chipDelay = Math.round((initial.repeat ? 0 : mode === "recruiter" ? 380 : 680) * delayScale);
  const roleDelay = Math.round((initial.repeat ? 0 : mode === "recruiter" ? 300 : 560) * delayScale);

  return createPortal(
    <div
      aria-hidden="true"
      data-entry-phase={phase}
      data-entry-mode={mode}
      data-entry-repeat={initial.repeat ? "1" : "0"}
      className="pointer-events-none fixed inset-0 z-[200] flex items-center justify-center overflow-hidden"
    >
      {/* Curtain fades on exit; the travelling name stays solid above it. */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: "#0B0C0A",
          backgroundImage:
            "radial-gradient(ellipse 85% 70% at 50% 42%, #23261e 0%, #141613 55%, #0B0C0A 88%)",
          opacity: exiting ? 0 : 1,
          transition: `opacity ${timing.exit}ms cubic-bezier(0.76, 0, 0.24, 1)`,
        }}
      />
      <style>{`
        @keyframes entry-letter {
          0% { opacity: 0; transform: translateY(112%); }
          45% { opacity: 1; }
          100% { opacity: 1; transform: translateY(0); }
        }
        .entry-letter {
          display: inline-block;
          animation: entry-letter 0.55s cubic-bezier(0.22, 1, 0.36, 1) backwards;
          will-change: transform, opacity;
        }
        .entry-chrome {
          color: #e9ebef;
          background: linear-gradient(105deg, #6f747d 0%, #9ba0a8 22%, #ffffff 42%, #e8eaee 52%, #8b9099 68%, #dfe2e7 100%);
          background-size: 220% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .entry-outline {
          color: transparent;
          -webkit-text-stroke: 1.5px rgba(232, 234, 238, 0.6);
        }
        @keyframes entry-rise {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .entry-rise { animation: entry-rise 0.5s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
        @keyframes entry-line { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .entry-line { transform-origin: left; animation: entry-line 0.7s cubic-bezier(0.76, 0, 0.24, 1) backwards; }
        @keyframes entry-skip-in { from { opacity: 0; } to { opacity: 1; } }
        .entry-skip { animation: entry-skip-in 300ms ease-out both; }
        /* Hero lockup hides while the intro name travels onto it, then
           this style unmounts with the overlay and the real lockup is
           simply there — no duplicate name, no jump. */
        html.entry-travelling [data-entry-name-target] { opacity: 0 !important; }
        @keyframes entry-portrait-settle {
          from { opacity: 0.55; transform: translateY(14px) scale(0.965); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        html.entry-settling [data-hero-ring-target] {
          animation: entry-portrait-settle 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

      {/* Faint blueprint grid, same whisper as the hero stage. */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(205,222,178,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(205,222,178,0.04) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse 90% 80% at 50% 45%, black 30%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 80% at 50% 45%, black 30%, transparent 78%)",
          opacity: exiting ? 0 : 1,
          transition: `opacity ${timing.exit}ms ease-out`,
        }}
      />

      <div className="relative z-10 flex w-full max-w-5xl flex-col items-center px-4 pb-16 text-center sm:px-5 sm:pb-0">
        {/* The name: mask reveal, then FLIP travel into the hero lockup. */}
        <div
          ref={nameRef}
          data-entry-name
          className="display font-semibold uppercase leading-[0.88] tracking-tight will-change-transform"
          style={{
            transform:
              exiting && flip
                ? `translate(${flip.dx}px, ${flip.dy}px) scale(${flip.scale})`
                : exiting
                  ? "translateY(-24px) scale(0.99)"
                  : "none",
            opacity: exiting ? 0 : 1,
            transition: `transform ${timing.exit}ms cubic-bezier(0.76, 0, 0.24, 1), opacity 140ms ease-out ${Math.max(0, timing.exit - 140)}ms`,
          }}
        >
          <span className="block text-[min(15vw,9dvh)] sm:text-8xl lg:text-9xl xl:text-[8.5rem]">
            <MaskedLine text="SWAPNIL" className="entry-chrome" delay={Math.round((fast ? 30 : 90) * delayScale)} fast={fast} />
          </span>
          <span className="block text-[min(15vw,9dvh)] sm:text-8xl lg:text-9xl xl:text-[8.5rem]">
            <MaskedLine text="THITE" className="entry-outline" delay={Math.round((fast ? 110 : 300) * delayScale)} fast={fast} />
          </span>
        </div>

        <div
          className="entry-line mt-5 h-[3px] w-40 bg-gradient-to-r from-[#C6F135] to-transparent sm:mt-7 sm:w-56"
          style={{
            animationDelay: `${roleDelay}ms`,
            opacity: exiting ? 0 : 1,
            transition: "opacity 200ms ease-out",
          }}
        />

        <p
          className="entry-rise mt-4 max-w-full text-[10px] font-semibold uppercase leading-relaxed tracking-[0.22em] text-[#C6F135] sm:mt-5 sm:text-[13px] sm:tracking-[0.3em]"
          style={{
            animationDelay: `${roleDelay}ms`,
            opacity: exiting ? 0 : undefined,
            transition: "opacity 200ms ease-out",
          }}
        >
          {ROLE_LINE[mode]}
        </p>

        {/* Proof-first: chips land inside the entry, final values only. */}
        {!initial.repeat && (
          <div
            className="mt-5 grid w-full max-w-[21rem] grid-cols-2 gap-2 sm:mt-6 sm:flex sm:max-w-2xl sm:flex-wrap sm:items-center sm:justify-center sm:gap-2.5"
            style={{ opacity: exiting ? 0 : 1, transition: "opacity 200ms ease-out" }}
          >
            {PROOF_CHIPS[mode].map(([value, label], i) => (
              <span
                key={label}
                className="entry-rise inline-flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[rgba(220,222,228,0.18)] bg-[#141613]/90 px-2 py-2.5 text-[10px] font-semibold tracking-[0.08em] min-[400px]:gap-2 min-[400px]:px-3 sm:gap-2.5 sm:px-5 sm:py-3 sm:text-[11px] sm:tracking-[0.18em]"
                style={{ animationDelay: `${chipDelay + i * Math.round(70 * delayScale)}ms` }}
              >
                <span className="display text-sm text-[#C6F135] sm:text-base">{value}</span>
                <span className="text-[#d6d8dd]">{label}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Lime hairline rides the bottom edge during exit. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 z-10 h-[3px] origin-center bg-gradient-to-r from-transparent via-[#C6F135] to-transparent"
        style={{
          opacity: exiting ? 1 : 0,
          transform: exiting ? "scaleX(1)" : "scaleX(0.2)",
          transition: `opacity 200ms ease-out, transform ${timing.exit}ms cubic-bezier(0.76, 0, 0.24, 1)`,
        }}
      />

      {/* SKIP: small, bottom-centre, 44px tap target, visible from the
          first frames in every variant including repeat micro-entry. */}
      <div
        data-entry-skip="always"
        className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-20 -translate-x-1/2 transition-opacity duration-200"
        style={{ opacity: exiting ? 0 : 1, pointerEvents: exiting ? "none" : undefined }}
      >
        <button
          type="button"
          tabIndex={-1}
          onClick={() => {
            document.documentElement.classList.add("intro-done");
            document.documentElement.classList.remove("entry-travelling", "entry-settling");
            setPhase("done");
          }}
          className="entry-skip pointer-events-auto inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[rgba(220,222,228,0.28)] bg-[#141613]/90 px-5 text-[10px] font-semibold tracking-[0.3em] text-[#d6d8dd] transition-colors duration-300 hover:border-[#C6F135] hover:text-[#C6F135] active:scale-95"
          style={{ pointerEvents: exiting ? "none" : "auto" }}
        >
          SKIP <span aria-hidden="true" className="text-[#C6F135]">→</span>
        </button>
      </div>
    </div>,
    document.body,
  );
}
