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
 * - Budgets (Swapnil 2026-12-25: "ache khase animation laga 5 second
 *   ke ke to ache se dikh paye" + "aur kaam kr uspe" + 23:27
 *   "refresh krne ke baad bhi ana chahiye"): client 5.0s full
 *   sequence, recruiter 3.7s same language compressed — EVERY load
 *   and refresh plays the full entry, no once-per-session gate.
 *   Beats: letters rise -> chrome sweep + outline fill -> portrait
 *   ring reveal -> lime line + role mask -> proof chips one by one
 *   -> hold -> FLIP travel, hero cascades in. SKIP prominent always,
 *   tap/scroll/key ends instantly — 5s never traps anyone.
 *   tap/scroll/key ends instantly, prefers-reduced-motion = no entry.
 * - Overlay only (aria-hidden, pointer-events-none except SKIP): hero
 *   content is server-rendered underneath, SEO/LCP never gated, no
 *   scroll lock, no layout shift after settle.
 * - Audience decided synchronously (?mode= / persisted / route), same
 *   precedence as lib/store.ts, so frame one is the right audience.
 *   No sound, no fake counter, no mode-door.
 */

type Mode = "recruiter" | "client";
type Phase = "hidden" | "showing" | "exiting" | "shield" | "done";

const MODE_STORAGE_KEY = "swapnil-portfolio-mode-v2";

/* Entry plays on every full load/refresh (Swapnil 2026-12-25), but NOT
   on in-app navigation back home (apps -> home replayed 5s + re-locked
   scroll, 2026-12-26 audit). Module state resets on a real reload and
   survives SPA route changes, which is exactly that split. */
let entryPlayedThisDocument = false;

/* Exit start + exit duration = total budget per audience. */
const TIMING = {
  client: { exitStart: 4200, exit: 800 },
  recruiter: { exitStart: 3000, exit: 700 },
} as const;

/* Per-beat pacing. Delays are authored against TIMING above: name
   letters rise first, lime line + role land next, proof chips stagger
   in and hold readable before the travel exit begins. */
const PACING = {
  client: { letterDelay: [0, 380], stagger: 70, letterDur: 850, portrait: 950, role: 1450, chips: 1900, chipStagger: 200 },
  recruiter: { letterDelay: [0, 300], stagger: 55, letterDur: 750, portrait: 720, role: 1080, chips: 1400, chipStagger: 150 },
} as const;

const ROLE_LINE: Record<Mode, string> = {
  recruiter: "Software Engineering / AI Product Intern",
  client: "Premium Websites & AI Tools · Pune / Remote",
};

/* Proof inside the entry, final values only — the same facts the hero
   and proof strip carry (1 PR merged · 15 in review, verified 2026-12-26). */
const PROOF_CHIPS: Record<Mode, ReadonlyArray<readonly [string, string]>> = {
  recruiter: [
    ["3", "LIVE PRODUCTS"],
    ["1", "PR MERGED · 15 IN REVIEW"],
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

function decideInitial(): { show: boolean; mode: Mode } {
  if (typeof window === "undefined") return { show: false, mode: "client" };
  const mode = readModeSync();
  if ((window as unknown as { __introFailsafe?: boolean }).__introFailsafe) {
    return { show: false, mode };
  }
  if (entryPlayedThisDocument) return { show: false, mode };
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return { show: false, mode };
    }
  } catch {
    /* matchMedia unavailable — treat as no preference */
  }
  /* Scrolled refresh: browser restored a mid-page position — playing
     the hero entry over cards/proof is a glitch, not a refresh entry.
     Top-of-page refresh still plays in full every time. */
  try {
    if (window.scrollY > 240) return { show: false, mode };
  } catch { /* scrollY unavailable */ }
  /* Every load/refresh plays the full entry (Swapnil 2026-12-25
     23:27). Cover holds until the first beat can paint, so refresh
     has no hero flash, blank gap or clipped letters. */
  return { show: true, mode };
}

