/**
 * "Ask Swapnil" knowledge base + retrieval (Lane 3, V1).
 *
 * NO external LLM API. Curated chunks sourced from public/llms-full.txt
 * and the content files (projects.ts, faqs.ts, apps.ts), retrieved
 * client-side with BM25 over title + keywords + answer text, answered
 * with the chunk's templated text + action buttons. Anything that
 * does not match confidently gets the honest fallback — never an
 * invented fact.
 *
 * Mode rule (hard): a chunk whose `modes` include "recruiter" must
 * never contain a price. Pricing chunks are client-only, so a
 * recruiter can never be quoted a package price by this bot.
 * scripts/check-content.mjs enforces the ₹ rule on this file.
 */

export type AskMode = "client" | "recruiter";

export interface AskAction {
  label: string;
  href: string;
  external?: boolean;
}

export interface AskChunk {
  id: string;
  modes: AskMode[];
  title: string;
  keywords: string;
  answer: string;
  actions: AskAction[];
}

const WA_QUOTE: AskAction = {
  label: "WhatsApp Swapnil",
  href: "https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20want%20a%20quote%20for%20a%20project.",
  external: true,
};
const WA_MOCKUP: AskAction = {
  label: "Get free mockup",
  href: "https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20want%20a%20free%20homepage%20mockup%20for%20my%20business%3A%20",
  external: true,
};
const WA_PLAIN: AskAction = {
  label: "Ask on WhatsApp",
  href: "https://wa.me/918208811046",
  external: true,
};

export const ASK_FALLBACK =
  "I don't know that yet — ask Swapnil on WhatsApp. He replies within a day.";

