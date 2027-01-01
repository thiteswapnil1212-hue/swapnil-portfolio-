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
  Smartphone,
} from "lucide-react";
import PortraitSlot from "@/components/PortraitSlot";
import ProjectCards from "@/components/ProjectCards";
import TechLogo from "@/components/TechLogo";
import { ResumeButton } from "@/components/ResumeViewer";
import { faqs } from "@/content/faqs";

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

/* Hero entry to the Play Store-style /apps store. The deep entry
   card after the project ring was too far down — Swapnil himself
   could not find it (2026-12-23) — so both heroes carry this
   secondary outline button in the first screen. It never competes
   with the primary CTA: chrome border, lime phone + arrow only. */
function GetAppsButton({ className = "" }: { className?: string }) {
  return (
    <a
      data-magnetic
      href="/apps"
      aria-label="Get my apps on your mobile — open the apps store"
      className={`vt-apps-cta btn-shine group inline-flex min-h-11 items-center justify-center gap-2 rounded-full border hairline text-[11px] font-semibold tracking-wide transition hover:border-[#C6F135] focus-visible:border-[#C6F135] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.97] motion-reduce:transition-none sm:px-7 sm:text-xs sm:tracking-wider ${className}`}
    >
      <Smartphone className="h-4 w-4 shrink-0 text-[#C6F135] transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transition-none" aria-hidden />
      <RollLabel text="GET MY APPS" />
      <ArrowUpRight className="h-4 w-4 shrink-0 text-[#C6F135] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
    </a>
  );
}

/* =====================================================================
   RECRUITER EXPERIENCE — technical dossier.
   Editorial split hero, credentials rail, evidence first. No pricing.
   ===================================================================== */

/* Tap-to-proof: every hero stat is a real anchor to the section that
   proves it — CGPA + graduating year land on Credentials (its closing
   line states "CLASS OF 2029 · CGPA 8.93"), live products and total
   builds on the all-10 cards (#cards — recruiter grid, P1).
   No count-up: the numbers are static text, exactly as before. */
