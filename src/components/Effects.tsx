"use client";
import { useEffect, useRef } from "react";
import TechLogo from "@/components/TechLogo";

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

const STACK: [string, string][] = [["NEXT.JS","Next.js"],["REACT","React"],["TYPESCRIPT","TypeScript"],["THREE.JS","Three.js"],["GSAP","GSAP"],["SUPABASE","Supabase"],["POSTGRESQL","PostgreSQL"],["PYTHON","Python"],["TAILWIND","Tailwind CSS"],["FIGMA","Figma"],["VERCEL","Vercel"],["GITHUB","GitHub"],["MEDIAPIPE","MediaPipe"]];

/** Stack marquee — job: 3-second skills scan for both audiences; pauses on hover. */
export function StackMarquee() {
  const row = [...STACK, ...STACK];
  return (
    <div className="marquee relative overflow-hidden border-y hairline py-4" aria-label="Tech stack">
      <div className="marquee-track flex w-max items-center gap-10 pr-10">
        {row.map((s, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap text-xs font-semibold tracking-[0.3em] text-silver-500">
            <span className="flex items-center gap-2.5"><TechLogo name={s[1]} className="h-4 w-4 opacity-80" />{s[0]}</span>
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-silver-500/70" />
          </span>
        ))}
      </div>
    </div>
  );
}

/** OBVIOUS 3D tilt for every [data-tilt3d] card — ALL 10 project cards
 *  (both modes) + pricing cards. Delegated listeners, so cards mounted
 *  later (mode switch, filter change) are covered automatically.
 *  Desktop: strong pointer tilt (rotateX/Y up to ~13-14deg) with spring
 *  follow/return, chrome shine tracking the pointer, dynamic shadow cast
 *  opposite the tilt, silver border glow. Inner layers carry translateZ
 *  in markup, so screenshot/title/buttons visibly float at different
 *  depths. Mobile (coarse pointer): cards tilt on scroll as they pass
 *  viewport centre + press-depth on tap; tap-to-detail untouched.
 *  Reduced motion: fully disabled. */
export function TiltCards() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    type St = { rx: number; ry: number; trx: number; try_: number; sc: number; tsc: number; raf: number };
    const states = new Map<HTMLElement, St>();
    const state = (el: HTMLElement): St => {
      let st = states.get(el);
      if (!st) { st = { rx: 0, ry: 0, trx: 0, try_: 0, sc: 1, tsc: 1, raf: 0 }; states.set(el, st); }
      return st;
    };
    const apply = (el: HTMLElement, st: St) => {
      const mag = Math.min(1, (Math.abs(st.rx) + Math.abs(st.ry)) / 22);
      el.style.transform =
        `perspective(750px) rotateX(${st.rx.toFixed(2)}deg) rotateY(${st.ry.toFixed(2)}deg) ` +
        `translateY(${(-9 * mag).toFixed(1)}px) scale(${st.sc.toFixed(3)})`;
      el.style.boxShadow =
        `${(-st.ry * 2.4).toFixed(1)}px ${(26 + Math.abs(st.rx) * 2.2).toFixed(1)}px 64px rgba(0,0,0,0.68), ` +
        `0 0 0 1px rgba(232,234,238,${(0.14 + mag * 0.5).toFixed(2)}), ` +
        `0 0 ${(34 * mag).toFixed(0)}px rgba(210,214,222,${(0.22 * mag).toFixed(2)})`;
      el.style.setProperty("--shine-opacity", mag.toFixed(2));
    };
    const kick = (el: HTMLElement) => {
      const st = state(el);
      if (st.raf) return;
      const step = () => {
        st.rx += (st.trx - st.rx) * 0.14;
        st.ry += (st.try_ - st.ry) * 0.14;
        st.sc += (st.tsc - st.sc) * 0.2;
        apply(el, st);
        const settled =
          Math.abs(st.trx - st.rx) < 0.02 && Math.abs(st.try_ - st.ry) < 0.02 && Math.abs(st.tsc - st.sc) < 0.001;
        if (settled) {
          st.rx = st.trx; st.ry = st.try_; st.sc = st.tsc; apply(el, st); st.raf = 0;
          if (st.trx === 0 && st.try_ === 0 && st.tsc === 1) {
            el.style.transform = ""; el.style.boxShadow = ""; el.style.removeProperty("--shine-opacity");
          }
          return;
        }
        st.raf = requestAnimationFrame(step);
      };
      st.raf = requestAnimationFrame(step);
    };
    const cardOf = (t: EventTarget | null) =>
      t instanceof HTMLElement ? t.closest<HTMLElement>("[data-tilt3d]") : null;

    let hovered: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      if (!fine || e.pointerType !== "mouse") return;
      const el = cardOf(e.target);
      if (hovered && hovered !== el) { const st = state(hovered); st.trx = 0; st.try_ = 0; kick(hovered); }
      hovered = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      const st = state(el);
      st.trx = -y * 26; // up to ±13deg
      st.try_ = x * 28; // up to ±14deg
      el.style.setProperty("--shine-x", `${((x + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty("--shine-y", `${((y + 0.5) * 100).toFixed(1)}%`);
      kick(el);
    };
    const onOut = (e: PointerEvent) => {
      const el = cardOf(e.target);
      if (!el) return;
      if (e.relatedTarget instanceof Node && el.contains(e.relatedTarget)) return;
      const st = state(el); st.trx = 0; st.try_ = 0; kick(el);
      if (hovered === el) hovered = null;
    };
    // Tap press depth (touch): card sinks, then springs back. Click still fires.
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      const el = cardOf(e.target);
      if (!el) return;
      state(el).tsc = 0.962; kick(el);
    };
    const onUp = () => {
      states.forEach((st, el) => { if (st.tsc !== 1) { st.tsc = 1; kick(el); } });
    };
    // Mobile scroll tilt: card leans as it travels through the viewport.
    let scrollRaf = 0;
    const onScroll = () => {
      if (fine || scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        const vh = window.innerHeight;
        document.querySelectorAll<HTMLElement>("[data-tilt3d]").forEach((el, i) => {
          const r = el.getBoundingClientRect();
          if (r.bottom < -80 || r.top > vh + 80) return;
          const dist = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2)));
          const st = state(el);
          st.trx = dist * 11;
          st.try_ = (i % 2 === 0 ? -1 : 1) * (1 - Math.abs(dist)) * 4;
          el.style.setProperty("--shine-x", `${50 - dist * 30}%`);
          el.style.setProperty("--shine-y", `${50 + dist * 35}%`);
          kick(el);
        });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerout", onOut, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerout", onOut);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      states.forEach((st) => cancelAnimationFrame(st.raf));
    };
  }, []);
  return null;
}