/** One masked line: letters rise through the clip, stagger per letter. */
function MaskedLine({
  text,
  className,
  delay,
  stagger,
  duration,
}: {
  text: string;
  className: string;
  delay: number;
  stagger: number;
  duration: number;
}) {
  return (
    <span className="block overflow-hidden px-[0.07em] -mx-[0.07em] pb-[0.16em] -mb-[0.16em] pt-[0.09em] -mt-[0.09em] [perspective:720px]">
      {text.split("").map((ch, i) => (
        <span
          key={i}
          className="entry-letter"
          style={{
            animationDelay: `${delay + i * stagger}ms`,
            animationDuration: `${duration}ms`,
            /* Slight per-letter tilt variance so the line lands with
               real depth, not one flat plane. */
            "--entry-rx": `${-40 - (i % 3) * 8}deg`,
          } as React.CSSProperties}
        >
          {/* Depth layer is a sibling, never a ::before child: a pseudo
              inside the chrome face breaks background-clip:text in
              Chromium and the dark copy swallows the silver face. */}
          <span aria-hidden="true" className="entry-depth">{ch}</span>
          <span
            className={`entry-face ${className}`}
            style={{
              animationDelay: `${delay + i * stagger}ms`,
              animationDuration: `${Math.round(duration * 2.3)}ms`,
            }}
          >
            {ch}
          </span>
        </span>
      ))}
    </span>
  );
}

type NameFlip = { dx: number; dy: number; scale: number };

