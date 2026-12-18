export interface Project {
  id: string;
  name: string;
  oneLiner: string;
  detail: string;
  stack: string[];
  liveUrl: string;
  githubUrl?: string;
  githubLabel?: string;
  audience: "recruiter" | "client" | "both";
  /** Real screenshot of the live site (public/projects). */
  image: string;
}

/** Verified links only. SkillGrid GitHub is a public showcase repo (no source code).
    Project facts re-verified against GitHub READMEs 2026-12-18 (Doctor README is
    empty and Smart Cinema has no repo — those two are from build/audit records).
    Honest-claims rule: Swapnil builds with AI coding agents — his role is idea,
    flow, design and testing. That is stated per project below, not hidden. */
export const projects: Project[] = [
  {
    id: "anvix",
    name: "ANVIX",
    oneLiner: "Adaptive AI assistant — suggestions and assistants generated per user.",
    detail: "Problem: generic assistants treat everyone the same. Built: ANVIX, an adaptive AI assistant — per-user inference and generated assistants. Result: live at anvix-ai.vercel.app, 1,389 tests passing. AI-assisted build — Swapnil owned idea, flow, design and testing.",
    stack: ["Next.js", "Supabase", "Multi-model AI"],
    liveUrl: "https://anvix-ai.vercel.app",
    githubUrl: "https://github.com/thiteswapnil1212-hue/ANVIX-AI",
    githubLabel: "GitHub",
    audience: "both",
    image: "/projects/anvix.jpg",
  },
  {
    id: "skillgrid",
    name: "SkillGrid",
    oneLiner: "Placement preparation with company-wise DSA, aptitude, mock tests and duels.",
    detail: "Problem: students practise randomly. Built: 1,152 aptitude + 4,772 company-DSA questions across 90 companies, XP, leaderboards, mock tests. Result: live with ~15 external users so far — early, no retention claim. AI-assisted build — Swapnil owned idea, flow, design and testing.",
    stack: ["Next.js", "TypeScript", "Supabase"],
    liveUrl: "https://skill-grid-weld.vercel.app",
    githubUrl: "https://github.com/thiteswapnil1212-hue/skillgrid-showcase",
    githubLabel: "GitHub (showcase)",
    audience: "recruiter",
    image: "/projects/skillgrid.jpg",
  },
  {
    id: "mauli",
    name: "Mauli Interior",
    oneLiner: "Family furnishing business in Pune/PCMC — website, outreach and operations.",
    detail: "Problem: offline business, zero online presence. Built: premium website, Google listing, human-approved email + call outreach systems. Result: live website and Google presence for a real business; no enquiry or sales numbers claimed. AI-assisted build — Swapnil owned idea, flow, design and testing.",
    stack: ["Next.js", "Three.js", "WhatsApp"],
    liveUrl: "https://mauliinterior-stores-web.vercel.app",
    audience: "client",
    image: "/projects/mauli.jpg",
  },
];

export const moreProjects = [
  "Doctor Portfolio",
  "SkillPath",
  "Nirman Drushti",
  "VisionSwipe",
];

