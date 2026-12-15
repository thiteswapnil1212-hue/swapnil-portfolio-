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

/** Verified links only. SkillGrid repo is private -> profile link. Mauli GitHub unknown -> omitted.
    Honest-claims rule: Swapnil builds with AI coding agents — his role is idea,
    flow, design and testing. That is stated per project below, not hidden. */
export const projects: Project[] = [
  {
    id: "anvix",
    name: "ANVIX",
    oneLiner: "AI assistant that adapts to each user — different suggestions, different assistants.",
    detail: "Problem: generic assistants treat everyone the same. Built: per-user inference and generated assistants. Result: live at anvix-ai.vercel.app, 1,389 tests passing. AI-assisted build — Swapnil owned idea, flow, design and testing.",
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
    githubUrl: "https://github.com/thiteswapnil1212-hue",
    githubLabel: "GitHub profile",
    audience: "recruiter",
    image: "/projects/skillgrid.jpg",
  },
  {
    id: "mauli",
    name: "Mauli Interior",
    oneLiner: "Family furnishing business in Pune/PCMC — website, outreach and operations.",
    detail: "Problem: offline business, zero online presence. Built: premium website, Google listing, human-approved email + call outreach systems. Result: live website and Google presence for a real business; no enquiry or sales numbers claimed. AI-assisted build — Swapnil owned idea, flow, design and testing.",
    stack: ["Web", "Business", "Outreach"],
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
  { id:"codequest", name:"CodeQuest AI", oneLiner:"Gamified coding missions — deterministic, rule-based DSA practice, level by level. No LLM claim.", stack:["Next.js","Gamification","DSA"], group:"hackathon", groupLabel:"Hackathon Build", liveUrl:"https://codequest-xi-eight.vercel.app", clientRank:6 },
  { id:"skillpath", name:"SkillPath", oneLiner:"Adaptive learning portal with code arena, in-browser execution and viva.", stack:["Next.js","Code Execution","AI Mentor"], group:"hackathon", groupLabel:"Hackathon Build", liveUrl:"https://skillpath-rose.vercel.app", clientRank:7 },
  { id:"nirman", name:"Nirman Drushti", oneLiner:"Infrastructure project monitoring with planned risk analysis (in progress). Smart India Hackathon internal round.", stack:["TypeScript","Risk Analysis"], group:"hackathon", groupLabel:"Hackathon Build", githubUrl:"https://github.com/thiteswapnil1212-hue/nirman-drushti", clientRank:8 },
  { id:"stocksense", name:"StockSense AI", oneLiner:"Trader decision system in build (demo data) — planned, sized, cost-aware trades instead of tips.", stack:["Next.js","Market Data","Decision Tools"], group:"products", groupLabel:"In build · demo data", liveUrl:"https://stocksense-ai-thiteswapnil1212-hues-projects.vercel.app", clientRank:5 },
  { id:"doctor", name:"Doctor Portfolio", oneLiner:"Private freelance portfolio build for a doctor — no public result claimed.", stack:["Web","Client Work"], group:"products", groupLabel:"Client Work", note:"Private client build", clientRank:1 },
  { id:"mauli-index", name:"Mauli Interior Website", oneLiner:"Business website + outreach system for a real Pune furnishing business.", stack:["Web","Business","Outreach"], group:"products", groupLabel:"Client / Business", liveUrl:"https://mauliinterior-stores-web.vercel.app", clientRank:2 },
  { id:"visionswipe", name:"VisionSwipe AI", oneLiner:"Touch-free hand-gesture control using MediaPipe and OpenCV.", stack:["Python","MediaPipe","OpenCV"], group:"experiments", groupLabel:"Experiment", githubUrl:"https://github.com/thiteswapnil1212-hue/visionswip", clientRank:9 },
  { id:"smartcinema", name:"Smart Cinema", oneLiner:"College CEPL team project — smart cinema system. Patent application in process.", stack:["College Project","Patent application in process"], group:"experiments", groupLabel:"College · Patent application in process", note:"Team project", clientRank:10 },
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
  /** Why this stack (flagships). */
  stackWhy?: string;
  /** Status badge override; default is LIVE when liveUrl exists.
      StockSense must never read LIVE — it is in build with demo data. */
  badge?: string;
}

const AI_SOLO =
  "AI-assisted build: Swapnil owned the idea, flow, design and testing; code was produced with AI coding agents and checked against the live product.";
const AI_TEAM =
  "Team build, AI-assisted: Swapnil's part was idea, flow, design and testing alongside teammates; code was produced with AI coding agents.";

export const allProjects: CardProject[] = [
  { id:"anvix", name:"ANVIX", oneLiner:"AI assistant that adapts to each user — different suggestions, different assistants.", contribution:"Designed and directed end to end: per-user inference, generated assistants, realtime chat.", stack:["Next.js","Supabase","Multi-model AI"], group:"flagship", groupLabel:"Flagship · Live Product", image:"/projects/anvix.jpg", monogram:"AX", liveUrl:"https://anvix-ai.vercel.app", githubUrl:"https://github.com/thiteswapnil1212-hue/ANVIX-AI", clientRank:3, recruiterRank:1,
    role:"Solo builder — product, design and testing", result:"Live at anvix-ai.vercel.app · 1,389 tests passing", aiNote:AI_SOLO,
    stackWhy:"Next.js keeps UI and API routes in one codebase; Supabase provides auth, Postgres and row-level security; multi-model routing avoids locking the assistant to one AI provider." },
  { id:"skillgrid", name:"SkillGrid", oneLiner:"Placement preparation — company-wise DSA, aptitude, mock tests, duels, XP.", contribution:"Built the question banks, XP/leaderboards and mock tests; runs it live for student users.", stack:["Next.js","TypeScript","Supabase"], group:"flagship", groupLabel:"Flagship · Live Product", image:"/projects/skillgrid.jpg", monogram:"SG", liveUrl:"https://skill-grid-weld.vercel.app", githubUrl:"https://github.com/thiteswapnil1212-hue", githubLabel:"GitHub profile", clientRank:4, recruiterRank:2,
    role:"Solo builder — product, design and testing", result:"Live · 1,152 aptitude + 4,772 company-DSA questions / 90 companies · ~15 external users so far", aiNote:AI_SOLO,
    stackWhy:"TypeScript keeps question-bank and XP logic typed end to end; Supabase handles auth, database and row-level security; Next.js server routes grade submissions and award XP where the client cannot tamper with them." },
  { id:"mauli", name:"Mauli Interior", oneLiner:"Family furnishing business taken online — premium website + outreach systems.", contribution:"Website, Google presence, human-approved email/call outreach; runs the real business operations.", stack:["Web","Business","Outreach"], group:"flagship", groupLabel:"Flagship · Real Business", image:"/projects/mauli.jpg", monogram:"MI", liveUrl:"https://mauliinterior-stores-web.vercel.app", clientRank:1, recruiterRank:3,
    role:"Solo builder/operator — family business", result:"Live website + Google presence for a real Pune/PCMC business; no enquiry or sales numbers claimed", aiNote:AI_SOLO,
    stackWhy:"A fast website plus Google presence and human-approved outreach fits a local furnishing business better than a heavy e-commerce build — enquiries land on WhatsApp and calls, where the shop already works." },
  { id:"codequest", name:"CodeQuest AI", oneLiner:"Gamified coding missions — deterministic, rule-based DSA practice, level by level.", contribution:"Hackathon build: mission progression and live demo. Practice logic is deterministic/adaptive rules — no LLM is claimed behind it.", stack:["Next.js","Gamification","DSA"], group:"hackathon", groupLabel:"Hackathon Build", image:"/projects/codequest.jpg", monogram:"CQ", liveUrl:"https://codequest-xi-eight.vercel.app", clientRank:7, recruiterRank:4,
    role:"Team hackathon build", result:"Live demo deployed · rule-based progression, honestly labelled", aiNote:AI_TEAM },
  { id:"skillpath", name:"SkillPath", oneLiner:"Adaptive learning portal — code arena, in-browser execution, viva.", contribution:"Hackathon build with team: arena, Python/JS execution, viva flow.", stack:["Next.js","Code Execution","AI Mentor"], group:"hackathon", groupLabel:"Hackathon Build", image:"/projects/skillpath.jpg", monogram:"SP", liveUrl:"https://skillpath-rose.vercel.app", clientRank:8, recruiterRank:5,
    role:"Team hackathon build", result:"Live demo verified — arena, code execution and viva working", aiNote:AI_TEAM },
  { id:"nirman", name:"Nirman Drushti", oneLiner:"Infrastructure monitoring with planned risk analysis (in progress).", contribution:"Smart India Hackathon internal-round build; risk analysis is planned/in progress, not a finished risk system.", stack:["TypeScript","Risk Analysis"], group:"hackathon", groupLabel:"SIH Hackathon", monogram:"ND", githubUrl:"https://github.com/thiteswapnil1212-hue/nirman-drushti", clientRank:9, recruiterRank:6,
    role:"Team hackathon build (SIH internal round)", result:"Internal-round build on GitHub · risk analysis in progress", aiNote:AI_TEAM },
  { id:"stocksense", name:"StockSense AI", oneLiner:"Trader decision system in build — planned, sized, cost-aware trades, not tips.", contribution:"Guardrail + journal first: deterministic risk/cost engines with an audit trail.", stack:["Next.js","Market Data","Decision Tools"], group:"products", groupLabel:"In build · demo data", image:"/projects/stocksense.jpg", monogram:"SS", liveUrl:"https://stocksense-ai-thiteswapnil1212-hues-projects.vercel.app", badge:"In build · demo data", clientRank:5, recruiterRank:7,
    role:"Solo builder — product, design and testing", result:"In build · demo/sample data only — no live trading or real account data claimed", aiNote:AI_SOLO },
  { id:"doctor", name:"Doctor Portfolio", oneLiner:"Private freelance portfolio build for a doctor.", contribution:"Client work: premium portfolio design and build as a private engagement.", stack:["Web","Client Work"], group:"products", groupLabel:"Client Work", monogram:"DR", note:"Private client build", clientRank:2, recruiterRank:8,
    role:"Solo freelance build", result:"Private client build — no public link or result claimed", aiNote:AI_SOLO },
  { id:"visionswipe", name:"VisionSwipe AI", oneLiner:"Touch-free hand-gesture control with MediaPipe and OpenCV.", contribution:"Computer-vision experiment: gesture detection mapped to system control.", stack:["Python","MediaPipe","OpenCV"], group:"experiments", groupLabel:"Experiment", monogram:"VS", githubUrl:"https://github.com/thiteswapnil1212-hue/visionswip", clientRank:10, recruiterRank:9,
    role:"Solo experiment", result:"Working gesture-control experiment on GitHub", aiNote:AI_SOLO },
  { id:"smartcinema", name:"Smart Cinema", oneLiner:"College CEPL team project — smart cinema system. Patent application in process.", contribution:"Team build + patent documentation. Application returned for corrections and is awaiting guide review — no patent number claimed.", stack:["College Project","Patent application in process"], group:"experiments", groupLabel:"College · Patent application in process", monogram:"SC", note:"Team project", clientRank:11, recruiterRank:10,
    role:"Team college project (CEPL)", result:"Patent application in process — corrections pending guide review", aiNote:AI_TEAM },
];

/** Full detail shown when a card is tapped. Honest scope, no invented metrics. */
export interface ProjectDetail { problem: string; built: string; features: string[]; }
export const projectDetails: Record<string, ProjectDetail> = {
  anvix: { problem: "Generic AI assistants treat every user the same, so suggestions feel irrelevant within days.", built: "A live AI assistant that infers each user's needs from their own behaviour and proposes personalised assistants under a 'For you' surface.", features: ["Per-user inference from real chats", "Generated assistants, dismissals never re-proposed", "Realtime chat with multi-model routing", "Account deletion with type-to-confirm safety", "1,389 tests passing"] },
  skillgrid: { problem: "Students prepare for placements randomly, without company patterns or feedback loops.", built: "A placement-prep platform with company-wise DSA and aptitude banks, mock tests, duels, XP and leaderboards. Live with ~15 external users so far — early stage, retention not claimed.", features: ["1,152 aptitude + 4,772 company-DSA questions, 90 companies", "Mock tests with certificates and history", "Duels, daily question, XP and leaderboards", "Code execution with graded verdicts", "159 tests"] },
  mauli: { problem: "A real furnishing business in Pune/PCMC had zero online presence and no enquiry system.", built: "Premium business website plus Google presence and human-approved email/call outreach systems, run as real operations. No enquiry or sales numbers are claimed.", features: ["Premium website with real product photos", "Google Business presence", "Email reply-tracking and follow-up engines", "Call lists and scripts for outreach"] },
  codequest: { problem: "DSA practice feels like homework, so students quit before consistency builds.", built: "Gamified coding missions where learners solve level by level. Progression is deterministic and rule-based (adaptive practice), not an LLM — the name is the hackathon brand, the logic is honest rules.", features: ["Mission-based progression", "Deterministic/adaptive practice rules", "Live demo deployed", "Team hackathon build"] },
  skillpath: { problem: "Adaptive learning tools rarely let students actually run code and defend it.", built: "Team hackathon portal with a code arena, in-browser Python/JS execution and a viva flow.", features: ["In-browser code execution", "Arena and viva modes", "Live demo verified"] },
  nirman: { problem: "Infrastructure projects suffer from poor monitoring and late risk detection.", built: "Smart India Hackathon internal-round build for project monitoring, with planned risk analysis still in progress — not a finished risk system.", features: ["Project monitoring views", "Planned risk analysis (in progress)", "TypeScript codebase on GitHub"] },
  stocksense: { problem: "Retail traders lose money to avoidable mistakes: no plan, wrong size, hidden costs.", built: "A decision-quality system in build — every trade planned, properly sized, cost-aware and reviewed. Not tips, not prediction. The public site runs on demo/sample data.", features: ["Pre-trade guardrail: pass / resize / stop", "Deterministic risk and cost engines", "Audit trail for every decision", "In build · demo data"] },
  doctor: { problem: "A doctor needed a premium online presence that builds patient trust.", built: "Private freelance portfolio website engagement: design and build for a medical professional. Kept private — no public result claimed.", features: ["Premium portfolio design", "Mobile-first layout", "Private client engagement"] },
  visionswipe: { problem: "Touch interfaces are not always available or hygienic.", built: "Touch-free hand-gesture control using MediaPipe hand tracking and OpenCV.", features: ["Real-time gesture detection", "Gesture-to-action mapping", "Python + OpenCV pipeline"] },
  smartcinema: { problem: "Cinema operations and viewer experience have room for smart automation.", built: "College CEPL team project: a smart cinema system taken from build to patent documentation. The patent application was returned for corrections and is awaiting guide review.", features: ["Team build at DY Patil", "Patent application in process", "Corrections awaiting guide review"] },
};
