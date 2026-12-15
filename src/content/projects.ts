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

/** Verified links only. SkillGrid repo is private -> profile link. Mauli GitHub unknown -> omitted. */
export const projects: Project[] = [
  {
    id: "anvix",
    name: "ANVIX",
    oneLiner: "AI assistant that adapts to each user — different suggestions, different assistants.",
    detail: "Problem: generic assistants treat everyone the same. Built: per-user inference, generated assistants, real-time chat. Result: live product, iterated in public commits.",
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
    detail: "Problem: students practise randomly. Built: company-pattern question banks, XP, leaderboards, mock tests. Result: live app with active users.",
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
    detail: "Problem: offline business, zero online presence. Built: premium website, Google listing, email + call outreach systems. Result: a real business running on the systems built for it.",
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
  { id:"codequest", name:"CodeQuest AI", oneLiner:"Gamified coding missions — learn DSA by solving, level by level.", stack:["Next.js","Gamification","DSA"], group:"hackathon", groupLabel:"Hackathon Build", liveUrl:"https://codequest-xi-eight.vercel.app", clientRank:6 },
  { id:"skillpath", name:"SkillPath", oneLiner:"Adaptive learning portal with code arena, in-browser execution and viva.", stack:["Next.js","Code Execution","AI Mentor"], group:"hackathon", groupLabel:"Hackathon Build", liveUrl:"https://skillpath-rose.vercel.app", clientRank:7 },
  { id:"nirman", name:"Nirman Drushti", oneLiner:"Infrastructure intelligence for clearer project monitoring and predictive risk analysis. Smart India Hackathon internal round.", stack:["TypeScript","Risk Analysis"], group:"hackathon", groupLabel:"Hackathon Build", githubUrl:"https://github.com/thiteswapnil1212-hue/nirman-drushti", clientRank:8 },
  { id:"stocksense", name:"StockSense AI", oneLiner:"Trader decision system in build — planned, sized, cost-aware trades instead of tips.", stack:["Next.js","Market Data","Decision Tools"], group:"products", groupLabel:"Product · In Build", liveUrl:"https://stocksense-ai-thiteswapnil1212-hues-projects.vercel.app", clientRank:5 },
  { id:"doctor", name:"Doctor Portfolio", oneLiner:"Freelance client website for a doctor — premium portfolio build.", stack:["Web","Client Work"], group:"products", groupLabel:"Client Work", note:"Private client build", clientRank:1 },
  { id:"mauli-index", name:"Mauli Interior Website", oneLiner:"Business website + outreach system for a real Pune furnishing business.", stack:["Web","Business","Outreach"], group:"products", groupLabel:"Client / Business", liveUrl:"https://mauliinterior-stores-web.vercel.app", clientRank:2 },
  { id:"visionswipe", name:"VisionSwipe AI", oneLiner:"Touch-free hand-gesture control using MediaPipe and OpenCV.", stack:["Python","MediaPipe","OpenCV"], group:"experiments", groupLabel:"Experiment", githubUrl:"https://github.com/thiteswapnil1212-hue/visionswip", clientRank:9 },
  { id:"smartcinema", name:"Smart Cinema", oneLiner:"College CEPL project — smart cinema system, patent filed with team.", stack:["College Project","Patent Filed"], group:"experiments", groupLabel:"College · Patent Filed", note:"Team project", clientRank:10 },
];

/* ------------------------- ALL project cards (10) -------------------------
   Mauli business + website merged into one card. Every project is a card;
   the ring above is only the flagship showcase. Links verified 200. */
export interface CardProject {
  id: string; name: string; oneLiner: string; contribution: string;
  stack: string[]; group: ProjectGroup | "flagship"; groupLabel: string;
  image?: string; monogram: string;
  liveUrl?: string; githubUrl?: string; githubLabel?: string; note?: string;
  clientRank: number; recruiterRank: number;
}
export const allProjects: CardProject[] = [
  { id:"anvix", name:"ANVIX", oneLiner:"AI assistant that adapts to each user — different suggestions, different assistants.", contribution:"Designed + built end to end: per-user inference, generated assistants, realtime chat.", stack:["Next.js","Supabase","Multi-model AI"], group:"flagship", groupLabel:"Flagship · Live Product", image:"/projects/anvix.jpg", monogram:"AX", liveUrl:"https://anvix-ai.vercel.app", githubUrl:"https://github.com/thiteswapnil1212-hue/ANVIX-AI", clientRank:3, recruiterRank:1 },
  { id:"skillgrid", name:"SkillGrid", oneLiner:"Placement preparation — company-wise DSA, aptitude, mock tests, duels, XP.", contribution:"Built question banks, XP/leaderboards, mock tests; live with active student users.", stack:["Next.js","TypeScript","Supabase"], group:"flagship", groupLabel:"Flagship · Live Product", image:"/projects/skillgrid.jpg", monogram:"SG", liveUrl:"https://skill-grid-weld.vercel.app", githubUrl:"https://github.com/thiteswapnil1212-hue", githubLabel:"GitHub profile", clientRank:4, recruiterRank:2 },
  { id:"mauli", name:"Mauli Interior", oneLiner:"Family furnishing business taken online — premium website + outreach systems.", contribution:"Website, Google presence, email/call outreach; runs the real business operations.", stack:["Web","Business","Outreach"], group:"flagship", groupLabel:"Flagship · Real Business", image:"/projects/mauli.jpg", monogram:"MI", liveUrl:"https://mauliinterior-stores-web.vercel.app", clientRank:1, recruiterRank:3 },
  { id:"codequest", name:"CodeQuest AI", oneLiner:"Gamified coding missions — learn DSA by solving, level by level.", contribution:"Hackathon build: mission engine, progression, live demo.", stack:["Next.js","Gamification","DSA"], group:"hackathon", groupLabel:"Hackathon Build", image:"/projects/codequest.jpg", monogram:"CQ", liveUrl:"https://codequest-xi-eight.vercel.app", clientRank:7, recruiterRank:4 },
  { id:"skillpath", name:"SkillPath", oneLiner:"Adaptive learning portal — code arena, in-browser execution, viva.", contribution:"Hackathon build with team: arena, Python/JS execution, viva flow.", stack:["Next.js","Code Execution","AI Mentor"], group:"hackathon", groupLabel:"Hackathon Build", image:"/projects/skillpath.jpg", monogram:"SP", liveUrl:"https://skillpath-rose.vercel.app", clientRank:8, recruiterRank:5 },
  { id:"nirman", name:"Nirman Drushti", oneLiner:"Infrastructure intelligence — project monitoring + predictive risk analysis.", contribution:"Smart India Hackathon internal round build.", stack:["TypeScript","Risk Analysis"], group:"hackathon", groupLabel:"SIH Hackathon", monogram:"ND", githubUrl:"https://github.com/thiteswapnil1212-hue/nirman-drushti", clientRank:9, recruiterRank:6 },
  { id:"stocksense", name:"StockSense AI", oneLiner:"Trader decision system in build — planned, sized, cost-aware trades, not tips.", contribution:"Guardrail + journal first: deterministic risk/cost engines, audit trail.", stack:["Next.js","Market Data","Decision Tools"], group:"products", groupLabel:"Product · In Build", image:"/projects/stocksense.jpg", monogram:"SS", liveUrl:"https://stocksense-ai-thiteswapnil1212-hues-projects.vercel.app", clientRank:5, recruiterRank:7 },
  { id:"doctor", name:"Doctor Portfolio", oneLiner:"Freelance client website for a doctor — premium portfolio build.", contribution:"Client work: design + build delivered as a private engagement.", stack:["Web","Client Work"], group:"products", groupLabel:"Client Work", monogram:"DR", note:"Private client build", clientRank:2, recruiterRank:8 },
  { id:"visionswipe", name:"VisionSwipe AI", oneLiner:"Touch-free hand-gesture control with MediaPipe and OpenCV.", contribution:"Computer-vision experiment: gesture detection to system control.", stack:["Python","MediaPipe","OpenCV"], group:"experiments", groupLabel:"Experiment", monogram:"VS", githubUrl:"https://github.com/thiteswapnil1212-hue/visionswip", clientRank:10, recruiterRank:9 },
  { id:"smartcinema", name:"Smart Cinema", oneLiner:"College CEPL project — smart cinema system, patent filed with team.", contribution:"Team build + patent documentation; guide-reviewed.", stack:["College Project","Patent Filed"], group:"experiments", groupLabel:"College · Patent Filed", monogram:"SC", note:"Team project", clientRank:11, recruiterRank:10 },
];

/** Full detail shown when a card is tapped. Honest scope, no invented metrics. */
export interface ProjectDetail { problem: string; built: string; features: string[]; }
export const projectDetails: Record<string, ProjectDetail> = {
  anvix: { problem: "Generic AI assistants treat every user the same, so suggestions feel irrelevant within days.", built: "A live AI assistant that infers each user's needs from their own behaviour and proposes personalised assistants under a 'For you' surface.", features: ["Per-user inference from real chats", "Generated assistants, dismissals never re-proposed", "Realtime chat with multi-model routing", "Account deletion with type-to-confirm safety"] },
  skillgrid: { problem: "Students prepare for placements randomly, without company patterns or feedback loops.", built: "A placement-prep platform with company-wise DSA and aptitude banks, mock tests, duels, XP and leaderboards.", features: ["1,152 aptitude + 4,772 company-DSA questions, 90 companies", "Mock tests with certificates and history", "Duels, daily question, XP and leaderboards", "Code execution with graded verdicts"] },
  mauli: { problem: "A real furnishing business in Pune/PCMC had zero online presence and no enquiry system.", built: "Premium business website plus Google presence and human-approved email/call outreach systems, run as real operations.", features: ["Premium website with real product photos", "Google Business presence", "Email reply-tracking and follow-up engines", "Call lists and scripts for outreach"] },
  codequest: { problem: "DSA practice feels like homework, so students quit before consistency builds.", built: "Gamified coding missions where learners solve level by level and progress visibly.", features: ["Mission-based progression", "Live demo deployed", "Hackathon build"] },
  skillpath: { problem: "Adaptive learning tools rarely let students actually run code and defend it.", built: "Team hackathon portal with a code arena, in-browser Python/JS execution and a viva flow.", features: ["In-browser code execution", "Arena and viva modes", "Live demo verified"] },
  nirman: { problem: "Infrastructure projects suffer from poor monitoring and late risk detection.", built: "Smart India Hackathon internal-round build for project monitoring and predictive risk analysis.", features: ["Project monitoring views", "Predictive risk analysis", "TypeScript codebase on GitHub"] },
  stocksense: { problem: "Retail traders lose money to avoidable mistakes: no plan, wrong size, hidden costs.", built: "A decision-quality system in build — every trade planned, properly sized, cost-aware and reviewed. Not tips, not prediction.", features: ["Pre-trade guardrail: pass / resize / stop", "Deterministic risk and cost engines", "Audit trail for every decision"] },
  doctor: { problem: "A doctor needed a premium online presence that builds patient trust.", built: "Private freelance portfolio website engagement: design and build for a medical professional.", features: ["Premium portfolio design", "Mobile-first layout", "Private client engagement"] },
  visionswipe: { problem: "Touch interfaces are not always available or hygienic.", built: "Touch-free hand-gesture control using MediaPipe hand tracking and OpenCV.", features: ["Real-time gesture detection", "Gesture-to-action mapping", "Python + OpenCV pipeline"] },
  smartcinema: { problem: "Cinema operations and viewer experience have room for smart automation.", built: "College CEPL team project: a smart cinema system taken from build to patent documentation.", features: ["Team build at DY Patil", "Patent filed with team", "Guide-reviewed documentation"] },
};