const dossierStats = [
  { label: "CGPA", value: "8.93", href: "#credentials", aria: "CGPA 8.93 — jump to credentials proof" },
  { label: "GRADUATING", value: "2029", href: "#credentials", aria: "Graduating 2029 — jump to credentials proof" },
  { label: "LIVE PRODUCTS", value: "3+", href: "#cards", aria: "Live products 3+ — jump to flagship projects" },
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
    // Alias anchors (#work in client mode is a span inside #cards)
    // resolve to their containing section's heading, so the flash
    // always lands on visible proof text.
    const heading =
      section.querySelector<HTMLElement>("h2") ??
      section.closest("section")?.querySelector<HTMLElement>("h2") ??
      section;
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
      {/* Wash is TRANSLUCENT: an opaque wash hid the Stage sculpture
          behind main entirely ("3d element nhi dikhta", 2026-12-26). */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_78%_40%,rgba(32,35,28,0.5)_0%,rgba(20,22,19,0.32)_48%,transparent_82%)]" />
      <div aria-hidden className="blueprint pointer-events-none absolute inset-0" />
      <div className="relative mx-auto flex min-h-svh max-w-[1440px] flex-col gap-2 px-5 pb-6 pt-16 sm:grid sm:items-center sm:gap-10 sm:pb-16 sm:pt-28 md:px-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pt-20">
        <div className="contents sm:block">
          <p className="order-1 flex items-center gap-3.5 lockup-label text-[10px] font-semibold tracking-[0.16em] text-silver-300 sm:order-none sm:text-[11px] sm:tracking-[0.24em]">
            <span aria-hidden className="eyebrow-rule" />
            <span>FOR RECRUITERS · OPEN TO REMOTE INTERNSHIPS</span>
          </p>
          <h1 data-entry-name-target aria-label="Swapnil Thite" className="display order-2 mt-2 font-semibold uppercase leading-[0.88] tracking-tight sm:order-none sm:mt-6">
            <span className="block text-[11vw] sm:text-7xl lg:text-8xl xl:text-9xl">
              <Letters text="Swapnil" className="metallic-text" />
            </span>
            <span className="outline-text block text-[11vw] sm:text-7xl lg:text-8xl xl:text-9xl">
              <Letters text="Thite" delay={580} />
            </span>
          </h1>
          <p className="vf-breathe order-3 mt-2 text-xs font-semibold uppercase tracking-[0.12em] text-silver-100 sm:order-none sm:mt-6 sm:text-sm sm:tracking-[0.22em]">
            Software Engineering / AI Product Intern
          </p>
          <p className="order-4 mt-1 text-xs tracking-wide text-silver-300 sm:order-none sm:mt-2 sm:text-sm">
            Next.js · TypeScript · Python · Supabase/PostgreSQL
          </p>
          <p data-words className="order-5 mt-2 max-w-xl text-sm leading-snug text-silver-300 sm:order-none sm:mt-7 sm:text-lg sm:leading-relaxed">
            Second-year B.E. (AI &amp; DS), DY Patil Pune. Three live products — ANVIX, SkillGrid, Mauli Interior — and seven more builds below.
          </p>
          <ul aria-label="Key stats — tap a stat to jump to its proof" className="order-8 mt-3 grid sm:order-none sm:mt-9 max-w-xl grid-cols-4 gap-px overflow-hidden rounded-xl border hairline bg-white/10 sm:grid-cols-4">
            {dossierStats.map((s) => (
              <li key={s.label} className="bg-[#141613]">
                <a
                  href={s.href}
                  onClick={(e) => handleProofClick(e, s.href)}
                  aria-label={s.aria}
                  className="group block h-full px-2 py-2.5 sm:px-4 sm:py-4 transition-colors hover:bg-[#1B1E19] focus-visible:bg-[#1B1E19] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C6F135] motion-reduce:transition-none"
                >
                  <span className="block text-[8px] font-semibold tracking-[0.1em] text-silver-300 sm:text-[10px] sm:tracking-[0.22em]">{s.label}</span>
                  <span className="mt-1 flex items-center justify-between gap-2">
                    <span className="display text-xl font-semibold text-[#C6F135] sm:text-3xl transition-colors group-hover:text-[#D8FF5C] group-focus-visible:text-[#D8FF5C] motion-reduce:transition-none">{s.value}</span>
                    <ArrowDown className="hidden h-4 w-4 shrink-0 text-[#C6F135]/50 min-[400px]:block transition duration-300 group-hover:translate-y-0.5 group-hover:text-[#C6F135] group-focus-visible:text-[#C6F135] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0" aria-hidden />
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div className="order-7 mt-3 flex flex-wrap gap-2 sm:order-none sm:mt-9 sm:gap-3">
            <a data-magnetic href="#cards" className="btn-shine group inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#C6F135] px-3 text-[11px] font-semibold tracking-wide text-[#0B0C0A] sm:min-h-12 sm:flex-none sm:px-7 sm:text-xs sm:tracking-wider transition hover:bg-[#D8FF5C] focus-visible:bg-[#D8FF5C] active:scale-[.97]">
              <RollLabel text="SEE ALL 10 PROJECTS" /> <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5 motion-reduce:transition-none" aria-hidden />
            </a>
            {/* Mobile only: nav RESUME is sm+, so the first fold
                carries Resume beside Projects; sm+ keeps the
                credentials jump instead (nav/pill/Contact carry
                Resume there, no third copy in one viewport). */}
            <ResumeButton label="RESUME" className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-silver-100 px-3 text-[11px] font-semibold tracking-wide transition hover:bg-silver-100 hover:text-ink focus-visible:bg-silver-100 focus-visible:text-ink active:scale-[.97] motion-reduce:transition-none sm:hidden" />
            {/* P0 (2026-12-24 audit): credentials are the weakest proof,
                so the second CTA goes to GitHub; live proof sits in the
                strip directly under the hero. GET MY APPS is client-only. */}
            <a data-magnetic href="https://github.com/thiteswapnil1212-hue" target="_blank" rel="noreferrer" className="btn-shine group hidden min-h-12 items-center gap-2 rounded-full border border-silver-100 px-7 sm:inline-flex text-xs font-semibold tracking-wider transition hover:bg-silver-100 hover:text-ink focus-visible:bg-silver-100 focus-visible:text-ink active:scale-[.97]">
              <RollLabel text="GITHUB" /> <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
            </a>
          </div>
          <p className="order-9 mt-2 text-[11px] tracking-wide text-silver-300 sm:order-none sm:mt-5 sm:text-xs">
            Remote · part-time · can start immediately · Pune, India
          </p>
        </div>
        <div data-parallax="0.05" className="relative order-6 mx-auto mt-0 w-full max-w-[118px] sm:order-none sm:mt-0 sm:max-w-[330px] lg:max-w-[420px]">
          {/* data-hero-ring-target: intro ring FLIP-morphs to this slot's orbit ring on exit. */}
          <div data-hero-ring-target className="relative">
            <PortraitSlot variant="hero" label={"SWAPNIL\nTHITE"} sub="Pune, India" className="aspect-[900/1100] w-full" />
          </div>
          <div className="relative left-1/2 mt-1.5 grid w-[min(320px,calc(100vw-2.5rem))] -translate-x-1/2 grid-cols-3 gap-1.5 text-center sm:left-auto sm:mt-2 sm:w-auto sm:translate-x-0 sm:gap-2 text-[9px] font-semibold tracking-[0.1em] sm:text-[10px] sm:tracking-[0.18em] text-silver-300">
            <span className="rounded-lg border hairline bg-[#141613]/80 px-1 py-1.5 sm:px-2 sm:py-2.5 transition hover:border-[#C6F135] hover:text-[#C6F135]">DY PATIL · PUNE</span>
            <span className="rounded-lg border hairline bg-[#141613]/80 px-1 py-1.5 sm:px-2 sm:py-2.5 transition hover:border-[#C6F135] hover:text-[#C6F135]">AI &amp; DS</span>
            <span className="rounded-lg border hairline bg-[#141613]/80 px-1 py-1.5 sm:px-2 sm:py-2.5 transition hover:border-[#C6F135] hover:text-[#C6F135]">CLASS OF 2029</span>
          </div>
        </div>
      </div>
    </section>
  );
}


/* P0 proof strip (2026-12-24 recruiter audit): the strongest proof was
   buried in cards or only on the client side. Directly under the hero:
   3 live builds with live links, open-source PRs, test count, APK.
   Facts verified 2026-12-26: 1 PR merged (AFFiNE #16127, 2026-12-25)
   + 15 in review (Excalidraw, Documenso, Immich, Hoppscotch, Plane,
   Linkwarden, Langfuse, Supabase, PLANKA, Backstage, Appsmith, PostHog, Umami, Plausible, Ant Design);
   ANVIX 1,389 tests; SkillGrid APK 1.1 MB. */
const proofLive = [
  { name: "ANVIX", href: "https://anvix-ai.vercel.app" },
  { name: "SkillGrid", href: "https://skill-grid-weld.vercel.app" },
  { name: "Mauli Interior", href: "https://mauliinterior-stores-web.vercel.app" },
];

/* Fresh proof (2026-12-29): recent public GitHub activity, fetched
   live from the public API in the visitor's browser. Honest states:
   "LIVE FROM GITHUB" only after a successful fetch; on failure a
   static fallback line, never invented activity. */
type GhActivity = { text: string; repo: string; date: string };
function GithubActivity() {
  const [items, setItems] = useState<GhActivity[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch("https://api.github.com/users/thiteswapnil1212-hue/events/public?per_page=30", {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((events: Array<Record<string, any>>) => {
        if (!alive) return;
        const out: GhActivity[] = [];
        for (const e of events) {
          const repo = String(e.repo?.name ?? "").split("/").pop() ?? "";
          const date = new Date(e.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
          if (e.type === "PullRequestEvent") {
            const action = e.payload?.action;
            const merged = e.payload?.pull_request?.merged;
            out.push({ text: merged ? "PR merged" : action === "opened" ? "PR opened" : `PR ${action}`, repo, date });
          } else if (e.type === "PushEvent") {
            const n = e.payload?.commits?.length ?? 1;
            out.push({ text: `Pushed ${n} commit${n > 1 ? "s" : ""}`, repo, date });
          } else if (e.type === "CreateEvent" && e.payload?.ref_type === "repository") {
            out.push({ text: "Created repository", repo, date });
          }
          if (out.length >= 4) break;
        }
        if (out.length) setItems(out);
        else setFailed(true);
      })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, []);
  return (
    <div className="mt-px flex flex-col gap-2 bg-[#141613] px-5 py-4 md:flex-row md:items-center md:gap-6 md:px-6">
      <p className="shrink-0 text-[10px] font-semibold tracking-[0.24em] text-silver-300">
        GITHUB ACTIVITY{items ? " · LIVE" : ""}
      </p>
      {items ? (
        <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-silver-300">
          {items.map((a, i) => (
            <li key={i}><span className="font-semibold text-silver-100">{a.text}</span> · {a.repo} · {a.date}</li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-silver-300">
          {failed
            ? "Open-source work in public — 1 PR merged, 15 in review."
            : "Loading recent public activity…"}
        </p>
      )}
      <a href="https://github.com/thiteswapnil1212-hue" target="_blank" rel="noreferrer" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-xs font-semibold tracking-wider text-[#C6F135] transition hover:text-[#D8FF5C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.97] motion-reduce:transition-none md:ml-auto">
        GITHUB PROFILE <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
      </a>
    </div>
  );
}

export function RecruiterProofStrip() {
  const cell = "bg-[#141613] p-5 transition hover:bg-[#1B1E19] motion-reduce:transition-none md:p-6";
  const label = "text-[10px] font-semibold tracking-[0.24em] text-silver-300";
  return (
    <section id="proof-strip" aria-label="Proof — live builds, open source, tests, APK" className="relative px-5 pb-4 pt-2 md:px-14">
      <div data-reveal className="grid gap-px overflow-hidden rounded-t-2xl border hairline bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
        <div className={cell}>
          <p className={label}>LIVE NOW — OPEN THEM</p>
          <ul className="mt-2">
            {proofLive.map((p) => (
              <li key={p.name}>
                <a href={p.href} target="_blank" rel="noreferrer" className="group inline-flex min-h-11 items-center gap-1.5 font-semibold text-silver-100 transition hover:text-[#C6F135] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.97] motion-reduce:transition-none">
                  {p.name}
                  <ArrowUpRight className="h-4 w-4 text-[#C6F135] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className={cell}>
          <p className={label}>OPEN SOURCE</p>
          <p className="display mt-2 text-[1.7rem] font-semibold leading-tight text-silver-100">1 <span className="text-base text-silver-300">PR MERGED</span> <span className="text-[#C6F135]">·</span> 15 <span className="text-base text-silver-300">IN REVIEW</span></p>
          <p className="mt-1 text-sm leading-relaxed text-silver-300">
            AFFiNE merged. In review: Excalidraw, Documenso, Immich, Hoppscotch, Plane, Linkwarden, Langfuse, Supabase, PLANKA, Backstage, Appsmith, PostHog, Umami, Plausible and Ant Design.
          </p>
          <a href="https://github.com/thiteswapnil1212-hue" target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold tracking-wider text-[#C6F135] transition hover:text-[#D8FF5C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.97] motion-reduce:transition-none">
            GITHUB PROFILE <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        </div>
        <div className={cell}>
          <p className={label}>TESTS PASSING</p>
          <p className="display mt-2 text-4xl font-semibold text-silver-100">1,389</p>
          <p className="mt-1 text-sm leading-relaxed text-silver-300">ANVIX tests passing. SkillGrid: 159 tests, 4,772 company-DSA + 1,152 aptitude questions.</p>
        </div>
        <div className={cell}>
          <p className={label}>SHIPPED APP</p>
          <p className="display mt-2 text-4xl font-semibold text-silver-100">APK</p>
          <p className="mt-1 text-sm leading-relaxed text-silver-300">SkillGrid installs as a signed Android app, 1.1 MB, direct from this site.</p>
          <a href="/downloads/skillgrid.apk" download className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold tracking-wider text-[#C6F135] transition hover:text-[#D8FF5C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.97] motion-reduce:transition-none">
            DOWNLOAD APK <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        </div>
      </div>
      {/* Fresh proof rows: INCURSION shortlist (verified 2026-12-27,
          DYPIT/Unstop mail — shortlisted for Round 2, prototype due
          31 Dec 2026; no win claimed) + live GitHub activity. */}
      <div data-reveal className="mt-px overflow-hidden rounded-b-2xl border hairline bg-white/10">
        <div className="flex flex-col gap-1.5 bg-[#141613] px-5 py-4 md:flex-row md:items-center md:gap-6 md:px-6">
          <p className="shrink-0 text-[10px] font-semibold tracking-[0.24em] text-silver-300">HACKATHON</p>
          <p className="text-sm leading-relaxed text-silver-300">
            <span className="font-semibold text-silver-100">INCURSION 2027 — shortlisted for Round 2.</span>{" "}
            Team THE LAST AVENGERS, prototype due 31 Dec 2026.
          </p>
        </div>
        <GithubActivity />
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
      <p data-reveal className="flex items-center gap-2.5 lockup-label font-semibold text-silver-300"><span aria-hidden className="eyebrow-rule" />TRACK RECORD <span className="eyebrow-chapter">/ 07</span></p>
      <h2 data-reveal className="display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">Track <span className="accent-word text-[#C6F135]">record.</span></h2>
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
  /* Connector hairlines (anim4): sm+ each node throws a hairline
     toward the portrait ring with a lime dot at the far end; on
     phones the top row stems up to the nameplate instead (bottom
     row would cross the row above, so it stays clean). */
  const proofNodes = [
    { icon: BadgeCheck, title: "10 builds", sub: "Live, demo and concept", href: "#cards", pos: "sm:left-0 sm:top-6", side: "left", topRow: true, aria: "10 builds — jump to featured work" },
    { icon: ReceiptText, title: "From ₹9,999", sub: "Fixed quote in writing", href: "#services", pos: "sm:right-0 sm:top-28", side: "right", topRow: true, aria: "Fixed quote from ₹9,999 — jump to services and pricing" },
    { icon: ShieldCheck, title: "Live preview first", sub: "Live preview as it builds", href: "#work", pos: "sm:left-0 sm:bottom-36", side: "left", topRow: false, aria: "Live preview first — jump to featured work" },
    { icon: BadgeCheck, title: "50% advance", sub: "Balance on launch", href: "#services", pos: "sm:right-0 sm:bottom-16", side: "right", topRow: false, aria: "50 percent advance, balance on launch — jump to services and pricing" },
  ];
  return (
    <section id="hero" className="relative overflow-hidden">
      {/* Proof-node pop + connector draw (anim4) and mobile CTA
          sequencing (defect6). Scoped under html.intro-armed so
          no-JS / unarmed renders are simply visible; paused until
          .intro-done like every hero animation; still under
          reduced motion. Stagger rides --proof-delay on each li. */}
      <style>{`
        @keyframes proof-node-pop {
          0% { opacity: 0; transform: translateY(14px) scale(0.82); }
          60% { opacity: 1; transform: translateY(-2px) scale(1.04); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes proof-line-x { from { opacity: 0; transform: scaleX(0); } to { opacity: 1; transform: scaleX(1); } }
        @keyframes proof-line-y { from { opacity: 0; transform: scaleY(0); } to { opacity: 1; transform: scaleY(1); } }
        html.intro-armed #hero a.proof-node {
          animation: proof-node-pop 0.65s cubic-bezier(0.22, 1, 0.36, 1) backwards;
          animation-delay: var(--proof-delay, 0ms);
        }
        html.intro-armed #hero .proof-connector {
          animation: proof-line-y 0.55s cubic-bezier(0.22, 1, 0.36, 1) backwards;
          animation-delay: calc(var(--proof-delay, 0ms) + 220ms);
          transform-origin: bottom;
        }
        @media (min-width: 640px) {
          html.intro-armed #hero .proof-connector { animation-name: proof-line-x; }
          html.intro-armed #hero .proof-connector[data-side="left"] { transform-origin: left; }
          html.intro-armed #hero .proof-connector[data-side="right"] { transform-origin: right; }
        }
        html.intro-armed:not(.intro-done) #hero a.proof-node,
        html.intro-armed:not(.intro-done) #hero .proof-connector { animation-play-state: paused; }
        /* Mobile: CTA rises right as the headline's last words land
           (delays run to 1350ms), pitch follows — not before. */
        @media (max-width: 1023.98px) {
          html.intro-armed #hero a.client-hero-cta { animation-delay: 1450ms; }
          html.intro-armed #hero p.client-hero-pitch { animation-delay: 1650ms; }
        }
        @media (prefers-reduced-motion: reduce) {
          html.intro-armed #hero a.proof-node,
          html.intro-armed #hero .proof-connector { animation: none; }
        }
      `}</style>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_78%_40%,rgba(32,35,28,0.5)_0%,rgba(20,22,19,0.32)_48%,transparent_82%)]" />
      <div aria-hidden className="blueprint pointer-events-none absolute inset-0" />
      <div className="relative mx-auto flex min-h-svh max-w-[1440px] flex-col gap-2 px-5 pb-32 pt-16 sm:gap-4 sm:pb-40 lg:pb-16 sm:pt-[5.5rem] md:px-14 lg:grid lg:items-center lg:gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pt-20">
        <div className="contents lg:block">
          <p className="order-1 flex items-center gap-3.5 lockup-label text-[9px] font-semibold leading-relaxed tracking-[0.16em] text-silver-300 sm:text-[11px] sm:tracking-[0.24em]">
            <span aria-hidden className="eyebrow-rule" />
            <span>FOR CLIENTS · PREMIUM WEBSITES &amp; AI TOOLS · PUNE / REMOTE</span>
          </p>
          <h1 aria-label="A premium website that builds trust and makes enquiries easy." className="display order-2 mt-2 lg:mt-6 font-semibold uppercase leading-[0.95] tracking-tight">
            <span className="block text-[9.2vw] sm:text-6xl lg:text-[3.4rem] xl:text-6xl">
              <Words text="A premium" />{" "}
              <Words text="website" className="metallic-text" delay={300} />
            </span>
            <span className="block text-[9.2vw] sm:text-6xl lg:text-[3.4rem] xl:text-6xl">
              <Words text="that builds" delay={450} />{" "}
              <Words text="trust" className="text-[#C6F135]" delay={750} />
            </span>
            <span className="outline-text block text-[9.2vw] sm:text-6xl lg:text-[3.4rem] xl:text-6xl">
              <Words text="and makes enquiries easy." delay={900} />
            </span>
          </h1>
          <p data-words className="client-hero-pitch order-6 mt-0 pl-[4.75rem] sm:pl-0 lg:order-none lg:mt-7 max-w-xl text-sm leading-snug text-silver-300 sm:text-lg sm:leading-relaxed">
            I build websites and AI tools for businesses — design first, enquiry-ready,
            launched on your own domain.
          </p>
          <div className="order-3 mt-0.5 flex flex-wrap gap-2 sm:gap-2.5 lg:mt-9 lg:gap-3">
            <a data-magnetic href={`${WA}?text=Hi%20Swapnil%2C%20I%20want%20a%20website%20for%20my%20business.`} target="_blank" rel="noreferrer" className="btn-shine client-hero-cta group inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full bg-[#C6F135] px-6 py-2.5 sm:min-h-11 sm:py-3 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] focus-visible:bg-[#D8FF5C] active:scale-[.97] sm:w-auto lg:min-h-13 lg:px-8 lg:py-3.5">
              <RollLabel text="WHATSAPP — GET A QUOTE" /> <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
            </a>
            <a href="#services" onClick={(e) => handleProofClick(e, "#services")} aria-label="From ₹9,999, fixed quote in writing, 50 percent advance — jump to services and pricing" className="flex min-h-6 w-full items-center justify-center gap-1.5 py-0.5 text-center text-xs tracking-wide text-silver-300 transition hover:text-silver-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] motion-reduce:transition-none sm:hidden">
              From <strong className="font-semibold text-[#C6F135]">₹9,999</strong> · fixed quote in writing · 50% advance <ArrowDown className="h-3.5 w-3.5 shrink-0 text-[#C6F135]" aria-hidden />
            </a>
            {/* Secondary row: services + apps store share one row on
                phones so the hero fold does not grow; both stay
                outline so WhatsApp remains the primary action. */}
            <span className="flex w-full gap-2 sm:w-auto sm:gap-2.5 lg:gap-3">
              <a data-magnetic href="#services" className="btn-shine client-hero-cta group inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border hairline px-3 py-2.5 text-[11px] font-semibold tracking-wide transition hover:border-silver-100 sm:flex-none sm:gap-2 sm:px-6 sm:py-3 sm:text-xs sm:tracking-wider active:scale-[.97] lg:px-8 lg:py-3.5">
                <span className="sm:hidden">SERVICES + PRICES</span>
                <span className="hidden sm:inline">SEE SERVICES + PRICES</span>
                <ArrowDown className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-y-0.5 motion-reduce:transition-none" aria-hidden />
              </a>
              <GetAppsButton className="client-hero-cta flex-1 whitespace-nowrap px-3 sm:flex-none sm:px-7 lg:px-8 lg:py-3.5" />
            </span>
          </div>
          <p className="order-7 mt-0 pl-[4.75rem] sm:pl-0 text-[11px] lg:order-none lg:mt-5 sm:text-xs tracking-wide text-silver-300">
            One person, start to launch · scope and price fixed before work starts
          </p>
        </div>
        <div className="relative order-5 mx-auto w-full max-w-[540px] lg:order-none">
          <div data-parallax="0.05" data-hero-ring-target className="relative mx-auto w-full max-w-[112px] min-[400px]:max-w-[124px] sm:max-w-[330px]">
            <PortraitSlot variant="hero" label={"SWAPNIL\nTHITE"} sub="Pune / Remote" className="aspect-[900/1100] w-full" />
          </div>
          {/* Name plate: the client headline never names the builder,
              so the portrait composition carries it, below the photo
              where no proof node can collide with it. */}
          <p data-entry-name-target className="vf-breathe mx-auto mt-2 w-fit whitespace-nowrap rounded-full border border-white/25 bg-[#0B0C0A]/85 px-4 py-1 sm:mt-3 sm:py-1.5 text-[10px] font-semibold tracking-[0.22em] text-silver-100">
            SWAPNIL THITE <span className="text-silver-300">· YOUR BUILDER</span>
          </p>
          {/* Proof nodes orbit the portrait on sm+ (glass chips over the
              ring/shoulder zone, never the face); on phones they settle
              into a 2x2 grid under it so nothing overlaps the photo or
              the copy. Each is an anchor to its proof section. */}
          <ul aria-label="Proof points — tap to jump to the proof" className="mt-2.5 grid grid-cols-2 gap-1.5 sm:absolute sm:gap-2 sm:inset-x-0 sm:bottom-12 sm:top-0 sm:mt-0 sm:block">
            {proofNodes.map((n, i) => (
              <li
                key={n.title}
                className={`relative sm:absolute sm:z-30 ${n.pos} ${i === 0 ? "col-span-2 sm:col-span-1" : ""} ${i === 1 ? "hidden sm:block" : ""}`}
                style={{ ["--proof-delay" as string]: `${1750 + i * 150}ms` }}
              >
                {/* Connector hairline to the portrait ring (sm+) /
                    nameplate stem (mobile top row), drawn after the
                    node pops. Decorative only. */}
                <span
                  aria-hidden
                  data-side={n.side}
                  className={`proof-connector pointer-events-none absolute z-0 ${
                    n.topRow
                      ? "left-1/2 -top-3 h-3 w-px bg-[linear-gradient(to_top,rgba(198,241,53,0.75),transparent)]"
                      : "hidden"
                  } sm:block sm:top-1/2 sm:h-px sm:w-12 ${
                    n.side === "left"
                      ? "sm:left-full sm:bg-[linear-gradient(to_right,rgba(198,241,53,0.75),transparent)]"
                      : "sm:left-auto sm:right-full sm:bg-[linear-gradient(to_left,rgba(198,241,53,0.75),transparent)]"
                  }`}
                >
                  {n.topRow && (
                    <span className="absolute -top-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#C6F135] shadow-[0_0_8px_rgba(198,241,53,0.9)] sm:hidden" />
                  )}
                  <span
                    className={`absolute top-1/2 hidden h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[#C6F135] shadow-[0_0_8px_rgba(198,241,53,0.9)] sm:block ${
                      n.side === "left" ? "-right-1" : "-left-1"
                    }`}
                  />
                </span>
                <a
                  href={n.href}
                  onClick={(e) => handleProofClick(e, n.href)}
                  aria-label={n.aria}
                  data-proof-node
                  className="proof-node group relative z-10 flex h-full items-start gap-2 rounded-xl border hairline bg-[#141613]/90 px-2.5 py-2 sm:gap-2.5 sm:px-3.5 sm:py-3 shadow-[0_16px_40px_rgba(0,0,0,0.5)] backdrop-blur-sm transition hover:border-[#C6F135] focus-visible:border-[#C6F135] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.97] motion-reduce:transition-none sm:w-[168px]"
                >
                  <n.icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C6F135] sm:h-4 sm:w-4" aria-hidden />
                  <span className="text-[10px] leading-snug text-silver-300 sm:text-[11px]">
                    <strong className="block text-[11px] font-semibold tracking-wide text-silver-100 sm:text-xs transition-colors group-hover:text-[#D8FF5C] motion-reduce:transition-none">{n.title}</strong>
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
    points: ["1 page, custom design", "Mobile responsive, fast loading", "WhatsApp + click-to-call buttons", "Contact / enquiry form", "Basic SEO setup (title, description, Google-ready)", "Deployment on your domain", "2 design revision rounds", "7 days of post-launch support"],
  },
  {
    name: "Business Website", icon: Building2, price: "₹19,999", delivery: "2–3 weeks",
    note: "Multi-page site: services, gallery, contact, Google-ready.",
    points: ["Up to 6 pages (Home, About, Services, Gallery, Contact + 1)", "Custom design, mobile responsive", "WhatsApp enquiry flow + contact form", "Google Maps + Google Business profile guidance", "Basic SEO setup for every page", "Deployment on your domain + handover", "3 design revision rounds", "14 days of post-launch support"],
  },
  {
    name: "AI Chatbot & Automation", icon: Bot, price: "₹14,999", delivery: "1–2 weeks",
    note: "WhatsApp/website assistant + follow-up flows.",
    points: ["Answers from your services, prices and policies", "WhatsApp or website chat integration", "Lead capture to Google Sheet / CRM", "Follow-up message flows", "Every message approved by you before it sends", "Setup + testing with your questions", "2 revision rounds on answers and flow", "14 days of post-launch support"],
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

/* Shield-check with pathLength=1 on both strokes so CSS can draw it
   (stroke-dashoffset 1 -> 0): shield first, tick after. Used for the
   pricing-card checks (anim3: sequential draw on the selected card)
   and the Why-me icons (anim10: staggered draw on entry). Static and
   fully drawn by default — the dash only exists inside the
   no-preference media query in each section's scoped style, so
   no-JS / reduced-motion renders never hide the icon. Paths match
   lucide's ShieldCheck exactly. */
function DrawShieldCheck({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path
        className="draw-shield"
        pathLength={1}
        d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"
      />
      <path className="draw-tick" pathLength={1} d="m9 12 2 2 4-4" />
    </svg>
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
  /* Mobile: each card shows 3 points; the rest sit behind a toggle so
     four prices compare in ~2 screens, not 4. sm+ always shows all. */
  const [openPoints, setOpenPoints] = useState<number[]>([]);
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
  const [priceOccluded, setPriceOccluded] = useState(false);
  const [barMounted, setBarMounted] = useState(false);
  useEffect(() => {
    setBarMounted(true);
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setPricingInView(entry.isIntersecting),
      // Lane F: up only once pricing owns the middle 40% of the
      // viewport (first prices already read), down as it leaves —
      // less time covering service-card bottoms/DM buttons.
      { rootMargin: "-30% 0px -30% 0px", threshold: 0 },
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    // H1: bar stands down while any card price is in bottom band it would cover.
    let raf = 0;
    const check = () => {
      raf = 0;
      const vh = window.innerHeight;
      const hit = Array.from(sectionRef.current?.querySelectorAll("[data-service-price],[data-pricing-split],[data-service-cta],[data-service-features]") ?? []).some((el) => {
        const r = el.getBoundingClientRect();
        return r.bottom > vh - 152 && r.top < vh;
      });
      setPriceOccluded(hit);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  const barVisible = pricingInView && !priceOccluded;
  useEffect(() => {
    // Publish section presence, not bar visibility: when the bar
    // stands down for a card price/split/CTA, the generic WhatsApp
    // pill must stay down too or it covers that same card content.
    setPricingBarVisible(pricingInView);
  }, [pricingInView]);
  useEffect(() => () => setPricingBarVisible(false), []);
  const barService = services[selectedService ?? 1];
  const barIndex = selectedService ?? 1;
  /* anim3 label-roll switch: when the bar's package changes (card
     hover / focus / tap, or the 01–04 switcher), the outgoing name
     and price roll out while the incoming ones roll in — up when
     moving to a later package, down when moving back, like a
     mechanical counter. The previous label is kept mounted
     (aria-hidden, absolute) for the 480ms roll, then dropped.
     Price text itself is static — it rolls, never counts. */
  const [prevBarIndex, setPrevBarIndex] = useState<number | null>(null);
  const [rollDir, setRollDir] = useState<1 | -1>(1);
  const lastBarIndex = useRef(barIndex);
  useEffect(() => {
    if (barIndex === lastBarIndex.current) return;
    setRollDir(barIndex > lastBarIndex.current ? 1 : -1);
    setPrevBarIndex(lastBarIndex.current);
    lastBarIndex.current = barIndex;
    const t = window.setTimeout(() => setPrevBarIndex(null), 480);
    return () => window.clearTimeout(t);
  }, [barIndex]);
  const prevBarService = prevBarIndex !== null ? services[prevBarIndex] : null;
  return (
    <section ref={sectionRef} id="services" className="relative overflow-hidden bg-[#0B0C0A]/55 px-5 pb-48 pt-16 sm:pb-36 md:px-14 md:pb-40 md:pt-20">
      {/* anim3: bar label roll + selected-card checks drawing in
          sequence (shield, then tick, staggered by --check-delay).
          All inside no-preference: reduced motion gets instant label
          swap (outgoing label hidden) and fully drawn checks. */}
      <style>{`
        @keyframes bar-label-in-up { from { opacity: 0; transform: translateY(70%); } to { opacity: 1; transform: translateY(0); } }
        @keyframes bar-label-in-down { from { opacity: 0; transform: translateY(-70%); } to { opacity: 1; transform: translateY(0); } }
        @keyframes bar-label-out-up { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(-70%); } }
        @keyframes bar-label-out-down { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(70%); } }
        @keyframes shield-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: no-preference) {
          .bar-label-in, .bar-label-out {
            animation-duration: 0.45s;
            animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
          }
          .bar-label-in { animation-fill-mode: backwards; }
          .bar-label-out { animation-fill-mode: forwards; }
          .bar-label-in[data-dir="1"] { animation-name: bar-label-in-up; }
          .bar-label-in[data-dir="-1"] { animation-name: bar-label-in-down; }
          .bar-label-out[data-dir="1"] { animation-name: bar-label-out-up; }
          .bar-label-out[data-dir="-1"] { animation-name: bar-label-out-down; }
          article[data-selected] .service-check .draw-shield,
          article[data-selected] .service-check .draw-tick {
            stroke-dasharray: 1;
            animation: shield-draw 0.5s cubic-bezier(0.22, 1, 0.36, 1) backwards;
            animation-delay: var(--check-delay, 0ms);
          }
          article[data-selected] .service-check .draw-tick {
            animation-duration: 0.28s;
            animation-delay: calc(var(--check-delay, 0ms) + 320ms);
          }
        }
      `}</style>
      <p data-reveal className="flex items-center gap-2.5 lockup-label font-semibold text-silver-300"><span aria-hidden className="eyebrow-rule" />SERVICES + PRICING <span className="eyebrow-chapter">/ 02</span></p>
      <h2 data-reveal className="display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">Pick your <span className="accent-word text-[#C6F135]">build.</span></h2>
      <p data-reveal className="mt-5 max-w-xl leading-relaxed text-silver-300">
        Starting prices. Your exact quote is fixed after the scope discussion.
      </p>
      <div data-reveal onMouseLeave={() => setHoveredService(null)} className="mt-10 grid gap-x-5 gap-y-9 sm:gap-5 sm:grid-cols-2 xl:grid-cols-4">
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
            className={`relative flex scroll-mb-40 flex-col rounded-2xl border p-6 outline-2 sm:p-7 outline-offset-2 transition-[translate,scale,border-color,outline-color] duration-500 ease-out [transform-style:preserve-3d] will-change-transform motion-reduce:transition-none ${
              isSelected
                ? "z-30 -translate-y-1 scale-[1.01] outline-[#C6F135] sm:-translate-y-2 motion-reduce:translate-y-0 motion-reduce:scale-100"
                : isDimmed
                  ? "translate-y-1 scale-[0.992] outline-transparent motion-reduce:translate-y-0 motion-reduce:scale-100"
                  : "outline-transparent hover:z-30"
            } ${i === 1 ? "border-2 border-[#D8FF5C] bg-[#C6F135] text-[#0B0C0A] shadow-[0_28px_70px_rgba(198,241,53,0.28)] ring-1 ring-[#C6F135]/60" : "hairline bg-[#141613] hover:border-[#C6F135]/60"}`}
          >
            {i === 1 && (
              <span className={`absolute -top-4 left-6 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#C6F135] bg-[#0B0C0A] px-4 py-1.5 text-[11px] font-bold tracking-[0.22em] text-[#C6F135] shadow-[0_12px_30px_rgba(0,0,0,0.55)] [transform:translateZ(55px)] ${dimCls}`}>
                <BadgeCheck className="h-4 w-4" aria-hidden /> RECOMMENDED
              </span>
            )}
            <span aria-hidden className={`absolute inset-0 -z-10 rounded-2xl border ${i === 1 ? "border-[#C6F135]/40 bg-[#9DBE2E]" : "border-white/10 bg-[#1B1E19]"} [transform:translateZ(-22px)] ${dimCls}`} />
            <span aria-hidden className="pointer-events-none absolute inset-0 z-30 rounded-2xl [transform:translateZ(85px)]" style={{ opacity: "var(--shine-opacity, 0)", background: i === 1 ? "radial-gradient(420px circle at var(--shine-x,50%) var(--shine-y,50%), rgba(0,0,0,0.10), transparent 62%)" : "radial-gradient(420px circle at var(--shine-x,50%) var(--shine-y,50%), var(--shine-tint, rgba(198,241,53,0.18)), transparent 62%), linear-gradient(115deg, transparent 30%, rgba(216,255,92,0.10) 48%, transparent 66%)" }} />
            <div className={`flex items-center justify-between [transform:translateZ(55px)] ${i === 1 ? "mt-2" : ""} ${dimCls}`}>
              <p className={`lockup-label font-semibold ${i === 1 ? "text-[#0B0C0A]/60" : "text-silver-300"}`}>
                0{i + 1}
              </p>
              <span className={`flex h-11 w-11 items-center justify-center rounded-full border ${i === 1 ? "border-[#0B0C0A]/25 bg-[#0B0C0A] text-[#C6F135]" : "border-[#C6F135]/40 bg-[#C6F135]/10 text-[#C6F135]"}`}>
                <s.icon className="h-5 w-5" aria-hidden />
              </span>
            </div>
            <h3 className={`display mt-3 text-3xl font-semibold uppercase leading-tight [transform:translateZ(62px)] xl:min-h-[2.5em] ${dimCls}`}>{s.name}</h3>
            <p className={`mt-3 text-sm leading-relaxed [transform:translateZ(38px)] ${i === 1 ? "text-[#0B0C0A]/80" : "text-silver-300"} ${dimCls}`}>{s.note}</p>
            {/* Price near the top: all four compare on the first
                pricing screen; delivery/bars/CTA stay bottom-aligned. */}
            <p data-service-price className={`display mt-5 scroll-mb-36 text-4xl font-semibold [transform:translateZ(60px)] ${i === 1 ? "text-[#0B0C0A]" : "text-[#C6F135]"}`}>
              <span className={`mr-2 align-middle text-[10px] font-medium tracking-[0.25em] ${i === 1 ? "text-[#0B0C0A]/60" : "text-silver-300"}`}>FROM</span>
              {s.price}
            </p>
            <ul data-service-features id={`service-points-${i}`} className={`mt-5 space-y-2 text-sm [transform:translateZ(26px)] ${i === 1 ? "text-[#0B0C0A]/75" : "text-silver-300"} ${dimCls}`}>
              {s.points.map((pt, ptIdx) => (
                <li key={pt} className={`${ptIdx >= 3 && !openPoints.includes(i) ? "hidden sm:flex" : "flex"} gap-2`} style={{ ["--check-delay" as string]: `${ptIdx * 80}ms` }}>
                  <DrawShieldCheck className={`service-check mt-0.5 h-4 w-4 shrink-0 ${i === 1 ? "text-[#0B0C0A]" : "text-[#C6F135]"}`} />
                  {pt}
                </li>
              ))}
            </ul>
            <button
              type="button"
              aria-expanded={openPoints.includes(i)}
              aria-controls={`service-points-${i}`}
              onClick={(e) => {
                e.stopPropagation();
                setOpenPoints((prev) =>
                  prev.includes(i) ? prev.filter((n) => n !== i) : [...prev, i],
                );
              }}
              className={`mt-4 inline-flex min-h-11 items-center gap-2 self-start rounded-full border px-4 text-[10px] font-semibold tracking-[0.18em] transition active:scale-[.97] sm:hidden ${i === 1 ? "border-[#0B0C0A]/40 text-[#0B0C0A]" : "hairline text-silver-100 hover:border-[#C6F135] hover:text-[#C6F135]"}`}
            >
              {openPoints.includes(i) ? "SHOW LESS" : `ALL ${s.points.length} POINTS`}
              <ChevronDown className={`h-3.5 w-3.5 transition duration-300 motion-reduce:transition-none ${openPoints.includes(i) ? "rotate-180" : ""}`} aria-hidden />
            </button>
            <p className={`mt-auto pt-5 text-[11px] font-semibold tracking-[0.22em] [transform:translateZ(34px)] ${i === 1 ? "text-[#0B0C0A]/60" : "text-silver-300"} ${dimCls}`}>
              DELIVERY: {s.delivery.toUpperCase()}
            </p>
            <PricingBars weeks={durationWeeks[i]} delivery={s.delivery} lime={i === 1} className={`[transform:translateZ(34px)] ${dimCls}`} />
            <a
              data-service-cta
              href={`${WA}?text=${encodeURIComponent(`Hi Swapnil, I want a quote for package 0${i + 1}: ${s.name} (from ${s.price}).`)}`}
              target="_blank" rel="noreferrer"
              className={`btn-shine group mt-5 inline-flex min-h-11 scroll-mb-40 items-center justify-center gap-2 rounded-full px-5 text-[11px] font-semibold tracking-wider transition [transform:translateZ(48px)] active:scale-[.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0C0A] motion-reduce:transition-none ${i === 1 ? "bg-[#0B0C0A] text-[#C6F135] hover:bg-[#141613] focus-visible:bg-[#141613]" : "bg-[#C6F135] text-[#0B0C0A] hover:bg-[#D8FF5C] focus-visible:bg-[#D8FF5C]"}`}
            >
              <TechLogo name="WhatsApp" color={i === 1 ? "c6f135" : "0b0c0a"} className="h-4 w-4" /> <RollLabel text="GET THIS PACKAGE" /> <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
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
              barVisible
                ? "visible translate-y-0 opacity-100"
                : "invisible pointer-events-none translate-y-4 opacity-0"
            }`}
          >
            {/* defect1 mobile layout: two rows — eyebrow + full package
                name (wraps, never truncates) on top, price + WhatsApp
                below — so name, RECOMMENDED label and price are all
                readable with nothing overlapping on a phone. sm+
                collapses back to the single-row bar (sm:contents on
                the price/CTA wrapper keeps the original flex order). */}
            <div className="flex flex-col gap-2.5 rounded-2xl border border-[#C6F135]/50 bg-[#141613]/95 px-3 py-3 sm:px-4 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-md sm:flex-row sm:items-center sm:gap-4 sm:py-2.5 sm:pl-5 sm:pr-2.5">
              <div className="min-w-0 sm:flex-1">
                <p className="whitespace-nowrap text-[9px] font-semibold tracking-[0.24em] text-[#C6F135] sm:tracking-[0.28em]">
                  {selectedService === null ? "RECOMMENDED PACKAGE" : "SELECTED PACKAGE"}
                </p>
                {/* Grid-stacked roll window: height fits the taller
                    name, so a two-line outgoing name never clips. */}
                <p className="display relative grid overflow-hidden pb-0.5 text-base font-semibold uppercase leading-tight text-silver-100 sm:text-xl">
                  <span key={barIndex} data-dir={rollDir} className="bar-label-in col-start-1 row-start-1 block">
                    {barService.name}
                  </span>
                  {prevBarService && (
                    <span aria-hidden data-dir={rollDir} className="bar-label-out col-start-1 row-start-1 block motion-reduce:hidden">
                      {prevBarService.name}
                    </span>
                  )}
                </p>
              </div>
              <div className="flex items-center justify-between gap-3 sm:contents">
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
                    <RollLabel text={`0${i + 1}`} />
                  </button>
                ))}
              </div>
              <p className="display flex shrink-0 items-baseline gap-1.5 whitespace-nowrap text-lg font-semibold text-[#C6F135] sm:text-2xl">
                <span className="hidden text-[9px] font-medium tracking-[0.25em] text-silver-300 min-[360px]:inline">FROM</span>
                {/* Grid-stacked roll window: width fits the wider of
                    the two prices, so ₹49,999 never clips rolling out. */}
                <span className="relative inline-grid overflow-hidden pb-0.5">
                  <span key={barIndex} data-dir={rollDir} className="bar-label-in col-start-1 row-start-1 block">{barService.price}</span>
                  {prevBarService && (
                    <span aria-hidden data-dir={rollDir} className="bar-label-out col-start-1 row-start-1 block motion-reduce:hidden">
                      {prevBarService.price}
                    </span>
                  )}
                </span>
              </p>
              <a
                href={`${WA}?text=${encodeURIComponent(`Hi Swapnil, I want a quote for: ${barService.name} (from ${barService.price}).`)}`}
                target="_blank" rel="noreferrer"
                aria-label={`WhatsApp — get a quote for ${barService.name}, from ${barService.price}`}
                className="btn-shine group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#C6F135] px-4 text-[11px] font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] focus-visible:bg-[#D8FF5C] active:scale-[.97] motion-reduce:transition-none sm:px-5 sm:text-xs"
              >
                <TechLogo name="WhatsApp" color="0b0c0a" className="h-4 w-4" />
                <span className="hidden sm:inline"><RollLabel text="GET THIS PACKAGE" /></span>
                <span className="sm:hidden">WHATSAPP</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
              </a>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}

const trust = [
  ["One person, start to launch", "Whoever quotes it designs, builds and supports it, start to launch."],
  ["Scope locked before build", "Design approved first; anything extra is priced and approved before it is built."],
  ["Built for enquiries", "WhatsApp, click-to-call and forms where visitors decide."],
  ["Mauli Interior, live", "The family business runs on the same website and enquiry systems."],
];

export function ClientTrust() {
  /* anim10: Why-me icons stroke-draw in sequence (shield, then
     tick) the first time the grid enters view, staggered per card
     via --why-delay. Icons are fully drawn before/without the
     trigger (dash exists only under no-preference + seen), and
     useSeenOnce's fallback latch guarantees the draw eventually
     runs even if IntersectionObserver never fires. */
  const [whyRef, whySeen] = useSeenOnce<HTMLDivElement>(0.15);
  return (
    <section id="why" className="relative overflow-hidden px-5 py-16 md:px-14 md:py-20">
      <style>{`
        @keyframes shield-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: no-preference) {
          [data-why-seen] .why-icon .draw-shield,
          [data-why-seen] .why-icon .draw-tick {
            stroke-dasharray: 1;
            animation: shield-draw 0.6s cubic-bezier(0.22, 1, 0.36, 1) backwards;
            animation-delay: var(--why-delay, 0ms);
          }
          [data-why-seen] .why-icon .draw-tick {
            animation-duration: 0.3s;
            animation-delay: calc(var(--why-delay, 0ms) + 380ms);
          }
        }
      `}</style>
      <p data-reveal className="flex items-center gap-2.5 lockup-label font-semibold text-silver-300"><span aria-hidden className="eyebrow-rule" />WHY WORK WITH ME <span className="eyebrow-chapter">/ 07</span></p>
      <h2 data-reveal className="display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">Why <span className="accent-word text-[#C6F135]">me.</span></h2>
      <div ref={whyRef} data-reveal data-why-seen={whySeen || undefined} className="mt-10 grid gap-px overflow-hidden rounded-2xl border hairline bg-white/10 sm:grid-cols-2">
        {trust.map(([t, b], i) => (
          <article key={t} className="bg-[#141613] p-6 transition md:p-8 hover:bg-[#1B1E19] motion-reduce:transition-none" style={{ ["--why-delay" as string]: `${i * 170}ms` }}>
            <DrawShieldCheck className="why-icon h-6 w-6 text-[#C6F135]" />
            <h3 className="display mt-4 text-2xl font-semibold uppercase">{t}</h3>
            <p className="mt-2 leading-relaxed text-silver-300">{b}</p>
          </article>
        ))}
      </div>
      <div id="about" data-reveal className="mt-5 grid gap-8 rounded-2xl border hairline bg-[#141613] p-6 md:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <p className="flex items-center gap-3.5 lockup-label font-semibold text-silver-300"><span aria-hidden className="eyebrow-rule" /><span>ABOUT SWAPNIL <span className="eyebrow-chapter">/ PUNE–PCMC</span></span></p>
          <h3 className="display mt-3 text-2xl font-semibold uppercase md:text-3xl">Swapnil Thite. Your builder.</h3>
          <p className="mt-3 max-w-xl leading-relaxed text-silver-300">I&apos;m Swapnil Thite, a Pune-based web developer and AI builder. I build premium websites, AI chatbots and web apps for local businesses — one person, start to launch. Second-year B.E. (AI &amp; DS) at DY Patil, Pimpri.</p>
          <p className="mt-5 flex items-center gap-3.5 lockup-label font-semibold text-silver-300"><span aria-hidden className="eyebrow-rule" />EXPERTISE</p>
          <ul aria-label="Technologies Swapnil builds with" className="mt-3 flex flex-wrap gap-2">
            {["Next.js", "React", "TypeScript", "Supabase", "PostgreSQL", "AI APIs", "Three.js", "GSAP", "Vercel"].map((t) => (
              <li key={t} className="rounded-full border hairline px-3.5 py-2 text-[11px] font-semibold tracking-[0.14em] text-silver-300 transition hover:border-[#C6F135] hover:text-[#C6F135]">{t}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="flex items-center gap-3.5 lockup-label font-semibold text-silver-300"><span aria-hidden className="eyebrow-rule" />SERVICE AREA</p>
          <p className="mt-3 leading-relaxed text-silver-300">Website development in Pune &amp; Pimpri-Chinchwad — in person across Pune–PCMC, remote across India.</p>
          <ul aria-label="Areas served in person" className="mt-4 flex flex-wrap gap-2">
            {["Pimpri", "Chinchwad", "Akurdi", "Nigdi", "Bhosari", "Moshi", "Wakad", "Hinjawadi", "Baner", "Aundh"].map((a) => (
              <li key={a} className="rounded-full border hairline px-3.5 py-2 text-[11px] font-semibold tracking-[0.14em] text-silver-300 transition hover:border-[#C6F135] hover:text-[#C6F135]">{a}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* FAQ copy: src/content/faqs.ts — shared with the JSON-LD schema. */

export function ClientFaq() {
  /* Lane C: cost (1) + timeline (2) answers open by default — the two
     questions every client asks first should not need a tap. Multi-open. */
  const [open, setOpen] = useState<number[]>([1, 2]);
  return (
    <section id="faq" className="relative overflow-hidden bg-[#0B0C0A]/55 px-5 py-16 md:px-14 md:py-20">
      {/* anim10: FAQ height animates BOTH ways via grid-template-rows
          0fr <-> 1fr (answer stays mounted, so closing collapses
          instead of vanishing). Visibility flips after the close
          finishes, keeping closed answers out of the a11y tree and
          tab order; reduced motion opens/closes instantly. */}
      <style>{`
        .faq-panel {
          display: grid;
          grid-template-rows: 0fr;
          opacity: 0;
          visibility: hidden;
          transition:
            grid-template-rows 0.5s cubic-bezier(0.22, 1, 0.36, 1),
            opacity 0.35s ease,
            visibility 0s linear 0.5s;
        }
        .faq-panel[data-open="true"] {
          grid-template-rows: 1fr;
          opacity: 1;
          visibility: visible;
          transition:
            grid-template-rows 0.5s cubic-bezier(0.22, 1, 0.36, 1),
            opacity 0.35s ease 0.05s,
            visibility 0s;
        }
        .faq-panel-inner { min-height: 0; overflow: hidden; }
        @media (prefers-reduced-motion: reduce) {
          .faq-panel, .faq-panel[data-open="true"] { transition: none; }
        }
      `}</style>
      <p data-reveal className="flex items-center gap-2.5 lockup-label font-semibold text-silver-300"><span aria-hidden className="eyebrow-rule" />FAQ <span className="eyebrow-chapter">/ 08</span></p>
      <h2 data-reveal className="display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">Straight <span className="accent-word text-[#C6F135]">answers.</span></h2>
      <div data-reveal className="mx-auto mt-10 max-w-3xl divide-y divide-white/10 border-y hairline">
        {faqs.map(([q, a], i) => {
          const isOpen = open.includes(i);
          return (
          <div key={q}>
            <button
              id={`faq-button-${i}`}
              onClick={() => setOpen(isOpen ? open.filter((n) => n !== i) : [...open, i])}
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${i}`}
              className="group flex min-h-14 w-full items-center justify-between gap-4 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C6F135]"
            >
              <span className={`display text-xl font-semibold uppercase tracking-wide transition group-hover:text-[#D8FF5C] motion-reduce:transition-none md:text-2xl ${isOpen ? "text-[#C6F135]" : ""}`}>{q}</span>
              <ChevronDown className={`h-5 w-5 shrink-0 transition duration-300 motion-reduce:transition-none ${isOpen ? "rotate-180 text-[#C6F135]" : "text-silver-300 group-hover:text-[#C6F135]"}`} aria-hidden />
            </button>
            <div
              id={`faq-panel-${i}`}
              role="region"
              aria-labelledby={`faq-button-${i}`}
              aria-hidden={!isOpen}
              data-open={isOpen}
              className="faq-panel"
            >
              <div className="faq-panel-inner">
                <p className="max-w-2xl pb-6 leading-relaxed text-silver-300">{a}</p>
              </div>
            </div>
          </div>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------- Shared work-cards band ------------------------- */

export function WorkCards({ variant }: { variant: "recruiter" | "client" }) {
  return (
    <section id="cards" className="relative overflow-hidden px-5 pb-6 pt-16 md:px-14 md:pb-6 md:pt-20">
      <p data-reveal className="flex items-center gap-2.5 lockup-label font-semibold text-silver-300">
        <span aria-hidden className="eyebrow-rule" />
        {variant === "recruiter" ? (
          <>ALL PROJECTS <span className="eyebrow-chapter">/ 02</span></>
        ) : (
          <>SELECTED WORK <span className="eyebrow-chapter">/ 03</span></>
        )}
      </p>
      <h2 data-reveal className="display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">
        {variant === "recruiter" ? (
          <><span className="text-[#C6F135]">10</span> projects. Ring or grid.</>
        ) : (
          <>Featured <span className="text-[#C6F135]">work.</span> Ring or grid.</>
        )}
      </h2>
      <p data-reveal className="mt-5 max-w-xl leading-relaxed text-silver-300">
        {variant === "recruiter"
          ? "ANVIX and SkillGrid first — ring or grid. Tap a card for problem, build, contribution and links."
          : "All 10 builds, Mauli first — ring or grid. Tap a card for details or the live demo."}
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
  // (projects/GitHub / WhatsApp) already in the same viewport. The hero CTA
  // carries the action there; the pill slides in once the hero has
  // scrolled almost fully past, and hides again if the visitor scrolls
  // back up into it.
  const [pastHero, setPastHero] = useState(false);
  // Stand down while the pricing decision bar is up (client mode):
  // the bar already carries the selected package's WhatsApp action.
  const [pricingBar, setPricingBar] = useState(pricingBarVisible);
  // Lane F: stand down over the work chapter — the pill covered the
  // ring LIVE SITE button and grid card text; ring/grid carry their
  // own actions there. Returns for the next chapter.
  const [workInView, setWorkInView] = useState(false);
  // Lane B: stand down over sections marked data-sticky-standdown
  // (Mauli case study, plan, hire-me, credentials) — the pill covered
  // card text there; those sections carry their own actions.
  const [standdownInView, setStanddownInView] = useState(false);
  // Mobile conversion bar (client): the work/standdown hides were
  // tuned for the desktop pill — on a phone the tall sections mean
  // one standdown zone is almost always in view, so the bar would
  // never appear. On mobile it hides only for hero/contact/pricing.
  const [isMobile, setIsMobile] = useState(false);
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
    const mq = window.matchMedia("(max-width: 639px)");
    const syncMobile = () => setIsMobile(mq.matches);
    syncMobile();
    mq.addEventListener?.("change", syncMobile);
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
    // Work chapter (#cards header/grid + #work ring): hide while
    // either owns the viewport above the pill's bottom band.
    const workEls = ["cards", "work"]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    let workIo: IntersectionObserver | undefined;
    if (workEls.length && typeof IntersectionObserver !== "undefined") {
      const seen = new Set<string>();
      workIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) seen.add(e.target.id);
            else seen.delete(e.target.id);
          });
          setWorkInView(seen.size > 0);
        },
        { rootMargin: "0px 0px -12% 0px", threshold: 0 },
      );
      workEls.forEach((el) => workIo?.observe(el));
    }
    const standdownEls = Array.from(document.querySelectorAll<HTMLElement>("[data-sticky-standdown]"));
    let standdownIo: IntersectionObserver | undefined;
    if (standdownEls.length && typeof IntersectionObserver !== "undefined") {
      const seen = new Set<Element>();
      standdownIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) seen.add(e.target);
            else seen.delete(e.target);
          });
          setStanddownInView(seen.size > 0);
        },
        { rootMargin: "0px 0px -12% 0px", threshold: 0 },
      );
      standdownEls.forEach((el) => standdownIo?.observe(el));
    }
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener?.("change", syncMobile);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      io?.disconnect();
      workIo?.disconnect();
      standdownIo?.disconnect();
    };
  }, [variant]);
  if (!mounted) return null;

  const mobileBar = variant === "client" && isMobile;
  const hidden = contactInView || !pastHero || (variant === "client" && pricingBar) ||
    (!mobileBar && (workInView || standdownInView));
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
      className={`vt-sticky ${variant === "recruiter" ? "sm:hidden " : "max-sm:left-[max(0.75rem,env(safe-area-inset-left,0px))] max-sm:right-[max(0.75rem,env(safe-area-inset-right,0px))] "}fixed right-[max(0.75rem,env(safe-area-inset-right,0px))] bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))] z-40 w-auto max-w-[calc(100vw_-_1.5rem)] transition-[opacity,transform,visibility] duration-500 ease-out motion-reduce:transition-none md:right-8 md:bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] ${
        hidden
          ? "invisible pointer-events-none translate-y-4 opacity-0"
          : "visible translate-y-0 opacity-100"
      }`}
    >
      {variant === "recruiter" ? (
        <ResumeButton label="VIEW RESUME" className={pillClass} />
      ) : (
        <>
          {/* Mobile conversion bar (2026-12-29): two actions from every
              section — WhatsApp quote + free mockup. The Ask Swapnil
              launcher sits above this bar (bottom 4.25rem), entry hides
              it via globals [data-sticky-cta], and the existing
              hero/contact/work/standdown/pricing stand-downs apply.
              Recruiter keeps its resume pill — no pricing bar there. */}
          <div className="flex gap-2 rounded-full border border-white/10 bg-[#101210]/90 p-1.5 shadow-[0_18px_50px_rgba(0,0,0,0.65)] backdrop-blur sm:hidden">
            <a href={`${WA}?text=Hi%20Swapnil%2C%20I%20want%20a%20quote%20for%20a%20project.`} target="_blank" rel="noreferrer" aria-label="WhatsApp — get a quote" className="btn-shine flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#C6F135] px-3 text-[11px] font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] active:scale-[.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] motion-reduce:transition-none">
              WHATSAPP
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
            </a>
            <a href={`${WA}?text=Hi%20Swapnil%2C%20I%20want%20a%20free%20homepage%20mockup%20for%20my%20business%3A%20`} target="_blank" rel="noreferrer" aria-label="WhatsApp — free homepage mockup" className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-[#C6F135]/60 px-3 text-[11px] font-semibold tracking-wider text-[#C6F135] transition hover:bg-[#C6F135]/10 active:scale-[.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] motion-reduce:transition-none">
              FREE MOCKUP
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
            </a>
          </div>
          <a href={`${WA}?text=Hi%20Swapnil%2C%20I%20want%20a%20quote%20for%20a%20project.`} target="_blank" rel="noreferrer" aria-label="WhatsApp — get a quote" className={`btn-shine group max-sm:hidden ${pillClass}`}>
            <RollLabel text="WHATSAPP QUOTE" />
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none md:h-4 md:w-4" aria-hidden />
          </a>
        </>
      )}
    </div>,
    document.body,
  );
}
