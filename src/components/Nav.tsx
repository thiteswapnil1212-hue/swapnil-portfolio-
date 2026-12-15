"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Github, Linkedin, Mail } from "lucide-react";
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
    { id: "hero", label: "Intern Profile" },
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
    { id: "map", label: "Services Map" },
    { id: "case-study", label: "Case Study" },
    { id: "plan", label: "Plan" },
    { id: "why", label: "Why Me" },
    { id: "faq", label: "FAQ" },
    { id: "contact", label: "Contact" },
  ],
};

/* Header profile links, visible in both modes (40px tap targets).
   Lucide icons throughout: public/logos has github.svg/gmail.svg but no
   LinkedIn mark, and the fixed-fill logo files cannot take the lime
   hover/focus colour the rest of the header uses. */
const socialLinks = [
  {
    href: "https://github.com/thiteswapnil1212-hue",
    label: "Swapnil Thite on GitHub",
    Icon: Github,
    external: true,
  },
  {
    href: "https://www.linkedin.com/in/swapnil-thite",
    label: "Swapnil Thite on LinkedIn",
    Icon: Linkedin,
    external: true,
  },
  {
    href: "mailto:thiteswapnil1212@gmail.com",
    label: "Email Swapnil Thite at thiteswapnil1212@gmail.com",
    Icon: Mail,
    external: false,
  },
];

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

  // Document title follows the audience mode, so a recruiter tab/bookmark
  // never carries the freelance positioning (and vice versa). The static
  // metadata title in layout.tsx matches the client default for SSR.
  useEffect(() => {
    document.title =
      mode === "recruiter"
        ? "Swapnil Thite — Software Engineering / AI Product Intern"
        : "Swapnil Thite — Premium Websites & AI Products";
  }, [mode]);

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
        <div className="mx-auto flex min-h-16 max-w-[1440px] flex-wrap items-center justify-between gap-x-3 px-5 py-1.5 sm:h-16 sm:flex-nowrap sm:py-0 md:px-10 xl:px-14">
          <span className="flex items-center gap-4">
            <a
              href="#hero"
              className="display inline-flex min-h-10 items-center text-xl font-bold tracking-wide"
              aria-label={
                mode === "recruiter"
                  ? "Swapnil Thite — Software Engineering / AI Product Intern, home"
                  : "Swapnil Thite home"
              }
            >
              ST<span aria-hidden className="text-[#C6F135]">.</span>
            </a>
            {mode === "recruiter" && (
              <span className="hidden text-[10px] font-semibold tracking-[0.22em] text-silver-300 min-[1400px]:block">
                SOFTWARE ENGINEERING / AI PRODUCT INTERN
              </span>
            )}
          </span>
          <nav className="hidden items-center gap-5 text-xs font-medium tracking-[0.18em] text-silver-300 lg:flex xl:gap-9" aria-label="Sections">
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
          <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1.5 sm:flex-nowrap sm:gap-3">
            {/* On phones the profile links take their own header row so all
                three stay visible at a full 40px tap size; from sm up they
                sit inline before the mode toggle. */}
            <nav
              className="order-3 flex basis-full items-center justify-end gap-2 sm:order-none sm:basis-auto"
              aria-label="Profiles and email"
            >
              {socialLinks.map(({ href, label, Icon, external }) => (
                <a
                  key={href}
                  href={href}
                  aria-label={label}
                  title={label}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border hairline text-silver-300 transition hover:border-[#C6F135] hover:text-[#C6F135] focus-visible:text-[#C6F135]"
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden />
                </a>
              ))}
            </nav>
            <div className="relative flex rounded-full border hairline p-1" role="tablist" aria-label="Audience mode">
              {(["recruiter", "client"] as AudienceMode[]).map((m) => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={mode === m}
                  aria-label={m === "recruiter" ? "Recruiter mode — internships" : "Client mode"}
                  onClick={() => setMode(m)}
                  className={`relative inline-flex min-h-10 items-center justify-center rounded-full px-3 text-[11px] font-semibold tracking-wider transition sm:px-4 ${
                    mode === m ? "text-[#0B0C0A]" : "text-silver-300 hover:text-silver-100"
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
              <ResumeButton label="RESUME" className="hidden min-h-10 items-center gap-1.5 rounded-full border border-silver-100/70 px-5 text-[11px] font-semibold tracking-wider transition hover:bg-silver-100 hover:text-ink sm:inline-flex" />
            ) : (
              <a href="https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20want%20a%20quote." target="_blank" rel="noreferrer" className="group hidden min-h-10 items-center rounded-full bg-[#C6F135] px-5 text-[11px] font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] focus-visible:bg-[#D8FF5C] sm:inline-flex">
                <RollLabel text="GET A QUOTE" />
              </a>
            )}
          </div>
        </div>
      </header>
      <div className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-1 lg:flex">
        {chapters.map((c) => (
          <a
            key={c.id}
            href={`#${c.id}`}
            title={c.label}
            aria-label={c.label}
            className="group flex h-6 w-6 items-center justify-center"
          >
            <span
              aria-hidden
              className={`block rounded-full transition-all duration-300 ${active === c.id ? "h-2.5 w-2.5 bg-[#C6F135]" : "h-1.5 w-1.5 bg-silver-300/70 group-hover:bg-[#C6F135]/70"}`}
            />
          </a>
        ))}
      </div>
    </>
  );
}
