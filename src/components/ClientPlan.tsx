"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Camera,
  Check,
  ChevronDown,
  Clock3,
  Globe,
  GraduationCap,
  KeyRound,
  Hammer,
  LifeBuoy,
  Megaphone,
  MessageCircle,
  PenTool,
  ReceiptText,
  RefreshCcw,
  Rocket,
  Server,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";

/* =====================================================================
   CLIENT-ONLY: The detailed plan.
   ONE process explanation (the 6 stages), then only what the stages
   and service cards don't already say: payment, terms, add-ons,
   exclusions and the no-sales-guarantee. No repeats.
   ===================================================================== */

const WA =
  "https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20want%20to%20discuss%20a%20project%20for%20my%20business.";

type Stage = {
  icon: LucideIcon;
  title: string;
  duration: string;
  happens: string;
  youProvide: string[];
  youReceive: string[];
};

const stages: Stage[] = [
  {
    icon: MessageCircle,
    title: "Discovery call / WhatsApp",
    duration: "Day 0–1",
    happens:
      "Short call/WhatsApp chat: business, goal, budget, exact scope. No payment yet.",
    youProvide: [
      "Business, audience, goal",
      "Rough budget (reference sites optional)",
      "Chatbot: common questions, prices, policies · Web app: users, core features",
    ],
    youReceive: [
      "Fixed quote",
      "Delivery timeline",
      "Included + excluded list",
    ],
  },
  {
    icon: PenTool,
    title: "Design approval",
    duration: "1–7 days, by package",
    happens:
      "You review layout, colours, type and section order before build starts. Build starts only after your approval.",
    youProvide: [
      "Logo/name, photos, services, prices, contact, hours, links — or what's missing",
      "Feedback, then approval to build",
    ],
    youReceive: [
      "Reviewable design draft",
      "2–3 revision rounds, by package",
      "Confirmed launch date",
    ],
  },
  {
    icon: Hammer,
    title: "Build with live preview",
    duration: "The main build window",
    happens:
      "Approved design built responsive and fast, WhatsApp/enquiry flows wired in. Live preview from the start.",
    youProvide: [
      "Final text, prices and contact details",
      "Domain / hosting access, if you already have them",
      "Feedback on the preview as it grows",
    ],
    youReceive: [
      "Live preview link, updated as work progresses",
      "A working build — not screenshots of one",
    ],
  },
  {
    icon: RefreshCcw,
    title: "Revisions",
    duration: "1–5 days, by feedback speed",
    happens:
      "Included rounds (2–3 by package): text, photos, spacing, colours, order. One list per round. Extra scope quoted first; built only on approval.",
    youProvide: [
      "One clear feedback list per round",
      "Replacement photos or corrected text",
      "Final approval of the preview",
    ],
    youReceive: [
      "Updated preview each round",
      "Launch-ready, checked on mobile + desktop",
    ],
  },
  {
    icon: Rocket,
    title: "Launch + handover",
    duration: "Launch day",
    happens:
      "Goes live on your domain. We test WhatsApp, forms and links together.",
    youProvide: [
      "Domain and hosting paid in your name (guidance included)",
      "Final go-ahead to publish",
    ],
    youReceive: [
      "Your live website / tool on your own domain",
      "A handover walkthrough and access details for everything set up for you",
    ],
  },
  {
    icon: LifeBuoy,
    title: "Support",
    duration: "7–30 days, by package",
    happens:
      "Support period includes fixes and small text/photo changes. Larger work quoted first.",
    youProvide: [
      "A short description or screenshot of any issue",
      "Small change requests (text, photo, price updates)",
    ],
    youReceive: [
      "Bug fixes during the support period",
      "Small text and photo changes included",
    ],
  },
];

const paymentMilestones = [
  {
    icon: Wallet,
    title: "50% to start the build",
    body: "Due when the build starts, after design approval. Books your slot.",
  },
  {
    icon: Rocket,
    title: "50% balance on launch",
    body: "Due at launch, after live testing with you.",
  },
  {
    icon: ReceiptText,
    title: "Invoice for every payment",
    body: "UPI/bank transfer, with an invoice you can keep.",
  },
];

const notIncluded = [
  { icon: Globe, label: "Domain charges" },
  { icon: Server, label: "Hosting charges" },
  { icon: PenTool, label: "Logo design" },
  { icon: Camera, label: "Professional photography" },
  { icon: Megaphone, label: "Paid advertising" },
];

