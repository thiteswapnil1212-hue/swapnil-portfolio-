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
