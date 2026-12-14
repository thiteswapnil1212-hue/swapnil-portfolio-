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
    <section id="hero" className="relative min-h-svh overflow-hidden">
      {/* Stage depth: layered charcoal wash, blueprint grid, silver backlight, vignette */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_38%,#26282d_0%,#141518_45%,#050505_78%)]" />
      <div aria-hidden className="blueprint pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-[46%] h-[72vmin] w-[72vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(214,218,226,0.20)_0%,rgba(160,166,176,0.08)_42%,transparent_68%)] blur-2xl" />
      <div aria-hidden className="vignette pointer-events-none absolute inset-0" />

      {/* Editorial side rails — orient the visitor, fill the frame edges */}
      <div aria-hidden className="vertical-label absolute left-5 top-1/2 z-20 hidden -translate-y-1/2 rotate-180 text-[10px] font-medium tracking-[0.42em] text-silver-500 lg:block">
        {recruiter ? "PUNE, INDIA — FOR RECRUITERS" : "PUNE, INDIA — FOR CLIENTS"}
      </div>
      <div aria-hidden className="vertical-label absolute right-14 top-1/2 z-20 hidden -translate-y-1/2 text-[10px] font-medium tracking-[0.42em] text-silver-500 lg:block">
        {recruiter ? "AI & DS · CLASS OF 2029 · OPEN TO INTERNSHIPS" : "PREMIUM WEBSITES · AI TOOLS · DM FOR QUOTE"}
      </div>

      {/* Huge metallic name BEHIND the portrait — portrait breaks the type */}
      <div ref={nameRef} className="pointer-events-none absolute inset-x-0 top-[11%] z-0 text-center will-change-transform md:top-[8%]">
        <h1 className="display font-semibold uppercase leading-[0.86] tracking-tight">
          <span className="metallic-text block text-[17.5vw] md:text-[13vw]">Swapnil</span>
          <span className="outline-text block text-[17.5vw] md:text-[13vw]">Thite</span>
        </h1>
      </div>

      {/* Portrait: large, anchored to the bottom edge, overlapping the name.
          Layered ring arcs cross the lower body (PortraitSlot). */}
      <PortraitSlot
        label={"SWAPNIL\nTHITE"}
        sub="Pune, India"
        className="absolute bottom-[168px] left-1/2 z-10 aspect-[900/1224] h-[46svh] -translate-x-1/2 sm:bottom-[150px] md:bottom-0 md:h-[68svh]"
      />

      {/* Bottom editorial band: pitch left, proof + scroll cue right */}
      <div className="absolute inset-x-0 bottom-0 z-20 px-5 pb-7 md:px-14 md:pb-9">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-md">
            <p className="text-[11px] font-medium tracking-[0.3em] text-silver-500">
              {recruiter ? "AI & DS · BUILDER · PUNE" : "FREELANCE DEVELOPER · PUNE / REMOTE"}
            </p>
            <p className="mt-2 text-base leading-snug text-silver-100 [text-shadow:0_2px_18px_rgba(0,0,0,0.9)] md:text-xl">
              {recruiter
                ? "Second-year AI & DS student shipping live products — ANVIX, SkillGrid and 10+ builds. Looking for a remote internship where I can build real things."
                : "Your business, looking expensive online. Premium websites and AI tools — design first, 50% advance, live link at launch."}
            </p>
            <p className="mt-3 hidden items-center gap-2 text-xs font-medium tracking-wide text-silver-300 sm:flex">
              <span aria-hidden className="h-2 w-2 rounded-full bg-silver-100" />
              {recruiter
                ? "Open to remote internships (part-time) — can start immediately"
                : "Open for freelance projects — DM on WhatsApp for a quote"}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {recruiter ? (
                <>
                  <a data-magnetic href="#work" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-silver-100 px-7 text-xs font-semibold tracking-wider text-ink transition hover:bg-white">
                    VIEW WORK <ArrowDown className="h-4 w-4" aria-hidden />
                  </a>
                  <a href="/Swapnil_Thite_Resume.pdf" download className="inline-flex min-h-12 items-center gap-2 rounded-full border border-silver-100 bg-ink/60 px-7 text-xs font-semibold tracking-wider backdrop-blur-sm transition hover:bg-silver-100 hover:text-ink">
                    DOWNLOAD RESUME <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                </>
              ) : (
                <>
                  <a data-magnetic href="https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20want%20a%20website%20for%20my%20business." target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-silver-100 px-7 text-xs font-semibold tracking-wider text-ink transition hover:bg-white">
                    WHATSAPP DM <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                  <a href="#pricing" className="inline-flex min-h-12 items-center gap-2 rounded-full border hairline bg-ink/60 px-7 text-xs font-semibold tracking-wider backdrop-blur-sm transition hover:border-silver-100">
                    SEE PRICING <ArrowDown className="h-4 w-4" aria-hidden />
                  </a>
                </>
              )}
            </div>
          </div>
          <div className="hidden items-center gap-10 text-[11px] font-medium tracking-[0.22em] text-silver-500 md:flex">
            <span>{recruiter ? "11 BUILDS · 3 LIVE PRODUCTS · PATENT FILED" : "FROM ₹9,999 · 50% ADVANCE · DESIGN FIRST"}</span>
            <span className="flex items-center gap-2 text-silver-100">
              SCROLL <ArrowDown className="h-3.5 w-3.5 animate-bounce" aria-hidden />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
