"use client";

import { Activity, CalendarCheck, Lock, ScanLine } from "lucide-react";

/**
 * Designed concept-preview mocks for projects with no real screenshot.
 * Honest by construction: every mock carries a visible CONCEPT PREVIEW
 * chip and is drawn UI (CSS/SVG), never a fake screenshot. Silver on
 * charcoal with electric-lime accents over a blueprint grid; cqw units so
 * the same mock fills the card (16/10) and the detail sheet (16/9).
 * Motion is dash-flow / pulse only, behind motion-safe: so reduced
 * motion gets a fully static mock. (beam-flow keyframes live in
 * globals.css; if they ever go away the dashes simply sit still.)
 */

const DASH_FLOW = "motion-safe:animate-[beam-flow_0.9s_linear_infinite]";

function ConceptChip() {
  // Bottom-CENTRE, shrunk: card/ring overlays own the bottom corners
  // (number badge bottom-left, FEATURED bottom-right), so the honesty
  // chip sits between them on the reserved scrim strip, never under
  // or over either badge, and never on mock text.
  return (
    <span className="absolute bottom-2 left-1/2 z-30 inline-flex max-w-[calc(100%-9rem)] -translate-x-1/2 items-center gap-1.5 truncate whitespace-nowrap rounded-full border border-dashed border-[#C6F135]/70 bg-[#0B0C0A]/90 px-2 py-0.5 font-semibold tracking-[0.14em] text-[#C6F135] shadow-[0_10px_24px_rgba(0,0,0,0.5)] [font-size:max(6px,1.8cqw)]">
      <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6F135] motion-safe:animate-pulse" />
      <span className="min-w-0 truncate">CONCEPT PREVIEW</span>
    </span>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="truncate whitespace-nowrap font-semibold tracking-[0.22em] text-silver-500 [font-size:max(6px,1.9cqw)]">{children}</p>
  );
}

function StatusChip({ label, filled = false }: { label: string; filled?: boolean }) {
  return (
    <span
      className={`inline-flex min-w-0 max-w-full items-center gap-1 truncate whitespace-nowrap rounded-full px-[1.8cqw] py-[0.7cqw] font-semibold tracking-[0.1em] [font-size:max(6px,1.85cqw)] ${
        filled ? "bg-[#C6F135] text-[#0B0C0A]" : "border hairline text-silver-300"
      }`}
    >
      <span className="min-w-0 truncate">{label}</span>
    </span>
  );
}

/* ---------------------------------- Nirman --------------------------------- */