export const askChunks: AskChunk[] = [
  {
    id: "website-price",
    modes: ["client"],
    title: "Website price",
    keywords: "price cost charge fees rate budget website landing business page package quote how much kitne ki kitna paisa daam rate kya hai",
    answer:
      "Landing page from ₹9,999. Business website (up to 6 pages) from ₹19,999. Web app / MVP from ₹49,999. The exact quote is fixed in writing after a short scope discussion — 50% advance after design approval, 50% on launch.",
    actions: [{ label: "See pricing", href: "#services" }, WA_QUOTE],
  },
  {
    id: "chatbot-price",
    modes: ["client"],
    title: "AI chatbot service",
    keywords: "chatbot ai bot automation whatsapp bot assistant price cost service enquiry replies bana sakte ho banega ban jayega chahiye",
    answer:
      "AI chatbot & automation from ₹14,999, live in 1–2 weeks. It is trained on your business info, works on your website and WhatsApp, captures leads, and a human approves messages before they send. This chat on Swapnil's own site is the demo — a fixed-knowledge version with honest fallbacks.",
    actions: [{ label: "See pricing", href: "#services" }, WA_QUOTE],
  },
  {
    id: "timeline",
    modes: ["client"],
    title: "How long it takes",
    keywords: "timeline time long duration days weeks delivery fast deadline when ready launch kitna time lagega kitne din me banega kab ready hoga",
    answer:
      "Landing page 5–7 days. AI chatbot 1–2 weeks. Business website 2–3 weeks. Web app 4–8 weeks by scope. Your launch date is fixed at design approval, and risks are flagged early.",
    actions: [{ label: "See the plan", href: "#plan" }, WA_QUOTE],
  },
  {
    id: "free-mockup",
    modes: ["client"],
    title: "Free homepage mockup",
    keywords: "free mockup kya hai homepage design preview sample trial demo before paying kaise milega",
    answer:
      "Yes — a free homepage mockup before you pay anything. Send your business name on WhatsApp, get the mockup in 2 days, and only if you like it do we build the full site.",
    actions: [WA_MOCKUP, { label: "See pricing", href: "#services" }],
  },
  {
    id: "discount",
    modes: ["client"],
    title: "Discounts and offers",
    keywords: "discount offer hai kya kam price sasta deal offer milega kuch kam karo",
    answer:
      "No fake discount games — the quote is fixed in writing after scope discussion, so there is no inflated price to cut. The real offer is the free homepage mockup: see the design in 2 days before paying anything, then 50% advance after design approval and 50% on launch.",
    actions: [WA_MOCKUP, { label: "See pricing", href: "#services" }],
  },
  {
    id: "how-to-start",
    modes: ["client"],
    title: "How to start",
    keywords: "start begin hire process steps first next book order engage work with you kaam kaise shuru karu shuru karna hai pehle kya karu",
    answer:
      "Start with a free WhatsApp chat — no payment. You get a fixed quote, timeline and included/excluded list. Design is approved before build starts, you watch a live preview link while it is built, then launch on your own domain with 7–30 days of support by package.",
    actions: [WA_QUOTE, { label: "See the plan", href: "#plan" }],
  },
  {
    id: "payment-terms",
    modes: ["client"],
    title: "Payment and terms",
    keywords: "payment advance upi bank transfer invoice cancel refund domain hosting ownership files",
    answer:
      "50% advance after design approval, 50% on launch, by UPI or bank transfer with an invoice for every payment. Cancel before design approval and the advance is refunded in full. Domain and hosting stay in your name from day one; files are handed over on full payment.",
    actions: [{ label: "See the plan", href: "#plan" }, WA_QUOTE],
  },
  {
    id: "revisions-support",
    modes: ["client"],
    title: "Revisions and support",
    keywords: "revisions changes rounds support care plan maintenance updates copywriting content writing",
    answer:
      "2–3 design revision rounds by package, then 7–30 days of post-launch support. Optional Monthly Care Plan is ₹999/month (updates, backups, small fixes, uptime check — cancel any month). Copywriting from ₹2,999 by page count.",
    actions: [{ label: "See pricing", href: "#services" }, WA_QUOTE],
  },
  {
    id: "no-guarantee",
    modes: ["client"],
    title: "Guarantees",
    keywords: "guarantee sales customers enquiries leads google ranking seo results promise",
    answer:
      "Honest answer: no guarantee of sales, customers, enquiries or Google rankings — nobody can promise those. What you get is a fast premium site built for enquiries: WhatsApp, click-to-call and forms where visitors decide, with SEO basics done per page.",
    actions: [{ label: "See past work", href: "#cards" }, WA_QUOTE],
  },
  {
    id: "no-content",
    modes: ["client"],
    title: "No photos or content yet",
    keywords: "photos content logo text material nothing ready start without",
    answer:
      "Yes, we can start. Swapnil plans the structure, guides the copy and gives you a simple photo list. We start with what you have. Logo design and photography are not included.",
    actions: [WA_QUOTE],
  },
  {
    id: "student-exams",
    modes: ["client"],
    title: "Student and exams",
    keywords: "student college exams young experience trust reliable age",
    answer:
      "Yes — second-year B.E. (AI & DS) at DY Patil, Pimpri, and he states it openly. You deal with him directly, exam dates are shared before the project starts, and your timeline is planned around them. Scope is locked in writing before build.",
    actions: [{ label: "See past work", href: "#cards" }, WA_QUOTE],
  },
  {
    id: "services-list",
    modes: ["client"],
    title: "What Swapnil builds",
    keywords: "services build make develop offer website chatbot web app automation landing",
    answer:
      "Four builds: landing pages, business websites, AI chatbots & automation, and web apps / MVPs. Premium design, WhatsApp enquiry flow, SEO basics and launch on your domain are part of every package.",
    actions: [{ label: "See pricing", href: "#services" }, WA_QUOTE],
  },
  {
    id: "freelance-availability",
    modes: ["client"],
    title: "Availability for projects",
    keywords: "available availability free slot capacity booking take project now",
    answer:
      "Freelance projects are open now. Send your business name and what you need on WhatsApp — replies within a day. A free homepage mockup is the zero-risk first step.",
    actions: [WA_MOCKUP, WA_QUOTE],
  },
  {
    id: "past-work",
    modes: ["client", "recruiter"],
    title: "Past work and projects",
    keywords: "projects past work portfolio builds apps examples made built proof live anvix skillgrid mauli",
    answer:
      "10 builds, honestly labelled Live / Demo / Concept. Three are live: ANVIX (adaptive AI assistant), SkillGrid (placement-prep app) and the Mauli Interior business website. The rest are hackathon demos, an in-build product and concepts — tap any card for problem, build and links.",
    actions: [
      { label: "See projects", href: "#cards" },
      { label: "Get the apps", href: "/apps" },
    ],
  },
  {
    id: "apps-apk",
    modes: ["client", "recruiter"],
    title: "Apps and SkillGrid APK",
    keywords: "app apps download apk android install mobile phone skillgrid anvix store",
    answer:
      "SkillGrid downloads direct as an Android APK (1.1 MB) from the apps page — tap Download, install, done. ANVIX installs from its site. SkillPath, StockSense and CodeQuest open in the browser. No fake ratings or download counts anywhere.",
    actions: [{ label: "Open apps page", href: "/apps" }],
  },
  {
    id: "github-opensource",
    modes: ["client", "recruiter"],
    title: "GitHub and open source",
    keywords: "github open source pr pull request contributions code profile repos",
    answer:
      "GitHub: github.com/thiteswapnil1212-hue. He has 8 open-source pull requests open for review — Plane, Hoppscotch, Immich, Documenso, Excalidraw, Linkwarden, Langfuse and AFFiNE. Honest status: open, none merged yet.",
    actions: [
      { label: "GitHub profile", href: "https://github.com/thiteswapnil1212-hue", external: true },
      { label: "See projects", href: "#cards" },
    ],
  },
  {
    id: "location-remote",
    modes: ["client", "recruiter"],
    title: "Location and remote work",
    keywords: "location based pune pcmc remote india where city in person visit",
    answer:
      "Based in Pune / PCMC, India — in person locally across Pune–PCMC, remote across India.",
    actions: [WA_PLAIN],
  },
  {
    id: "contact",
    modes: ["client", "recruiter"],
    title: "Contact Swapnil",
    keywords: "contact reach email whatsapp number phone message talk call",
    answer:
      "WhatsApp +91 82088 11046 or email thiteswapnil1212@gmail.com. Replies within a day.",
    actions: [WA_PLAIN],
  },
  {
    id: "who-is-swapnil",
    modes: ["client", "recruiter"],
    title: "Who is Swapnil Thite",
    keywords: "who swapnil thite about himself background introduction",
    answer:
      "Swapnil Thite is a Pune-based freelance web developer and AI product builder, and a second-year B.E. (AI & DS) student at DY Patil Institute of Technology, Pimpri, Pune, graduating 2029. He built ANVIX, SkillGrid and the Mauli Interior website — all live. He also runs Mauli Interior, the family furnishing business.",
    actions: [{ label: "See projects", href: "#cards" }],
  },
  {
    id: "stack-how-he-builds",
    modes: ["client", "recruiter"],
    title: "Stack and how he builds",
    keywords: "stack skills technologies tools nextjs react typescript supabase python coding ai agents manual",
    answer:
      "Next.js, React, TypeScript, Tailwind CSS, Three.js, Supabase, PostgreSQL, Python and Vercel. He builds with AI coding agents and states this openly — his role is idea, flow, design, testing and live verification. Clients and teams deal with him directly.",
    actions: [{ label: "See projects", href: "#cards" }],
  },
  {
    id: "internship",
    modes: ["recruiter"],
    title: "Internship availability",
    keywords: "internship intern hiring role job opportunity part time remote join team available start",
    answer:
      "Open to remote part-time internships in AI products and web apps, available to start immediately. Second-year B.E. (AI & DS) at DY Patil, Pimpri, graduating 2029 — college hours are planned around, and the work is shipped and verified live.",
    actions: [
      { label: "View resume", href: "/Swapnil_Thite_Resume.pdf", external: true },
      WA_PLAIN,
    ],
  },
  {
    id: "cgpa-education",
    modes: ["recruiter"],
    title: "CGPA and education",
    keywords: "cgpa marks grades education college university degree dy patil graduation semester",
    answer:
      "CGPA 8.93. Second-year B.E. in Artificial Intelligence & Data Science at DY Patil Institute of Technology, Pimpri, Pune, graduating 2029.",
    actions: [{ label: "View resume", href: "/Swapnil_Thite_Resume.pdf", external: true }],
  },
  {
    id: "credentials",
    modes: ["recruiter"],
    title: "Credentials",
    keywords: "credentials certificates jpmorgan goldman deloitte anthropic hp virtual programs courses",
    answer:
      "Virtual experience programs — not employment, and labelled that way: JPMorgan Quantitative Research Job Simulation, Goldman Sachs Credit Risk, Deloitte Technology, Anthropic AI Fluency + Claude 101, and HP LIFE Data Science + AI for Beginners.",
    actions: [{ label: "See credentials", href: "#credentials" }],
  },
  {
    id: "resume",
    modes: ["recruiter"],
    title: "Resume",
    keywords: "resume cv download pdf profile linkedin",
    answer:
      "The one-page resume covers ANVIX, SkillGrid and StockSense, hackathon builds and freelance work. LinkedIn: linkedin.com/in/swapnil-thite.",
    actions: [
      { label: "View resume", href: "/Swapnil_Thite_Resume.pdf", external: true },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/swapnil-thite", external: true },
    ],
  },
];