export default function Intro() {
  const [initial, setInitial] = useState<{ show: boolean; mode: Mode }>({
    show: false,
    mode: "client",
  });
  const [delayScale, setDelayScale] = useState(1);
  const [phase, setPhase] = useState<Phase>("hidden");
  const [fontReady, setFontReady] = useState(false);
  const [flip, setFlip] = useState<NameFlip | null>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const cleanupRef = useRef<(() => void) | null>(null);

  const timing = TIMING[initial.mode];

  useEffect(() => {
    if (phase === "done") cleanupRef.current?.();
  }, [phase]);

  useEffect(() => {
    (window as unknown as { __introMounted?: boolean }).__introMounted = true;
    const fsTimer = (window as unknown as { __introFailsafeTimer?: number }).__introFailsafeTimer;
    if (fsTimer) window.clearTimeout(fsTimer);
    const decided = decideInitial();
    setInitial(decided);
    if (!decided.show) {
      document.documentElement.classList.remove("entry-lock");
      document.documentElement.classList.add("intro-done");
      const cover = document.getElementById("intro-cover");
      if (cover) {
        cover.classList.add("ic-fade");
        window.setTimeout(() => cover.remove(), 380);
      }
      return;
    }
    /* Cover carries no name (double-reveal audit fix): dark curtain +
       lime pulse + tappable SKIP only. Letters render once Clash is
       loaded (700ms cap) so there is no fallback-font name or jump;
       cover lifts only after that first beat can paint. */
    entryPlayedThisDocument = true;
    document.documentElement.classList.add("entry-lock");
    let fontCap = 0;
    Promise.race([
      document.fonts?.load('600 100px "Clash Display"').catch(() => undefined) ?? Promise.resolve(),
      new Promise((r) => { fontCap = window.setTimeout(r, 700); }),
    ]).then(() => {
      window.clearTimeout(fontCap);
      setFontReady(true);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const cover = document.getElementById("intro-cover");
          if (cover) {
            cover.classList.add("ic-fade");
            window.setTimeout(() => cover.remove(), 380);
          }
        }),
      );
    });
    document.documentElement.classList.add("entry-3d");
    setPhase("showing");
    phaseRef.current = "showing";
    /* Entry clock runs from navigation, not mount: if hydration was
       slow, beats compress instead of pushing the total past budget. */
    const budget = TIMING[decided.mode];
    const elapsed = performance.now();
    /* Readable minimum: late hydration may compress the schedule, but
       never below the point where letters/chips can actually be read —
       the total stretches instead of crushing the beats. */
    const minHold = decided.mode === "recruiter" ? 2300 : 3300;
    /* Hard cap (2026-12-26 audit: slow hydration stretched entry to
       ~10s): exit must start by budget + 1.5s grace from navigation,
       beats compress (delayScale floor 0.45) instead of total growing.
       Floor 500ms so a very late mount still shows a beat, not a blink. */
    const capExitIn = budget.exitStart + 1500 - elapsed;
    const exitIn = Math.max(500, Math.min(Math.max(minHold, budget.exitStart - elapsed), capExitIn));
    setDelayScale(Math.min(1, Math.max(0.45, exitIn / budget.exitStart)));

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
        el.style.animationDelay = `${Math.round(ms * 0.35)}ms`;
      });
      document.querySelectorAll<HTMLElement>("#hero [data-proof-node]").forEach((el, i) => {
        const li = el.closest("li") as HTMLElement | null;
        if (li && !li.dataset.entryRescaled) {
          li.dataset.entryRescaled = "1";
          li.style.setProperty("--proof-delay", `${i * 130}ms`);
        }
      });
    };
    rescaleHeroDelays();

    const startScrollY = window.scrollY;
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
              scale: Math.min(1, Math.max(0.08, Math.min(target.width / from.width, target.height / from.height))),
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
      later(() => document.documentElement.classList.add("intro-done"), 140);
      /* Crossfade hero name in while entry name fades out, instead of
         popping at unmount (refresh glitch audit G3). */
      later(
        () => document.documentElement.classList.remove("entry-travelling"),
        Math.max(120, budget.exit - 240),
      );
      setPhase("exiting");
      later(() => {
        if (!cancelled) {
          document.documentElement.classList.remove("entry-travelling", "entry-settling", "entry-3d", "entry-lock");
          window.scrollTo(0, startScrollY);
          setPhase("done");
        }
      }, budget.exit);
    };

    later(beginExit, exitIn);

    /* 3D entry channel: publish progress for the Stage sculpture
       (liquid-chrome ring awakening behind the name) on every entry.
       If the Stage chunk is late, blocked or low-power, nothing reads
       this and the 2D entry carries alone. */
    let entryRaf = 0;
    {
      const total = exitIn + budget.exit;
      const t0 = performance.now();
      const tick = () => {
        if (cancelled) return;
        (window as unknown as { __entryT?: number }).__entryT = Math.min(1, (performance.now() - t0) / total);
        if (((window as unknown as { __entryT?: number }).__entryT ?? 1) < 1) entryRaf = requestAnimationFrame(tick);
      };
      entryRaf = requestAnimationFrame(tick);
    }

    const finishInstantly = (ev?: Event) => {
      /* Swallow the gesture: the tap/wheel that skips entry must never
         also activate whatever sits underneath (chatbot/WhatsApp). */
      ev?.preventDefault();
      ev?.stopPropagation();
      if (phaseRef.current === "showing" || phaseRef.current === "exiting") {
        (window as unknown as { __entryT?: number }).__entryT = -1;
        rescaleHeroDelays();
        document.documentElement.classList.add("intro-done");
        document.documentElement.classList.remove("entry-travelling", "entry-settling", "entry-3d");
        window.scrollTo(0, startScrollY);
        /* Click shield: overlay unmounting on pointerdown would let the
           trailing click land on the button below — hold an invisible
           shield for 400ms, then release scroll + unmount. */
        phaseRef.current = "shield";
        setPhase("shield");
        later(() => {
          document.documentElement.classList.remove("entry-lock");
          setPhase("done");
        }, 400);
      }
    };
    const swallowClick = (ev: Event) => {
      if (phaseRef.current !== "done" && phaseRef.current !== "hidden") {
        ev.preventDefault();
        ev.stopPropagation();
      }
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Tab" || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      finishInstantly(ev);
    };
    const onScroll = () => {
      if (Math.abs(window.scrollY - startScrollY) > 6) finishInstantly();
    };
    const passive = { passive: true } as const;
    const captureBlock = { passive: false, capture: true } as const;
    window.addEventListener("pointerdown", finishInstantly, captureBlock);
    window.addEventListener("click", swallowClick, captureBlock);
    window.addEventListener("wheel", finishInstantly, captureBlock);
    window.addEventListener("touchstart", finishInstantly, captureBlock);
    window.addEventListener("touchmove", finishInstantly, captureBlock);
    window.addEventListener("keydown", onKey, captureBlock);
    window.addEventListener("scroll", onScroll, passive);

    const cleanup = () => {
      cancelled = true;
      cancelAnimationFrame(entryRaf);
      (window as unknown as { __entryT?: number }).__entryT = -1;
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("pointerdown", finishInstantly, { capture: true });
      window.removeEventListener("click", swallowClick, { capture: true });
      window.removeEventListener("wheel", finishInstantly, { capture: true });
      window.removeEventListener("touchstart", finishInstantly, { capture: true });
      window.removeEventListener("touchmove", finishInstantly, { capture: true });
      window.removeEventListener("keydown", onKey, { capture: true });
      document.documentElement.classList.remove("entry-lock");
      window.removeEventListener("scroll", onScroll);
    };
    cleanupRef.current = cleanup;
    return cleanup;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === "hidden" || phase === "done") return null;
  if (phase === "shield") {
    return createPortal(
      <div aria-hidden="true" data-entry-shield="" className="fixed inset-0 z-[215] touch-none" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }} onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); }} />,
      document.body,
    );
  }

  const exiting = phase === "exiting";
  const mode = initial.mode;
  const pacing = PACING[mode];
  const chipDelay = Math.round(pacing.chips * delayScale);
  const roleDelay = Math.round(pacing.role * delayScale);

  /* Two portals: curtain z-200, content z-210. The Stage canvas sits
     between them (z-205 during entry) so the 3D sculpture awakens
     behind the name while the hero stays hidden under the curtain. */
  return (
    <>
      {createPortal(
    <div
      aria-hidden="true"
      data-entry-phase={phase}
      data-entry-mode={mode}
      className="fixed inset-0 z-[200] touch-none flex items-center justify-center overflow-hidden"
    >
      {/* Curtain fades on exit; the travelling name stays solid above it. */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: "#0B0C0A",
          backgroundImage:
            "radial-gradient(ellipse 85% 70% at 50% 42%, rgba(35,38,30,0.92) 0%, rgba(20,22,19,0.97) 55%, #0B0C0A 88%)",
          opacity: exiting ? 0 : 1,
          transition: `opacity ${timing.exit}ms cubic-bezier(0.76, 0, 0.24, 1) 180ms`,
        }}
      />
      <style>{`
        /* Spring settle: rise tilted in 3D, overshoot past rest,
           rock back smaller twice, land flat. Same durations and
           total budgets as before — only the easing language. */
        @keyframes entry-letter {
          0% { opacity: 0; transform: translateY(58%) rotateX(var(--entry-rx, -44deg)) scale(0.97); }
          34% { opacity: 1; }
          58% { opacity: 1; transform: translateY(-2.6%) rotateX(7deg) scale(1.012); }
          74% { transform: translateY(1.1%) rotateX(-3.5deg) scale(0.998); }
          87% { transform: translateY(-0.5%) rotateX(1.6deg) scale(1.003); }
          100% { opacity: 1; transform: translateY(0) rotateX(0deg) scale(1); }
        }
        .entry-letter {
          position: relative;
          display: inline-block;
          transform-origin: 50% 100%;
          animation: entry-letter 0.8s cubic-bezier(0.22, 1, 0.36, 1) backwards;
          will-change: transform, opacity;
        }
        /* 3D depth: an extruded copy of the glyph sits behind the
           chrome/outline face with layered text-shadow steps, so the
           name reads carved, not flat. Behind-layer (not text-shadow
           on the face) because the chrome face is transparent-fill —
           a face shadow would bleed through the glyph. Static paint,
           rides the letter transform: no per-frame repaint. */
        .entry-face { position: relative; z-index: 1; }
        .entry-depth {
          position: absolute;
          inset: 0;
          z-index: 0;
          color: #171916;
          -webkit-text-fill-color: #171916;
          -webkit-text-stroke: 0;
          transform: translate(0.028em, 0.042em);
          text-shadow:
            0 0.012em 0 rgba(210, 214, 222, 0.16),
            0 0.03em 0 rgba(0, 0, 0, 0.42),
            0 0.055em 0 rgba(0, 0, 0, 0.34),
            0 0.09em 0.12em rgba(0, 0, 0, 0.5),
            0 0.16em 0.34em rgba(0, 0, 0, 0.42);
          pointer-events: none;
        }
        @media (prefers-reduced-motion: reduce) {
          .entry-letter, .entry-chrome, .entry-outline, .entry-rise,
          .entry-role, .entry-portrait, .entry-ring, .entry-bg,
          .entry-line, .entry-skip { animation: none !important; }
          .entry-depth { text-shadow: none; transform: none; }
        }
        .entry-chrome {
          color: #e9ebef;
          background: linear-gradient(105deg, #9aa0aa 0%, #c9ced6 22%, #ffffff 42%, #f2f4f7 52%, #aeb4be 68%, #e8ebef 100%);
          background-size: 220% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: entry-chrome-sweep 2.4s cubic-bezier(0.4, 0, 0.2, 1) backwards;
        }
        @keyframes entry-chrome-sweep {
          0% { background-position: 115% 0; }
          55% { background-position: 40% 0; }
          100% { background-position: 0% 0; }
        }
        .entry-outline {
          color: transparent;
          -webkit-text-stroke: 1.5px rgba(232, 234, 238, 0.82);
          animation: entry-outline-fill 2.4s ease-out backwards;
        }
        @keyframes entry-outline-fill {
          0%, 45% { color: transparent; -webkit-text-stroke-color: rgba(232, 234, 238, 0.45); }
          100% { color: rgba(198, 241, 53, 0.2); -webkit-text-stroke-color: rgba(232, 234, 238, 0.92); }
        }
        /* Chips share the letters' spring: pop past rest, settle. */
        @keyframes entry-rise {
          0% { opacity: 0; transform: translateY(22px) scale(0.9); }
          55% { opacity: 1; transform: translateY(-4px) scale(1.045); }
          74% { transform: translateY(2px) scale(0.99); }
          88% { transform: translateY(-1px) scale(1.01); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .entry-rise { animation: entry-rise 0.8s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
        @keyframes entry-role-mask {
          from { opacity: 0; clip-path: inset(0 100% 0 0); letter-spacing: 0.45em; }
          to { opacity: 1; clip-path: inset(0 0 0 0); letter-spacing: 0.22em; }
        }
        .entry-role { animation: entry-role-mask 1.1s cubic-bezier(0.76, 0, 0.24, 1) backwards; }
        @keyframes entry-portrait-in {
          0% { opacity: 0; transform: translateY(16px) scale(0.86); filter: brightness(0.6); }
          100% { opacity: 1; transform: translateY(0) scale(1); filter: brightness(1); }
        }
        .entry-portrait { animation: entry-portrait-in 1.1s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
        @keyframes entry-ring-spin {
          from { transform: rotate(-14deg) scaleY(0.42); }
          to { transform: rotate(346deg) scaleY(0.42); }
        }
        .entry-ring { animation: entry-ring-spin 7s linear infinite; }
        @keyframes entry-bg-awaken {
          from { transform: scale(1.06); opacity: 0.35; }
          to { transform: scale(1); opacity: 1; }
        }
        .entry-bg { animation: entry-bg-awaken 4.6s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
        @keyframes entry-line { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .entry-line { transform-origin: left; animation: entry-line 1.4s cubic-bezier(0.76, 0, 0.24, 1) backwards; }
        @keyframes entry-skip-in { from { opacity: 0; } to { opacity: 1; } }
        .entry-skip { animation: entry-skip-in 300ms ease-out both; }
        /* Hero lockup hides while the intro name travels onto it, then
           this style unmounts with the overlay and the real lockup is
           simply there — no duplicate name, no jump. */
        html.entry-travelling [data-entry-name-target] { opacity: 0 !important; }
        html.entry-settling [data-entry-name-target] { transition: opacity 260ms ease-out; }
        /* Letter/chip clock waits for the font reveal: animations are
           paused while content is hidden, so the first visible frame
           is beat one, never mid-rise clipped letters. */
        .entry-waiting .entry-letter, .entry-waiting .entry-chrome,
        .entry-waiting .entry-outline, .entry-waiting .entry-rise,
        .entry-waiting .entry-role, .entry-waiting .entry-portrait,
        .entry-waiting .entry-ring, .entry-waiting .entry-line {
          animation-play-state: paused !important;
        }
        html.entry-3d .stage-canvas-wrap { z-index: 205 !important; }
        @keyframes entry-portrait-settle {
          from { opacity: 0.4; transform: translateY(10px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        html.entry-settling [data-hero-ring-target] {
          animation: entry-portrait-settle 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
      `}</style>

      {/* Faint blueprint grid, same whisper as the hero stage. */}
      <div
        className="entry-bg absolute inset-0"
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

    </div>,
        document.body,
      )}
      {createPortal(
        <div
          aria-hidden="true"
          data-entry-content=""
          className="fixed inset-0 z-[210] touch-none flex items-center justify-center overflow-hidden"
        >
      <div className={`relative z-10 flex w-full max-w-5xl flex-col items-center px-4 pb-16 text-center sm:px-5 sm:pb-0 ${fontReady || exiting ? "" : "entry-waiting"}`} style={{ visibility: fontReady || exiting ? "visible" : "hidden" }}>
        {/* Portrait reveal: cut-out in a ring medallion, echoing the hero
            orbit ring. Space reserved from frame one, no shift. */}
        {(
          <div
            className="entry-portrait relative mb-4 h-20 w-20 sm:mb-5 sm:h-24 sm:w-24"
            style={{
              animationDelay: `${Math.round(pacing.portrait * delayScale)}ms`,
              opacity: exiting ? 0 : undefined,
              transition: "opacity 250ms ease-out",
            }}
          >
            <span aria-hidden="true" className="entry-ring absolute -inset-2 rounded-full border border-[rgba(220,222,228,0.35)] border-t-[#C6F135]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/swapnil-cutout.webp"
              alt=""
              fetchPriority="high"
              decoding="sync"
              className="h-full w-full rounded-full border border-[rgba(220,222,228,0.25)] bg-[#141613] object-cover object-top"
            />
          </div>
        )}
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
            transition: `transform ${timing.exit}ms cubic-bezier(0.76, 0, 0.24, 1), opacity 320ms ease-out ${Math.round(timing.exit * 0.45)}ms`,
          }}
        >
          <span className="block text-[min(15vw,9dvh)] sm:text-8xl lg:text-9xl xl:text-[8.5rem]">
            <MaskedLine text="SWAPNIL" className="entry-chrome" delay={Math.round(pacing.letterDelay[0] * delayScale)} stagger={Math.round(pacing.stagger * delayScale)} duration={pacing.letterDur} />
          </span>
          <span className="block text-[min(15vw,9dvh)] sm:text-8xl lg:text-9xl xl:text-[8.5rem]">
            <MaskedLine text="THITE" className="entry-outline" delay={Math.round(pacing.letterDelay[1] * delayScale)} stagger={Math.round(pacing.stagger * delayScale)} duration={pacing.letterDur} />
          </span>
        </div>

        <div
          className="entry-line mx-auto mt-5 h-[3px] w-40 self-center bg-gradient-to-r from-[#C6F135] to-transparent sm:mt-7 sm:w-56"
          style={{
            animationDelay: `${roleDelay}ms`,
            opacity: exiting ? 0 : 1,
            transition: "opacity 200ms ease-out",
          }}
        />

        <p
          className="entry-role mx-auto mt-4 w-full max-w-full self-center text-center text-[10px] font-semibold uppercase leading-relaxed tracking-[0.22em] text-[#C6F135] sm:mt-5 sm:text-[13px] sm:tracking-[0.3em]"
          style={{
            animationDelay: `${roleDelay}ms`,
            opacity: exiting ? 0 : undefined,
            transition: "opacity 200ms ease-out",
          }}
        >
          {ROLE_LINE[mode]}
        </p>

        {/* Proof-first: chips land inside the entry, final values only. */}
        {(
          <div
            className="mx-auto mt-5 grid w-full max-w-[21rem] grid-cols-2 justify-center gap-2 self-center sm:mt-6 sm:flex sm:max-w-2xl sm:flex-wrap sm:items-center sm:justify-center sm:gap-2.5"
            style={{ opacity: exiting ? 0 : 1, transition: "opacity 200ms ease-out" }}
          >
            {PROOF_CHIPS[mode].map(([value, label], i) => (
              <span
                key={label}
                className="entry-rise inline-flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[rgba(220,222,228,0.18)] bg-[#141613]/90 px-2 py-2.5 text-[10px] font-semibold tracking-[0.03em] min-[400px]:gap-2 min-[400px]:px-3 sm:gap-2.5 sm:px-5 sm:py-3 sm:text-[11px] sm:tracking-[0.18em]"
                style={{ animationDelay: `${chipDelay + i * Math.round(pacing.chipStagger * delayScale)}ms` }}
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
          first frames in every variant, every load. */}
      <div
        data-entry-skip="always"
        className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-20 -translate-x-1/2 transition-opacity duration-200"
        style={{ opacity: exiting ? 0 : 1, pointerEvents: exiting ? "none" : undefined }}
      >
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
          className="entry-skip pointer-events-auto inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[rgba(220,222,228,0.28)] bg-[#141613]/90 px-5 text-[10px] font-semibold tracking-[0.3em] text-[#d6d8dd] transition-colors duration-300 hover:border-[#C6F135] hover:text-[#C6F135] active:scale-95"
          style={{ pointerEvents: exiting ? "none" : "auto" }}
        >
          SKIP <span aria-hidden="true" className="text-[#C6F135]">→</span>
        </button>
      </div>
        </div>,
        document.body,
      )}
    </>
  );
}
