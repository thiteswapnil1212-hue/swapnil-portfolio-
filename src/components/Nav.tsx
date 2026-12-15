"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { usePortfolioStore, type AudienceMode } from "@/lib/store";
import { ResumeButton } from "@/components/ResumeViewer";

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

// Chapter dots follow the page.tsx section order exactly, per mode.
const chaptersByMode = {
  recruiter: [
    { id: "hero", label: "Dossier" },
    { id: "cards", label: "All Projects" },
    { id: "work", label: "Flagships" },
    { id: "identity", label: "Identity" },
    { id: "toolbox", label: "Skills" },
    { id: "timeline", label: "Track Record" },
    { id: "credentials", label: "Credentials" },
    { id: "direction", label: "Direction" },
    { id: "contact", label: "Contact" },
  ],
  client: [
    { id: "hero", label: "Studio" },
    { id: "services", label: "Services + Prices" },
    { id: "cards", label: "Work" },
    { id: "work", label: "Flagships" },
    { id: "map", label: "Services Map" },
    { id: "plan", label: "Plan" },
    { id: "why", label: "Why Me" },
    { id: "faq", label: "FAQ" },
    { id: "contact", label: "Contact" },
  ],
};

export default function Nav() {
  const mode = usePortfolioStore((s) => s.mode);
  const setMode = usePortfolioStore((s) => s.setMode);
  const [active, setActive] = useState("hero");
  const chapters = chaptersByMode[mode];
  const navLink = (id: string) => ({
    className: `link-underline pb-1 transition hover:text-[#C6F135] focus-visible:text-[#C6F135] ${active === id ? "text-[#C6F135]" : ""}`,
    style: active === id ? { backgroundSize: "100% 1px" } : undefined,
    "aria-current": active === id ? ("true" as const) : undefined,
  });

  // Scrollspy: chapter dot follows the section crossing viewport centre.
  useEffect(() => {
    const els = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [mode]);

  return (
    <>
      {/* Scroll progress bar lives in Effects' <ScrollProgress /> (page.tsx) —
          no duplicate mobile bar here. */}
      <header className="fixed inset-x-0 top-0 z-40 border-b hairline bg-[#0B0C0A]/70 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:px-14">
          <a href="#hero" className="display text-xl font-bold tracking-wide" aria-label="Swapnil Thite home">
            ST<span aria-hidden className="text-[#C6F135]">.</span>
          </a>
          <nav className="hidden items-center gap-9 text-xs font-medium tracking-[0.18em] text-silver-500 md:flex" aria-label="Sections">
            {mode === "recruiter" ? (
              <>
                <a {...navLink("cards")} href="#cards">ALL PROJECTS</a>
                <a {...navLink("toolbox")} href="#toolbox">SKILLS</a>
                <a {...navLink("timeline")} href="#timeline">TRACK RECORD</a>
              </>
            ) : (
              <>
                <a {...navLink("services")} href="#services">SERVICES + PRICES</a>
                <a {...navLink("cards")} href="#cards">WORK</a>
                <a {...navLink("plan")} href="#plan">PLAN</a>
                <a {...navLink("faq")} href="#faq">FAQ</a>
              </>
            )}
            <a {...navLink("contact")} href="#contact">CONTACT</a>
          </nav>
          <div className="flex items-center gap-3">
            <div className="relative flex rounded-full border hairline p-1" role="tablist" aria-label="Audience mode">
              {(["recruiter", "client"] as AudienceMode[]).map((m) => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => setMode(m)}
                  className={`relative rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-wider transition sm:px-4 ${
                    mode === m ? "text-[#0B0C0A]" : "text-silver-500 hover:text-silver-100"
                  }`}
                >
                  {mode === m && (
                    <motion.span
                      layoutId="mode-pill"
                      className="absolute inset-0 rounded-full bg-[#C6F135]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{m === "recruiter" ? "RECRUITER" : "CLIENT"}</span>
                </button>
              ))}
            </div>
            {mode === "recruiter" ? (
              <ResumeButton label="RESUME" className="hidden items-center gap-1.5 rounded-full border border-silver-100/70 px-5 py-2 text-[11px] font-semibold tracking-wider transition hover:bg-silver-100 hover:text-ink sm:inline-flex" />
            ) : (
              <a href="https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20want%20a%20quote." target="_blank" rel="noreferrer" className="group hidden rounded-full bg-[#C6F135] px-5 py-2 text-[11px] font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] focus-visible:bg-[#D8FF5C] sm:block">
                <RollLabel text="GET A QUOTE" />
              </a>
            )}
          </div>
        </div>
      </header>
      <div className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-4 lg:flex" >
        {chapters.map((c) => (
          <a
            key={c.id}
            href={`#${c.id}`}
            title={c.label}
            aria-label={c.label}
            className={`block rounded-full transition-all duration-300 ${active === c.id ? "h-2.5 w-2.5 bg-[#C6F135]" : "h-1.5 w-1.5 bg-silver-500/60 hover:bg-[#C6F135]/70"}`}
          />
        ))}
      </div>
    </>
  );
}