export const askChips: Record<AskMode, string[]> = {
  client: [
    "Website price?",
    "Chatbot price?",
    "How long does it take?",
    "See past work",
    "Free mockup?",
    "How do I start?",
  ],
  recruiter: [
    "Internship availability",
    "Projects",
    "CGPA & college",
    "Credentials",
    "Resume",
  ],
};

/* ------------------------- BM25 retrieval ------------------------- */

const STOP = new Set(
  "a an the is are am i you he she it we they me my your his her its our their this that these those what when where who whom why how which can could do does did will would should shall may might to of in on at for with by from as and or but if then so than too very just please tell give show get got have has had be been being was were there here any some no not yes ok okay hi hello hey hai hain kya ki ka ke ko me mein ho hoga hogi sakte sakta sakti chahiye bata batao mujhe muze ap aap tum mera meri mere liye bhi aur ya toh to phir kab kaise kaisa kaisi karu karna karo kar de do dunga milega wala wali".split(" "),
);

/** Query-term synonyms so natural phrasing hits the curated keywords.
    Keys and values are stemmed with the same rule as the index. */
const SYNONYM_ENTRIES: Record<string, string[]> = {
  cost: ["price"],
  charge: ["price"],
  fees: ["price"],
  rates: ["price"],
  budget: ["price"],
  much: ["price"],
  hire: ["start", "contact"],
  hiring: ["internship"],
  job: ["internship"],
  cv: ["resume"],
  marks: ["cgpa"],
  grades: ["cgpa"],
  college: ["education"],
  university: ["education"],
  degree: ["education"],
  bot: ["chatbot"],
  ai: ["chatbot"],
  site: ["website"],
  webpage: ["website"],
  duration: ["timeline"],
  long: ["timeline"],
  examples: ["projects"],
  portfolio: ["projects"],
  made: ["projects"],
  android: ["apk"],
  download: ["apk"],
  number: ["contact"],
  phone: ["contact"],
  mail: ["email"],
  located: ["location"],
  city: ["location"],
  skills: ["stack"],
  technologies: ["stack"],
  certificates: ["credentials"],
  courses: ["credentials"],
  discount: ["discount"],
  offer: ["discount", "mockup"],
  kitne: ["price"],
  kitna: ["price", "timeline"],
  kitni: ["price"],
  paisa: ["price"],
  daam: ["price"],
  sasta: ["discount"],
  lagega: ["timeline"],
  din: ["timeline"],
  banega: ["chatbot", "timeline"],
  shuru: ["start"],
  kaam: ["start", "projects"],
  trial: ["mockup"],
  sample: ["mockup"],
  advance: ["payment"],
  refund: ["payment"],
  cancel: ["payment"],
  guaranteed: ["guarantee"],
  leads: ["guarantee"],
  ranking: ["guarantee"],
  available: ["availability"],
  free: ["mockup"],
};

