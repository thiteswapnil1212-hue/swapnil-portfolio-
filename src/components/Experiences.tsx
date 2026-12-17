"use client";

import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { createPortal } from "react-dom";
import {
  ArrowDown,
  ArrowUpRight,
  Award,
  BadgeCheck,
  ChevronDown,
  GraduationCap,
  ReceiptText,
  ShieldCheck,
  Trophy,
  Rocket,
  Building2,
  Bot,
  LayoutDashboard,
} from "lucide-react";
import PortraitSlot from "@/components/PortraitSlot";
import ProjectCards from "@/components/ProjectCards";
import TechLogo from "@/components/TechLogo";
import { ResumeButton } from "@/components/ResumeViewer";

const WA = "https://wa.me/918208811046";

/* Hero text reveal: letters/words rise on load via CSS (.letter-rise,
   backwards fill only — fully visible with no JS, static under
   reduced motion). Split spans are aria-hidden; the heading carries
   the real text in aria-label for screen readers. */
function Letters({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span aria-hidden>
      {text.split("").map((ch, i) => (
        <span
          key={i}
          className={`letter-rise ${className}`}
          style={{ animationDelay: `${delay + i * 75}ms` }}
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </span>
  );
}

function Words({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span aria-hidden>
      {text.split(" ").map((w, i) => (
        <span key={i}>
          {i > 0 ? " " : null}
          <span
            className={`letter-rise ${className}`}
            style={{ animationDelay: `${delay + i * 150}ms` }}
          >
            {w}
          </span>
        </span>
      ))}
    </span>
  );
}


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

/* =====================================================================
   RECRUITER EXPERIENCE — technical dossier.
   Editorial split hero, credentials rail, evidence first. No pricing.
   ===================================================================== */

/* Tap-to-proof: every hero stat is a real anchor to the section that
   proves it — CGPA + graduating year land on Credentials (its closing
   line states "CLASS OF 2029 · CGPA 8.93"), live products on the
   flagship ring (#work), total builds on the all-10 cards (#cards).
   No count-up: the numbers are static text, exactly as before. */
const dossierStats = [
  { label: "CGPA", value: "8.93", href: "#credentials", aria: "CGPA 8.93 — jump to credentials proof" },
  { label: "GRADUATING", value: "2029", href: "#credentials", aria: "Graduating 2029 — jump to credentials proof" },
  { label: "LIVE PRODUCTS", value: "3+", href: "#work", aria: "Live products 3+ — jump to flagship projects" },
  { label: "TOTAL BUILDS", value: "10", href: "#cards", aria: "Total builds 10 — jump to all 10 projects" },
];

/* After the jump, ring the target section's heading in lime briefly so
   the eye lands on the proof. One flash at a time: a new tap cancels
   and restores the previous one. Reduced motion gets a static ring
   that simply appears and is removed — no fade, no pulse. */
let cancelProofFlash: (() => void) | null = null;

function flashProofHeading(heading: HTMLElement) {
  const prevBoxShadow = heading.style.boxShadow;
  const prevBorderRadius = heading.style.borderRadius;
  const ring = "0 0 0 2px #C6F135, 0 0 28px rgba(198, 241, 53, 0.45)";
  heading.style.borderRadius = "6px";
  let timer = 0;
  let animation: Animation | null = null;
  const restore = () => {
    window.clearTimeout(timer);
    animation?.cancel();
    heading.style.boxShadow = prevBoxShadow;
    heading.style.borderRadius = prevBorderRadius;
    if (cancelProofFlash === restore) cancelProofFlash = null;
  };
  cancelProofFlash = restore;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    heading.style.boxShadow = ring;
    timer = window.setTimeout(restore, 1600);
    return;
  }
  animation = heading.animate(
    [
      { boxShadow: "0 0 0 2px rgba(198, 241, 53, 0), 0 0 0 rgba(198, 241, 53, 0)" },
      { boxShadow: ring, offset: 0.18 },
      { boxShadow: ring, offset: 0.7 },
      { boxShadow: "0 0 0 2px rgba(198, 241, 53, 0), 0 0 0 rgba(198, 241, 53, 0)" },
    ],
    { duration: 1500, easing: "ease-out" },
  );
  animation.onfinish = restore;
  // Safety net if onfinish never fires (tab hidden mid-flash).
  timer = window.setTimeout(restore, 2000);
}

function handleProofClick(e: ReactMouseEvent<HTMLAnchorElement>, href: string) {
  // Modified clicks (new tab/window) keep their native meaning.
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  const section = document.querySelector<HTMLElement>(href);
  if (!section) return;
  cancelProofFlash?.();
  const anchor = e.currentTarget;
  /* Deliberately no preventDefault and no native smooth scroll: the
     plain anchor jump is the site convention (nav, hero CTA) because
     Lenis owns animated scrolling and a native smooth scroll fights
     it; scroll-padding-top in globals lands the heading below the
     fixed header. The jump is instant, so after a short settle the
     heading takes focus (keyboard/SR continue from the proof, not
     back in the hero) and flashes its lime ring. Focus is only moved
     if it is still on the tapped stat — never stolen. */
  const timer = window.setTimeout(() => {
    const heading = section.querySelector<HTMLElement>("h2") ?? section;
    if (document.activeElement === anchor || document.activeElement === document.body) {
      if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    flashProofHeading(heading);
  }, 90);
  cancelProofFlash = () => window.clearTimeout(timer);
}

export function RecruiterHero() {
  return (
    <section id="hero" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_78%_40%,#20231C_0%,#141613_48%,#0B0C0A_80%)]" />
      <div aria-hidden className="blueprint pointer-events-none absolute inset-0" />
      <div className="relative mx-auto grid min-h-svh max-w-[1440px] items-center gap-10 px-5 pb-16 pt-28 md:px-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pt-20">
        <div>
          <p className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.32em] text-[#C6F135]">
            <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-[#C6F135] ring-4 ring-[#C6F135]/15 motion-reduce:animate-none" />
            <span>FOR RECRUITERS · OPEN TO REMOTE INTERNSHIPS</span>
          </p>
          <h1 aria-label="Swapnil Thite" className="display mt-6 font-semibold uppercase leading-[0.88] tracking-tight">
            <span className="block text-[15vw] sm:text-7xl lg:text-8xl xl:text-9xl">
              <Letters text="Swapnil" className="metallic-text" />
            </span>
            <span className="outline-text block text-[15vw] sm:text-7xl lg:text-8xl xl:text-9xl">
              <Letters text="Thite" delay={580} />
            </span>
          </h1>
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.22em] text-silver-100">
            Software Engineering / AI Product Intern
          </p>
          <p className="mt-2 text-sm tracking-wide text-silver-300">
            Next.js · TypeScript · Python · Supabase/PostgreSQL
          </p>
          <p data-words className="mt-7 max-w-xl text-lg leading-relaxed text-silver-300">
            Second-year B.E. (AI &amp; DS), DY Patil Pune. ANVIX, SkillGrid and eight more builds below — live, demo and concept, labelled honestly.
          </p>
          <ul aria-label="Key stats — tap a stat to jump to its proof" className="mt-9 grid max-w-xl grid-cols-2 gap-px overflow-hidden rounded-xl border hairline bg-white/10 sm:grid-cols-4">
            {dossierStats.map((s) => (
              <li key={s.label} className="bg-[#141613]">
                <a
                  href={s.href}
                  onClick={(e) => handleProofClick(e, s.href)}
                  aria-label={s.aria}
                  className="group block h-full px-4 py-4 transition-colors hover:bg-[#1B1E19] focus-visible:bg-[#1B1E19] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C6F135] motion-reduce:transition-none"
                >
                  <span className="block text-[10px] font-semibold tracking-[0.22em] text-silver-300">{s.label}</span>
                  <span className="mt-1 flex items-center justify-between gap-2">
                    <span className="display text-3xl font-semibold text-[#C6F135] transition-colors group-hover:text-[#D8FF5C] group-focus-visible:text-[#D8FF5C] motion-reduce:transition-none">{s.value}</span>
                    <ArrowDown className="h-4 w-4 shrink-0 text-[#C6F135]/50 transition duration-300 group-hover:translate-y-0.5 group-hover:text-[#C6F135] group-focus-visible:text-[#C6F135] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0" aria-hidden />
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap gap-3">
            <a data-magnetic href="#cards" className="btn-shine group inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] focus-visible:bg-[#D8FF5C] active:scale-[.97]">
              <RollLabel text="SEE ALL 10 PROJECTS" /> <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5 motion-reduce:transition-none" aria-hidden />
            </a>
            {/* No second VIEW RESUME here: the fixed nav carries RESUME
                (sm+), the sticky pill carries it past the hero, and
                Contact carries it at the close — this slot earns its
                place as the credentials jump instead of a third copy
                of the same action in one viewport. */}
            <a data-magnetic href="#credentials" className="btn-shine group inline-flex min-h-12 items-center gap-2 rounded-full border border-silver-100 px-7 text-xs font-semibold tracking-wider transition hover:bg-silver-100 hover:text-ink focus-visible:bg-silver-100 focus-visible:text-ink active:scale-[.97]">
              <RollLabel text="SEE CREDENTIALS" /> <Award className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5 motion-reduce:transition-none" aria-hidden />
            </a>
          </div>
          <p className="mt-5 text-xs tracking-wide text-silver-300">
            Remote · part-time · can start immediately · Pune, India
          </p>
        </div>
        <div data-parallax="0.05" className="relative mx-auto w-full max-w-[420px]">
          <PortraitSlot label={"SWAPNIL\nTHITE"} sub="Pune, India" className="aspect-[900/1100] w-full" />
          <div className="mt-2 grid grid-cols-3 gap-2 text-center text-[10px] font-semibold tracking-[0.18em] text-silver-300">
            <span className="rounded-lg border hairline bg-[#141613]/80 px-2 py-2.5 transition hover:border-[#C6F135] hover:text-[#C6F135]">DY PATIL · PUNE</span>
            <span className="rounded-lg border hairline bg-[#141613]/80 px-2 py-2.5 transition hover:border-[#C6F135] hover:text-[#C6F135]">AI &amp; DS</span>
            <span className="rounded-lg border hairline bg-[#141613]/80 px-2 py-2.5 transition hover:border-[#C6F135] hover:text-[#C6F135]">CLASS OF 2029</span>
          </div>
        </div>
      </div>
    </section>
  );
}

const timeline = [
  { when: "2025 — NOW", title: "ANVIX + SkillGrid, live", body: "Two live products with real users. Reliability before new features." },
  { when: "HACKATHONS", title: "SIH · CodeQuest · SkillPath", body: "SIH internal round (Nirman Drushti), gamified DSA missions, adaptive learning portal." },
  { when: "COLLEGE", title: "Smart Cinema — patent application in process", body: "CEPL team project; patent application in process — returned for corrections, awaiting guide review. Not yet granted or formally filed." },
  { when: "BUSINESS", title: "Mauli Interior operations", body: "Family furnishing business, online: website, Google presence, human-approved outreach." },
  { when: "CERTIFIED", title: "Virtual programs · certifications", body: "JPMorgan Chase, Goldman Sachs, Deloitte, Anthropic and HP LIFE virtual programs — full titles and IDs under Credentials. Virtual programs, not employment." },
];

export function RecruiterTimeline() {
  const listRef = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);
  // null = no focus (SSR / no JS / reduced motion): every entry full
  // opacity, so the record reads complete without scroll tracking.
  const [current, setCurrent] = useState<number | null>(null);

  /* Focus follows the reading position: the lime progress line draws
     to the viewport centre, and the entry whose centre is nearest the
     viewport centre is "current" — full opacity, scaled-up lime
     marker with a pulse — while the others gently dim, so the eye
     lands on one entry at a time. Opacity crossfades over 500ms as
     focus hands over at the midpoint between entries. Reduced
     motion: full line drawn, no dimming, no pulse — the whole record
     stays at full strength instead of changing under the reader. */
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      setCurrent(null);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = list.getBoundingClientRect();
      const centreY = window.innerHeight / 2;
      const p = r.height > 0 ? Math.min(1, Math.max(0, (centreY - r.top) / r.height)) : 0;
      setProgress(p);
      let idx = 0;
      let nearest = Infinity;
      list.querySelectorAll(":scope > li").forEach((li, i) => {
        const lr = li.getBoundingClientRect();
        const dist = Math.abs(lr.top + lr.height / 2 - centreY);
        if (dist < nearest) {
          nearest = dist;
          idx = i;
        }
      });
      setCurrent(idx);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="timeline" className="relative overflow-hidden px-5 py-16 md:px-14 md:py-20">
      <p data-reveal className="text-[11px] font-semibold tracking-[0.3em] text-[#C6F135]">TRACK RECORD / RECRUITER</p>
      <h2 data-reveal className="display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">Track record.</h2>
      <ol ref={listRef} data-reveal className="relative mt-10 pl-8 md:ml-40 md:pl-14">
        {/* Track + scroll-drawn progress line */}
        <span aria-hidden className="absolute bottom-1 left-0 top-1 w-px bg-silver-100/25" />
        <span
          aria-hidden
          className="absolute bottom-1 left-0 top-1 w-[2px] origin-top bg-gradient-to-b from-[#C6F135] to-[#D8FF5C] shadow-[0_0_12px_rgba(198,241,53,0.55)]"
          style={{ transform: `scaleY(${progress})` }}
        />
        {timeline.map((t, i) => {
          const isCurrent = current !== null && i === current;
          const isDone = current !== null && i < current;
          const isDimmed = current !== null && !isCurrent;
          return (
            <li
              key={t.title}
              aria-current={isCurrent ? "true" : undefined}
              className={`relative pb-12 transition-opacity duration-500 ease-out last:pb-0 motion-reduce:transition-none ${
                isDimmed ? "opacity-55" : "opacity-100"
              }`}
            >
              <span aria-hidden className="absolute -left-[37px] top-1.5 flex h-3 w-3 items-center justify-center md:-left-[61px]">
                {isCurrent && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C6F135] opacity-60 motion-reduce:hidden" />
                )}
                <span
                  className={`relative inline-flex h-3 w-3 rounded-full border-2 border-[#C6F135] transition duration-500 ease-out motion-reduce:transition-none ${
                    isCurrent
                      ? "scale-125 bg-[#C6F135] shadow-[0_0_18px_rgba(198,241,53,0.9)] motion-reduce:scale-100"
                      : isDone
                        ? "bg-[#C6F135] shadow-[0_0_14px_rgba(198,241,53,0.8)]"
                        : "bg-[#0B0C0A]"
                  }`}
                />
              </span>
              <p className={`text-[10px] font-semibold tracking-[0.3em] transition-colors duration-500 motion-reduce:transition-none ${isCurrent ? "text-[#D8FF5C]" : "text-[#C6F135]"}`}>{t.when}</p>
              <h3 className="display mt-2 text-3xl font-semibold uppercase md:text-4xl">{t.title}</h3>
              <p className="mt-2 max-w-2xl leading-relaxed text-silver-300">{t.body}</p>
            </li>
          );
        })}
      </ol>
      <div data-reveal className="mt-10 flex flex-wrap gap-3 text-[11px] font-semibold tracking-[0.18em] text-silver-300">
        <span className="inline-flex items-center gap-2 rounded-full border hairline px-4 py-2.5 transition hover:border-[#C6F135]"><GraduationCap className="h-4 w-4" aria-hidden /> B.E. AI &amp; DS · 2029</span>
        <span className="inline-flex items-center gap-2 rounded-full border hairline px-4 py-2.5 transition hover:border-[#C6F135]"><Award className="h-4 w-4" aria-hidden /> PATENT APPLICATION — IN PROCESS</span>
        <span className="inline-flex items-center gap-2 rounded-full border hairline px-4 py-2.5 transition hover:border-[#C6F135]"><BadgeCheck className="h-4 w-4" aria-hidden /> CGPA 8.93</span>
      </div>
    </section>
  );
}

/* =====================================================================
   CLIENT EXPERIENCE — agency / studio.
   Outcome headline, services + pricing cards, trust, FAQ. No academics.
   ===================================================================== */

export function ClientHero() {
  /* Split hero, mirroring the recruiter dossier: outcome copy left,
     the builder's portrait right and above the fold, so a client sees
     who they are hiring in the first screen instead of after the
     trust strip. The old centred column pushed the portrait below the
     fold (and PortraitSlot carried a short-viewport workaround that
     pushed it further); the slot below deliberately avoids that
     instance's triggers (sub "Your builder" / aspect-[900/1050]) so
     the portrait keeps the recruiter geometry at every height.
     The trust strip is gone as a separate band: its three claims now
     live as proof nodes around the portrait, plus the 10-builds
     count, each node a real anchor to the section that proves it. */
  const proofNodes = [
    { icon: BadgeCheck, title: "10 builds", sub: "Live, demo, concept — labelled", href: "#cards", pos: "sm:left-0 sm:top-6", aria: "10 builds, labelled honestly — jump to featured work" },
    { icon: ReceiptText, title: "From ₹9,999", sub: "Fixed quote in writing", href: "#services", pos: "sm:right-0 sm:top-28", aria: "Fixed quote from ₹9,999 — jump to services and pricing" },
    { icon: ShieldCheck, title: "Live preview first", sub: "See the build before final pay", href: "#work", pos: "sm:left-0 sm:bottom-36", aria: "Live preview first — jump to featured work" },
    { icon: BadgeCheck, title: "50% advance", sub: "Balance only on launch", href: "#services", pos: "sm:right-0 sm:bottom-16", aria: "50 percent advance, balance on launch — jump to services and pricing" },
  ];
  return (
    <section id="hero" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_78%_40%,#20231C_0%,#141613_48%,#0B0C0A_80%)]" />
      <div aria-hidden className="blueprint pointer-events-none absolute inset-0" />
      <div className="relative mx-auto flex min-h-svh max-w-[1440px] flex-col gap-5 px-5 pb-16 pt-24 md:px-14 lg:grid lg:items-center lg:gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pt-20">
        <div className="contents lg:block">
          <p className="order-1 flex items-center gap-3 text-[11px] font-semibold tracking-[0.32em] text-[#C6F135]">
            <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-[#C6F135] ring-4 ring-[#C6F135]/15 motion-reduce:animate-none" />
            <span>FOR CLIENTS · PREMIUM WEBSITES &amp; AI TOOLS · PUNE / REMOTE</span>
          </p>
          <h1 aria-label="A premium website that builds trust and makes enquiries easy." className="display order-2 mt-4 lg:mt-6 font-semibold uppercase leading-[0.95] tracking-tight">
            <span className="block text-[10vw] sm:text-6xl lg:text-[3.4rem] xl:text-6xl">
              <Words text="A premium" />{" "}
              <Words text="website" className="metallic-text" delay={300} />
            </span>
            <span className="block text-[10vw] sm:text-6xl lg:text-[3.4rem] xl:text-6xl">
              <Words text="that builds" delay={450} />{" "}
              <Words text="trust" className="text-[#C6F135]" delay={750} />
            </span>
            <span className="outline-text block text-[10vw] sm:text-6xl lg:text-[3.4rem] xl:text-6xl">
              <Words text="and makes enquiries easy." delay={900} />
            </span>
          </h1>
          <p data-words className="order-4 mt-2 lg:mt-7 max-w-xl text-lg leading-relaxed text-silver-300">
            I build websites and AI tools for businesses — design first, enquiry-ready,
            launched on your own domain.
          </p>
          <div className="order-5 mt-4 flex flex-wrap gap-3 lg:mt-9">
            <a data-magnetic href={`${WA}?text=Hi%20Swapnil%2C%20I%20want%20a%20website%20for%20my%20business.`} target="_blank" rel="noreferrer" className="btn-shine group inline-flex min-h-13 items-center gap-2 rounded-full bg-[#C6F135] px-8 py-3.5 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] focus-visible:bg-[#D8FF5C] active:scale-[.97]">
              <RollLabel text="WHATSAPP DM — GET A QUOTE" /> <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
            </a>
            <a data-magnetic href="#services" className="btn-shine group inline-flex items-center gap-2 rounded-full border hairline px-8 py-3.5 text-xs font-semibold tracking-wider transition hover:border-silver-100 active:scale-[.97]">
              SEE SERVICES + PRICES <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5 motion-reduce:transition-none" aria-hidden />
            </a>
          </div>
          <p className="order-6 mt-3 text-xs lg:mt-5 tracking-wide text-silver-300">
            One person, start to launch · scope and price fixed before work starts
          </p>
        </div>
        <div className="relative order-3 mx-auto w-full max-w-[540px] lg:order-none">
          <div data-parallax="0.05" className="relative mx-auto w-full max-w-[215px] sm:max-w-[330px]">
            <PortraitSlot label={"SWAPNIL\nTHITE"} sub="Pune / Remote" className="aspect-[900/1100] w-full" />
          </div>
          {/* Name plate: the client headline never names the builder,
              so the portrait composition carries it, below the photo
              where no proof node can collide with it. */}
          <p className="mx-auto mt-3 w-fit whitespace-nowrap rounded-full border border-[#C6F135]/50 bg-[#0B0C0A]/85 px-4 py-1.5 text-[10px] font-semibold tracking-[0.22em] text-silver-100">
            SWAPNIL THITE <span className="text-[#C6F135]">· YOUR BUILDER</span>
          </p>
          {/* Proof nodes orbit the portrait on sm+ (glass chips over the
              ring/shoulder zone, never the face); on phones they settle
              into a 2x2 grid under it so nothing overlaps the photo or
              the copy. Each is an anchor to its proof section. */}
          <ul aria-label="Proof points — tap to jump to the proof" className="mt-4 grid grid-cols-2 gap-2 sm:absolute sm:inset-x-0 sm:bottom-12 sm:top-0 sm:mt-0 sm:block">
            {proofNodes.map((n) => (
              <li key={n.title} className={`sm:absolute sm:z-30 ${n.pos}`}>
                <a
                  href={n.href}
                  aria-label={n.aria}
                  className="group flex h-full items-start gap-2.5 rounded-xl border hairline bg-[#141613]/90 px-3.5 py-3 shadow-[0_16px_40px_rgba(0,0,0,0.5)] backdrop-blur-sm transition hover:border-[#C6F135] focus-visible:border-[#C6F135] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.97] motion-reduce:transition-none sm:w-[168px]"
                >
                  <n.icon className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
                  <span className="text-[11px] leading-snug text-silver-300">
                    <strong className="block text-xs font-semibold tracking-wide text-silver-100 transition-colors group-hover:text-[#D8FF5C] motion-reduce:transition-none">{n.title}</strong>
                    {n.sub}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const services = [
  {
    name: "Landing Page", icon: Rocket, price: "₹9,999", delivery: "5–7 days",
    note: "One page: hero, proof, WhatsApp call to action.",
    points: ["1 page, custom design (no template look)", "Mobile responsive, fast loading", "WhatsApp + click-to-call buttons", "Contact / enquiry form", "Basic SEO setup (title, description, Google-ready)", "Deployment on your domain", "2 design revision rounds", "7 days of post-launch support"],
  },
  {
    name: "Business Website", icon: Building2, price: "₹19,999", delivery: "2–3 weeks",
    note: "Multi-page site: services, gallery, contact, Google-ready.",
    points: ["Up to 6 pages (Home, About, Services, Gallery, Contact + 1)", "Custom design, mobile responsive", "WhatsApp enquiry flow + contact form", "Google Maps + Google Business profile guidance", "Basic SEO setup for every page", "Deployment on your domain + handover", "3 design revision rounds", "14 days of post-launch support"],
  },
  {
    name: "AI Chatbot & Automation", icon: Bot, price: "₹14,999", delivery: "1–2 weeks",
    note: "WhatsApp/website assistant + follow-up flows.",
    points: ["Chatbot trained on your business information", "WhatsApp or website chat integration", "Lead capture to Google Sheet / CRM", "Follow-up message flows", "Human approval before any message sends", "Setup + testing with your real questions", "2 revision rounds on answers and flow", "14 days of post-launch support"],
  },
  {
    name: "Web App / MVP", icon: LayoutDashboard, price: "₹49,999", delivery: "4–8 weeks, by scope",
    note: "Auth, database, dashboard — a working product.",
    points: ["User login / signup (auth)", "Database + admin dashboard", "Core product features as scoped", "Mobile responsive interface", "Deployment + environment setup", "Handover with usage walkthrough", "2 revision rounds within agreed scope", "30 days of post-launch support"],
  },
];

/* Pricing bars (duration + 50/50 split) for the rendered service cards.
   These previously existed only in Sections.tsx `Pricing`, which is
   never mounted (page.tsx renders ClientServices for client pricing),
   so the bars never appeared. They live here now, on the cards users
   actually see. Price stays static text — never counted up. */
function useSeenOnce<T extends HTMLElement>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    /* Safety latch: bars must never stay stuck at zero if IO never
       fires (odd webviews / transformed ancestors). */
    const fallback = window.setTimeout(() => setSeen(true), 3000);
    return () => {
      io.disconnect();
      window.clearTimeout(fallback);
    };
  }, [threshold]);
  return [ref, seen] as const;
}

/* Upper-bound weeks per service, matching `delivery` above; only for
   relative duration-bar length against the longest package (8). */
const durationWeeks = [1, 3, 2, 8];

function PricingBars({ weeks, delivery, lime, className = "" }: { weeks: number; delivery: string; lime: boolean; className?: string }) {
  const [barsRef, seen] = useSeenOnce<HTMLDivElement>(0.2);
  return (
    <div ref={barsRef} data-pricing-seen={seen || undefined} className={className}>
      {/* Duration bar: length relative to the longest package (8 weeks);
          the DELIVERY label above carries the real timeline. */}
      <div data-pricing-duration={delivery}>
        <div aria-hidden className={`mt-2 h-1.5 overflow-hidden rounded-full ${lime ? "bg-[#0B0C0A]/15" : "bg-white/10"}`}>
          <div
            className={`h-full rounded-full transition-[width] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${lime ? "bg-[#0B0C0A]" : "bg-[#C6F135]"}`}
            style={{ width: seen ? `${(weeks / 8) * 100}%` : "0%" }}
          />
        </div>
      </div>
      {/* 50/50 split: both halves grow from the centre seam on view. */}
      <div className="mt-3" data-pricing-split="50/50">
        <div aria-hidden className="flex h-1.5 gap-1 overflow-hidden">
          <div
            className={`h-full w-1/2 origin-right rounded-l-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${lime ? "bg-[#0B0C0A]" : "bg-[#C6F135]"}`}
            style={{ transform: seen ? "scaleX(1)" : "scaleX(0)" }}
          />
          <div
            className={`h-full w-1/2 origin-left rounded-r-full transition-transform delay-150 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${lime ? "bg-[#0B0C0A]/40" : "bg-silver-100/70"}`}
            style={{ transform: seen ? "scaleX(1)" : "scaleX(0)" }}
          />
        </div>
        <p className={`mt-1.5 flex justify-between gap-3 text-[10px] font-semibold tracking-[0.18em] ${lime ? "text-[#0B0C0A]/70" : "text-silver-300"}`}>
          <span><span className={lime ? "text-[#0B0C0A]" : "text-[#C6F135]"}>50%</span> ADVANCE</span>
          <span><span className={lime ? "text-[#0B0C0A]" : "text-silver-100"}>50%</span> ON LAUNCH</span>
        </p>
      </div>
    </div>
  );
}

/* Pricing decision bar <-> StickyCta coordination: while the pricing
   bar is on screen it already carries the WhatsApp action for the
   selected package, so the generic client pill stands down instead
   of stacking two WhatsApp buttons in the same corner. Module-level
   pub/sub because the two components mount in different trees
   (page.tsx renders StickyCta outside the mode wrapper). */
let pricingBarVisible = false;
const pricingBarListeners = new Set<() => void>();
function setPricingBarVisible(v: boolean) {
  if (v === pricingBarVisible) return;
  pricingBarVisible = v;
  pricingBarListeners.forEach((l) => l());
}

export function ClientServices() {
  /* Decision focus: the service under consideration — hovered, tapped
     or keyboard-focused via its CTA — lifts with a lime edge while
     the others dim and recede a step, so comparing four prices feels
     like holding one card up at a time. Priority: keyboard focus >
     hover > tap-pinned, so focus is never masked by the pointer, and
     a tapped choice stays selected after the pointer leaves (tap the
     card again to release it). Price and CTA are never dimmed and
     never hidden behind the interaction — they stay at full strength
     on every card for side-by-side comparison.
     Lift/recede use the native translate/scale properties (Tailwind
     v4), which compose with the tilt system's inline transform
     instead of being overridden by it; the lime edge is an outline
     for the same reason (tilt owns inline box-shadow). The explicit
     transition list excludes transform/box-shadow so the tilt spring
     is never lagged by a CSS transition. Reduced motion: no lift,
     no recede, no fades — the lime edge and dimming apply instantly
     as a static state cue. */
  const [hoveredService, setHoveredService] = useState<number | null>(null);
  const [focusedService, setFocusedService] = useState<number | null>(null);
  const [pinnedService, setPinnedService] = useState<number | null>(null);
  const selectedService = focusedService ?? hoveredService ?? pinnedService;
  /* Sticky decision bar: while the pricing section is being scrolled,
     the package under consideration (hover / focus / tap, defaulting
     to the recommended Business Website) stays pinned to the bottom
     with its price and a package-specific WhatsApp action, so the
     decision never scrolls away from the comparison. It portals to
     <body> for the same containing-block reason as StickyCta, and
     stands the generic pill down while it is up (see pub/sub above).
     Extra bottom padding on the section lets the last card row scroll
     clear of the bar instead of ending underneath it. */
  const sectionRef = useRef<HTMLElement>(null);
  const [pricingInView, setPricingInView] = useState(false);
  const [barMounted, setBarMounted] = useState(false);
  useEffect(() => {
    setBarMounted(true);
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setPricingInView(entry.isIntersecting),
      // Up once pricing owns the middle of the viewport, down once it
      // has scrolled past — not while only its heading peeks in.
      { rootMargin: "-18% 0px -22% 0px", threshold: 0 },
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    setPricingBarVisible(pricingInView);
  }, [pricingInView]);
  useEffect(() => () => setPricingBarVisible(false), []);
  const barService = services[selectedService ?? 1];
  const barIndex = selectedService ?? 1;
  return (
    <section ref={sectionRef} id="services" className="relative overflow-hidden bg-[#0B0C0A]/55 px-5 pb-32 pt-16 md:px-14 md:pb-36 md:pt-20">
      <p data-reveal className="text-[11px] font-semibold tracking-[0.3em] text-[#C6F135]">SERVICES + PRICING / CLIENT</p>
      <h2 data-reveal className="display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">Pick your build.</h2>
      <p data-reveal className="mt-5 max-w-xl leading-relaxed text-silver-300">
        Starting prices. Your exact quote is fixed after the scope discussion.
      </p>
      <div data-reveal onMouseLeave={() => setHoveredService(null)} className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {services.map((s, i) => {
          const isSelected = selectedService === i;
          const isDimmed = selectedService !== null && !isSelected;
          // Dimming is applied per content block, not on the article,
          // so price + CTA below keep full opacity on dimmed cards.
          const dimCls = `transition-opacity duration-500 ease-out motion-reduce:transition-none ${isDimmed ? "opacity-60" : "opacity-100"}`;
          return (
          <article
            key={s.name}
            data-tilt3d
            data-selected={isSelected || undefined}
            onMouseEnter={() => setHoveredService(i)}
            onFocus={() => setFocusedService(i)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setFocusedService((f) => (f === i ? null : f));
              }
            }}
            onClick={(e) => {
              // Tapping the card pins the choice; tapping the CTA also
              // pins (it opens WhatsApp) but never unpins, so returning
              // from WhatsApp keeps the chosen card in focus.
              const viaCta = (e.target as HTMLElement).closest("a") !== null;
              setPinnedService((p) => (!viaCta && p === i ? null : i));
            }}
            className={`relative flex flex-col rounded-2xl border p-7 outline-2 outline-offset-2 transition-[translate,scale,border-color,outline-color] duration-500 ease-out [transform-style:preserve-3d] will-change-transform motion-reduce:transition-none ${
              isSelected
                ? "z-30 -translate-y-1 scale-[1.01] outline-[#C6F135] sm:-translate-y-2 motion-reduce:translate-y-0 motion-reduce:scale-100"
                : isDimmed
                  ? "translate-y-1 scale-[0.992] outline-transparent motion-reduce:translate-y-0 motion-reduce:scale-100"
                  : "outline-transparent hover:z-30"
            } ${i === 1 ? "border-2 border-[#D8FF5C] bg-[#C6F135] text-[#0B0C0A] shadow-[0_28px_70px_rgba(198,241,53,0.28)] ring-1 ring-[#C6F135]/60" : "hairline bg-[#141613] hover:border-[#C6F135]/60"}`}
          >
            {i === 1 && (
              <span className={`absolute -top-4 left-6 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#C6F135] bg-[#0B0C0A] px-4 py-1.5 text-[11px] font-bold tracking-[0.22em] text-[#C6F135] shadow-[0_12px_30px_rgba(0,0,0,0.55)] [transform:translateZ(90px)] ${dimCls}`}>
                <BadgeCheck className="h-4 w-4" aria-hidden /> RECOMMENDED
              </span>
            )}
            <span aria-hidden className={`absolute inset-0 -z-10 rounded-2xl border ${i === 1 ? "border-[#C6F135]/40 bg-[#9DBE2E]" : "border-white/10 bg-[#1B1E19]"} [transform:translateZ(-22px)] ${dimCls}`} />
            <span aria-hidden className="pointer-events-none absolute inset-0 z-30 rounded-2xl [transform:translateZ(85px)]" style={{ opacity: "var(--shine-opacity, 0)", background: i === 1 ? "radial-gradient(420px circle at var(--shine-x,50%) var(--shine-y,50%), rgba(0,0,0,0.10), transparent 62%)" : "radial-gradient(420px circle at var(--shine-x,50%) var(--shine-y,50%), var(--shine-tint, rgba(198,241,53,0.18)), transparent 62%), linear-gradient(115deg, transparent 30%, rgba(216,255,92,0.10) 48%, transparent 66%)" }} />
            <div className={`flex items-center justify-between [transform:translateZ(55px)] ${dimCls}`}>
              <p className={`text-[10px] font-semibold tracking-[0.28em] ${i === 1 ? "text-[#0B0C0A]/60" : "text-silver-300"}`}>
                0{i + 1}{i === 1 ? " · MOST BUSINESSES START HERE" : ""}
              </p>
              <span className={`flex h-11 w-11 items-center justify-center rounded-full border ${i === 1 ? "border-[#0B0C0A]/25 bg-[#0B0C0A] text-[#C6F135]" : "border-[#C6F135]/40 bg-[#C6F135]/10 text-[#C6F135]"}`}>
                <s.icon className="h-5 w-5" aria-hidden />
              </span>
            </div>
            <h3 className={`display mt-3 text-3xl font-semibold uppercase leading-tight [transform:translateZ(62px)] ${dimCls}`}>{s.name}</h3>
            <p className={`mt-3 text-sm leading-relaxed [transform:translateZ(38px)] ${i === 1 ? "text-[#0B0C0A]/80" : "text-silver-300"} ${dimCls}`}>{s.note}</p>
            <ul className={`mt-5 space-y-2 text-sm [transform:translateZ(26px)] ${i === 1 ? "text-[#0B0C0A]/75" : "text-silver-300"} ${dimCls}`}>
              {s.points.map((pt) => (
                <li key={pt} className="flex gap-2"><ShieldCheck className={`mt-0.5 h-4 w-4 shrink-0 ${i === 1 ? "text-[#0B0C0A]" : "text-[#C6F135]"}`} aria-hidden />{pt}</li>
              ))}
            </ul>
            <p className={`mt-5 text-[11px] font-semibold tracking-[0.22em] [transform:translateZ(34px)] ${i === 1 ? "text-[#0B0C0A]/60" : "text-silver-300"} ${dimCls}`}>
              DELIVERY: {s.delivery.toUpperCase()}
            </p>
            <PricingBars weeks={durationWeeks[i]} delivery={s.delivery} lime={i === 1} className={`[transform:translateZ(34px)] ${dimCls}`} />
            <p className={`display mt-auto pt-6 text-4xl font-semibold [transform:translateZ(60px)] ${i === 1 ? "text-[#0B0C0A]" : "text-[#C6F135]"}`}>
              <span className={`mr-2 align-middle text-[10px] font-medium tracking-[0.25em] ${i === 1 ? "text-[#0B0C0A]/60" : "text-silver-300"}`}>FROM</span>
              {s.price}
            </p>
            <a
              href={`${WA}?text=${encodeURIComponent(`Hi Swapnil, I want a quote for: ${s.name} (from ${s.price}).`)}`}
              target="_blank" rel="noreferrer"
              className={`btn-shine group mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[11px] font-semibold tracking-wider transition [transform:translateZ(48px)] active:scale-[.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0C0A] motion-reduce:transition-none ${i === 1 ? "bg-[#0B0C0A] text-[#C6F135] hover:bg-[#141613] focus-visible:bg-[#141613]" : "bg-[#C6F135] text-[#0B0C0A] hover:bg-[#D8FF5C] focus-visible:bg-[#D8FF5C]"}`}
            >
              <TechLogo name="WhatsApp" color={i === 1 ? "c6f135" : "0b0c0a"} className="h-4 w-4" /> <RollLabel text="DM FOR THIS" /> <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
            </a>
          </article>
          );
        })}
      </div>
      {barMounted &&
        createPortal(
          <div
            data-pricing-bar
            role="region"
            aria-label={`Selected package: ${barService.name}, from ${barService.price}`}
            className={`fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] z-40 mx-auto max-w-3xl transition-[opacity,transform,visibility] duration-500 ease-out motion-reduce:transition-none md:bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] ${
              pricingInView
                ? "visible translate-y-0 opacity-100"
                : "invisible pointer-events-none translate-y-4 opacity-0"
            }`}
          >
            <div className="flex items-center gap-3 rounded-2xl border border-[#C6F135]/50 bg-[#141613]/95 py-2.5 pl-5 pr-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-md sm:gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-semibold tracking-[0.28em] text-[#C6F135]">
                  {selectedService === null ? "RECOMMENDED PACKAGE" : "SELECTED PACKAGE"}
                </p>
                <p className="display truncate text-lg font-semibold uppercase leading-tight text-silver-100 sm:text-xl">
                  {barService.name}
                  <span className="ml-2 hidden text-[10px] font-medium tracking-[0.18em] text-silver-300 md:inline">
                    {barService.delivery.toUpperCase()} · 50% ADVANCE
                  </span>
                </p>
              </div>
              {/* Package switcher: change the decision without scrolling
                  back to the cards. Numbered to match the card eyebrows. */}
              <div className="hidden shrink-0 items-center gap-1 sm:flex" role="group" aria-label="Choose a package">
                {services.map((svc, i) => (
                  <button
                    key={svc.name}
                    type="button"
                    aria-pressed={barIndex === i}
                    aria-label={`Select ${svc.name}, from ${svc.price}`}
                    onClick={() => setPinnedService(i)}
                    className={`flex min-h-9 min-w-9 items-center justify-center rounded-full text-[11px] font-semibold tracking-wider transition active:scale-[.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] motion-reduce:transition-none ${
                      barIndex === i
                        ? "bg-[#C6F135] text-[#0B0C0A]"
                        : "border hairline text-silver-300 hover:border-[#C6F135]/70 hover:text-[#C6F135]"
                    }`}
                  >
                    0{i + 1}
                  </button>
                ))}
              </div>
              <p className="display shrink-0 text-xl font-semibold text-[#C6F135] sm:text-2xl">
                <span className="mr-1.5 align-middle text-[9px] font-medium tracking-[0.25em] text-silver-300">FROM</span>
                {barService.price}
              </p>
              <a
                href={`${WA}?text=${encodeURIComponent(`Hi Swapnil, I want a quote for: ${barService.name} (from ${barService.price}).`)}`}
                target="_blank" rel="noreferrer"
                aria-label={`WhatsApp — get a quote for ${barService.name}, from ${barService.price}`}
                className="btn-shine group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#C6F135] px-4 text-[11px] font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] focus-visible:bg-[#D8FF5C] active:scale-[.97] motion-reduce:transition-none sm:px-5 sm:text-xs"
              >
                <TechLogo name="WhatsApp" color="0b0c0a" className="h-4 w-4" />
                <span className="hidden sm:inline"><RollLabel text="DM FOR THIS" /></span>
                <span className="sm:hidden">WHATSAPP</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
              </a>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}

const trust = [
  ["One person, start to launch", "Whoever quotes it designs, builds and supports it — no handoff where details get lost."],
  ["Scope locked before build", "Design approved first; anything extra is priced and approved before it is built."],
  ["Built for enquiries", "WhatsApp, click-to-call and forms where visitors decide."],
  ["Real business proof", "Mauli Interior runs on the same systems."],
];

export function ClientTrust() {
  return (
    <section id="why" className="relative overflow-hidden px-5 py-16 md:px-14 md:py-20">
      <p data-reveal className="text-[11px] font-semibold tracking-[0.3em] text-[#C6F135]">WHY WORK WITH ME</p>
      <h2 data-reveal className="display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">Why me.</h2>
      <div data-reveal className="mt-10 grid gap-px overflow-hidden rounded-2xl border hairline bg-white/10 sm:grid-cols-2">
        {trust.map(([t, b]) => (
          <article key={t} className="bg-[#141613] p-8 transition hover:bg-[#1B1E19]">
            <ShieldCheck className="h-6 w-6 text-[#C6F135]" aria-hidden />
            <h3 className="display mt-4 text-2xl font-semibold uppercase">{t}</h3>
            <p className="mt-2 leading-relaxed text-silver-300">{b}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

const faqs = [
  ["How long will it take?", "Landing page 5–7 days; business website 2–3 weeks; web app by scope. Date fixed at design approval; risks flagged early."],
  ["Is the price final, or will it grow?", "Final quote fixed after scope discussion. New features priced first; you decide before work starts."],
  ["Are revisions included?", "Yes — 2–3 design rounds by plan. Small text/photo changes covered in support period. Full redesign quoted separately."],
  ["Are you a student? What about exams?", "Yes — second-year B.E. (AI & DS), DY Patil Pune. You deal with me directly. Exam dates shared before we start; timelines planned around them."],
  ["I do not have photos or content. Is that a problem?", "No. I plan the structure, guide copy, and give you a simple photo list."],
];

export function ClientFaq() {
  const [open, setOpen] = useState(-1);
  return (
    <section id="faq" className="relative overflow-hidden bg-[#0B0C0A]/55 px-5 py-16 md:px-14 md:py-20">
      <p data-reveal className="text-[11px] font-semibold tracking-[0.3em] text-[#C6F135]">FAQ / CLIENT</p>
      <h2 data-reveal className="display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">Straight answers.</h2>
      <div data-reveal className="mx-auto mt-10 max-w-3xl divide-y divide-white/10 border-y hairline">
        {faqs.map(([q, a], i) => (
          <div key={q}>
            <button
              onClick={() => setOpen(open === i ? -1 : i)}
              aria-expanded={open === i}
              className="group flex min-h-14 w-full items-center justify-between gap-4 py-5 text-left"
            >
              <span className={`display text-xl font-semibold uppercase tracking-wide transition group-hover:text-[#D8FF5C] md:text-2xl ${open === i ? "text-[#C6F135]" : ""}`}>{q}</span>
              <ChevronDown className={`h-5 w-5 shrink-0 transition duration-300 ${open === i ? "rotate-180 text-[#C6F135]" : "text-silver-300 group-hover:text-[#C6F135]"}`} aria-hidden />
            </button>
            {open === i && <p className="faq-answer max-w-2xl pb-6 leading-relaxed text-silver-300">{a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------- Shared work-cards band ------------------------- */

export function WorkCards({ variant }: { variant: "recruiter" | "client" }) {
  return (
    <section id="cards" className="relative overflow-hidden px-5 py-16 md:px-14 md:py-20">
      {/* Client mode has no flagship ring section; this alias keeps the
          existing client nav "work" anchor landing on the work cards. */}
      {variant === "client" && <span id="work" aria-hidden className="absolute -top-24" />}
      <p data-reveal className="text-[11px] font-semibold tracking-[0.3em] text-[#C6F135]">
        {variant === "recruiter" ? "ALL PROJECTS / 10 PROJECTS" : "SELECTED WORK / FEATURED + MORE BUILDS"}
      </p>
      <h2 data-reveal className="display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">
        {variant === "recruiter" ? (
          <><span className="text-[#C6F135]">10</span> projects. Tap any card.</>
        ) : (
          <>Featured <span className="text-[#C6F135]">work.</span> Tap any card.</>
        )}
      </h2>
      <p data-reveal className="mt-5 max-w-xl leading-relaxed text-silver-300">
        {variant === "recruiter"
          ? "All 10 projects. Tap a card for problem, build, contribution and links."
          : "Four featured builds first. Tap a card for details or the live demo; expand More builds for the rest."}
      </p>
      <div className="mt-8">
        <ProjectCards variant={variant} />
      </div>
    </section>
  );
}

/* --------------------------- Sticky mode CTAs --------------------------- */

export function StickyCta({ variant }: { variant: "recruiter" | "client" }) {
  // Client-only mount guard: the pill portals to document.body, which
  // does not exist during SSR. Rendering null until mounted also keeps
  // the first client render identical to the server HTML (no hydration
  // mismatch); the pill appears immediately after mount.
  const [mounted, setMounted] = useState(false);
  // Hide while #contact is on screen: the contact section already carries
  // the same WhatsApp/resume actions, and the pill would cover its form
  // and footer copy. Fades/slides out (and stops taking taps) rather
  // than popping; reappears when contact scrolls away.
  const [contactInView, setContactInView] = useState(false);
  // Stay hidden through the hero in BOTH modes and at every width:
  // the fixed bottom-right pill sat over the recruiter hero's portrait
  // chips (DY PATIL / AI & DS / CLASS OF 2029) on desktop and over the
  // portrait/caption on mobile, and it duplicated the hero's own CTA
  // (SEE CREDENTIALS / WhatsApp) already in the same viewport. The hero CTA
  // carries the action there; the pill slides in once the hero has
  // scrolled almost fully past, and hides again if the visitor scrolls
  // back up into it.
  const [pastHero, setPastHero] = useState(false);
  // Stand down while the pricing decision bar is up (client mode):
  // the bar already carries the selected package's WhatsApp action.
  const [pricingBar, setPricingBar] = useState(pricingBarVisible);
  useEffect(() => {
    const sync = () => setPricingBar(pricingBarVisible);
    pricingBarListeners.add(sync);
    sync();
    return () => {
      pricingBarListeners.delete(sync);
    };
  }, []);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const hero = document.getElementById("hero");
      // Fail open: no hero on the page means nothing to cover.
      setPastHero(!hero || hero.getBoundingClientRect().bottom <= window.innerHeight * 0.18);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    // Measure before mounting so the first paint (or a refresh
    // restored mid-page) never flashes the pill over the hero.
    update();
    setMounted(true);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue, { passive: true });

    const contact = document.getElementById("contact");
    let io: IntersectionObserver | undefined;
    if (contact && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        ([entry]) => setContactInView(entry.isIntersecting),
        // Fire as soon as any meaningful slice of contact enters, and only
        // bring the pill back once contact has fully left.
        { rootMargin: "-12% 0px -18% 0px", threshold: 0 },
      );
      io.observe(contact);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      io?.disconnect();
    };
  }, [variant]);
  if (!mounted) return null;

  const hidden = contactInView || !pastHero || (variant === "client" && pricingBar);
  // Smaller on mobile (40px tall, tighter padding, 11px label, softer
  // shadow) so it covers less text/photo while scrolling; md: restores
  // the exact previous desktop size. The charcoal ring keeps the lime
  // edge readable over light sections and photos.
  const pillClass =
    "flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-[#C6F135] px-4 text-[11px] font-semibold tracking-wider text-[#0B0C0A] shadow-[0_10px_30px_rgba(0,0,0,0.55)] ring-1 ring-[#0B0C0A]/35 transition hover:bg-[#D8FF5C] active:scale-[.97] focus-visible:bg-[#D8FF5C] md:min-h-11 md:gap-2 md:px-5 md:text-xs md:shadow-[0_18px_50px_rgba(0,0,0,0.65)]";

  // Portal to <body> so no ancestor can hijack `position: fixed`: the
  // .mode-fade wrapper's retained transform animation (fill `both`)
  // creates a containing block for fixed descendants, which anchored
  // this pill to the bottom of the whole page instead of the viewport.
  // z-40 keeps it above page content (main is z-10) and below the
  // project sheet (z-80) and resume modal (z-90). Mobile offsets hug
  // the bottom-right corner (12px) and add the safe-area insets, so the
  // pill clears the home indicator and a landscape notch; desktop keeps
  // its previous 32px right / 16px bottom placement.
  return createPortal(
    <div
      data-sticky-cta={variant}
      className={`fixed right-[max(0.75rem,env(safe-area-inset-right,0px))] bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] z-40 w-auto max-w-[calc(100vw_-_1.5rem)] transition-[opacity,transform,visibility] duration-500 ease-out motion-reduce:transition-none md:right-8 md:bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] ${
        hidden
          ? "invisible pointer-events-none translate-y-4 opacity-0"
          : "visible translate-y-0 opacity-100"
      }`}
    >
      {variant === "recruiter" ? (
        <ResumeButton label="VIEW RESUME" className={pillClass} />
      ) : (
        <a href={`${WA}?text=Hi%20Swapnil%2C%20I%20want%20a%20quote%20for%20a%20project.`} target="_blank" rel="noreferrer" aria-label="WhatsApp — get a quote" className={`btn-shine group ${pillClass}`}>
          {/* Short label on phones: "WHATSAPP QUOTE" made the pill wide
              enough to cover a third of the screen width. */}
          <span className="sm:hidden"><RollLabel text="WHATSAPP" /></span>
          <span className="hidden sm:inline"><RollLabel text="WHATSAPP QUOTE" /></span>
          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none md:h-4 md:w-4" aria-hidden />
        </a>
      )}
    </div>,
    document.body,
  );
}
