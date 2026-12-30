"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { stageState } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Section-guide feed for the 3D stage (GROUP C). ScrollRig is the scroll
 * authority, so it also publishes WHICH section owns the viewport centre
 * onto stageState (extra fields, no React re-renders; shape duplicated in
 * src/three/Stage.tsx — keep in sync, store.ts is outside this lane):
 *   guideId        id of the section crossing 45% viewport height
 *   guideT         0..1 progress through that section
 *   heroPresence   1 while the hero fills the screen, 0 once it leaves
 *   scrollVelocity smoothed px/s, signed
 *   guideTop/Bottom viewport-relative rect of the guide section (px) —
 *                  Stage only widens its edge mask into a section's free
 *                  zone while that section alone fills the viewport
 *   marquee        1 while the full-bleed stack marquee is on screen
 *                  (no padding strip there, so the sculpture retreats)
 * Stage turns guideId into a safe-zone pose (projected edge park +
 * feathered edge mask, shrink/dim in transit, form hint per section).
 */
interface GuideState {
  guideId?: string;
  guideT?: number;
  heroPresence?: number;
  scrollVelocity?: number;
  guideTop?: number;
  guideBottom?: number;
  marquee?: number;
}
const guide = stageState as typeof stageState & GuideState;

const smoothstep = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** One scroll authority: GSAP ticker drives Lenis; ScrollTrigger reads Lenis. */
export default function ScrollRig() {
  const pathname = usePathname();
  const isApps = pathname === "/apps" || pathname.startsWith("/apps/");
  useEffect(() => {
    if (isApps) return; // native scroll on the light /apps store
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    /* Lane G: Lenis on desktop only. Touch-primary devices keep
       native momentum (no Lenis at all — syncTouch off is not enough,
       its rAF still fights the finger). Anchors stay native-instant
       (site convention; Lenis' anchors option neither preventDefaults
       nor respects it, so it would fight proof-node focus/flash) and
       reveal v2 below lands them instantly.
       Premium lane tuning: 1.02s expo-out settle (was 0.85s default
       easing) with a slightly softer wheel, so section reveals and
       the sculpture handoff land in the same breath as the scroll
       instead of trailing it; Lenis also stops dead while the entry
       lock is on, so a wheel flick that skips the entry can never
       leave residual scroll momentum behind it. */
    if (!window.matchMedia("(pointer: fine) and (hover: hover)").matches) return;
    const lenis = new Lenis({
      duration: 1.02,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 0.92,
      smoothWheel: true,
      syncTouch: false,
    });
    lenis.on("scroll", ScrollTrigger.update);
    let lenisStopped = false;
    const tick = (time: number) => {
      const locked = document.documentElement.classList.contains("entry-lock");
      if (locked && !lenisStopped) { lenisStopped = true; lenis.stop(); }
      else if (!locked && lenisStopped) { lenisStopped = false; lenis.start(); }
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [isApps]);

  useGSAP(() => {
    const bar = document.getElementById("scroll-progress");
    if (bar) {
      bar.style.background = "linear-gradient(90deg, #C6F135, #D8FF5C)";
      bar.style.boxShadow = "0 0 12px rgba(198,241,53,0.45)";
    }

    // --- Section guide measurement (rAF-throttled, passive) -------------
    let sections: HTMLElement[] = [];
    let marqueeEl: HTMLElement | null = null;
    const collect = () => {
      const seen = new Set<string>();
      sections = Array.from(document.querySelectorAll<HTMLElement>("section[id]")).filter((el) => {
        if (!el.id || seen.has(el.id) || el.offsetHeight === 0) return false;
        seen.add(el.id);
        return true;
      });
      marqueeEl = document.querySelector<HTMLElement>(".marquee");
    };
    collect();

    let lastY = window.scrollY;
    let lastT = performance.now();
    let raf = 0;
    /* Lane G reveal/scrub state, shared between measure() and the
       reveal IO below: raw (unsmoothed) scroll velocity and the
       anchor-jump window during which reveals land instantly. */
    let rawVelocity = 0;
    let instantUntil = 0;
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* Section scrub exits (Lane G): as a section's bottom travels
       from 55%vh to 15%vh (40%vh of scroll), its direct content
       children scrub to y:-24 / opacity .35 — transform/opacity
       only, scroll-linked so it reverses on the way back up, and
       never below .35, so transit is never blank. Bottom-based on
       purpose: a top-based trigger would dim tall sections (plan,
       services) while most of their content is still unread.
       Targets are direct children only, excluding anything that
       carries or contains sticky/fixed positioning (plan rail,
       case-study frame, pricing bar — a transformed ancestor breaks
       both), absolute background layers, parallax hosts, and .rise
       hosts (their fill-forwards animation would override the
       scrub). The section element itself is never transformed. */
    const scrubTargets = new WeakMap<
      HTMLElement,
      { count: number; targets: HTMLElement[] }
    >();
    const targetsFor = (section: HTMLElement): HTMLElement[] => {
      const cached = scrubTargets.get(section);
      if (cached && cached.count === section.children.length) {
        return cached.targets;
      }
      const targets = Array.from(section.children).filter(
        (el): el is HTMLElement => {
          if (!(el instanceof HTMLElement)) return false;
          if (el.tagName === "STYLE" || el.tagName === "SCRIPT") return false;
          if (el.getAttribute("aria-hidden") === "true") return false;
          if (el.hasAttribute("data-parallax")) return false;
          if (el.classList.contains("rise")) return false;
          const cls = typeof el.className === "string" ? el.className : "";
          if (/(^|\s)(absolute|fixed|sticky)(\s|$)/.test(cls)) return false;
          if (el.querySelector('[class*="sticky"], [class*="fixed"]')) {
            return false;
          }
          return true;
        },
      );
      scrubTargets.set(section, { count: section.children.length, targets });
      return targets;
    };
    const applyScrub = (section: HTMLElement, rect: DOMRect, vh: number) => {
      const targets = targetsFor(section);
      if (!targets.length) return;
      const progress = reducedMq.matches
        ? 0
        : Math.min(1, Math.max(0, (vh * 0.55 - rect.bottom) / (vh * 0.4)));
      const key = progress.toFixed(3);
      for (const el of targets) {
        if (el.dataset.laneGScrub === key) continue;
        /* A reveal tween owns transform/opacity right now; the next
           measure after it settles applies the scrub. */
        if (gsap.isTweening(el)) continue;
        el.dataset.laneGScrub = key;
        if (progress <= 0) {
          el.style.transform = "";
          el.style.opacity = "";
          el.style.willChange = "";
        } else {
          el.style.transform = `translateY(${(-24 * progress).toFixed(1)}px)`;
          el.style.opacity = (1 - 0.65 * progress).toFixed(3);
          el.style.willChange = "transform, opacity";
        }
      }
    };
    const clearScrub = () => {
      for (const section of sections) {
        for (const el of targetsFor(section)) {
          delete el.dataset.laneGScrub;
          el.style.transform = "";
          el.style.opacity = "";
          el.style.willChange = "";
        }
      }
    };

    const measure = () => {
      raf = 0;
      const vh = Math.max(window.innerHeight, 1);
      const max = document.documentElement.scrollHeight - vh;
      stageState.scrollProgress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar) bar.style.transform = `scaleX(${stageState.scrollProgress})`;

      const now = performance.now();
      const dt = Math.max(now - lastT, 1);
      const deltaY = window.scrollY - lastY;
      const v = (deltaY / dt) * 1000;
      rawVelocity = v;
      guide.scrollVelocity = (guide.scrollVelocity ?? 0) * 0.7 + v * 0.3;
      /* Teleport (anchor landing, scrollbar jump, mode restore):
         reveals in the landing viewport must be instant, never a
         0.7s fade over near-black transit. */
      if (Math.abs(deltaY) > vh * 0.85) instantUntil = now + 900;
      lastY = window.scrollY;
      lastT = now;

      // Hero presence from the real hero element (mode-proof).
      const hero = document.getElementById("hero");
      guide.heroPresence = hero
        ? smoothstep(hero.getBoundingClientRect().bottom / vh, 0.62, 0.92)
        : 1 - smoothstep(stageState.scrollProgress, 0.03, 0.08);

      // Section owning the 45% line; fall back to the nearest section
      // (marquee / gaps) so the guide never has no target.
      if (sections.length && !sections[0].isConnected) collect();
      const line = vh * 0.45;
      let best: HTMLElement | null = null;
      let bestRect: DOMRect | null = null;
      let bestDist = Infinity;
      for (const el of sections) {
        const r = el.getBoundingClientRect();
        if (r.bottom > -vh * 0.5 && r.top < vh * 1.5) applyScrub(el, r, vh);
        if (bestDist === 0) continue;
        if (r.top <= line && r.bottom >= line) {
          best = el;
          bestRect = r;
          bestDist = 0;
          continue;
        }
        const dist = r.bottom < line ? line - r.bottom : r.top - line;
        if (dist < bestDist) {
          bestDist = dist;
          best = el;
          bestRect = r;
        }
      }
      if (best && bestRect) {
        guide.guideId = best.id;
        guide.guideT = Math.min(1, Math.max(0, (line - bestRect.top) / Math.max(bestRect.height, 1)));
        guide.guideTop = bestRect.top;
        guide.guideBottom = bestRect.bottom;
      }
      if (marqueeEl && !marqueeEl.isConnected) collect();
      if (marqueeEl) {
        const mr = marqueeEl.getBoundingClientRect();
        guide.marquee = mr.bottom > 0 && mr.top < vh ? 1 : 0;
      } else {
        guide.marquee = 0;
      }
    };
    const queue = () => {
      if (!raf) raf = window.requestAnimationFrame(measure);
    };

    measure();
    /* Anchor intent: the landing viewport's reveals go instant.
       Capture + passive only — Lenis (desktop) or the browser
       (touch/reduced) still owns the actual jump. */
    const onAnchorClick = (e: MouseEvent) => {
      const a =
        e.target instanceof HTMLElement
          ? e.target.closest<HTMLAnchorElement>('a[href^="#"]')
          : null;
      if (a && a.hash.length > 1) instantUntil = performance.now() + 1500;
    };
    document.addEventListener("click", onAnchorClick, {
      capture: true,
      passive: true,
    });
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    // Mode switch swaps the whole section set without a scroll event.
    let moTimer = 0;
    const mo = new MutationObserver(() => {
      window.clearTimeout(moTimer);
      moTimer = window.setTimeout(() => {
        collect();
        queue();
      }, 60);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // Reduced motion: no reveal animation — content is visible by
    // default in markup, so simply never hide it. (Guide + progress bar
    // above still update; the stage itself renders a static poster.)
    //
    // Reveals run on IntersectionObserver, NOT ScrollTrigger (Lane A
    // bug): ScrollTrigger positions were measured once at mount, so when
    // the recruiter grid collapsed into the ring (or the mode toggle
    // swapped the whole section set) every trigger below sat at a stale
    // offset and Identity/Toolbox/etc. stayed at opacity 0 — black
    // empty sections. IO is layout-proof: it re-evaluates against the
    // live layout, a MutationObserver registers reveals mounted later
    // (mode switch, ring), and anything already scrolled past reveals
    // instantly instead of waiting for a trigger that will never fire.
    let revealIO: IntersectionObserver | null = null;
    let revealMO: MutationObserver | null = null;
    /* UI enhance 2026-12-30: where CSS scroll-driven animations are
       supported, [data-reveal] reveals run on the compositor via
       animation-timeline: view() (globals.css) and the IO/GSAP path
       below is skipped entirely — one reveal authority, never both.
       Unsupported browsers keep the existing 720ms GSAP rhythm. */
    const scrollDriven =
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      typeof CSS !== "undefined" &&
      CSS.supports("animation-timeline: view()");
    if (scrollDriven) document.documentElement.classList.add("scroll-driven");
    if (!scrollDriven && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const seen = new WeakSet<HTMLElement>();
      const siblingIndex = new Map<HTMLElement, number>();
      const perParent = new Map<Element, number>();
      const show = (el: HTMLElement, instant: boolean) => {
        revealIO?.unobserve(el);
        /* Lane G velocity/anchor rule: fast scroll (>2500px/s) or an
           anchor landing reveals instantly — content is never caught
           mid-fade/blur over near-black transit. */
        const fast =
          Math.abs(rawVelocity) > 2500 || performance.now() < instantUntil;
        if (instant || fast) {
          gsap.killTweensOf(el);
          gsap.set(el, { clearProps: "opacity,filter,scale,transform" });
          delete el.dataset.laneGScrub;
          return;
        }
        // Reveal v3 (premium lane, one rhythm everywhere): 0.72s,
        // y28, transform/opacity only (blur + scale removed),
        // stagger 55ms capped at 330ms — the same token TextFx word
        // rise uses, so heading words and section blocks land as one
        // gesture, not two near-identical ones. clearProps includes
        // transform: a leftover inline transform on a heading wrapper
        // can shear/clip glyph paint against the section's
        // overflow-hidden once the reveal settles, and the scrub exit
        // needs a clean slate to write to.
        gsap.to(el, {
          opacity: 1,
          y: 0,
          duration: 0.72,
          delay: Math.min((siblingIndex.get(el) ?? 0) * 0.055, 0.33),
          ease: "power4.out",
          clearProps: "opacity,filter,scale,transform",
          overwrite: "auto",
          onComplete: () => delete el.dataset.laneGScrub,
        });
      };
      revealIO = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const el = entry.target as HTMLElement;
            if (entry.isIntersecting) show(el, false);
            // Layout collapsed above it (grid -> ring) and it is already
            // above the viewport: never leave it hidden waiting.
            else if (entry.boundingClientRect.bottom < 0) show(el, true);
          }
        },
        // Reveal v2 trigger: element top crosses 82% viewport height.
        { rootMargin: "0px 0px -18% 0px", threshold: 0 },
      );
      const register = (root: ParentNode) => {
        root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
          if (seen.has(el)) return;
          seen.add(el);
          const parent = el.parentElement ?? document.body;
          const i = perParent.get(parent) ?? 0;
          siblingIndex.set(el, i);
          perParent.set(parent, i + 1);
          const r = el.getBoundingClientRect();
          if (r.bottom < 0) return; // already past: leave visible
          /* Already inside the 82% line at registration (mode switch
             mid-page, ring/grid toggle, tall viewport): leave visible
             — hiding it now would blank the landing viewport for a
             reveal the reader never asked to replay. Zero rects
             (display:none ring) fall through and IO fires on show. */
          if (r.height > 0 && r.top < window.innerHeight * 0.82) return;
          gsap.set(el, { opacity: 0, y: 28 });
          revealIO?.observe(el);
        });
      };
      register(document);
      let revealScanQueued = false;
      revealMO = new MutationObserver((mutations) => {
        for (const m of mutations) {
          m.addedNodes.forEach((node) => {
            if (!(node instanceof HTMLElement)) return;
            if (node.matches("[data-reveal]")) register(node.parentElement ?? document);
            else register(node);
          });
        }
        // Layout may have collapsed (grid -> ring, mode switch): any
        // still-hidden reveal now above the viewport must show now.
        // Throttled to one full scan per frame (scroll-jank audit).
        if (!revealScanQueued) {
          revealScanQueued = true;
          requestAnimationFrame(() => {
            revealScanQueued = false;
            document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
              if (el.style.opacity === "0" && el.getBoundingClientRect().bottom < 0) {
                show(el, true);
              }
            });
          });
        }
      });
      revealMO.observe(document.body, { childList: true, subtree: true });
    }
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      document.removeEventListener("click", onAnchorClick, { capture: true });
      clearScrub();
      mo.disconnect();
      revealIO?.disconnect();
      revealMO?.disconnect();
      document.documentElement.classList.remove("scroll-driven");
      window.clearTimeout(moTimer);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