const ABUSE = new Set(
  "fuck fucking shit bitch bastard asshole idiot stupid dumb hate kill sex porn nude scam fraud cheat liar".split(" "),
);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[₹,]/g, " ")
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOP.has(t))
    /* Light stemming, applied to index and query alike: chatbots ->
       chatbot, projects -> project. "business" -> "busines" on both
       sides, so it still matches itself. */
    .map(stem);
}

function stem(t: string): string {
  return t.length > 3 && t.endsWith("s") && !t.endsWith("ss") ? t.slice(0, -1) : t;
}

const SYNONYMS: Record<string, string[]> = Object.fromEntries(
  Object.entries(SYNONYM_ENTRIES).map(([k, v]) => [stem(k), v.map(stem)]),
);

interface IndexedChunk {
  chunk: AskChunk;
  tf: Map<string, number>;
  length: number;
}

function indexChunks(chunks: AskChunk[]): { docs: IndexedChunk[]; idf: Map<string, number>; avgLen: number } {
  const docs = chunks.map((chunk) => {
    /* Keywords and title carry the intent — weight them over prose. */
    const tokens = [
      ...tokenize(chunk.keywords),
      ...tokenize(chunk.keywords),
      ...tokenize(chunk.keywords),
      ...tokenize(chunk.title),
      ...tokenize(chunk.title),
      ...tokenize(chunk.answer),
    ];
    const tf = new Map<string, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    return { chunk, tf, length: tokens.length };
  });
  const df = new Map<string, number>();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const idf = new Map<string, number>();
  for (const [t, n] of df) idf.set(t, Math.log(1 + (docs.length - n + 0.5) / (n + 0.5)));
  const avgLen = docs.reduce((s, d) => s + d.length, 0) / Math.max(1, docs.length);
  return { docs, idf, avgLen };
}