export type ProjectGroup = "hackathon" | "products" | "experiments";
export interface IndexProject {
  id: string; name: string; oneLiner: string; stack: string[];
  group: ProjectGroup; groupLabel: string;
  liveUrl?: string; githubUrl?: string; note?: string;
  /** client-first ordering weight in client mode */
  clientRank: number;
}
/** Full index — links verified HTTP 200 on 2026-12-15; unverified omitted. */
export const indexProjects: IndexProject[] = [
  { id:"codequest", name:"CodeQuest AI", oneLiner:"Gamified DSA missions, level by level. No LLM claim.", stack:["Next.js","Pyodide","Rule-based mentor"], group:"hackathon", groupLabel:"Hackathon", liveUrl:"https://codequest-xi-eight.vercel.app", note:"Demo", clientRank:6 },
  { id:"skillpath", name:"SkillPath", oneLiner:"Adaptive learning portal with code arena, in-browser execution and viva.", stack:["Next.js","Pyodide","BKT mastery"], group:"hackathon", groupLabel:"Hackathon", liveUrl:"https://skillpath-rose.vercel.app", note:"Demo", clientRank:7 },
  { id:"nirman", name:"Nirman Drushti", oneLiner:"Infrastructure project monitoring — deterministic cost/risk indicators; ML risk scoring planned. Smart India Hackathon internal round.", stack:["Next.js","FastAPI","PostgreSQL"], group:"hackathon", groupLabel:"Hackathon", githubUrl:"https://github.com/thiteswapnil1212-hue/nirman-drushti", note:"Live demo · SIH internal", clientRank:8 },
  { id:"stocksense", name:"StockSense AI", oneLiner:"Trader decision system in build — demo surfaces + live symbol search today; planned, sized, cost-aware trades, not tips.", stack:["Next.js","yahoo-finance2","Neon Postgres"], group:"products", groupLabel:"In build · demo", liveUrl:"https://stocksense-ai-thiteswapnil1212-hues-projects.vercel.app", clientRank:5 },
  { id:"doctor", name:"Doctor Portfolio", oneLiner:"Private concept portfolio for a doctor — sample content.", stack:["Next.js","TypeScript","IndexedDB"], group:"products", groupLabel:"Client Work", note:"Private · concept", clientRank:1 },
  { id:"mauli-index", name:"Mauli Interior Website", oneLiner:"Business website + outreach system for a real Pune furnishing business.", stack:["Next.js","Three.js","WhatsApp"], group:"products", groupLabel:"Client / Business", liveUrl:"https://mauliinterior-stores-web.vercel.app", clientRank:2 },
  { id:"visionswipe", name:"VisionSwipe AI", oneLiner:"Touch-free hand-gesture control using MediaPipe and OpenCV.", stack:["Python","MediaPipe","OpenCV"], group:"experiments", groupLabel:"Experiment", githubUrl:"https://github.com/thiteswapnil1212-hue/visionswip", note:"Concept — GitHub only, not live", clientRank:9 },
  { id:"smartcinema", name:"Smart Cinema", oneLiner:"College CEPL team project — seat booking, QR ticket verification, sensor-checked seats.", stack:["Arduino Uno","IR Sensors","QR Verification"], group:"experiments", groupLabel:"College · Patent spec in correction", note:"Concept — not live", clientRank:10 },
];

/* ------------------------- ALL project cards (10) -------------------------
   Mauli business + website merged into one card. Every project is a card;
   the ring above is only the flagship showcase. Links verified 200.
   Each card carries: role (solo/team), what Swapnil built (contribution),
   one true result or an honest in-build label, and the AI-assisted note. */
export interface CardProject {
  id: string; name: string; oneLiner: string; contribution: string;
  stack: string[]; group: ProjectGroup | "flagship"; groupLabel: string;
  image?: string; monogram: string;
  liveUrl?: string; githubUrl?: string; githubLabel?: string; note?: string;
  clientRank: number; recruiterRank: number;
  /** Solo or team, and Swapnil's part in it. */
  role: string;
  /** One true result/metric, or an honest in-build / no-claim label. */
  result: string;
  /** How AI coding agents were used — stated, not hidden. */
  aiNote: string;
  /** Why this stack — one honest line per card (all 10), rendered in the detail modal. */
  stackWhy: string;
  /** Feature list for the detail modal (README-sourced where a repo exists). */
  features: string[];
  /** Architecture flow nodes for the SVG diagram, top to bottom. */
  architecture: { label: string; detail: string }[];
  /** Short display host for liveUrl, shown prominently next to the live link. */
  liveLabel?: string;
  /** Honest status, explicit on every card — never inferred from liveUrl.
      Only ANVIX, SkillGrid and Mauli are Live; hackathon builds are Demo,
      StockSense is in build, Doctor/VisionSwipe/Smart Cinema are not live. */
  badge: "Live" | "Demo" | "Live demo" | "In build · demo" | "Private · concept" | "Concept";
}

const AI_SOLO =
  "AI-assisted: Swapnil led idea, flow, design and testing; code via AI agents, verified live.";
const AI_TEAM =
  "Team build, AI-assisted: Swapnil led idea, flow, design and testing with teammates; code via AI agents.";

