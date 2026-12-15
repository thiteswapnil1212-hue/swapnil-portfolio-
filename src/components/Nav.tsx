"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { usePortfolioStore, type AudienceMode } from "@/lib/store";
import { ResumeButton } from "@/components/ResumeViewer";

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
      <header className="fixed inset-x-0 top-0 z-40 border-b hairline bg-ink/70 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:px-14">
          <a href="#hero" className="display text-xl font-bold tracking-wide" aria-label="Swapnil Thite home">
            ST
          </a>
          <nav className="hidden items-center gap-9 text-xs font-medium tracking-[0.18em] text-silver-500 md:flex" aria-label="Sections">
            {mode === "recruiter" ? (
              <>
                <a className="transition hover:text-silver-100" href="#cards">ALL PROJECTS</a>
                <a className="transition hover:text-silver-100" href="#toolbox">SKILLS</a>
                <a className="transition hover:text-silver-100" href="#timeline">TRACK RECORD</a>
              </>
            ) : (
              <>
                <a className="transition hover:text-silver-100" href="#services">SERVICES + PRICES</a>
                <a className="transition hover:text-silver-100" href="#cards">WORK</a>
                <a className="transition hover:text-silver-100" href="#plan">PLAN</a>
                <a className="transition hover:text-silver-100" href="#faq">FAQ</a>
              </>
            )}
            <a className="transition hover:text-silver-100" href="#contact">CONTACT</a>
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
                    mode === m ? "text-ink" : "text-silver-500 hover:text-silver-100"
                  }`}
                >
                  {mode === m && (
                    <motion.span
                      layoutId="mode-pill"
                      className="absolute inset-0 rounded-full bg-silver-100"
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
              <a href="https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20want%20a%20quote." target="_blank" rel="noreferrer" className="hidden rounded-full bg-silver-100 px-5 py-2 text-[11px] font-semibold tracking-wider text-ink transition hover:bg-white sm:block">
                GET A QUOTE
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
            className={`block rounded-full transition-all duration-300 ${active === c.id ? "h-2.5 w-2.5 bg-silver-100" : "h-1.5 w-1.5 bg-silver-500/60 hover:bg-silver-300"}`}
          />
        ))}
      </div>
    </>
  );
}