const INDEX: Record<AskMode, ReturnType<typeof indexChunks>> = {
  client: indexChunks(askChunks.filter((c) => c.modes.includes("client"))),
  recruiter: indexChunks(askChunks.filter((c) => c.modes.includes("recruiter"))),
};

export interface AskResult {
  answer: string;
  actions: AskAction[];
  chunkId: string | null;
  score: number;
}

/**
 * Answer one question in the given mode. Low-confidence, unknown,
 * off-topic or abusive input returns the honest fallback with a
 * WhatsApp action — the bot never invents a fact.
 */
export function askSwapnil(question: string, mode: AskMode): AskResult {
  const fallback: AskResult = {
    answer: ASK_FALLBACK,
    actions: [WA_PLAIN],
    chunkId: null,
    score: 0,
  };
  const raw = tokenize(question);
  if (raw.length === 0) return fallback;
  if (raw.some((t) => ABUSE.has(t))) return fallback;

  const terms: string[] = [];
  for (const t of raw) {
    terms.push(t);
    for (const s of SYNONYMS[t] ?? []) terms.push(s);
  }
  const uniqueTerms = [...new Set(terms)];

  const { docs, idf, avgLen } = INDEX[mode];
  const k1 = 1.4;
  const b = 0.6;
  let best: IndexedChunk | null = null;
  let bestScore = 0;
  let bestMatched = 0;
  for (const doc of docs) {
    let score = 0;
    let matched = 0;
    for (const t of uniqueTerms) {
      const f = doc.tf.get(t);
      if (!f) continue;
      matched++;
      const termIdf = idf.get(t) ?? 0;
      score += termIdf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * doc.length) / avgLen)));
    }
    if (score > bestScore) {
      best = doc;
      bestScore = score;
      bestMatched = matched;
    }
  }

  /* Confidence gate: a real intent match scores well above this on
     the curated set; one stray common word (e.g. "pune" in a weather
     question) stays below it. Coverage guards long off-topic asks. */
  const coverage = bestMatched / uniqueTerms.length;
  if (!best || bestScore < 2.2 || (uniqueTerms.length >= 3 && coverage < 0.34)) {
    return { ...fallback, score: bestScore };
  }
  return {
    answer: best.chunk.answer,
    actions: best.chunk.actions,
    chunkId: best.chunk.id,
    score: bestScore,
  };
}
