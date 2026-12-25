"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

/**
 * Perf gate for the three.js chunk (Stage).
 *
 * The chunk is heavy and purely decorative (fixed background sculpture),
 * so it must never compete with first paint / the intro, and must never
 * download at all for visitors who asked for less motion or less data:
 *
 * - Blocked forever (chunk never requested): prefers-reduced-motion,
 *   navigator.connection.saveData, or effectiveType 2g / slow-2g.
 *   These visitors keep the static poster below — the same poster Stage
 *   itself renders in static mode, so nothing visually regresses.
 * - Everyone else: load on whichever comes first of
 *     1. intro finished (html.intro-done, set by Intro / the layout
 *        failsafe the moment the curtain lifts or is skipped),
 *     2. first scroll / interaction (pointerdown, wheel, touch, key),
 *     3. a ~3.2s fallback timer, scheduled on idle so chunk parsing
 *        does not jank the intro's exit animation.
 *
 * Until then (and while the chunk is in flight) the static poster holds
 * the stage: position:fixed inset-0, exactly like the canvas wrap, so
 * there is zero layout shift when the canvas swaps in.
 *
 * Keep StaticPoster in sync with PosterFallback in ./Stage.tsx.
 */
const Stage = dynamic(() => import("./Stage"), {
  ssr: false,
  loading: () => <StaticPoster />,
});

function StaticPoster() {
  return (
    <div aria-hidden className="stage-canvas-wrap pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0B0C0A]">
      <div className="absolute -right-[34vmin] -top-[34vmin] h-[40vmin] w-[40vmin] rounded-full border border-white/15 opacity-25 md:opacity-45" />
      <div
        className="absolute -right-[34vmin] -top-[34vmin] h-[40vmin] w-[40vmin] rounded-full opacity-30 md:opacity-55"
        style={{
          background:
            "conic-gradient(from -90deg, rgba(198,241,53,0.75) 0deg 70deg, transparent 70deg 360deg)",
          WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))",
          mask: "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))",
        }}
      />
      <div className="absolute -bottom-[40vmin] -left-[40vmin] h-[46vmin] w-[46vmin] rounded-full border border-white/10 border-b-[#C6F135]/40 opacity-20 md:opacity-35" />
    </div>
  );
}

/** True when the 3D chunk must not download at all. */
function stageBlocked(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  const conn = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (conn?.saveData) return true;
  return conn?.effectiveType === "2g" || conn?.effectiveType === "slow-2g";
}

export default function StageMount() {
  const pathname = usePathname();
  const isApps = pathname === "/apps" || pathname.startsWith("/apps/");
  const [load, setLoad] = useState(false);

  useEffect(() => {
    if (isApps) return; // /apps stays light: no 3D chunk, no poster
    if (stageBlocked()) return; // static poster is the final state

    let done = false;
    let timer = 0;
    let idle = 0;
    let observer: MutationObserver | null = null;

    const cleanup = () => {
      window.clearTimeout(timer);
      if (idle && typeof window.cancelIdleCallback === "function")
        window.cancelIdleCallback(idle);
      observer?.disconnect();
      window.removeEventListener("scroll", go);
      window.removeEventListener("pointerdown", go);
      window.removeEventListener("wheel", go);
      window.removeEventListener("touchstart", go);
      window.removeEventListener("keydown", go);
    };

    const lowPowerDevice =
      (navigator.hardwareConcurrency ?? 8) <= 4 ||
      ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
    function go() {
      if (done) return;
      /* Low-power: never pull the heavy chunk mid-entry (exit jank) —
         wait for intro-done; observer/fallback re-trigger then. */
      if (
        lowPowerDevice &&
        document.documentElement.classList.contains("intro-armed") &&
        !document.documentElement.classList.contains("intro-done")
      ) {
        timer = window.setTimeout(go, 600);
        return;
      }
      done = true;
      cleanup();
      // Re-check at trigger time: reduced-motion / data-saver may have
      // been switched on during the intro — honour it, stay on poster.
      if (!stageBlocked()) setLoad(true);
    }

    // 1) Intro already finished before we mounted (skip / failsafe /
    //    reduced-motion cover path) — load now.
    if (document.documentElement.classList.contains("intro-done")) {
      go();
      return;
    }
    // …or the moment it finishes.
    observer = new MutationObserver(() => {
      if (document.documentElement.classList.contains("intro-done")) go();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // 2) First scroll / interaction means the visitor is past the intro
    //    beat and the sculpture should be there for the journey.
    window.addEventListener("scroll", go, { passive: true, once: true });
    window.addEventListener("pointerdown", go, { passive: true, once: true });
    window.addEventListener("wheel", go, { passive: true, once: true });
    window.addEventListener("touchstart", go, { passive: true, once: true });
    window.addEventListener("keydown", go, { once: true });

    // 0) Full entry running (armed, not repeat): the 3D sculpture is
    //    part of the 5s entry, so load on idle right away — the chunk
    //    lands during the letter beats and the ring awakens behind
    //    the name. Low-power devices skip this and keep the 2D entry;
    //    the stage still loads after intro via the triggers below.
    if (
      !lowPowerDevice &&
      document.documentElement.classList.contains("intro-armed") &&
      !document.documentElement.classList.contains("entry-repeat")
    ) {
      // Start fetch+parse early; download runs parallel to the letter
      // beats, the ring joins mid-entry instead of after it.
      timer = window.setTimeout(go, 60);
    }

    // 3) Fallback: ~3.2s (intro length), then idle so parsing the chunk
    //    never steals frames from the intro exit. The idle timeout caps
    //    the wait on a busy main thread.
    if (!timer && !idle) {
      timer = window.setTimeout(() => {
        if (typeof window.requestIdleCallback === "function") {
          idle = window.requestIdleCallback(go, { timeout: 1500 });
        } else {
          go();
        }
      }, 3200);
    }

    return cleanup;
  }, [isApps]);

  if (isApps) return null;
  return load ? <Stage /> : <StaticPoster />;
}