export const allProjects: CardProject[] = [
  { id:"anvix", name:"ANVIX", oneLiner:"Adaptive AI assistant — suggestions and assistants generated per user.", contribution:"Product/design lead — inference, generated assistants, streaming chat.", stack:["Next.js","Supabase","Multi-model AI"], group:"flagship", groupLabel:"Flagship", image:"/projects/anvix.jpg", monogram:"AX", badge:"Live", liveUrl:"https://anvix-ai.vercel.app", githubUrl:"https://github.com/thiteswapnil1212-hue/ANVIX-AI", clientRank:3, recruiterRank:1,
    role:"Solo", result:"Live · 1,389 tests passing", aiNote:AI_SOLO,
    stackWhy:"Next.js for UI + API routes; Supabase for auth, Postgres, RLS; multi-model routing avoids single-provider lock-in.",
    liveLabel:"anvix-ai.vercel.app",
    features:["Fast / Smart / Deep chat modes (Gemini + Groq) with model fallbacks", "Per-user inference and generated assistants under 'For you'", "Generate workflows — describe an app, get its files, export ZIP", "Web-grounded answers with sources; RAG over your own documents", "Folders, tags, search, pin, fork and chat export", "Voice dictation, image generation, Compare (own OpenRouter key)"],
    architecture:[{label:"Chat UI (Next.js)", detail:"/chat · /generate · /assistants · /settings"}, {label:"API routes + mode routing", detail:"Fast · Smart · Deep, chosen per message"}, {label:"Gemini / Groq model chains", detail:"primary model with automatic fallback"}, {label:"Personalisation inference", detail:"labels + assistants from the user's own chats"}, {label:"Supabase Postgres + RLS", detail:"conversations, messages, assistants — own rows only"}] },
  { id:"skillgrid", name:"SkillGrid", oneLiner:"Placement prep — company-wise DSA, aptitude, mock tests, duels.", contribution:"Question banks, XP/leaderboards, mock tests; runs it live.", stack:["Next.js","TypeScript","Supabase"], group:"flagship", groupLabel:"Flagship", image:"/projects/skillgrid.jpg", monogram:"SG", badge:"Live", liveUrl:"https://skill-grid-weld.vercel.app", githubUrl:"https://github.com/thiteswapnil1212-hue/skillgrid-showcase", githubLabel:"GitHub (showcase)", clientRank:4, recruiterRank:2,
    role:"Solo", result:"Live · 1,152 aptitude + 4,772 DSA / 90 companies · ~15 external users", aiNote:AI_SOLO,
    stackWhy:"TypeScript for typed bank/XP logic; Supabase for auth, database, RLS; server routes grade and award XP where the client can't tamper.",
    liveLabel:"skill-grid-weld.vercel.app",
    features:["1,152 aptitude + 4,772 company-DSA questions, 90 companies — original pattern practice, not real past papers", "Timed company mock tests on 13 drive patterns; Silver/Gold certificates", "System Design, Learn Path, Build Projects and Mistake Book", "Placement Readiness Score — aptitude, DSA and consistency", "Duels, shared goals, peer interviews, XP and leaderboards", "AI study plan, AI mock interview and daily question"],
    architecture:[{label:"Student practises", detail:"aptitude · company DSA · mock tests · duels"}, {label:"Next.js + TypeScript app", detail:"dashboard, readiness score, daily plan"}, {label:"Server routes", detail:"grading, XP and AI calls verified server-side"}, {label:"Question banks", detail:"1,152 aptitude + 4,772 DSA / 90 companies"}, {label:"Supabase", detail:"auth · Postgres · row-level security · realtime"}] },
  { id:"mauli", name:"Mauli Interior", oneLiner:"Family furnishing business — website and outreach systems.", contribution:"Website, Google presence, human-approved outreach; runs operations.", stack:["Next.js","Three.js","WhatsApp"], group:"flagship", groupLabel:"Flagship", image:"/projects/mauli.jpg", monogram:"MI", badge:"Live", liveUrl:"https://mauliinterior-stores-web.vercel.app", githubUrl:"https://github.com/thiteswapnil1212-hue/INTERIOR-STORES-WEB", clientRank:1, recruiterRank:4,
    role:"Solo — builder/operator", result:"Live website + Google presence, Pune/PCMC; no sales numbers claimed", aiNote:AI_SOLO,
    stackWhy:"Website + Google presence, not e-commerce: enquiries land on WhatsApp and calls, where the shop already works.",
    liveLabel:"mauliinterior-stores-web.vercel.app",
    features:["Product catalog (5 made-to-measure ranges) and projects gallery, real photos", "3D Studio — design a sofa, bed, curtains or wall panel, 12 fabric swatches", "Send the design to the shop as a prefilled WhatsApp message", "Google Business presence; human-approved email/call outreach", "SEO + installable PWA; no cart or online payment — quotes on WhatsApp"],
    architecture:[{label:"Visitor browses", detail:"products · past projects · services"}, {label:"Next.js website", detail:"catalog, gallery, SEO, PWA — no backend or database"}, {label:"3D Studio (Three.js)", detail:"type, size and fabric; drag to rotate"}, {label:"WhatsApp enquiry", detail:"design summary sent as a prefilled message"}, {label:"Shop + Bhosari workshop", detail:"quote, home visit, made-to-measure fitting"}] },
  { id:"codequest", name:"CodeQuest AI", oneLiner:"Gamified DSA missions, level by level.", contribution:"Backend + execution engine — Next.js setup and missions API (team build).", stack:["Next.js","Pyodide","Rule-based mentor"], group:"hackathon", groupLabel:"Hackathon", image:"/projects/codequest.jpg", monogram:"CQ", badge:"Demo", liveUrl:"https://codequest-xi-eight.vercel.app", githubUrl:"https://github.com/thiteswapnil1212-hue/codequest-ai", clientRank:7, recruiterRank:5,
    role:"Team hackathon build", result:"Hackathon demo · rule-based progression, no LLM", aiNote:AI_TEAM,
    stackWhy:"Next.js for mission UI + progression in one app; deterministic rules decide the next level — no LLM needed.",
    liveLabel:"codequest-xi-eight.vercel.app",
    features:["23 authored Python missions — 9 Beginner, 13 Intermediate, 1 Advanced", "Monaco coding arena with per-test verdicts", "Real Python in the browser via Pyodide — no account needed to practise", "Deterministic rule-based mentor hints — no LLM is called", "Optional trusted Submit on Judge0; optional Supabase saved progress"],
    architecture:[{label:"Learner picks a mission", detail:"starter code, examples, public tests"}, {label:"Monaco arena", detail:"write Python in the browser"}, {label:"Pyodide Web Worker", detail:"Run — public tests, instant verdicts"}, {label:"Judge0 (optional)", detail:"Submit — public + hidden tests, trusted grading"}, {label:"Rule-based mentor", detail:"progressive hints that never reveal the solution"}] },
  { id:"skillpath", name:"SkillPath", oneLiner:"Adaptive learning portal — code arena, in-browser execution, viva.", contribution:"Backend + execution — arena execution and viva flow (team build).", stack:["Next.js","Pyodide","BKT mastery"], group:"hackathon", groupLabel:"Hackathon", image:"/projects/skillpath.jpg", monogram:"SP", badge:"Demo", liveUrl:"https://skillpath-rose.vercel.app", githubUrl:"https://github.com/thiteswapnil1212-hue/skillpath", clientRank:8, recruiterRank:6,
    role:"Team hackathon build", result:"Arena, execution and viva verified", aiNote:AI_TEAM,
    stackWhy:"Next.js for portal + arena; Pyodide runs Python in-browser, no judge service; BKT mastery + viva check students can explain their code.",
    liveLabel:"skillpath-rose.vercel.app",
    features:["Concept map and learning pages that show what to learn next", "Coding arena with Monaco editor and session replay", "Explanation viva revealed on Submit — defend your solution", "Bayesian Knowledge Tracing mastery drives the next mission", "Teacher workspace — assignments, Gemini question generation from notes, review queue", "Mentor is local keyword retrieval + heuristics — no LLM, no vector DB"],
    architecture:[{label:"Student / teacher", detail:"adaptive workspace, honest empty states"}, {label:"Next.js app", detail:"concept map · arena · assessments · learn"}, {label:"Arena + viva", detail:"Monaco editor, Pyodide Python, viva on Submit"}, {label:"BKT mastery model", detail:"concept estimates update from every attempt"}, {label:"Next mission", detail:"deterministic recommendation, not a black box"}] },
  { id:"nirman", name:"Nirman Drushti", oneLiner:"Infrastructure project monitoring.", contribution:"SIH internal-round build: registry, monitoring views.", stack:["Next.js","FastAPI","PostgreSQL"], group:"hackathon", groupLabel:"SIH Hackathon", monogram:"ND", githubUrl:"https://github.com/thiteswapnil1212-hue/nirman-drushti", liveUrl:"https://frontend-thiteswapnil1212-hues-projects.vercel.app", badge:"Live demo", clientRank:9, recruiterRank:7,
    role:"Team hackathon build (SIH internal round)", result:"Live demo · deterministic risk + early warnings built; ML planned", aiNote:AI_TEAM,
    stackWhy:"FastAPI + PostgreSQL serve the typed project registry; Next.js renders monitoring views. Deterministic indicators first, ML only after baselines.",
    liveLabel:"frontend-thiteswapnil1212-hues-projects.vercel.app",
    features:["Project registry with search, filtering and project details", "Historical progress and cost, with data provenance", "Deterministic cost-intelligence metrics — not ML predictions", "Transparent operational risk heuristics — not calibrated predictions", "Deterministic early warnings with REPORTED / DERIVED evidence labels", "Planned, not built: ML risk scoring and SHAP explanations"],
    architecture:[{label:"PAIMANA / OCMS reports", detail:"official infrastructure-monitoring data"}, {label:"Data pipeline", detail:"cleaning and matching of project records"}, {label:"PostgreSQL", detail:"project registry and history"}, {label:"FastAPI REST API", detail:"projects · history · intelligence · risk"}, {label:"Next.js frontend", detail:"monitoring views and cost intelligence"}] },
  { id:"stocksense", name:"StockSense AI", oneLiner:"Trader decision system in build — demo surfaces + live symbol search today.", contribution:"Solo build — demo dashboard/portfolio/workspace, live search; decision-system design (guardrail/journal in build).", stack:["Next.js","yahoo-finance2","Neon Postgres"], group:"products", groupLabel:"Product", image:"/projects/stocksense.jpg", monogram:"SS", liveUrl:"https://stocksense-ai-thiteswapnil1212-hues-projects.vercel.app", badge:"In build · demo", githubUrl:"https://github.com/thiteswapnil1212-hue/Stocksense-AI", clientRank:5, recruiterRank:3,
    role:"Solo", result:"Demo data only — no live trading claimed", aiNote:AI_SOLO,
    stackWhy:"Next.js app + API routes; yahoo-finance2 for the one live-data view; Neon Postgres + Better Auth, demo mode when unconfigured.",
    liveLabel:"stocksense-ai-thiteswapnil1212-hues-projects.vercel.app",
    features:["Live symbol search with charts and headlines — the only view that fetches live data", "Dashboard, Portfolio and Workspace clearly labelled demo/sample data", "Side-by-side stock comparison workspace (demo data)", "Optional AI analysis endpoint, disabled unless explicitly enabled", "Neon Postgres + Better Auth; labelled demo mode when unconfigured — live auth not yet tested", "Goal, in build: every trade planned, sized, cost-aware and reviewed — not tips"],
    architecture:[{label:"Trader opens the demo", detail:"live search today; guardrail/journal in build"}, {label:"Next.js app", detail:"dashboard · portfolio · workspace — demo labelled"}, {label:"API routes", detail:"search · stocks · news · trending · analysis"}, {label:"yahoo-finance2", detail:"live quotes and history for symbol search"}, {label:"Neon Postgres + Better Auth", detail:"demo mode when unconfigured — no fake accounts"}] },
  { id:"doctor", name:"Doctor Portfolio", oneLiner:"Private concept portfolio for a doctor — sample content.", contribution:"Design and build; no public link.", stack:["Next.js","TypeScript","IndexedDB"], group:"products", groupLabel:"Client Work", monogram:"DR", badge:"Private · concept", clientRank:2, recruiterRank:8,
    role:"Solo — freelance", result:"Concept only — no public result claimed", aiNote:AI_SOLO,
    stackWhy:"Lightweight, mobile-first site; no heavy backend needed.",
    features:["Treatment catalogue (4 treatments) and patient learning centre (5 guides, videos)", "Media gallery and camera-capture page, saved locally", "Browser-only admin — edit content, photos, videos and records", "Patient records kept locally in IndexedDB, never uploaded", "PWA offline list pages; Call and WhatsApp from the hero"],
    architecture:[{label:"Patient visits", detail:"home · treatments · learning centre · media"}, {label:"Next.js frontend", detail:"responsive, mobile-first, PWA offline pages"}, {label:"Sample content file", detail:"doctor, treatments, guides — replaced with real details"}, {label:"Dexie / IndexedDB", detail:"local edits, photos and records — this browser only"}, {label:"Call / WhatsApp", detail:"enquiries go straight to the clinic"}] },
  { id:"visionswipe", name:"VisionSwipe AI", oneLiner:"Touch-free hand-gesture control with MediaPipe and OpenCV.", contribution:"Gesture detection mapped to system control.", stack:["Python","MediaPipe","OpenCV"], group:"experiments", groupLabel:"Experiment", monogram:"VS", badge:"Concept", githubUrl:"https://github.com/thiteswapnil1212-hue/visionswip", clientRank:10, recruiterRank:9,
    role:"Solo experiment", result:"Working experiment on GitHub, state-machine tests in repo — not live", aiNote:AI_SOLO,
    stackWhy:"MediaPipe landmark detection + OpenCV; simple gesture-to-action mapping, no custom model training.",
    features:["Normal mode — thumbs-up like, finger-count scroll, fist cancel", "Pinch enters Share mode; finger count selects a friend", "Open palm held 0.8s confirms send; fist cancels", "TEST_MODE safety switch — actions print instead of moving the mouse", "Calibrated screen coordinates in config.py per monitor"],
    architecture:[{label:"Webcam", detail:"hand in front of the camera"}, {label:"MediaPipe HandTracker", detail:"hand landmark detection"}, {label:"GestureDetector", detail:"poses and finger counts"}, {label:"State machine", detail:"NORMAL · SHARE · CONFIRMING modes"}, {label:"PyAutoGUI controller", detail:"mouse + keyboard actions on Instagram web"}] },
  { id:"smartcinema", name:"Smart Cinema", oneLiner:"Seat booking, QR entry and sensor-checked seats — CEPL team project.", contribution:"Team member; drove the patent documentation.", stack:["Arduino Uno","IR Sensors","QR Verification"], group:"experiments", groupLabel:"College · Patent spec in correction", monogram:"SC", badge:"Concept", clientRank:11, recruiterRank:10,
    role:"Team college project (CEPL Group C12, DY Patil)", result:"Seat demonstrator built · patent spec corrected, awaiting guide review — not filed yet", aiNote:AI_TEAM,
    stackWhy:"Arduino Uno + IR sensors prove seat occupancy cheaply on a demonstrator; booking and QR verification are the software layer around it.",
    features:["Seat booking with QR ticket verification at entry", "Admin dashboard for cinema operations", "Arduino Uno IR-sensor seat demonstrator (seats B1–B4) — built", "Full embodiment designed in the patent spec — proposed, not built", "Patent-style Form 2 specification; corrected draft awaiting guide review, no application number yet"],
    architecture:[{label:"Seat booking", detail:"customer books a seat"}, {label:"QR verification", detail:"ticket checked at entry"}, {label:"IR seat sensors (B1–B4)", detail:"Arduino Uno demonstrator — built"}, {label:"Python bridge → Supabase", detail:"occupancy events stored"}, {label:"Admin dashboard", detail:"live seat/operations view"}] },
];