function SectionLabel({ children }: { children: string }) {
  const slash = children.lastIndexOf(" / ");
  return (
    <p className="flex items-center gap-2.5 lockup-label font-semibold text-silver-300">
      <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#C6F135]" />
      {slash >= 0 ? (
        <span>
          {children.slice(0, slash)} <span className="text-[#C6F135]">/ {children.slice(slash + 3)}</span>
        </span>
      ) : (
        children
      )}
    </p>
  );
}

/* Mobile-only expander: on phones the Plan's detail blocks start
   collapsed behind an accessible toggle (the section was 11 of the
   page's 31.5 mobile screens); desktop (lg+) always shows everything,
   toggle hidden. Content stays in the DOM either way. */
function MobileDetails({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border hairline px-5 text-[11px] font-semibold tracking-[0.18em] text-silver-100 transition hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97] lg:hidden"
      >
        {open ? "HIDE DETAILS" : label}
        <ChevronDown
          className={`h-4 w-4 text-[#C6F135] transition duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>
      <div id={id} className={open ? "block" : "hidden lg:block"}>
        {children}
      </div>
    </>
  );
}

export function ClientPlan() {
  /* Active spine: the lime fill, glowing tip and current/completed stage
     states follow a reading line at 55% of the viewport height as the
     reader scrolls through the 6 stages. The fill is written straight to
     the DOM (no re-render per scroll frame); React state changes only
     when the current stage changes. Scrolling back up reverses it. */
  const [activeStage, setActiveStage] = useState(-1);
  /* Mobile stage expanders: first stage open, rest collapsed (lg+ all
     open via CSS). One tap per stage, aria-expanded on each toggle. */
  const [openStages, setOpenStages] = useState<number[]>([0]);
  const toggleStage = (i: number) =>
    setOpenStages((prev) =>
      prev.includes(i) ? prev.filter((n) => n !== i) : [...prev, i],
    );
  const activeStageRef = useRef(-1);
  const listRef = useRef<HTMLOListElement | null>(null);
  const trackRef = useRef<HTMLSpanElement | null>(null);
  const fillRef = useRef<HTMLSpanElement | null>(null);
  const tipRef = useRef<HTMLSpanElement | null>(null);
  const stageRefs = useRef<(HTMLLIElement | null)[]>([]);
  /* 50/50 payment bar: two half-fills + tip, driven by the same scroll
     pass as the spine (DOM writes only, no re-render, no count-up —
     the 50% labels are static text that light up as each half fills). */
  const payBarRef = useRef<HTMLDivElement | null>(null);
  const payFillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const payTipRef = useRef<HTMLSpanElement | null>(null);
  const payLabelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let raf = 0;
    let ticking = false;

    const update = () => {
      ticking = false;
      const line = window.innerHeight * 0.55;
      const track = trackRef.current;
      if (track) {
        const rect = track.getBoundingClientRect();
        const progress =
          rect.height > 0
            ? Math.min(1, Math.max(0, (line - rect.top) / rect.height))
            : 0;
        if (fillRef.current) {
          fillRef.current.style.transform = `scaleY(${progress})`;
        }
        if (tipRef.current) {
          tipRef.current.style.top = `${progress * 100}%`;
          tipRef.current.style.opacity =
            progress > 0.005 && progress < 0.995 ? "1" : "0";
        }
      }
      /* 50/50 bar: fills left-to-right as it travels from 85% to 40% of
         viewport height; first half completes before the second starts,
         so the split reads as two milestones, not one lump. Scrolling
         back up drains it in reverse. */
      const payBar = payBarRef.current;
      if (payBar) {
        const vh = window.innerHeight;
        const progress = Math.min(
          1,
          Math.max(0, (vh * 0.85 - payBar.getBoundingClientRect().top) / (vh * 0.45)),
        );
        payFillRefs.current.forEach((fill, i) => {
          if (fill)
            fill.style.transform = `scaleX(${Math.min(1, Math.max(0, progress * 2 - i))})`;
        });
        if (payTipRef.current) {
          payTipRef.current.style.left = `${progress * 100}%`;
          payTipRef.current.style.opacity =
            progress > 0.005 && progress < 0.995 ? "1" : "0";
        }
        payLabelRefs.current.forEach((label, i) => {
          if (label) label.style.opacity = progress * 2 - i >= 1 ? "1" : "0.45";
        });
      }
      /* Current = last stage whose top has crossed the reading line.
         Once the line passes the final stage, every stage is completed
         (activeStage === stages.length, so none is "current"). */
      let next = -1;
      stageRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) next = i;
      });
      const last = stageRefs.current[stages.length - 1];
      if (last && last.getBoundingClientRect().bottom <= line) {
        next = stages.length;
      }
      if (next !== activeStageRef.current) {
        activeStageRef.current = next;
        setActiveStage(next);
      }
    };

    const request = () => {
      if (ticking) return;
      ticking = true;
      raf = window.requestAnimationFrame(update);
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) request();
            },
            { rootMargin: "25% 0px 25% 0px" },
          )
        : null;
    observer?.observe(list);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    request();

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  /* Sticky rail readout: mirrors the spine's active stage. Before the
     first stage / after the last it says so instead of faking a stage. */
  const railLabels = ["Discovery", "Design", "Build", "Revisions", "Launch", "Support"];
  const railStage = stages[Math.min(Math.max(activeStage, 0), stages.length - 1)];
  const railTitle =
    activeStage < 0
      ? "Six stages, start to support"
      : activeStage >= stages.length
        ? "All six stages"
        : railStage.title;
  const railMeta =
    activeStage < 0
      ? "Scroll — the rail tracks you"
      : activeStage >= stages.length
        ? "Launch + support included"
        : railStage.duration;
  const railProgress = Math.min(1, Math.max(0, (activeStage + 1) / stages.length));
  const jumpToStage = (i: number) => {
    setOpenStages((prev) => (prev.includes(i) ? prev : [...prev, i]));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    stageRefs.current[i]?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "center",
    });
  };

  return (
    /* overflow-x-clip (not hidden): hidden creates a scroll container
       that silently breaks the sticky plan rail below. */
    <section
      id="plan"
      /* Lane B: stand-down zone for the fixed WhatsApp pill
         (Experiences.tsx StickyCta) + bottom reserve so the last
         cards/CTA scroll clear of it in the meantime. */
      data-sticky-standdown="plan"
      className="relative overflow-x-clip px-5 pb-28 pt-16 md:px-14 md:pb-24 md:pt-24"
    >
      {/* Active-spine states. Literal CSS only — never interpolate inside
          styled-jsx (build hang). Reduced motion: no lift, no pop, no
          transitions; the fill still tracks scroll position directly. */}
      <style jsx>{`
        .plan-spine-fill {
          transform: scaleY(0);
          transform-origin: top;
          will-change: transform;
        }
        .plan-spine-tip {
          transform: translate(-50%, -50%);
          opacity: 0;
          transition: opacity 0.25s ease;
        }
        .plan-pay-fill {
          transform: scaleX(0);
          transform-origin: left;
          will-change: transform;
        }
        .plan-pay-tip {
          transform: translate(-50%, -50%);
          opacity: 0;
          transition: opacity 0.25s ease;
        }
        .plan-pay-label {
          opacity: 0.45;
          transition: opacity 0.4s ease;
        }
        .plan-stage-node {
          transition:
            background-color 0.3s ease,
            border-color 0.3s ease,
            color 0.3s ease,
            box-shadow 0.35s ease,
            transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .plan-stage-node--active {
          transform: scale(1.06);
          box-shadow:
            0 0 0 5px rgba(198, 241, 53, 0.14),
            0 18px 40px rgba(0, 0, 0, 0.55);
        }
        .plan-stage-card {
          transition:
            transform 0.45s cubic-bezier(0.22, 1, 0.36, 1),
            border-color 0.3s ease,
            box-shadow 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .plan-stage-card--active {
          transform: translateY(-4px);
          box-shadow:
            inset 3px 0 0 #c6f135,
            0 0 0 1px rgba(198, 241, 53, 0.35),
            0 24px 50px rgba(0, 0, 0, 0.5);
        }
        .plan-stage-check {
          animation: plan-check-pop 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }
        @keyframes plan-check-pop {
          from {
            opacity: 0;
            transform: scale(0.5);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .plan-spine-tip,
          .plan-pay-tip,
          .plan-pay-label,
          .plan-stage-node,
          .plan-stage-card {
            transition: none;
          }
          .plan-stage-node--active,
          .plan-stage-card--active {
            transform: none;
          }
          .plan-stage-check {
            animation: none;
          }
        }
      `}</style>
      <div data-reveal>
        <SectionLabel>THE PLAN / 06</SectionLabel>
        <h2
          data-words
          className="display mt-4 max-w-4xl text-5xl font-semibold uppercase leading-[0.95] md:text-7xl"
        >
          How your project <span className="accent-word text-[#C6F135]">runs.</span>
        </h2>
        <p className="mt-5 max-w-2xl leading-relaxed text-silver-300">
          Six stages: what happens, what you provide, what you receive. Delayed
          feedback or content moves the launch date; the new date is confirmed upfront.
        </p>
      </div>

      {/* ------------- Student / exam honesty — explicit, not the lead ------------- */}
      <div
        data-reveal
        className="mt-10 rounded-2xl border hairline bg-[#141613] p-6 md:p-7"
      >
        <div className="flex flex-wrap items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C6F135]/60 text-[#C6F135]">
            <GraduationCap className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="display text-xl font-semibold uppercase leading-tight md:text-2xl">
              Direct builder —{" "}
              <span className="accent-word text-[#C6F135]">student,</span> exams planned in.
            </h3>
            <div className="mt-3 grid max-w-4xl gap-3 leading-relaxed text-silver-300 md:grid-cols-3 md:gap-6">
              <p>
                Second-year B.E. (AI &amp; DS), DY Patil, Pune.
              </p>
              <p>
                Exam dates are shared before we start; timelines are planned around them.
              </p>
              <p>
                Small, defined scopes only — sized to finish properly.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ------------- Sticky rail + 6-stage timeline -------------
          Rail sticks (compact bar on phones, full index on desktop)
          while the stages scroll past; it releases at the timeline's
          end because its grid parent ends there. No data-reveal on the
          rail: a retained transform would fight position:sticky. */}
      {/* flex-col on phones (a 1-col grid would trap the sticky rail in
          its own row); 2-col grid on desktop, rail + timeline one row. */}
      <div className="mt-12 flex flex-col gap-6 lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start lg:gap-10">
        <aside
          data-plan-sticky-rail={activeStage}
          aria-label="Plan stages"
          /* Lane B: compact on phones (less stage-card top covered
             while it sticks), safe-area-aware top offset. */
          className="sticky top-[calc(4.75rem+env(safe-area-inset-top,0px))] z-30 w-full self-start rounded-2xl border hairline bg-[#0B0C0A]/85 p-3.5 shadow-[0_24px_60px_rgba(0,0,0,0.5)] backdrop-blur-md lg:top-28 lg:p-6"
        >
          <p className="flex items-center justify-between gap-3 text-[10px] font-semibold tracking-[0.28em] text-silver-300">
            <span className="flex items-center gap-2">
              <span aria-hidden className="h-2 w-2 rounded-full bg-[#C6F135]" />
              THE PLAN
            </span>
            <span className="text-[#C6F135]">
              {activeStage < 0
                ? "00"
                : String(Math.min(activeStage + 1, stages.length)).padStart(2, "0")}{" "}
              / 06
            </span>
          </p>
          <p
            aria-hidden
            className="display mt-4 hidden text-6xl font-semibold leading-none text-silver-100 lg:block"
          >
            {activeStage < 0
              ? "06"
              : String(Math.min(activeStage + 1, stages.length)).padStart(2, "0")}
            <span className="text-[#C6F135]">.</span>
          </p>
          <p key={railTitle} className="rise display mt-1.5 text-lg font-semibold uppercase leading-tight text-silver-100 lg:mt-3 lg:text-2xl">
            {railTitle}
          </p>
          <p className="mt-1.5 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] text-silver-300">
            <Clock3 className="h-3.5 w-3.5 text-[#C6F135]" aria-hidden />
            {railMeta.toUpperCase()}
          </p>
          <div aria-hidden className="mt-3 h-1 overflow-hidden rounded-full bg-white/10 lg:mt-4">
            <div
              className="h-full rounded-full bg-[#C6F135] transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ width: `${railProgress * 100}%` }}
            />
          </div>
          {/* Phone: tappable stage ticks. Desktop: full index below. */}
          <div className="mt-2 flex gap-1.5 lg:hidden">
            {stages.map((stage, i) => (
              <button
                key={stage.title}
                type="button"
                onClick={() => jumpToStage(i)}
                aria-label={`Go to stage ${i + 1}: ${stage.title}`}
                aria-current={i === activeStage ? "step" : undefined}
                className="flex min-h-11 flex-1 items-center"
              >
                <span
                  aria-hidden
                  className={`h-1.5 w-full rounded-full transition-colors duration-500 ${
                    i < activeStage
                      ? "bg-[#C6F135]"
                      : i === activeStage
                        ? "bg-[#D8FF5C] shadow-[0_0_10px_rgba(198,241,53,0.8)]"
                        : "bg-white/15"
                  }`}
                />
              </button>
            ))}
          </div>
          <ol className="mt-5 hidden flex-col gap-1 lg:flex">
            {stages.map((stage, i) => {
              const isActive = i === activeStage;
              const isDone = i < activeStage;
              return (
                <li key={stage.title}>
                  <button
                    type="button"
                    onClick={() => jumpToStage(i)}
                    aria-current={isActive ? "step" : undefined}
                    data-plan-rail-stage={railLabels[i]}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-xl border px-3.5 text-left text-[11px] font-semibold tracking-[0.18em] transition duration-500 active:scale-[.98] motion-reduce:transition-none ${
                      isActive
                        ? "border-[#C6F135] bg-[#C6F135]/[0.08] text-silver-100"
                        : isDone
                          ? "hairline text-silver-300 hover:border-[#C6F135]/60 hover:text-silver-100"
                          : "border-transparent text-silver-500 hover:border-white/15 hover:text-silver-300"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`display text-sm ${isActive || isDone ? "text-[#C6F135]" : ""}`}
                    >
                      0{i + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{railLabels[i].toUpperCase()}</span>
                    {isDone && <Check className="h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />}
                    {isActive && (
                      <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#C6F135] shadow-[0_0_10px_rgba(198,241,53,0.9)]" />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>
      <ol ref={listRef} className="relative w-full min-w-0">
        {/* Spine: faint track, lime fill scaled by scroll progress, and a
            glowing tip riding the fill edge. Centred under the stage
            nodes (56px mobile / 72px desktop) at every width. */}
        <span
          ref={trackRef}
          aria-hidden
          className="absolute bottom-6 left-[27px] top-7 w-[2px] rounded-full bg-[#C6F135]/15 md:left-[35px] md:top-9"
        >
          <span
            ref={fillRef}
            className="plan-spine-fill absolute inset-0 rounded-full bg-gradient-to-b from-[#C6F135]/70 via-[#C6F135] to-[#D8FF5C] shadow-[0_0_12px_rgba(198,241,53,0.55)]"
          />
          <span
            ref={tipRef}
            className="plan-spine-tip absolute left-1/2 top-0 h-2.5 w-2.5 rounded-full bg-[#D8FF5C] shadow-[0_0_14px_4px_rgba(198,241,53,0.65)]"
          />
        </span>
        {stages.map((stage, i) => {
          const isActive = i === activeStage;
          const isDone = i < activeStage;
          return (
          <li
            key={stage.title}
            ref={(el) => {
              stageRefs.current[i] = el;
            }}
            data-reveal
            aria-current={isActive ? "step" : undefined}
            /* scroll-mt clears the fixed nav + sticky rail on phones, so
               an anchored/focused stage never lands underneath them. */
            className="relative min-w-0 scroll-mb-24 scroll-mt-72 pb-6 pl-[72px] last:pb-0 md:pl-28 lg:scroll-mt-32"
          >
            <span
              aria-hidden
              className={`plan-stage-node absolute left-0 top-0 flex h-14 w-14 items-center justify-center rounded-full border-2 shadow-[0_18px_40px_rgba(0,0,0,0.55)] md:h-[72px] md:w-[72px] ${
                isDone
                  ? "border-[#C6F135] bg-[#C6F135] text-[#0B0C0A]"
                  : isActive
                    ? "plan-stage-node--active border-[#C6F135] bg-[#141613] text-[#C6F135]"
                    : "border-white/25 bg-[#141613] text-silver-500"
              }`}
            >
              {isDone ? (
                <Check className="plan-stage-check h-6 w-6 md:h-7 md:w-7" strokeWidth={3} />
              ) : (
                <span className="display text-xl font-semibold md:text-2xl">
                  0{i + 1}
                </span>
              )}
            </span>
            <article
              className={`plan-stage-card min-w-0 rounded-2xl border bg-[#141613] p-5 md:p-8 ${
                isActive
                  ? "plan-stage-card--active border-[#C6F135]"
                  : isDone
                    ? "border-[#C6F135]/35 hover:border-[#C6F135]/50"
                    : "hairline hover:border-[#C6F135]/50"
              }`}
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C6F135]/40 bg-[#C6F135]/10 text-[#C6F135]">
                  <stage.icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="display min-w-0 text-2xl font-semibold uppercase leading-tight md:text-3xl">
                  {stage.title}
                </h3>
                <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#C6F135]/40 px-3.5 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-[#C6F135]">
                  <Clock3 className="h-3.5 w-3.5" aria-hidden />
                  {stage.duration.toUpperCase()}
                </span>
              </div>
              <button
                type="button"
                aria-expanded={openStages.includes(i)}
                aria-controls={`plan-stage-body-${i}`}
                onClick={() => toggleStage(i)}
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border hairline px-5 text-[11px] font-semibold tracking-[0.18em] text-silver-100 transition hover:border-[#C6F135] hover:text-[#C6F135] active:scale-[.97] lg:hidden"
              >
                {openStages.includes(i) ? "HIDE DETAILS" : "WHAT HAPPENS + YOU PROVIDE / RECEIVE"}
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#C6F135] transition duration-300 motion-reduce:transition-none ${openStages.includes(i) ? "rotate-180" : ""}`}
                  aria-hidden
                />
              </button>
              <div
                id={`plan-stage-body-${i}`}
                className={openStages.includes(i) ? "block" : "hidden lg:block"}
              >
              <p className="mt-4 max-w-3xl leading-relaxed text-silver-300">
                {stage.happens}
              </p>
              <div className="mt-6 grid gap-6 border-t hairline pt-6 sm:grid-cols-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold tracking-[0.28em] text-silver-500">
                    YOU PROVIDE
                  </p>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-silver-300">
                    {stage.youProvide.map((item) => (
                      <li key={item} className="flex gap-2">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]"
                          aria-hidden
                        />
                        <span className="min-w-0">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold tracking-[0.28em] text-[#C6F135]">
                    YOU RECEIVE
                  </p>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-silver-100">
                    {stage.youReceive.map((item) => (
                      <li key={item} className="flex gap-2">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]"
                          aria-hidden
                        />
                        <span className="min-w-0">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              </div>
            </article>
          </li>
          );
        })}
      </ol>
      </div>

      {/* ------------------------ Payment milestones ------------------------ */}
      <div data-reveal className="mt-14 md:mt-16">
        <SectionLabel>PAYMENT MILESTONES</SectionLabel>
        <h3 className="display mt-3 text-2xl font-semibold uppercase leading-tight md:text-5xl">
          Half to start. Half on <span className="accent-word text-[#C6F135]">launch.</span>
        </h3>
      </div>
      {/* 50/50 split bar — scroll-filled (see payBarRef above): the left
          half fills first (to start), then the right (on launch), with a
          centre divider so the two milestones stay visibly separate.
          Static labels, no count-up; the cards below carry the detail. */}
      <div
        ref={payBarRef}
        role="img"
        aria-label="Payment split: 50 percent to start the build, 50 percent balance on launch"
        className="mt-8"
      >
        <div aria-hidden className="relative flex h-3 gap-1">
          {[0, 1].map((i) => (
            <span
              key={i}
              className="relative flex-1 overflow-hidden rounded-full bg-white/10"
            >
              <span
                ref={(el) => {
                  payFillRefs.current[i] = el;
                }}
                className="plan-pay-fill absolute inset-0 rounded-full bg-gradient-to-r from-[#C6F135]/70 via-[#C6F135] to-[#D8FF5C] shadow-[0_0_12px_rgba(198,241,53,0.45)]"
              />
            </span>
          ))}
          <span
            ref={payTipRef}
            className="plan-pay-tip pointer-events-none absolute left-0 top-1/2 z-10 h-3 w-3 rounded-full bg-[#D8FF5C] shadow-[0_0_14px_4px_rgba(198,241,53,0.65)]"
          />
        </div>
        <div aria-hidden className="mt-3 flex lockup-label font-semibold text-[#C6F135]">
          <span
            ref={(el) => {
              payLabelRefs.current[0] = el;
            }}
            className="plan-pay-label flex-1"
          >
            50% TO START
          </span>
          <span
            ref={(el) => {
              payLabelRefs.current[1] = el;
            }}
            className="plan-pay-label flex-1 text-right"
          >
            50% ON LAUNCH
          </span>
        </div>
      </div>
      <MobileDetails id="plan-payment-details" label="SHOW PAYMENT DETAILS">
      <div
        data-reveal
        className="mt-6 grid gap-px overflow-hidden rounded-2xl border hairline bg-white/10 md:grid-cols-3"
      >
        {paymentMilestones.map((milestone) => (
          <article key={milestone.title} className="min-w-0 bg-[#141613] p-7 md:p-8">
            <milestone.icon className="h-6 w-6 text-[#C6F135]" aria-hidden />
            <h4 className="display mt-4 text-2xl font-semibold uppercase leading-tight">
              {milestone.title}
            </h4>
            <p className="mt-3 text-sm leading-relaxed text-silver-300">
              {milestone.body}
            </p>
          </article>
        ))}
      </div>
      </MobileDetails>

      {/* ------------------- Cancellation & ownership terms ------------------ */}
      <div data-reveal className="mt-14 md:mt-16">
        <SectionLabel>CANCELLATION &amp; OWNERSHIP</SectionLabel>
        <h3 className="display mt-3 text-2xl font-semibold uppercase leading-tight md:text-5xl">
          Clear terms, before you{" "}
          <span className="accent-word text-[#C6F135]">pay.</span>
        </h3>
      </div>
      <MobileDetails id="plan-terms-details" label="SHOW TERMS">
      <div
        data-reveal
        className="mt-8 grid gap-px overflow-hidden rounded-2xl border hairline bg-white/10 md:grid-cols-2"
      >
        <article className="min-w-0 bg-[#141613] p-7 md:p-8">
          <RefreshCcw className="h-6 w-6 text-[#C6F135]" aria-hidden />
          <h4 className="display mt-4 text-2xl font-semibold uppercase leading-tight">
            If you cancel
          </h4>
          <ul className="mt-3 space-y-3 text-sm leading-relaxed text-silver-300">
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                <strong className="text-silver-100">Before design approval:</strong> cancel anytime; nothing owed. Any advance paid is refunded in full.
              </span>
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                <strong className="text-silver-100">After design approval:</strong> 50% advance is non-refundable: it covers your booked slot + design work done.
              </span>
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                <strong className="text-silver-100">During the build:</strong> stop anytime. Advance covers work completed; no balance for work not done.
              </span>
            </li>
          </ul>
        </article>
        <article className="min-w-0 bg-[#141613] p-7 md:p-8">
          <KeyRound className="h-6 w-6 text-[#C6F135]" aria-hidden />
          <h4 className="display mt-4 text-2xl font-semibold uppercase leading-tight">
            What you own
          </h4>
          <ul className="mt-3 space-y-3 text-sm leading-relaxed text-silver-300">
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                Your <strong className="text-silver-100">domain and hosting stay in your
                name</strong>, paid by you, yours from day one.
              </span>
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                Your <strong className="text-silver-100">content is yours</strong> — your
                name, logo, photos and text remain yours.
              </span>
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                The <strong className="text-silver-100">website files are handed over on
                full payment</strong> at launch. Then fully yours, including moving developer.
              </span>
            </li>
          </ul>
        </article>
      </div>
      </MobileDetails>

      {/* ------------------------- Optional add-ons -------------------------- */}
      <div data-reveal className="mt-14 md:mt-16">
        <SectionLabel>OPTIONAL ADD-ONS</SectionLabel>
        <h3 className="display mt-3 text-2xl font-semibold uppercase leading-tight md:text-5xl">
          Only if you{" "}
          <span className="accent-word text-[#C6F135]">need</span> them.
        </h3>
      </div>
      <MobileDetails id="plan-addons-details" label="SHOW ADD-ONS">
      <div data-reveal className="mt-8 grid gap-5 md:grid-cols-2">
        <article className="flex min-w-0 flex-col rounded-2xl border border-[#C6F135]/50 bg-[#141613] p-7 md:p-8">
          <p className="text-[10px] font-semibold tracking-[0.28em] text-silver-500">
            AFTER LAUNCH · CANCEL ANY MONTH
          </p>
          <h4 className="display mt-3 flex flex-wrap items-baseline gap-x-3 text-3xl font-semibold uppercase leading-tight">
            Monthly Care Plan
            <span className="text-[#C6F135]">
              ₹999<span className="text-lg text-silver-500">/month</span>
            </span>
          </h4>
          <p className="mt-3 text-sm leading-relaxed text-silver-300">
            After the included 7–30 days:
          </p>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-silver-300">
            {[
              "Updates — keeping the site current and secure",
              "Backups — a safe copy, so nothing is ever lost",
              "Small fixes — text, photo and price changes, broken links",
              "Uptime check — I verify your site is live and loading",
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
                <span className="min-w-0">{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t hairline pt-4 text-sm leading-relaxed text-silver-500">
            New pages/features quoted separately. Cancel any month; the site stays yours.
          </p>
        </article>
        <article className="flex min-w-0 flex-col rounded-2xl border hairline bg-[#141613] p-7 md:p-8">
          <p className="text-[10px] font-semibold tracking-[0.28em] text-silver-500">
            CONTENT · BEFORE OR DURING THE BUILD
          </p>
          <h4 className="display mt-3 flex flex-wrap items-baseline gap-x-3 text-3xl font-semibold uppercase leading-tight">
            Copywriting
            <span className="text-[#C6F135]">from ₹2,999</span>
          </h4>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-silver-300">
            {[
              "Headline and hero text that says what you do, clearly",
              "Services and about sections in simple, correct English",
              "Based on a short conversation about your business — your facts, no invented claims",
              "You review and approve every line before launch",
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
                <span className="min-w-0">{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t hairline pt-4 text-sm leading-relaxed text-silver-500">
            Priced by page count, fixed before work starts.
          </p>
        </article>
      </div>
      </MobileDetails>

      {/* ------------------------- Not included ------------------------- */}
      <MobileDetails id="plan-exclusions-details" label="WHAT'S NOT INCLUDED">
      <div
        data-reveal
        className="mt-6 rounded-2xl border hairline bg-[#141613] p-7 md:mt-16 md:p-9"
      >
        <SectionLabel>NOT INCLUDED IN THE PRICE</SectionLabel>
        <ul className="mt-5 grid gap-x-10 sm:grid-cols-2">
          {notIncluded.map((item) => (
            <li
              key={item.label}
              className="flex items-center gap-3 border-b border-white/10 py-3.5 text-sm text-silver-300"
            >
              <item.icon className="h-4 w-4 shrink-0 text-silver-500" aria-hidden />
              <span className="min-w-0">{item.label}</span>
              <X className="ml-auto h-4 w-4 shrink-0 text-silver-500" aria-hidden />
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm leading-relaxed text-silver-300">
          Domain/hosting: usually ₹500–₹2,000/year, paid by you, in your name.
        </p>
      </div>
      </MobileDetails>

      {/* --------------------- What I don't guarantee --------------------- */}
      <MobileDetails id="plan-guarantee-details" label="WHAT I DON'T GUARANTEE">
      <div
        data-reveal
        className="mt-6 rounded-2xl border border-[#C6F135]/50 bg-[#141613] p-7 md:mt-16 md:p-9"
      >
        <div className="flex flex-wrap items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C6F135]/60 text-[#C6F135]">
            <X className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h4 className="display text-2xl font-semibold uppercase leading-tight md:text-3xl">
              No sales or customer guarantees.
            </h4>
            <p className="mt-3 max-w-3xl leading-relaxed text-silver-300">
              No guarantee of sales, customers, enquiries or Google rankings. Results also depend on your offer, pricing, traffic and follow-up. What I control: design approval before build, fixed quote, no surprise charges, support included.
            </p>
          </div>
        </div>
      </div>
      </MobileDetails>

      {/* -------------------------------- CTA -------------------------------- */}
      <div
        data-reveal
        /* scroll-mb: the fixed sticky CTA pill (outside this file) sits
           bottom-right; this keeps the WhatsApp CTA scrollable clear of it. */
        className="mt-12 flex scroll-mb-28 flex-wrap items-center gap-x-8 gap-y-5 border-t border-[#C6F135]/30 pt-8"
      >
        <p className="display min-w-0 text-2xl font-semibold uppercase leading-tight md:text-3xl">
          Stage one costs <span className="accent-word text-[#C6F135]">nothing.</span>
          <span className="block text-silver-500">
            Start with the discovery chat — usually same-day replies.
          </span>
        </p>
        <a
          data-magnetic
          href={WA}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C]"
        >
          WHATSAPP ME
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
      </div>
    </section>
  );
}
