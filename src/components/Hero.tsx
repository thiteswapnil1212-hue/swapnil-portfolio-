"use client";

import { useEffect, useRef } from "react";

import { ArrowDown, ArrowUpRight } from "lucide-react";
import PortraitSlot from "@/components/PortraitSlot";
import { usePortfolioStore } from "@/lib/store";

export default function Hero() {
  const mode = usePortfolioStore((s) => s.mode);
  const recruiter = mode === "recruiter";
  const nameRef = useRef<HTMLDivElement>(null);

  // Name layer parallaxes slowest (furthest back) — portrait and ring arcs
  // move faster in PortraitSlot, which is what sells the depth.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let tx = 0;
    let cx = 0;
    const onPointer = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth - 0.5;
    };
    const tick = () => {
      cx += (tx - cx) * 0.05;
      if (nameRef.current) nameRef.current.style.transform = `translateX(${cx * -14}px)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onPointer);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="hero" className="relative flex min-h-svh flex-col justify-end overflow-hidden px-5 pb-14 pt-24 md:px-14 md:pb-10">
      <div ref={nameRef} className="pointer-events-none absolute inset-x-0 top-[12%] text-center will-change-transform md:top-[9%]">
        <h1 className="display font-semibold uppercase leading-[0.88] tracking-tight">
          <span className="block text-[16vw] text-silver-100 md:text-[9.5vw]">Swapnil</span>
          <span className="outline-text block text-[16vw] md:text-[9.5vw]">Thite</span>
        </h1>
      </div>

      {/* Layered portrait: back ring arc -> cut-out -> front ring arc.
          Exact final geometry; /swapnil-cutout.png drops in with no layout change. */}
      <PortraitSlot
        label={"SWAPNIL\nTHITE"}
        sub="Pune, India"
        className="relative z-10 mx-auto mt-[40vw] h-[300px] w-[215px] sm:mt-[32vw] md:mt-[10vw] md:h-[350px] md:w-[260px]"
      />

      <div className="relative z-10 mt-8 flex flex-col gap-6 md:mt-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md">
          <p className="text-[11px] font-medium tracking-[0.3em] text-silver-500">
            {recruiter ? "AI & DS · BUILDER · PUNE" : "FREELANCE DEVELOPER · PUNE / REMOTE"}
          </p>
          <p className="mt-3 text-lg leading-snug text-silver-300 md:text-xl">
            {recruiter
              ? "I build AI products and premium websites that businesses actually use."
              : "Premium websites and AI tools for businesses that want to look expensive online."}
          </p>
          <p className="mt-4 flex items-center gap-2 text-xs font-medium tracking-wide text-silver-300">
            <span aria-hidden className="h-2 w-2 rounded-full bg-silver-100" />
            {recruiter
              ? "Open to remote internships (part-time) — can start immediately"
              : "Open for freelance projects — DM on WhatsApp for a quote"}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="#work" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-silver-100 px-7 text-xs font-semibold tracking-wider text-ink transition hover:bg-white">
              {recruiter ? "VIEW WORK" : "SEE CLIENT WORK"} <ArrowDown className="h-4 w-4" aria-hidden />
            </a>
            <a href="#contact" className="inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider transition hover:border-silver-100">
              {recruiter ? "HIRE ME" : "START A PROJECT"} <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
        <div className="flex items-center justify-between gap-10 border-t hairline pt-5 text-[11px] font-medium tracking-[0.22em] text-silver-500 md:border-0 md:pt-0">
          <span className="hidden md:inline">ANVIX · SKILLGRID · MAULI INTERIOR</span>
          <span className="text-silver-100">SCROLL ↓</span>
        </div>
      </div>
    </section>
  );
}