/** Problem/built for the tapped card; features live once, on the card. */
export interface ProjectDetail { problem: string; built: string; }
export const projectDetails: Record<string, ProjectDetail> = {
  anvix: { problem: "Generic assistants give every user the same suggestions.", built: "Live assistant that infers needs from each user's chats and proposes assistants under 'For you'." },
  skillgrid: { problem: "Students practise randomly, without company patterns or feedback.", built: "Company-wise DSA + aptitude banks, mock tests, duels, XP, leaderboards. ~15 external users so far; retention not claimed." },
  mauli: { problem: "Pune/PCMC furnishing business with no online presence or enquiry system.", built: "Website, Google presence and human-approved email/call outreach. No enquiry or sales numbers claimed." },
  codequest: { problem: "DSA practice feels like homework; students quit early.", built: "Level-by-level coding missions. Progression is deterministic rules, not an LLM — the name is the hackathon brand." },
  skillpath: { problem: "Learning tools rarely let students run code and defend it.", built: "Hackathon portal: Monaco arena, in-browser Python (Pyodide), BKT mastery, explanation viva on Submit. Mentor is keyword retrieval, not an LLM." },
  nirman: { problem: "Infrastructure projects: poor monitoring, late risk detection.", built: "SIH internal-round build on PAIMANA/OCMS data: registry, deterministic cost/risk indicators and early warnings. ML risk scoring planned, not built." },
  stocksense: { problem: "Retail traders lose money to avoidable mistakes: no plan, wrong size, hidden costs.", built: "In build toward planned, sized, cost-aware, reviewed trades — not tips. Today: labelled demo surfaces plus live symbol search." },
  doctor: { problem: "A doctor needed an online presence patients trust.", built: "Private concept portfolio with sample content — no public result claimed." },
  visionswipe: { problem: "Touch interfaces are not always available or hygienic.", built: "Touch-free hand-gesture control using MediaPipe hand tracking and OpenCV. GitHub experiment, not a live site." },
  smartcinema: { problem: "Booked seats, entry checks and actual occupancy rarely match.", built: "CEPL team system: seat booking, QR verification, admin dashboard and a built Arduino IR-sensor seat demonstrator. Patent spec in correction — not filed, not deployed." },
};
