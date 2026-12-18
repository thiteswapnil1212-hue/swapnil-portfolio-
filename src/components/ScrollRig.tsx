"use client";

import { useEffect } from "react";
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
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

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

    const measure = () => {
      raf = 0;
      const vh = Math.max(window.innerHeight, 1);
      const max = document.documentElement.scrollHeight - vh;
      stageState.scrollProgress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar) bar.style.transform = `scaleX(${stageState.scrollProgress})`;

      const now = performance.now();
      const dt = Math.max(now - lastT, 1);
      const v = ((window.scrollY - lastY) / dt) * 1000;
      guide.scrollVelocity = (guide.scrollVelocity ?? 0) * 0.7 + v * 0.3;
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
      let bestDist = Infinity;
      for (const el of sections) {
        const r = el.getBoundingClientRect();
        if (r.top <= line && r.bottom >= line) {
          best = el;
          break;
        }
        const dist = r.bottom < line ? line - r.bottom : r.top - line;
        if (dist < bestDist) {
          bestDist = dist;
          best = el;
        }
      }
      if (best) {
        const r = best.getBoundingClientRect();
        guide.guideId = best.id;
        guide.guideT = Math.min(1, Math.max(0, (line - r.top) / Math.max(r.height, 1)));
        guide.guideTop = r.top;
        guide.guideBottom = r.bottom;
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
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const seen = new WeakSet<HTMLElement>();
      const siblingIndex = new Map<HTMLElement, number>();
      const perParent = new Map<Element, number>();
      const show = (el: HTMLElement, instant: boolean) => {
        revealIO?.unobserve(el);
        if (instant) {
          gsap.set(el, { clearProps: "opacity,filter,scale,transform" });
          return;
        }
        // clearProps includes transform: a leftover inline transform on a
        // heading wrapper can shear/clip glyph paint against the section's
        // overflow-hidden once the reveal settles.
        gsap.to(el, {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          duration: 1.15,
          delay: Math.min((siblingIndex.get(el) ?? 0) * 0.09, 0.36),
          ease: "power4.out",
          clearProps: "opacity,filter,scale,transform",
          overwrite: "auto",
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
        // Fire when the element's top crosses ~88% viewport height,
        // matching the old ScrollTrigger start.
        { rootMargin: "0px 0px -12% 0px", threshold: 0 },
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
          // Hidden (display:none) sections — the ring before it opens —
          // report a zero rect; IO fires correctly once they show.
          gsap.set(el, { opacity: 0, y: 64, scale: 0.985, filter: "blur(8px)" });
          revealIO?.observe(el);
        });
      };
      register(document);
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
        document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
          if (el.style.opacity === "0" && el.getBoundingClientRect().bottom < 0) {
            show(el, true);
          }
        });
      });
      revealMO.observe(document.body, { childList: true, subtree: true });
    }
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      mo.disconnect();
      revealIO?.disconnect();
      revealMO?.disconnect();
      window.clearTimeout(moTimer);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
