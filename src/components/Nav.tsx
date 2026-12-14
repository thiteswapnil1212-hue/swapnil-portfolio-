"use client";

import { motion } from "motion/react";
import { usePortfolioStore, type AudienceMode } from "@/lib/store";

const chapters = ["Hero", "Identity", "Work", "Toolbox", "Map", "Direction", "Contact"];

export default function Nav() {
  const mode = usePortfolioStore((s) => s.mode);
  const setMode = usePortfolioStore((s) => s.setMode);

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
            <a className="transition hover:text-silver-100" href="#work">WORK</a>
            <a className="transition hover:text-silver-100" href="#identity">ABOUT</a>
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
              className="hidden rounded-full border border-silver-100/70 px-5 py-2 text-[11px] font-semibold tracking-wider transition hover:bg-silver-100 hover:text-ink sm:block"
            >
              RESUME
            </a>
          </div>
        </div>
      </header>
      <div className="fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-4 lg:flex" aria-hidden>
        {chapters.map((c, i) => (
          <span key={c} title={c} className={`block rounded-full ${i === 0 ? "h-2.5 w-2.5 bg-silver-100" : "h-1.5 w-1.5 bg-silver-500/60"}`} />
        ))}
      </div>
    </>
  );
}
