"use client";
import { useEffect, useRef } from "react";

/** Cursor ring follower (desktop, fine pointer only) — job: shows
 *  interactivity; expands over links/buttons so targets read as clickable. */
export function CursorRing() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0, scale = 1, ts = 1;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      const t = e.target as HTMLElement;
      ts = t.closest("a,button,[role=tab]") ? 2.1 : 1;
    };
    const tick = () => {
      cx += (x - cx) * 0.16; cy += (y - cy) * 0.16; scale += (ts - scale) * 0.18;
      if (ref.current) ref.current.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%) scale(${scale})`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[70] hidden h-8 w-8 rounded-full border border-silver-100/70 mix-blend-difference md:block" />;
}

/** Magnetic pull on primary CTAs — job: draws the click, confirms target. */
export function Magnetic() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const els = document.querySelectorAll<HTMLElement>("[data-magnetic]");
    const cleanups: (() => void)[] = [];
    els.forEach((el) => {
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
      };
      const leave = () => { el.style.transform = ""; };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      cleanups.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
    });
    return () => cleanups.forEach((c) => c());
  }, []);
  return null;
}

const STACK = ["NEXT.JS","REACT","TYPESCRIPT","THREE.JS","GSAP","SUPABASE","PYTHON","AI AGENTS","TAILWIND","FIGMA","VERCEL","MEDIA PIPE"];

/** Stack marquee — job: 3-second skills scan for both audiences; pauses on hover. */
export function StackMarquee() {
  const row = [...STACK, ...STACK];
  return (
    <div className="marquee relative overflow-hidden border-y hairline py-4" aria-label="Tech stack">
      <div className="marquee-track flex w-max items-center gap-10 pr-10">
        {row.map((s, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap text-xs font-semibold tracking-[0.3em] text-silver-500">
            {s} <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-silver-500/70" />
          </span>
        ))}
      </div>
    </div>
  );
}

/** 3D tilt for [data-tilt] cards (pricing) — job: premium depth that
 *  guides the eye to the price and CTA. Mouse only, reduced-motion safe. */
export function TiltCards() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = document.querySelectorAll<HTMLElement>("[data-tilt]");
    const cleanups: (() => void)[] = [];
    els.forEach((el) => {
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-6px)`;
      };
      const leave = () => { el.style.transform = ""; };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      cleanups.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
    });
    return () => cleanups.forEach((c) => c());
  }, []);
  return null;
}
