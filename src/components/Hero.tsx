"use client";

import { ArrowDown, ArrowUpRight, UserRound } from "lucide-react";
import { usePortfolioStore } from "@/lib/store";

export default function Hero() {
  const mode = usePortfolioStore((s) => s.mode);
  const recruiter = mode === "recruiter";

  return (
    <section id="hero" className="relative flex min-h-svh flex-col justify-end overflow-hidden px-5 pb-24 pt-28 md:px-14 md:pb-16">
      <div className="pointer-events-none absolute inset-x-0 top-[13%] text-center md:top-[11%]">
        <h1 className="display font-semibold uppercase leading-[0.88] tracking-tight">
          <span className="block text-[17vw] text-silver-100 md:text-[11.5vw]">Swapnil</span>
          <span className="outline-text block text-[17vw] md:text-[11.5vw]">Thite</span>
        </h1>
      </div>

      {/* Photo placeholder — full-body cut-out goes here once Swapnil sends it. No fake photo. */}
      <div className="relative z-10 mx-auto mt-[46vw] flex h-[340px] w-[190px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-silver-100/40 bg-panel/70 text-center backdrop-blur-sm sm:mt-[38vw] md:mt-[17vw] md:h-[380px] md:w-[240px]">
        <UserRound className="h-10 w-10 text-silver-500" aria-hidden />
        <p className="px-4 text-[11px] font-semibold tracking-[0.22em] text-silver-300">
          FULL-BODY PHOTO
          <br />
          CUT-OUT — PENDING
        </p>
        <p className="px-4 text-xs text-silver-500">Chrome ring orbits here in 3D</p>
      </div>

      <div className="relative z-10 mt-10 flex flex-col gap-8 md:mt-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md">
          <p className="text-[11px] font-medium tracking-[0.3em] text-silver-500">
            {recruiter ? "AI & DS · BUILDER · PUNE" : "FREELANCE DEVELOPER · PUNE / REMOTE"}
          </p>
          <p className="mt-4 text-lg leading-relaxed text-silver-300 md:text-xl">
            {recruiter
              ? "I build AI products and premium websites that businesses actually use."
              : "Premium websites and AI tools for businesses that want to look expensive online."}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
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
