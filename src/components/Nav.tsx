"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { usePortfolioStore, type AudienceMode } from "@/lib/store";

const chapters = [
  { id: "hero", label: "Hero" },
  { id: "identity", label: "Identity" },
  { id: "work", label: "Work" },
  { id: "toolbox", label: "Toolbox" },
  { id: "map", label: "Map" },
  { id: "direction", label: "Direction" },
  { id: "pricing", label: "Pricing" },
  { id: "contact", label: "Contact" },
];

export default function Nav() {
  const mode = usePortfolioStore((s) => s.mode);
  const setMode = usePortfolioStore((s) => s.setMode);
  const [active, setActive] = useState("hero");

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
      <div className="fixed inset-x-0 top-0 z-50 h-[3px] bg-white/10 md:hidden">
        <div id="scroll-progress" className="h-full origin-left scale-x-0 bg-silver-100" />
      </div>
      <header className="fixed inset-x-0 top-0 z-40 border-b hairline bg-ink/70 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:px-14">
          <a href="#hero" className="display text-xl font-bold tracking-wide" aria-label="Swapnil Thite home">
            ST
          </a>
          <nav className="hidden items-center gap-9 text-xs font-medium tracking-[0.18em] text-silver-500 md:flex" aria-label="Sections">
            {mode === "recruiter" ? (
              <>
                <a className="transition hover:text-silver-100" href="#work">WORK</a>
                <a className="transition hover:text-silver-100" href="#toolbox">SKILLS</a>
                <a className="transition hover:text-silver-100" href="#credentials">CREDENTIALS</a>
              </>
            ) : (
              <>
                <a className="transition hover:text-silver-100" href="#pricing">PRICING</a>
                <a className="transition hover:text-silver-100" href="#work">CLIENT WORK</a>
                <a className="transition hover:text-silver-100" href="#process">PROCESS</a>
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
            <a
              href="/Swapnil_Thite_Resume.pdf"
              download
              className={`hidden rounded-full px-5 py-2 text-[11px] font-semibold tracking-wider transition sm:block ${mode === "recruiter" ? "border border-silver-100/70 hover:bg-silver-100 hover:text-ink" : "text-silver-500 hover:text-silver-100"}`}
            >
              RESUME
            </a>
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