function NirmanPreview() {
  const nav = ["Overview", "Projects", "Risk Map", "Reports"];
  const kpis = [
    { label: "PORTFOLIO", value: "ON TRACK", w: "78%" },
    { label: "SCHEDULE", value: "STEADY", w: "64%" },
    { label: "RISK LEVEL", value: "MODERATE", w: "46%" },
  ];
  const rows = [
    { name: "Bridge package", status: "ON TRACK", w: "78%" },
    { name: "Road corridor", status: "WATCH", w: "54%" },
    { name: "Water network", status: "ON TRACK", w: "88%" },
  ];
  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <aside className="flex w-[23%] shrink-0 flex-col gap-[1.7cqw] border-r hairline bg-black/35 p-[2.6cqw]">
        <div>
          <span className="grid aspect-square w-[max(20px,6cqw)] place-items-center rounded-lg bg-[#C6F135] font-bold tracking-tight text-[#0B0C0A] [font-size:max(8px,2.7cqw)]">
            ND
          </span>
          <p className="mt-[1.6cqw] truncate font-semibold leading-tight tracking-[0.1em] [font-size:max(6px,2.1cqw)]">
            NIRMAN
            <span className="block font-medium text-silver-500">DRUSHTI</span>
          </p>
        </div>
        <nav className="flex flex-col gap-[1.2cqw]" aria-hidden>
          {nav.map((item, i) => (
            <span
              key={item}
              className={`flex min-w-0 items-center gap-[1.4cqw] truncate whitespace-nowrap rounded-md px-[1.8cqw] py-[1.3cqw] tracking-[0.04em] [font-size:max(6px,2cqw)] ${
                i === 0 ? "bg-[#C6F135] font-semibold text-[#0B0C0A]" : "text-silver-500"
              }`}
            >
              <span aria-hidden className={`h-1 w-1 shrink-0 rounded-full ${i === 0 ? "bg-[#0B0C0A]" : "bg-silver-500"}`} />
              <span className="min-w-0 truncate">{item}</span>
            </span>
          ))}
        </nav>
        <div className="mt-auto">
          <p className="flex min-w-0 items-center gap-1.5 truncate whitespace-nowrap font-semibold tracking-[0.12em] text-silver-300 [font-size:max(6px,1.8cqw)]">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135] motion-safe:animate-pulse" />
            <span className="min-w-0 truncate">MONITORING</span>
          </p>
          <span aria-hidden className="mt-[1.4cqw] block h-[0.9cqw] min-h-[3px] overflow-hidden rounded-full bg-white/10">
            <span className="block h-full w-2/3 rounded-full bg-[#C6F135]" />
          </span>
        </div>
      </aside>

      {/* Main dashboard */}
      <div className="flex min-w-0 flex-1 flex-col gap-[1.4cqw] p-[2.4cqw]">
        <div className="flex items-start justify-between gap-[2cqw]">
          <div className="min-w-0">
            <Eyebrow>PROJECT HEALTH</Eyebrow>
            <p className="mt-[0.6cqw] truncate font-semibold leading-none [font-size:max(10px,3cqw)]">
              Infrastructure overview
            </p>
          </div>
          <span className="inline-flex min-w-0 shrink items-center gap-1.5 truncate whitespace-nowrap rounded-full border hairline px-[2cqw] py-[0.9cqw] font-semibold tracking-[0.1em] text-silver-300 [font-size:max(6px,1.85cqw)]">
            <Activity aria-hidden className="h-[max(9px,2.8cqw)] w-[max(9px,2.8cqw)] text-[#C6F135]" /> <span className="min-w-0 truncate">LIVE SYNC</span>
          </span>
        </div>

        <div className="grid grid-cols-3 gap-[2cqw]">
          {kpis.map((k) => (
            <div key={k.label} className="min-w-0 rounded-lg border hairline bg-white/[0.03] p-[1.6cqw]">
              <p className="truncate whitespace-nowrap tracking-[0.12em] text-silver-500 [font-size:max(6px,1.75cqw)]">{k.label}</p>
              <p className="mt-[0.7cqw] truncate whitespace-nowrap font-semibold leading-none [font-size:max(7px,2.6cqw)]">{k.value}</p>
              <span aria-hidden className="mt-[1.4cqw] block h-[0.8cqw] min-h-[3px] overflow-hidden rounded-full bg-white/10">
                <span className="block h-full rounded-full bg-[#C6F135]" style={{ width: k.w }} />
              </span>
            </div>
          ))}
        </div>

        {/* Progress chart */}
        <div className="relative min-h-0 flex-1 rounded-lg border hairline bg-black/25 px-[2.6cqw] py-[2cqw]">
          <div className="flex items-center justify-between">
            <p className="min-w-0 truncate whitespace-nowrap font-semibold tracking-[0.14em] text-silver-500 [font-size:max(6px,1.8cqw)]">PROGRESS TREND</p>
            <p className="min-w-0 truncate whitespace-nowrap tracking-[0.1em] text-silver-500 [font-size:max(6px,1.7cqw)]">- - RISK THRESHOLD</p>
          </div>
          <svg viewBox="0 0 300 104" preserveAspectRatio="none" className="mt-[1cqw] h-[calc(100%-max(14px,4.5cqw))] w-full" aria-hidden>
            {[26, 52, 78].map((y) => (
              <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="rgba(220,222,228,0.09)" strokeWidth="1" />
            ))}
            <path d="M0,88 L48,74 L96,80 L144,54 L192,60 L240,34 L300,22 L300,104 L0,104 Z" fill="rgba(198,241,53,0.08)" />
            <line x1="0" x2="300" y1="40" y2="40" stroke="#8a8d94" strokeWidth="1.4" strokeDasharray="5 5" className={DASH_FLOW} />
            <polyline
              points="0,88 48,74 96,80 144,54 192,60 240,34 300,22"
              fill="none"
              stroke="#C6F135"
              strokeWidth="2.6"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <circle cx="300" cy="22" r="4.5" fill="#D8FF5C" className="motion-safe:animate-pulse" />
          </svg>
        </div>

        {/* Risk gauge + project rows */}
        <div className="grid grid-cols-[auto_1fr] items-stretch gap-[2cqw]">
          <div className="flex w-[max(54px,13.5cqw)] flex-col items-center justify-center rounded-lg border hairline bg-white/[0.03] px-[1.3cqw] py-[1.2cqw]">
            <svg viewBox="0 0 100 56" className="w-full" aria-hidden>
              <path d="M8,52 A44,44 0 0 1 92,52" fill="none" stroke="rgba(220,222,228,0.14)" strokeWidth="8" strokeLinecap="round" />
              <path
                d="M8,52 A44,44 0 0 1 92,52"
                fill="none"
                stroke="#C6F135"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray="138"
                strokeDashoffset="62"
              />
              <line x1="50" y1="52" x2="66" y2="28" stroke="#c9cbd1" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="50" cy="52" r="4" fill="#f4f4f5" />
            </svg>
            <p className="mt-[0.6cqw] max-w-full truncate whitespace-nowrap text-center font-semibold tracking-[0.1em] text-silver-500 [font-size:max(6px,1.7cqw)]">
              RISK · <span className="text-[#C6F135]">MODERATE</span>
            </p>
          </div>
          <ul className="flex flex-col justify-between gap-[1cqw] rounded-lg border hairline bg-white/[0.03] p-[1.7cqw]">
            {rows.map((r) => (
              <li key={r.name} className="flex items-center gap-[2cqw]">
                <span className="w-[34%] shrink-0 truncate font-medium text-silver-300 [font-size:max(7px,2.3cqw)]">{r.name}</span>
                <span aria-hidden className="h-[0.9cqw] min-h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
                  <span className="block h-full rounded-full bg-[#C6F135]/80" style={{ width: r.w }} />
                </span>
                <StatusChip label={r.status} filled={r.status === "WATCH"} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- VisionSwipe ------------------------------- */

const FINGERS: [number, number][][] = [
  [[96, 132], [80, 120], [66, 104], [56, 86]], // thumb
  [[94, 108], [88, 82], [84, 58], [82, 36]], // index
  [[108, 104], [108, 76], [108, 50], [108, 28]], // middle
  [[122, 106], [128, 80], [132, 56], [134, 38]], // ring
  [[134, 112], [144, 90], [150, 70], [154, 54]], // pinky
];
const WRIST: [number, number] = [110, 150];

function VisionSwipePreview() {
  const palm = [FINGERS[0][0], FINGERS[1][0], FINGERS[2][0], FINGERS[3][0], FINGERS[4][0]];
  return (
    <div className="relative h-full p-[4cqw]">
      {/* Camera frame corners */}
      <span aria-hidden className="absolute left-[3cqw] top-[3cqw] h-[7cqw] w-[7cqw] border-l-2 border-t-2 border-[#C6F135]/70" />
      <span aria-hidden className="absolute right-[3cqw] top-[3cqw] h-[7cqw] w-[7cqw] border-r-2 border-t-2 border-[#C6F135]/70" />
      <span aria-hidden className="absolute bottom-[2cqw] left-[3cqw] h-[7cqw] w-[7cqw] border-b-2 border-l-2 border-[#C6F135]/70" />
      <span aria-hidden className="absolute bottom-[2cqw] right-[3cqw] h-[7cqw] w-[7cqw] border-b-2 border-r-2 border-[#C6F135]/70" />

      <div className="relative z-10 flex items-center justify-between px-[4cqw]">
        <p className="flex min-w-0 items-center gap-1.5 truncate whitespace-nowrap font-semibold tracking-[0.16em] text-silver-300 [font-size:max(6px,2cqw)]">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135] motion-safe:animate-pulse" />
          <span className="min-w-0 truncate">CAMERA FEED</span>
        </p>
        <StatusChip label="MEDIAPIPE · 21 LANDMARKS" />
      </div>

      {/* Tracking readout */}
      <div className="absolute left-[6cqw] top-[32%] z-10 rounded-lg border hairline bg-black/40 p-[2.2cqw]">
        <p className="flex min-w-0 items-center gap-1.5 truncate whitespace-nowrap font-semibold tracking-[0.12em] text-silver-300 [font-size:max(6px,1.8cqw)]">
          <ScanLine aria-hidden className="h-[max(9px,2.8cqw)] w-[max(9px,2.8cqw)] text-[#C6F135]" /> <span className="min-w-0 truncate">HAND 01</span>
        </p>
        <p className="mt-[0.8cqw] truncate whitespace-nowrap tracking-[0.12em] text-silver-500 [font-size:max(6px,1.7cqw)]">TRACKING</p>
        <span aria-hidden className="mt-[1.2cqw] block h-[0.8cqw] min-h-[3px] w-[max(36px,10cqw)] overflow-hidden rounded-full bg-white/10">
          <span className="block h-full w-[86%] rounded-full bg-[#C6F135]" />
        </span>
      </div>

      {/* Hand skeleton */}
      <svg
        viewBox="0 0 220 170"
        className="absolute left-1/2 top-[54%] h-[84%] -translate-x-1/2 -translate-y-1/2"
        aria-hidden
      >
        <circle cx="110" cy="88" r="74" fill="none" stroke="rgba(198,241,53,0.4)" strokeWidth="1.4" strokeDasharray="4 6" className={DASH_FLOW} />
        <line x1="18" x2="202" y1="88" y2="88" stroke="rgba(220,222,228,0.16)" strokeWidth="1" strokeDasharray="3 6" className={DASH_FLOW} />
        {/* Palm + wrist links */}
        <polyline points={palm.map((p) => p.join(",")).join(" ")} fill="none" stroke="#8a8d94" strokeWidth="1.8" strokeLinejoin="round" />
        <line x1={WRIST[0]} y1={WRIST[1]} x2={palm[0][0]} y2={palm[0][1]} stroke="#8a8d94" strokeWidth="1.8" />
        <line x1={WRIST[0]} y1={WRIST[1]} x2={palm[4][0]} y2={palm[4][1]} stroke="#8a8d94" strokeWidth="1.8" />
        {/* Fingers */}
        {FINGERS.map((finger, i) => (
          <g key={i}>
            <polyline
              points={finger.map((p) => p.join(",")).join(" ")}
              fill="none"
              stroke="#c9cbd1"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {finger.map(([x, y], j) => (
              <circle
                key={j}
                cx={x}
                cy={y}
                r={j === finger.length - 1 ? 3.6 : 3}
                fill={j === finger.length - 1 ? "#C6F135" : "#0B0C0A"}
                stroke={j === finger.length - 1 ? "#D8FF5C" : "#f4f4f5"}
                strokeWidth="1.5"
                className={j === finger.length - 1 && i === 1 ? "motion-safe:animate-pulse" : undefined}
              />
            ))}
          </g>
        ))}
        <circle cx={WRIST[0]} cy={WRIST[1]} r="3.6" fill="#0B0C0A" stroke="#C6F135" strokeWidth="1.5" />
      </svg>

      {/* Gesture chips */}
      <div className="absolute inset-x-0 bottom-[2.5cqw] z-10 flex items-center justify-center gap-[1.8cqw]">
        <StatusChip label="SWIPE →" filled />
        <StatusChip label="OPEN PALM" />
        <StatusChip label="PINCH" />
      </div>
    </div>
  );
}

/* ---------------------------------- Doctor --------------------------------- */

function DoctorPreview() {
  return (
    <div className="h-full px-[3cqw] py-[1.1cqw]">
      <div className="flex h-full flex-col overflow-hidden rounded-xl border hairline bg-[#141613]/95 shadow-[0_24px_50px_rgba(0,0,0,0.55)]">
        {/* Browser chrome */}
        <div className="flex items-center gap-[2cqw] border-b hairline bg-white/[0.04] px-[3cqw] py-[1.3cqw]">
          <span aria-hidden className="flex gap-[1.2cqw]">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-[max(6px,1.9cqw)] w-[max(6px,1.9cqw)] rounded-full bg-white/25" />
            ))}
          </span>
          <span className="mx-auto flex w-[56%] min-w-0 items-center justify-center gap-1.5 truncate whitespace-nowrap rounded-full bg-black/55 px-[2.5cqw] py-[0.9cqw] tracking-[0.04em] text-silver-500 [font-size:max(6px,1.9cqw)]">
            <Lock aria-hidden className="h-[max(8px,2.4cqw)] w-[max(8px,2.4cqw)] shrink-0" />
            <span className="min-w-0 truncate">doctor-portfolio website</span>
          </span>
          <span aria-hidden className="w-[max(18px,6cqw)]" />
        </div>

        {/* Site nav */}
        <div className="flex items-center justify-between gap-[2cqw] px-[4cqw] py-[1.1cqw]">
          <div className="flex items-center gap-[2cqw]">
            <span className="grid aspect-square w-[max(20px,6cqw)] place-items-center rounded-full border border-[#C6F135]/70 font-bold text-[#C6F135] [font-size:max(8px,2.6cqw)]">
              DR
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate whitespace-nowrap font-semibold tracking-[0.08em] [font-size:max(6px,2.1cqw)]">DOCTOR PORTFOLIO</span>
              <span className="block truncate whitespace-nowrap tracking-[0.08em] text-silver-500 [font-size:max(6px,1.75cqw)]">CLINIC WEBSITE</span>
            </span>
          </div>
          <div className="flex items-center gap-[2.6cqw]">
            {["ABOUT", "SERVICES", "CONTACT"].map((l) => (
              <span key={l} className="hidden truncate whitespace-nowrap font-medium tracking-[0.1em] text-silver-500 @min-[480px]:block [font-size:max(6px,1.9cqw)]">
                {l}
              </span>
            ))}
            <span className="min-w-0 truncate whitespace-nowrap rounded-full bg-[#C6F135] px-[2.6cqw] py-[1.1cqw] font-semibold tracking-[0.08em] text-[#0B0C0A] [font-size:max(6px,1.9cqw)]">
              BOOK VISIT
            </span>
          </div>
        </div>

        {/* Hero */}
        <div className="grid min-h-0 flex-1 grid-cols-[1.12fr_0.88fr] items-center gap-[3.5cqw] px-[4cqw] pb-[1.4cqw]">
          <div>
            <p className="flex min-w-0 items-center gap-2 truncate whitespace-nowrap font-semibold tracking-[0.2em] text-silver-500 [font-size:max(6px,1.9cqw)]">
              <span aria-hidden className="h-px w-[max(14px,4cqw)] bg-[#C6F135]" /> <span className="min-w-0 truncate">TRUSTED CARE</span>
            </p>
            <p className="mt-[1.1cqw] font-semibold leading-[1.04] tracking-tight [font-size:max(14px,4.7cqw)]">
              Your health,
              <span className="block text-[#C6F135]">in expert hands.</span>
            </p>
            <p className="mt-[1.2cqw] max-w-[92%] leading-snug text-silver-500 [font-size:max(8px,2.3cqw)]">
              A calm, premium website that turns visitors into booked appointments.
            </p>
            <div className="mt-[1.5cqw] flex flex-wrap gap-[1.4cqw]">
              <span className="max-w-full truncate whitespace-nowrap rounded-full bg-[#C6F135] px-[2.6cqw] py-[1.1cqw] font-semibold tracking-[0.06em] text-[#0B0C0A] [font-size:max(6px,2cqw)]">
                BOOK APPOINTMENT
              </span>
              <span className="max-w-full truncate whitespace-nowrap rounded-full border hairline px-[2.6cqw] py-[1.1cqw] font-semibold tracking-[0.06em] text-silver-300 [font-size:max(6px,2cqw)]">
                VIEW SERVICES
              </span>
            </div>
          </div>

          {/* Portrait placeholder + appointment card */}
          <div className="relative h-full min-h-0">
            <div className="absolute inset-0 overflow-hidden rounded-xl border hairline bg-[radial-gradient(ellipse_75%_80%_at_50%_32%,#26282d_0%,#0a0a0b_78%)]">
              <svg viewBox="0 0 160 160" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 h-[92%] w-full" aria-hidden>
                <circle cx="80" cy="62" r="46" fill="none" stroke="rgba(220,222,228,0.3)" strokeWidth="1.4" strokeDasharray="4 6" className={DASH_FLOW} />
                <circle cx="80" cy="56" r="21" fill="rgba(244,244,245,0.13)" stroke="rgba(244,244,245,0.55)" strokeWidth="1.6" />
                <path d="M28,160 C34,116 56,102 80,102 C104,102 126,116 132,160 Z" fill="rgba(244,244,245,0.1)" stroke="rgba(244,244,245,0.55)" strokeWidth="1.6" />
              </svg>
            </div>
            <div className="absolute bottom-[3.5cqw] left-[-7cqw] w-[86%] rounded-lg border hairline bg-[#151619] p-[2.4cqw] shadow-[0_18px_36px_rgba(0,0,0,0.6)]">
              <p className="flex min-w-0 items-center gap-1.5 truncate whitespace-nowrap font-semibold tracking-[0.1em] [font-size:max(6px,2cqw)]">
                <CalendarCheck aria-hidden className="h-[max(10px,3.2cqw)] w-[max(10px,3.2cqw)] text-[#C6F135]" /> <span className="min-w-0 truncate">BOOK A VISIT</span>
              </p>
              <div className="mt-[1.8cqw] flex gap-[1.4cqw]">
                {["10:30", "12:00", "4:30"].map((t, i) => (
                  <span
                    key={t}
                    className={`rounded-full px-[2cqw] py-[0.8cqw] font-semibold [font-size:max(7px,2.2cqw)] ${
                      i === 0 ? "bg-[#C6F135] text-[#0B0C0A]" : "border hairline text-silver-300"
                    }`}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- Smart Cinema ------------------------------ */

const BOOKED = new Set(["A3", "A9", "B5", "B6", "B10", "C2", "C11", "D4", "D9", "E6", "E7"]);
const SELECTED = new Set(["C6", "C7"]);

function SmartCinemaPreview() {
  const rowLetters = ["A", "B", "C", "D", "E"];
  return (
    <div className="flex h-full flex-col px-[5cqw] pt-[2.2cqw]">
      <div className="flex items-start justify-between gap-[2cqw]">
        <div className="min-w-0">
          <Eyebrow>SMART CINEMA</Eyebrow>
          <p className="mt-[0.8cqw] truncate font-semibold leading-none [font-size:max(10px,3.5cqw)]">Pick your seats</p>
        </div>
        <StatusChip label="HALL VIEW" />
      </div>

      {/* Screen arc */}
      <svg viewBox="0 0 400 38" preserveAspectRatio="none" className="mt-[1.4cqw] h-[max(14px,4.6cqw)] w-full" aria-hidden>
        <path d="M16,32 Q200,-16 384,32" fill="none" stroke="rgba(198,241,53,0.18)" strokeWidth="10" strokeLinecap="round" />
        <path d="M16,32 Q200,-16 384,32" fill="none" stroke="#C6F135" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <p className="truncate whitespace-nowrap text-center font-semibold tracking-[0.4em] text-silver-500 [font-size:max(6px,1.9cqw)]">SCREEN</p>

      {/* Seat map */}
      <div className="mt-[1.6cqw] flex flex-col items-center gap-[1.1cqw]" aria-hidden>
        {rowLetters.map((row) => (
          <div key={row} className="flex items-center gap-[1.4cqw]">
            <span className="w-[3cqw] text-center font-semibold text-silver-500 [font-size:max(7px,2.1cqw)]">{row}</span>
            {Array.from({ length: 12 }, (_, i) => {
              const seat = `${row}${i + 1}`;
              const state = SELECTED.has(seat)
                ? "border-[#C6F135] bg-[#C6F135]"
                : BOOKED.has(seat)
                  ? "border-transparent bg-white/20"
                  : "border-white/30 bg-white/[0.04]";
              return (
                <span key={seat} className="flex items-center gap-[1.4cqw]">
                  {i === 6 && <span className="w-[2.6cqw]" />}
                  <span
                    className={`block h-[max(8px,2.9cqw)] w-[max(10px,4.2cqw)] rounded-b-[0.7cqw] rounded-t-[1.4cqw] border ${state} ${
                      SELECTED.has(seat) ? "motion-safe:animate-pulse" : ""
                    }`}
                  />
                </span>
              );
            })}
            <span className="w-[3cqw]" />
          </div>
        ))}
      </div>

      {/* Legend + showtimes */}
      <div className="mt-auto flex flex-wrap items-center gap-x-[3cqw] gap-y-[1.6cqw] pb-[2.5cqw]">
        <div className="flex min-w-0 flex-wrap items-center gap-x-[2.4cqw] gap-y-1 tracking-[0.08em] text-silver-500 [font-size:max(6px,1.75cqw)]">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-2 w-2.5 rounded-t bg-white/10 ring-1 ring-white/35" /> AVAILABLE
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-2 w-2.5 rounded-t bg-[#C6F135]" /> SELECTED
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-2 w-2.5 rounded-t bg-white/25" /> BOOKED
          </span>
        </div>
        <div className="ml-auto flex items-center gap-[1.6cqw]">
          {["1:30 PM", "4:45 PM", "7:30 PM"].map((t, i) => (
            <StatusChip key={t} label={t} filled={i === 1} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- Export ---------------------------------- */

const PREVIEWS: Record<string, () => React.ReactElement> = {
  nirman: NirmanPreview,
  visionswipe: VisionSwipePreview,
  doctor: DoctorPreview,
  smartcinema: SmartCinemaPreview,
};

export function ProjectPreview({
  id,
  name,
  decorative = false,
}: {
  id: string;
  name: string;
  /** True inside the card button, where the card label already names it. */
  decorative?: boolean;
}) {
  const Mock = PREVIEWS[id];
  return (
    <div
      data-preview-mock={id}
      {...(decorative
        ? { "aria-hidden": true }
        : { role: "img" as const, "aria-label": `${name} concept preview illustration — not a screenshot` })}
      className="@container relative h-full w-full select-none overflow-hidden bg-[radial-gradient(ellipse_75%_85%_at_50%_38%,#1e2218_0%,#0B0C0A_78%)] text-silver-100"
    >
      {/* Blueprint grid layer (masked on its own so content stays crisp) */}
      <span
        aria-hidden
        className="absolute inset-0 [mask-image:radial-gradient(ellipse_95%_90%_at_50%_45%,black_35%,transparent_82%)]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(198,241,53,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(198,241,53,0.05) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      />
      {/* Badge safe zones: the card/ring/detail overlays that sit ON
          this preview (group + LIVE badges top corners, number /
          FEATURED bottom corners, hover problem→result strip along
          the bottom) are ~22px tall at a ~12px offset, so mock text
          is kept out of the top ~34-46px and bottom ~34-42px bands
          entirely — badges land on the gradient scrims below, never
          on screenshot/mock text (Nirman sidebar + LIVE SYNC header,
          Doctor browser chrome + nav). */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[clamp(42px,11.5cqw,56px)] bg-gradient-to-b from-[#0B0C0A]/90 via-[#0B0C0A]/45 to-transparent"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[clamp(42px,8cqw,52px)] bg-gradient-to-t from-[#0B0C0A]/90 via-[#0B0C0A]/45 to-transparent"
      />
      <div className="absolute inset-0 pb-[clamp(30px,5.5cqw,38px)] pt-[clamp(34px,8cqw,40px)]">
        {Mock ? (
          <Mock />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="display metallic-text font-semibold tracking-tight [font-size:max(28px,12cqw)]">
              {name.slice(0, 2).toUpperCase()}
            </span>
          </div>
        )}
      </div>
      <ConceptChip />
    </div>
  );
}

export default ProjectPreview;
