"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Camera,
  Check,
  Clock3,
  Globe,
  GraduationCap,
  KeyRound,
  Hammer,
  LifeBuoy,
  Megaphone,
  MessageCircle,
  MessagesSquare,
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
   don't already say: package timelines, payment, terms, add-ons,
   communication, exclusions and the no-sales-guarantee. No repeats.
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
      "A short WhatsApp chat or call about your business, goal and budget. We fix the exact scope together — pages, features, and what is not included. No jargon, no payment at this stage.",
    youProvide: [
      "What your business does, who it serves, and your goal",
      "Your rough budget range (reference sites optional)",
      "Chatbot: common customer questions, prices, policies · Web app: who uses it, core features first",
    ],
    youReceive: [
      "A fixed quote for the agreed scope",
      "A realistic delivery timeline",
      "A clear list of what is and is not included",
    ],
  },
  {
    icon: PenTool,
    title: "Design approval",
    duration: "1–7 days, by package",
    happens:
      "You see the design before any building starts — layout, colours, typography, section order — and we adjust it until it looks right. The build begins only after your approval.",
    youProvide: [
      "Logo (or just the name), real photos, services/prices, contact, hours, Maps/social links — or tell me what is missing",
      "Honest feedback on the draft, then your approval to build",
    ],
    youReceive: [
      "A design draft you can open and review",
      "Changes to the draft until it is approved",
      "A confirmed launch date for the approved scope",
    ],
  },
  {
    icon: Hammer,
    title: "Build with live preview",
    duration: "The main build window",
    happens:
      "The approved design is built for real — mobile responsive, fast loading, WhatsApp and enquiry flows wired in — with a live preview link from the start, so you watch it take shape.",
    youProvide: [
      "Final text, prices and contact details",
      "Domain / hosting access, if you already have them",
      "Feedback on the preview as it grows",
    ],
    youReceive: [
      "A live preview link, updated as work progresses",
      "A working build — not screenshots of one",
    ],
  },
  {
    icon: RefreshCcw,
    title: "Revisions",
    duration: "1–5 days, by feedback speed",
    happens:
      "Your included rounds (2–3, by package): text, photos, spacing, colours, section order. One consolidated list per round keeps it fast. Anything beyond scope is quoted first and built only if you approve the price.",
    youProvide: [
      "One clear feedback list per round",
      "Replacement photos or corrected text",
      "Final approval of the preview",
    ],
    youReceive: [
      "The updated preview after every round",
      "A launch-ready version, checked on mobile and desktop",
    ],
  },
  {
    icon: Rocket,
    title: "Launch + handover",
    duration: "Launch day",
    happens:
      "Your site or tool goes live on your domain, and we test the enquiry flow together — WhatsApp buttons, forms, links — so the first real customer never hits a broken button.",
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
      "After launch you are not left alone with it: during your support period, fixes and small text or photo changes are included. Bigger changes are quoted first, then built.",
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

const packageTimelines: {
  name: string;
  price: string;
  total: string;
  revisions: string;
  support: string;
  bar: string;
  recommended?: boolean;
}[] = [
  {
    name: "Landing Page",
    price: "₹9,999",
    total: "5–7 days",
    revisions: "2 revision rounds",
    support: "7 days support",
    bar: "18%",
  },
  {
    name: "AI Chatbot & Automation",
    price: "₹14,999",
    total: "1–2 weeks",
    revisions: "2 revision rounds",
    support: "14 days support",
    bar: "36%",
  },
  {
    name: "Business Website",
    price: "₹19,999",
    total: "2–3 weeks",
    revisions: "3 revision rounds",
    support: "14 days support",
    bar: "56%",
    recommended: true,
  },
  {
    name: "Web App / MVP",
    price: "₹49,999",
    total: "4–8 weeks",
    revisions: "2 rounds, within scope",
    support: "30 days support",
    bar: "100%",
  },
];

const paymentMilestones = [
  {
    icon: Wallet,
    title: "50% to start the build",
    body: "Due only when the build stage begins — after you have seen and approved the design. It books your slot in my schedule.",
  },
  {
    icon: Rocket,
    title: "50% balance on launch",
    body: "Due when your site or tool is live on your domain and tested with you. Never before launch, never in surprise instalments.",
  },
  {
    icon: ReceiptText,
    title: "Invoice for every payment",
    body: "UPI or bank transfer, invoiced each time. Domain and hosting are paid directly by you, in your name — exact amount told before you spend.",
  },
];

const communication = [
  {
    icon: MessagesSquare,
    title: "WhatsApp + live preview",
    body: "One WhatsApp thread for the whole project, an update at every stage change, and a preview link you can open on your own phone any time — feedback on the real thing, never chasing for status.",
  },
  {
    icon: Clock3,
    title: "Honest response times",
    body: "Replies usually come the same day, not instantly at 2 AM. Urgent launch or support issues are prioritised, and if a date is ever at risk you hear it from me first.",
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
    <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.3em] text-silver-300">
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

export function ClientPlan() {
  /* Active spine: the lime fill, glowing tip and current/completed stage
     states follow a reading line at 55% of the viewport height as the
     reader scrolls through the 6 stages. The fill is written straight to
     the DOM (no re-render per scroll frame); React state changes only
     when the current stage changes. Scrolling back up reverses it. */
  const [activeStage, setActiveStage] = useState(-1);
  const activeStageRef = useRef(-1);
  const listRef = useRef<HTMLOListElement | null>(null);
  const trackRef = useRef<HTMLSpanElement | null>(null);
  const fillRef = useRef<HTMLSpanElement | null>(null);
  const tipRef = useRef<HTMLSpanElement | null>(null);
  const stageRefs = useRef<(HTMLLIElement | null)[]>([]);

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

  return (
    <section
      id="plan"
      className="relative overflow-hidden px-5 py-16 md:px-14 md:py-24"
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
        <SectionLabel>THE DETAILED PLAN / CLIENT</SectionLabel>
        <h2
          data-words
          className="display mt-4 max-w-4xl text-5xl font-semibold uppercase leading-[0.95] md:text-7xl"
        >
          Exactly how your project <span className="accent-word text-[#C6F135]">runs.</span>
        </h2>
        <p className="mt-5 max-w-2xl leading-relaxed text-silver-300">
          Six stages, start to support — what happens, what you provide, what
          you receive. This is the whole process, in the open; the blocks
          after it cover only price, terms and add-ons.
        </p>
      </div>

      {/* ------------- Student / exam honesty — stated up front ------------- */}
      <div
        data-reveal
        className="mt-10 rounded-2xl border border-[#C6F135]/50 bg-[#141613] p-7 md:p-9"
      >
        <div className="flex flex-wrap items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C6F135]/60 text-[#C6F135]">
            <GraduationCap className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="display text-2xl font-semibold uppercase leading-tight md:text-3xl">
              First, the honest part: I am a{" "}
              <span className="accent-word text-[#C6F135]">student.</span>
            </h3>
            <div className="mt-3 grid max-w-4xl gap-3 leading-relaxed text-silver-300 md:grid-cols-3 md:gap-6">
              <p>
                Second-year B.E. (AI &amp; DS) at DY Patil, Pune — not an agency.
                You deal with me directly; who designs your site builds it.
              </p>
              <p>
                Exams are on my calendar, planned around openly: if one falls
                near your project, you know the dates before we start and the
                timeline is set around them — never discovered mid-build.
              </p>
              <p>
                So I take small, well-defined scopes. You never pay in full
                upfront, and the work is committed on both sides.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------- 6-stage timeline ------------------------- */}
      <ol ref={listRef} className="relative mt-12">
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
            className="relative min-w-0 pb-6 pl-[72px] last:pb-0 md:pl-28"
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
              className={`plan-stage-card min-w-0 rounded-2xl border bg-[#141613] p-6 md:p-8 ${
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
            </article>
          </li>
          );
        })}
      </ol>

      {/* ----------------------- Package timeline cards ---------------------- */}
      <div data-reveal className="mt-14 md:mt-16">
        <SectionLabel>TIMELINE BY PACKAGE</SectionLabel>
        <h3 className="display mt-3 text-3xl font-semibold uppercase leading-tight md:text-5xl">
          How long each <span className="accent-word text-[#C6F135]">build</span> takes.
        </h3>
        <p className="mt-4 max-w-2xl leading-relaxed text-silver-300">
          Typical discovery-to-launch time. If feedback or content is delayed,
          the launch date shifts — and you are told the new date upfront.
        </p>
      </div>
      <div
        data-reveal
        className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        {packageTimelines.map((pkg, i) => (
          <article
            key={pkg.name}
            className={`group relative flex min-w-0 flex-col rounded-2xl border p-7 transition ${
              pkg.recommended
                ? "border-2 border-[#C6F135] bg-[#C6F135]/[0.07] shadow-[0_24px_60px_rgba(198,241,53,0.18)] ring-1 ring-[#C6F135]/50"
                : "hairline bg-[#141613] hover:border-[#C6F135]/60"
            }`}
          >
            {pkg.recommended && (
              <span className="absolute -top-4 left-6 inline-flex items-center gap-1.5 rounded-full border border-[#C6F135] bg-[#0B0C0A] px-4 py-1.5 text-[11px] font-bold tracking-[0.22em] text-[#C6F135] shadow-[0_12px_30px_rgba(0,0,0,0.55)]">
                <Check className="h-4 w-4" aria-hidden /> RECOMMENDED
              </span>
            )}
            <p className="text-[10px] font-semibold tracking-[0.28em] text-silver-500">
              <span className="text-[#C6F135]">0{i + 1}</span> · FROM{" "}
              <span className="text-[#C6F135]">₹</span>
              <span data-countup={pkg.price.replace("₹", "")}>{pkg.price.replace("₹", "")}</span>
            </p>
            <h4 className="display mt-3 text-2xl font-semibold uppercase leading-tight">
              {pkg.name}
            </h4>
            <p className="display mt-5 text-4xl font-semibold leading-none text-[#C6F135]">
              {pkg.total}
            </p>
            <span
              aria-hidden
              className="mt-4 block h-1 overflow-hidden rounded-full bg-white/10"
            >
              <span
                className="block h-full rounded-full bg-gradient-to-r from-[#C6F135]/60 via-[#C6F135] to-[#D8FF5C]"
                style={{ width: pkg.bar }}
              />
            </span>
            <ul className="mt-5 space-y-2 border-t hairline pt-5 text-sm text-silver-300">
              <li className="flex gap-2">
                <RefreshCcw
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]"
                  aria-hidden
                />
                {pkg.revisions}
              </li>
              <li className="flex gap-2">
                <LifeBuoy
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]"
                  aria-hidden
                />
                {pkg.support}
              </li>
            </ul>
          </article>
        ))}
      </div>

      {/* ------------------------ Payment milestones ------------------------ */}
      <div data-reveal className="mt-14 md:mt-16">
        <SectionLabel>PAYMENT MILESTONES</SectionLabel>
        <h3 className="display mt-3 text-3xl font-semibold uppercase leading-tight md:text-5xl">
          Half to start. Half on <span className="accent-word text-[#C6F135]">launch.</span>
        </h3>
      </div>
      <div
        data-reveal
        className="mt-8 grid gap-px overflow-hidden rounded-2xl border hairline bg-white/10 md:grid-cols-3"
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

      {/* ------------------- Cancellation & ownership terms ------------------ */}
      <div data-reveal className="mt-14 md:mt-16">
        <SectionLabel>CANCELLATION &amp; OWNERSHIP</SectionLabel>
        <h3 className="display mt-3 text-3xl font-semibold uppercase leading-tight md:text-5xl">
          Clear terms, before you{" "}
          <span className="accent-word text-[#C6F135]">pay.</span>
        </h3>
      </div>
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
                <strong className="text-silver-100">Before design approval:</strong> cancel
                any time, nothing owed. The advance is only due once you have approved
                the design — if it was already paid, it is refunded in full.
              </span>
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                <strong className="text-silver-100">After design approval:</strong> the 50%
                advance covers your booked build slot and the design work already done
                for your project, so it is not refundable from this point.
              </span>
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                <strong className="text-silver-100">During the build:</strong> you can stop
                the project at any stage. The advance covers the work completed up to
                that point, and no balance is charged for work that was not done.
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
                name</strong>, paid directly by you — they are yours from day one, not
                held by me.
              </span>
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                Your <strong className="text-silver-100">content is yours</strong> — your
                business name, logo, photos and text remain your property at all times.
              </span>
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" aria-hidden />
              <span>
                The <strong className="text-silver-100">website files are handed over on
                full payment</strong> at launch. After that, the site is fully yours —
                including moving it to another developer later, if you ever want to.
              </span>
            </li>
          </ul>
        </article>
      </div>

      {/* ------------------------- Optional add-ons -------------------------- */}
      <div data-reveal className="mt-14 md:mt-16">
        <SectionLabel>OPTIONAL ADD-ONS</SectionLabel>
        <h3 className="display mt-3 text-3xl font-semibold uppercase leading-tight md:text-5xl">
          Only if you{" "}
          <span className="accent-word text-[#C6F135]">need</span> them.
        </h3>
      </div>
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
            Your included support period covers the first 7–30 days. After that, this
            keeps the site looked after without you having to think about it:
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
            New pages or features are not part of the care plan — those are quoted first,
            as always. No lock-in: stop any month and the site stays yours.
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
          <p className="mt-3 text-sm leading-relaxed text-silver-300">
            Most businesses know their work well but freeze at a blank page. If that is
            you, I write the words as well as building the site:
          </p>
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
            Final price depends on the number of pages and is fixed before work starts.
            Already have your content? Then you do not need this at all.
          </p>
        </article>
      </div>

      {/* -------------------------- Communication --------------------------- */}
      <div data-reveal className="mt-14 md:mt-16">
        <SectionLabel>COMMUNICATION</SectionLabel>
        <h3 className="display mt-3 text-3xl font-semibold uppercase leading-tight md:text-5xl">
          You always know where it <span className="accent-word text-[#C6F135]">stands.</span>
        </h3>
      </div>
      <div
        data-reveal
        className="mt-8 grid gap-px overflow-hidden rounded-2xl border hairline bg-white/10 md:grid-cols-2"
      >
        {communication.map((item) => (
          <article key={item.title} className="min-w-0 bg-[#141613] p-7 md:p-8">
            <item.icon className="h-6 w-6 text-[#C6F135]" aria-hidden />
            <h4 className="display mt-4 text-2xl font-semibold uppercase leading-tight">
              {item.title}
            </h4>
            <p className="mt-3 text-sm leading-relaxed text-silver-300">
              {item.body}
            </p>
          </article>
        ))}
      </div>

      {/* ------------------------- Not included ------------------------- */}
      <div
        data-reveal
        className="mt-14 rounded-2xl md:mt-16 border hairline bg-[#141613] p-7 md:p-9"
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
          Domain and hosting usually run ₹500–₹2,000 per year, paid directly by
          you so they stay in your name.
        </p>
      </div>

      {/* --------------------- What I don't guarantee --------------------- */}
      <div
        data-reveal
        className="mt-14 rounded-2xl md:mt-16 border border-[#C6F135]/50 bg-[#141613] p-7 md:p-9"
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
              I do not guarantee sales, customers, enquiries or Google rankings —
              be careful with anyone who does. A website is the shopfront;
              results also depend on your offer, pricing, traffic and follow-up
              speed. What I control is stated above: design approval before
              build, fixed quote, no surprise charges, support included.
            </p>
          </div>
        </div>
      </div>

      {/* -------------------------------- CTA -------------------------------- */}
      <div
        data-reveal
        className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5 border-t border-[#C6F135]/30 pt-8"
      >
        <p className="display min-w-0 text-2xl font-semibold uppercase leading-tight md:text-3xl">
          Stage one costs <span className="accent-word text-[#C6F135]">nothing.</span>
          <span className="block text-silver-500">
            Start with the discovery chat.
          </span>
        </p>
        <a
          data-magnetic
          href={WA}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C]"
        >
          WHATSAPP — START STAGE 01
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
      </div>
    </section>
  );
}
