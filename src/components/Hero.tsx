"use client";

import { useEffect, useRef } from "react";

import { ArrowDown, ArrowUpRight } from "lucide-react";
import PortraitSlot from "@/components/PortraitSlot";
import { usePortfolioStore } from "@/lib/store";

/* Button label roll (.btn-roll in globals): duplicate aria-hidden
   label rolls up on hover/focus; static under reduced motion. */
function RollLabel({ text }: { text: string }) {
  return (
    <span className="btn-roll">
      <span>{text}</span>
      <span aria-hidden>{text}</span>
    </span>
  );
}

/* Letter stagger for the backdrop name (aria-hidden splits;
   h1 carries the real text). Backwards fill only — visible
   with no JS, static under reduced motion via globals. */
function Letters({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span aria-hidden>
      {text.split("").map((ch, i) => (
        <span key={i} className={`letter-rise ${className}`} style={{ animationDelay: `${delay + i * 75}ms` }}>
          {ch}
        </span>
      ))}
    </span>
  );
}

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
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_38%,#20231C_0%,#141613_45%,#0B0C0A_78%)]" />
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
        <h1 aria-label="Swapnil Thite" className="display font-semibold uppercase leading-[0.86] tracking-tight">
          <span className="block text-[17.5vw] md:text-[13vw]"><Letters text="Swapnil" className="metallic-text" /></span>
          <span className="outline-text block text-[17.5vw] md:text-[13vw]">
            <Letters text="Thite" delay={580} />
            <span aria-hidden className="letter-rise text-[#C6F135] [-webkit-text-stroke:0px]" style={{ animationDelay: "980ms" }}>.</span>
          </span>
        </h1>
      </div>

      {/* Portrait: large, anchored to the bottom edge, overlapping the name.
          Layered ring arcs cross the lower body (PortraitSlot). */}
      {/* Bottom fade mask: on mobile the slot floats above the pitch
          band, so the cut-out's torso edge dissolves into the stage
          instead of ending in an accidental hard crop at the shoulders/
          waist. Desktop anchors to the section edge (full slot), where
          the mask only softens the last few percent into the band. */}
      <PortraitSlot
        variant="hero"
        label={"SWAPNIL\nTHITE"}
        sub="Pune, India"
        className="absolute bottom-[168px] left-1/2 z-10 aspect-[900/1224] h-[46svh] -translate-x-1/2 [mask-image:linear-gradient(to_bottom,black_82%,transparent_99%)] [-webkit-mask-image:linear-gradient(to_bottom,black_82%,transparent_99%)] sm:bottom-[150px] md:bottom-0 md:h-[68svh] md:[mask-image:linear-gradient(to_bottom,black_92%,transparent_100%)] md:[-webkit-mask-image:linear-gradient(to_bottom,black_92%,transparent_100%)]"
      />

      {/* Bottom editorial band: pitch left, proof + scroll cue right */}
      <div className="absolute inset-x-0 bottom-0 z-20 px-5 pb-7 md:px-14 md:pb-9">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-md">
            <p className="text-[11px] font-semibold tracking-[0.3em] text-[#C6F135]">
              <span
                className="scramble"
                data-scramble={recruiter ? "AI & DS · BUILDER · PUNE" : "FREELANCE DEVELOPER · PUNE / REMOTE"}
              >
                {recruiter ? "AI & DS · BUILDER · PUNE" : "FREELANCE DEVELOPER · PUNE / REMOTE"}
              </span>
            </p>
            <p className="mt-2 text-base leading-snug text-silver-100 [text-shadow:0_2px_18px_rgba(0,0,0,0.9)] md:text-xl">
              {recruiter ? (
                <>Second-year AI &amp; DS student shipping <strong className="font-semibold text-[#C6F135]">live products</strong> — ANVIX, SkillGrid and 10+ builds. Looking for a remote internship where I can build real things.</>
              ) : (
                <>Your business, looking <strong className="font-semibold text-[#C6F135]">expensive</strong> online. Premium websites and AI tools — design first, 50% advance, live link at launch.</>
              )}
            </p>
            <p className="mt-3 hidden items-center gap-2 text-xs font-medium tracking-wide text-silver-300 sm:flex">
              <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-[#C6F135] ring-4 ring-[#C6F135]/15 motion-reduce:animate-none" />
              {recruiter
                ? "Open to remote internships (part-time) — can start immediately"
                : "Open for freelance projects — DM on WhatsApp for a quote"}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {recruiter ? (
                <>
                  <a data-magnetic href="#work" className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] focus-visible:bg-[#D8FF5C]">
                    <RollLabel text="VIEW WORK" /> <ArrowDown className="h-4 w-4" aria-hidden />
                  </a>
                  <a href="/Swapnil_Thite_Resume.pdf" download className="inline-flex min-h-12 items-center gap-2 rounded-full border border-silver-100 bg-ink/60 px-7 text-xs font-semibold tracking-wider backdrop-blur-sm transition hover:bg-silver-100 hover:text-ink">
                    DOWNLOAD RESUME <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                </>
              ) : (
                <>
                  <a data-magnetic href="https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20want%20a%20website%20for%20my%20business." target="_blank" rel="noreferrer" className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] focus-visible:bg-[#D8FF5C]">
                    <RollLabel text="WHATSAPP DM" /> <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                  <a href="#pricing" className="inline-flex min-h-12 items-center gap-2 rounded-full border hairline bg-ink/60 px-7 text-xs font-semibold tracking-wider backdrop-blur-sm transition hover:border-silver-100">
                    SEE PRICING <ArrowDown className="h-4 w-4" aria-hidden />
                  </a>
                </>
              )}
            </div>
          </div>
          <div className="hidden items-center gap-10 text-[11px] font-medium tracking-[0.22em] text-silver-500 md:flex">
            <span>
              {recruiter ? (
                <><span className="font-semibold text-[#C6F135]">10</span> BUILDS · <span className="font-semibold text-[#C6F135]">3</span> LIVE PRODUCTS · PATENT FILED</>
              ) : (
                <>FROM <span className="font-semibold text-[#C6F135]">₹9,999</span> · 50% ADVANCE · DESIGN FIRST</>
              )}
            </span>
            <span className="flex items-center gap-2 font-semibold text-[#C6F135]">
              SCROLL <ArrowDown className="h-3.5 w-3.5 animate-bounce motion-reduce:animate-none" aria-hidden />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
