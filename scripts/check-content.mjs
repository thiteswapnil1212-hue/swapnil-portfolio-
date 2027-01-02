#!/usr/bin/env node
/**
 * Content checks (Lane E) — no dependencies, plain Node.
 * Guards the things that have actually drifted before:
 *  - FAQ single-source sync (visible FAQ + FAQPage JSON-LD share faqs.ts)
 *  - project counts (3 flagships + 8 index = 10 unique, Mauli counted once)
 *  - every live/GitHub link is a well-formed https URL
 *  - flagship images exist in public/
 *  - FAQ pricing still matches the published packages
 * Run: npm test
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");

let failures = 0;
const check = (ok, label) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}`);
  if (!ok) failures++;
};

/* --- FAQ sync --- */
const faqsSrc = read("src/content/faqs.ts");
const faqEntries = [...faqsSrc.matchAll(/\["([^"]+)",\s*"((?:[^"\\]|\\.)*)"\]/g)];
check(faqEntries.length >= 5, `faqs: ${faqEntries.length} entries (>= 5)`);
const questions = faqEntries.map((m) => m[1]);
check(new Set(questions).size === questions.length, "faqs: questions unique");
check(
  faqEntries.every((m) => m[1].trim().length > 0 && m[2].trim().length > 20),
  "faqs: every answer non-trivial",
);
for (const consumer of ["src/components/Experiences.tsx", "src/components/PersonJsonLd.tsx"]) {
  check(
    read(consumer).includes('from "@/content/faqs"'),
    `faqs sync: ${consumer} imports the shared source`,
  );
}
for (const price of ["₹9,999", "₹19,999", "₹14,999", "₹49,999"]) {
  check(faqsSrc.includes(price), `faqs pricing mentions ${price}`);
}

/* --- Projects --- */
const projectsSrc = read("src/content/projects.ts");
const flagshipBlock = projectsSrc.split("export const moreProjects")[0];
const indexBlock = (projectsSrc.split("export const indexProjects")[1] ?? "").split(
  "export interface CardProject",
)[0];
const allBlock = (projectsSrc.split("export const allProjects")[1] ?? "").split(
  "export interface ProjectDetail",
)[0];
const allIds = [...allBlock.matchAll(/\bid:\s*"([^"]+)"/g)].map((m) => m[1]);
check(allIds.length === 10, `projects: ${allIds.length} card projects (= 10 claimed)`);
check(new Set(allIds).size === allIds.length, "projects: card ids unique");
const flagshipIds = [...flagshipBlock.matchAll(/\bid:\s*"([^"]+)"/g)].map((m) => m[1]);
const indexIds = [...indexBlock.matchAll(/\bid:\s*"([^"]+)"/g)].map((m) => m[1]);
check(flagshipIds.length === 3, `projects: ${flagshipIds.length} flagships (= 3)`);
check(indexIds.length === 8, `projects: ${indexIds.length} index entries (= 8)`);
// Mauli appears as flagship "mauli" and index "mauli-index" — same build.
const uniqueBuilds = new Set([...flagshipIds, ...indexIds].map((id) => id.replace(/-index$/, "")));
check(uniqueBuilds.size === 10, `projects: ${uniqueBuilds.size} unique builds (= 10 claimed)`);
check(
  new Set([...flagshipIds, ...indexIds]).size === flagshipIds.length + indexIds.length,
  "projects: ids unique",
);

/* --- Links --- */
const urls = [...projectsSrc.matchAll(/(?:liveUrl|githubUrl)\s*:\s*"([^"]+)"/g)].map((m) => m[1]);
check(urls.length >= 8, `links: ${urls.length} live/GitHub URLs found`);
for (const url of urls) {
  let ok = false;
  try {
    ok = new URL(url).protocol === "https:";
  } catch {
    ok = false;
  }
  check(ok, `links: https URL ${url}`);
}

/* --- Flagship images on disk --- */
const images = [...flagshipBlock.matchAll(/\bimage:\s*"([^"]+)"/g)].map((m) => m[1]);
check(images.length === flagshipIds.length, "images: one per flagship");
for (const img of images) {
  check(existsSync(join(root, "public", img)), `images: public${img} exists`);
}

/* --- Lane 2: proof + free mockup (true proof only) --- */
const proofSrc = read("src/components/ProofMockup.tsx");
check(
  proofSrc.includes(
    "https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20want%20a%20free%20homepage%20mockup%20for%20my%20business%3A%20",
  ),
  "proof: free-mockup WhatsApp link prefilled + encoded",
);
check(
  !/★|⭐|\b\d(\.\d)?\s*\/\s*5\b|testimonial|reviews?\b.*\b\d/i.test(
    proofSrc.replace(/\/\*[\s\S]*?\*\//g, ""),
  ),
  "proof: no fake ratings/testimonials in rendered copy",
);
check(
  proofSrc.includes("1 PR merged · 15 in review"),
  "proof: open-source 1 PR merged · 15 in review",
);

/* --- Lane 3: Ask Swapnil knowledge base --- */
const askSrc = read("src/content/ask.ts");
check(
  askSrc.includes("That one's for Swapnil directly — ask him on WhatsApp"),
  "ask: WhatsApp fallback present",
);
check(askSrc.includes("8.93"), "ask: CGPA 8.93 present");
// Hard mode rule: any chunk visible to recruiters must carry no price.
const chunkBlocks = askSrc
  .split(/\n  \{\n/)
  .slice(1)
  .map((b) => b.split(/\n  \},\n/)[0]);
const recruiterChunks = chunkBlocks.filter((b) => /modes: \[[^\]]*"recruiter"/.test(b));
check(recruiterChunks.length >= 5, `ask: ${recruiterChunks.length} recruiter-visible chunks`);
for (const block of recruiterChunks) {
  const id = block.match(/id: "([^"]+)"/)?.[1] ?? "?";
  check(!block.includes("₹"), `ask: recruiter chunk "${id}" has no price`);
}
check(
  read("src/app/page.tsx").includes('dynamic(() => import("@/components/AskSwapnil")'),
  "ask: chat lazy-loaded via dynamic import",
);

/* --- 2026-12-24 fixes: Hinglish ask, always-visible launcher, llms links --- */
for (const phrase of [
  "discount offer",
  "kitne ki",
  "bana sakte ho",
  "kitna time lagega",
  "free mockup kya hai",
  "kaam kaise shuru",
]) {
  check(askSrc.includes(phrase), `ask hinglish: "${phrase}" covered`);
}
const askWidgetSrc = read("src/components/AskSwapnil.tsx");
check(
  !askWidgetSrc.includes("standDown") && !askWidgetSrc.includes("buttonHidden"),
  "ask launcher: no stand-down hiding (always visible after intro)",
);
for (const f of ["public/llms.txt", "public/llms-full.txt"]) {
  const txt = read(f);
  check(txt.includes("https://swapnil-thite.vercel.app/apps"), `${f}: /apps link present`);
  check(txt.includes("https://swapnil-thite.vercel.app/recruiter"), `${f}: /recruiter link present`);
}


/* --- P0 recruiter lane 2026-12-24 --- */
const expSrc = read("src/components/Experiences.tsx");
const pageSrc = read("src/app/page.tsx");
check(expSrc.includes("RecruiterProofStrip") && expSrc.includes("PR MERGED") && expSrc.includes("15 <span"), "p0: recruiter proof strip 1 PR merged · 15 in review");
check(!expSrc.includes("SEE CREDENTIALS"), "p0: hero credentials CTA replaced");
check(pageSrc.includes("<RecruiterProofStrip />"), "p0: proof strip mounted recruiter");
check(!pageSrc.includes("<RecruiterTimeline />") && !pageSrc.includes("<Direction />"), "p0: track record + current focus cut from recruiter");
check(!expSrc.includes("function RecruiterTimeline") && !read("src/components/Sections.tsx").includes("function Direction"), "useless: dead timeline + direction code removed, not just unmounted");
check(!read("src/components/Sections.tsx").includes("backendEvidence") && !read("src/components/Sections.tsx").includes("data-backend-evidence"), "useless: backend slim flow only, duplicate evidence boxes gone");
check(!read("src/components/Effects.tsx").includes("fx-return") && !read("src/components/Effects.tsx").includes("fx-dir"), "useless: backend return lane + direction anim removed");
check(read("src/components/Sections.tsx").includes("data-orbit-center-label") && !read("src/components/Sections.tsx").includes("data-orbit-center-logo"), "toolbox: centre shows name only, no duplicate logo");
check(read("src/components/Sections.tsx").includes("#2a2d2a") && read("src/components/Sections.tsx").includes("isSelected"), "toolbox: dark discs, lime ring on selected node only");
check(proofSrc.includes("1 PR merged") && askSrc.includes("1 PR merged") && askSrc.includes("15 in review"), "p0: PR tally 1 merged · 15 review consistent client + chat");
check(read("src/components/Sections.tsx").includes("CredentialRow"), "p0: credentials compact rows");
check(askWidgetSrc.includes("Projects, stack, availability"), "smallfix: recruiter chat header has no Prices");
check(!proofSrc.includes("8 pull requests") && !askSrc.includes("8 pull requests"), "smallfix: no stale 8 PR count");


/* --- Meta-text lane 2026-12-24: banned defensive phrases stay out --- */
import { readdirSync, statSync } from "node:fs";
const bannedMeta = [
  "no AI guessing", "fixed-knowledge", "PATENT FILED", "patent filed",
  "No Play Store needed", "Nothing is submitted", "none merged yet",
  "honestly labelled", "honest status", "Proof, not promises",
  "MOST BUSINESSES START HERE", "CLIENT EDITION", "RECRUITER EDITION",
  "DRAG THE RING", "states this openly", "trained on your business",
  "No fake", "no LLM", "not claimed", "honest fallbacks",
];
const walk = (dir) => readdirSync(join(root, dir)).flatMap((name) => {
  const rel = join(dir, name);
  return statSync(join(root, rel)).isDirectory() ? walk(rel) : [rel];
});
const copyFiles = [...walk("src"), "public/llms.txt", "public/llms-full.txt"]
  .filter((f) => /\.(tsx|ts|txt)$/.test(f));
for (const phrase of bannedMeta) {
  const hits = copyFiles.filter((f) => read(f).includes(phrase));
  check(hits.length === 0, `meta-text banned: "${phrase}" absent${hits.length ? " in " + hits.join(",") : ""}`);
}
// Genuine honesty stays.
const sectionsSrc = read("src/components/Sections.tsx");
const clientPlanSrc = read("src/components/ClientPlan.tsx");
check(/don't guarantee|no website can guarantee|not guarantee/.test(clientPlanSrc + askSrc), "keep: no sales guarantee substance");
check(clientPlanSrc.toLowerCase().includes("cancellation"), "keep: cancellation terms");
check(sectionsSrc.includes("Virtual program"), "keep: virtual program chips");
check(projectsSrc.includes("patent application in process"), "keep: patent in process, not filed");


/* --- Entry lane 2026-12-25: name-mask + proof-first budgets --- */
const introSrc = read("src/components/Intro.tsx");
check(introSrc.includes("client: { exitStart: 4200, exit: 800 }"), "entry: client budget 5.0s noticeable");
check(introSrc.includes("recruiter: { exitStart: 3000, exit: 700 }"), "entry: recruiter budget 3.7s noticeable");
check(!introSrc.includes("swapnil-entry-seen-v1") && !read("src/app/layout.tsx").includes("entry-repeat"), "entry: plays every load/refresh, no session gate");
check(introSrc.includes('data-entry-skip="always"') && introSrc.includes("prefers-reduced-motion"), "entry: skip always + reduced motion");
check(introSrc.includes("PR MERGED · 15 IN REVIEW") && introSrc.includes("FREE MOCKUP"), "entry: proof chips inside entry, PR tally current");
check((expSrc.match(/data-entry-name-target/g) || []).length === 2, "entry: hero lockup targets both modes");
check(!introSrc.includes("BEAT_WORDS") && !introSrc.includes("intro-orbit"), "entry: old ring/beat show removed");
check(introSrc.includes("const minHold = decided.mode === \"recruiter\" ? 2300 : 3300"), "entry: readable min-hold, hydration cannot crush beats");
check(read("src/app/layout.tsx").includes("setTimeout(rm,9000)"), "entry: cover failsafe 9s every load, intro clears it");
check(introSrc.includes("return { show: true, mode }"), "entry: refresh plays full entry");
check(read("src/app/layout.tsx").includes("ic-skip") && !read("src/app/layout.tsx").includes("ic-name"), "entry: cover nameless (no double reveal) + tappable SKIP");
check(introSrc.includes("data-entry-shield") && introSrc.includes("entry-lock") && introSrc.includes("swallowClick"), "entry: click shield + scroll lock, no click-through/bypass");
check(introSrc.includes("__introMounted") && read("src/app/layout.tsx").includes("__introFailsafeTimer"), "entry: failsafe cannot fire mid-entry");
check(!read("src/three/StageMount.tsx").includes("webpackPreload") && read("src/three/StageMount.tsx").includes("Low-power loads during entry"), "entry: no preload gate contradiction, low-power loads lite 3d during entry (no black void/late-pop)");
check(read("src/three/Stage.tsx").includes("wasEntry"), "entry: sculpture snap after entry, no late-pop");
check(introSrc.includes("__entryT") && introSrc.includes("z-[210]"), "entry 3d: progress channel + content above canvas");
check(read("src/three/Stage.tsx").includes('entryActive ? "205"') && read("src/three/Stage.tsx").includes("entryW"), "entry 3d: sculpture between curtain and name");
check(read("src/three/StageMount.tsx").includes("intro-armed") && !read("src/three/StageMount.tsx").includes("entry-repeat"), "entry 3d: early load every entry incl low-power lite");
check(introSrc.includes("entry-chrome-sweep") && introSrc.includes("entry-outline-fill") && introSrc.includes("entry-role-mask") && introSrc.includes("entry-portrait"), "entry: craft beats sweep/fill/role/portrait");

/* --- P0+P1 animation fix 2026-12-26 --- */
check(read("src/app/layout.tsx").includes(".apps-route #intro-cover{display:none}@media"), "p0: apps route cover hidden in CSS");
check(read("src/app/layout.tsx").includes('hide();unlock();d.classList.add("intro-done");return;}'), "p0: apps failsafe hides cover + unlocks");
check(introSrc.includes("entryPlayedThisDocument"), "p1: SPA nav back home no entry replay, refresh still plays");
check(introSrc.includes("capExitIn"), "p1: slow hydration entry total capped");
check(read("src/components/Sections.tsx").includes("portfolio:open-project") && read("src/components/ProjectCards.tsx").includes("portfolio:open-project"), "p1: toolbox click opens project in ring view");
check(read("src/components/AskSwapnil.tsx").includes("scrolling && !open"), "p1: chat launcher compacts while scrolling");
check(read("src/components/ScrollRig.tsx").includes("[isApps]"), "p1: lenis bound to route");
check(read("src/components/PortraitSlot.tsx").includes("showPlaceholder"), "p1: portrait placeholder not a loading state");

/* --- PR proof + entry depth lane 2026-12-26 --- */
// Verified tally: 1 merged (AFFiNE #16127) + 15 in review, every surface.
const tallyFiles = {
  "src/components/Experiences.tsx": expSrc,
  "src/components/ProofMockup.tsx": proofSrc,
  "src/content/ask.ts": askSrc,
  "src/components/Intro.tsx": introSrc,
  "public/llms.txt": read("public/llms.txt"),
  "public/llms-full.txt": read("public/llms-full.txt"),
  "src/components/PersonJsonLd.tsx": read("src/components/PersonJsonLd.tsx"),
  "src/app/recruiter/page.tsx": read("src/app/recruiter/page.tsx"),
};
for (const [f, src] of Object.entries(tallyFiles)) {
  check(/1 (PR|open-source PR) merged/.test(src) && /15 (in review|IN REVIEW)/.test(src), `pr tally current: ${f}`);
}
for (const name of ["AFFiNE", "Excalidraw", "Documenso", "Immich", "Hoppscotch", "Plane", "Linkwarden", "Langfuse", "Supabase", "PLANKA", "Backstage", "Appsmith", "PostHog", "Umami", "Plausible", "Ant Design"]) {
  check(expSrc.includes(name) && proofSrc.includes(name) && askSrc.includes(name), `pr names list incl ${name}: strip + client + chat`);
}
const stalePr = /\b(1[0-4]|16) (PRs?|pull requests?)\b|\b(1[0-4]|16) (in review|IN REVIEW)\b|PRS IN REVIEW(?!.*MERGED)/;
const staleHits = copyFiles.filter((f) => stalePr.test(read(f)));
check(staleHits.length === 0, `pr tally: no stale count variants${staleHits.length ? " in " + staleHits.join(",") : ""}`);
// Entry depth + spring, budgets untouched (checked above).
check(introSrc.includes("entry-depth") && introSrc.includes("text-shadow:") && !introSrc.includes(".entry-letter::before"), "entry depth: layered text-shadow extrusion sibling behind glyph (pseudo breaks chrome clip)");
check(introSrc.includes("rotateX(var(--entry-rx") && introSrc.includes("[perspective:720px]"), "entry depth: per-letter rotateX with perspective");
check(introSrc.includes("translateY(-2.6%)") && introSrc.includes("scale(1.045)"), "entry spring: letters + chips overshoot-settle");
check(introSrc.includes("@media (prefers-reduced-motion: reduce)"), "entry depth/spring: reduced-motion none");

/* --- Recruiter P1 2026-12-27: backend up, one project surface,
       skills once, identity proof rows --- */
const recruiterBranch = pageSrc.split('mode === "recruiter"')[1]?.split(") : (")[0] ?? "";
check(!recruiterBranch.includes("StackMarquee"), "p1: skills marquee cut recruiter (Toolbox once)");
check(pageSrc.includes("<ProjectRing />") && pageSrc.includes("<WorkCards variant={mode} />"), "ring: shared ring primary both modes (2026-12-30, Transition C)");
check(
  pageSrc.indexOf("<WorkCards") < pageSrc.indexOf("<BackendEvidence") &&
    pageSrc.indexOf("<BackendEvidence") < pageSrc.indexOf("<Toolbox"),
  "p1: Backend & AI right after projects, before Toolbox",
);
const cardsSrc = read("src/components/ProjectCards.tsx");
check(
  cardsSrc.includes("data-also-built") &&
    cardsSrc.includes('"doctor", "visionswipe", "smartcinema"') &&
    cardsSrc.includes("CompactCard"),
  "p1: weak 3 in compact also-built row",
);
check(
  cardsSrc.includes('useState<WorkView>("ring")') &&
    !cardsSrc.includes('variant === "recruiter" ? "grid" : "ring"'),
  "ring: both modes ring-first, grid secondary toggle",
);
check(
  sectionsSrc.includes("identityProof") && !sectionsSrc.includes("visibleRoles"),
  "p1: identity label cards shrunk to proof rows",
);
check(
  sectionsSrc.includes('eyebrow="BACKEND & AI / 03"') &&
    sectionsSrc.includes('eyebrow="TOOLBOX / 04"') &&
    sectionsSrc.includes('eyebrow="IDENTITY / 05"') &&
    sectionsSrc.includes('eyebrow="CREDENTIALS / 06"'),
  "p1: recruiter section numbers follow new order",
);

/* --- Animation lane 2026-12-29: scroll handoff + micro springs --- */
const stageSrc = read("src/three/Stage.tsx");
const effectsSrc = read("src/components/Effects.tsx");
const globalsSrc = read("src/app/globals.css");
check(stageSrc.includes("handoffSpin") && stageSrc.includes("arcE"), "anim: scroll handoff curved arc + spin");
check(effectsSrc.includes("stiffness 170") && effectsSrc.includes("stiffness 120"), "anim: magnetic + tilt spring physics");
check(globalsSrc.includes("cubic-bezier(0.34, 1.56, 0.64, 1)"), "anim: button spring release overshoot");
check(stageSrc.includes("prefers-reduced-motion") || stageSrc.includes("reduced.matches"), "anim: reduced-motion poster path intact");

/* --- Premium animation lane 2026-12-29: chrome dust + trail + shader --- */
check(stageSrc.includes("function ChromeDust") && stageSrc.includes("lite ? 80 : 170"), "premium: chrome dust capped 80/170, shader round points");
check(stageSrc.includes("function SculptureTrail") && stageSrc.includes("lite ? 64 : 128"), "premium: sculpture trail capped 64/128 ring buffer");
check(stageSrc.includes("makeChromeMaterial") && stageSrc.includes("onBeforeCompile") && stageSrc.includes("chromeFresnel"), "premium: shader fresnel + sweep chrome, no postprocessing");
check(!stageSrc.includes("@react-three/postprocessing") && !stageSrc.includes("EffectComposer"), "premium: no heavy postprocessing pass");
check(stageSrc.includes("orbitLight") && stageSrc.includes("sculptureTrail.ready"), "premium: orbiting light + trail channel");
check(!stageSrc.includes("AmbientParticles"), "premium: square lime points removed");
const scrollRigSrc = read("src/components/ScrollRig.tsx");
check(scrollRigSrc.includes("duration: 1.02") && scrollRigSrc.includes("entry-lock") && scrollRigSrc.includes("lenis.stop()"), "premium: lenis tuned + stopped during entry lock");
check(scrollRigSrc.includes("duration: 0.72") && effectsSrc.includes("fx-word-in .72s") && effectsSrc.includes("i * 55, 330"), "premium: one reveal rhythm 720ms/55ms/330cap");
check(effectsSrc.includes("trailRef") && effectsSrc.includes("(pointer: fine) and (hover: hover)"), "premium: cursor trailing ring fine-pointer only");

/* --- Lane 1+2 2026-12-29: mobile conversion bar + fresh proof --- */
check(expSrc.includes("FREE MOCKUP") && expSrc.includes("max-sm:left-"), "lane12: mobile sticky WhatsApp + free mockup bar");
check(expSrc.includes("INCURSION 2027 — shortlisted for Round 2") && expSrc.includes("prototype due 31 Dec 2026"), "lane12: INCURSION shortlist line, no win claim");
check(!/INCURSION[^<]{0,80}(won|winner)/i.test(expSrc), "lane12: no INCURSION win claim");
check(expSrc.includes("api.github.com/users/thiteswapnil1212-hue/events/public") && expSrc.includes("GITHUB ACTIVITY"), "lane12: live GitHub activity strip with honest fallback");

/* --- View Transitions + variable font 2026-12-30 --- */
const navSrc = read("src/components/Nav.tsx");
check(navSrc.includes("startViewTransition") && navSrc.includes("flushSync(applyMode)"), "vt: mode swap morphs via View Transitions, flushSync commit");
check(navSrc.includes("!reduced && typeof startVT"), "vt: reduced-motion and unsupported browsers keep fallback");
check(globalsSrc.includes("::view-transition-old(root)") && globalsSrc.includes("@keyframes vt-in"), "vt: directional crossfade/slide pseudos");
check(globalsSrc.includes('.vf-breathe { font-variation-settings: "wght" 640') && globalsSrc.includes("@keyframes vf-breathe"), "vf: Inter variable weight breathe, no extra font file");
check(expSrc.includes("vf-breathe order-3") && expSrc.includes("vf-breathe mx-auto"), "vf: applied to recruiter role line + client name plate only");
check(read("src/app/fonts.css").includes("clash-display-variable.woff2") && read("src/app/fonts.css").includes("font-weight:200 700") && read("src/app/fonts.css").includes("clash-display-600.woff2"), "vf-headline: Clash variable self-hosted, static fallback kept");
check(globalsSrc.includes("@keyframes vf-headline") && globalsSrc.includes('h2.display') && globalsSrc.includes("animation-range: entry 0% entry 90%"), "vf-headline: scroll weight settle 540->670 via view() timeline");
check(globalsSrc.includes('h1.display:not([data-entry-name-target])') && globalsSrc.includes('"wght" 680'), "vf-headline: hero hover lift, entry name excluded");
check(!existsSync(join(root, "public/manifest.webmanifest")) && !existsSync(join(root, "public/sw.js")), "vf-headline: no PWA added (declined)");

/* --- UI enhance 2026-12-30: scroll-driven reveals + icon motion --- */
check(globalsSrc.includes("@supports (animation-timeline: view())") && globalsSrc.includes("html.scroll-driven [data-reveal]") && globalsSrc.includes("animation-range: entry 0% entry 100%"), "ui: scroll-driven reveals progressive via view() timeline");
check(scrollRigSrc.includes('CSS.supports("animation-timeline: view()")') && scrollRigSrc.includes('classList.add("scroll-driven")') && scrollRigSrc.includes("if (!scrollDriven"), "ui: ScrollRig picks one reveal authority, GSAP fallback intact");
check(globalsSrc.includes("a:hover svg.lucide") && globalsSrc.includes("rotate(-6deg) scale(1.12)"), "ui: CSS/SVG icon spring micro-motion, no Rive runtime");
check(!read("package.json").includes("rive"), "ui: no heavy icon runtime added");

/* --- Speed lane 2026-12-30: responsive images + code split --- */
const portraitSrc = read("src/components/PortraitSlot.tsx");
check(portraitSrc.includes("swapnil-cutout-480.webp 480w") && portraitSrc.includes("imageSrcSet"), "speed: portrait responsive WebP srcSet + preload");
check(existsSync(join(root, "public/swapnil-cutout-480.webp")) && existsSync(join(root, "public/swapnil-cutout-720.webp")), "speed: portrait 480/720 WebP on disk");
check(read("src/app/layout.tsx").includes("/og-image.jpg") && existsSync(join(root, "public/og-image.jpg")), "speed: OG JPEG instead of 386KB PNG");
check(!projectsSrc.includes(".jpg") && existsSync(join(root, "public/projects/mauli.webp")), "speed: project images WebP");
check(read("src/components/Sections.tsx").includes("/swapnil-aws.webp"), "speed: AWS photo WebP");
const speedPageSrc = read("src/app/page.tsx");
check(speedPageSrc.includes('dynamic(() => import("@/components/ProjectRing"))') && pageSrc.includes('dynamic(() => import("@/components/ClientPlan")'), "speed: below-fold surfaces code-split, SSR kept");

/* --- Tag variant A 2026-12-30: silver hairline eyebrows, zero lime tags --- */
check(globalsSrc.includes(".eyebrow-rule { width: 30px") && globalsSrc.includes(".eyebrow-chapter { color: #7d838d"), "tags: silver hairline + muted chapter utility");
for (const f of ["src/components/Experiences.tsx", "src/components/Sections.tsx", "src/components/ClientPlan.tsx", "src/components/ProofMockup.tsx", "src/components/AppsStore.tsx", "src/components/ProjectCards.tsx"]) {
  const src = read(f);
  check(src.includes("eyebrow-rule") && !src.includes('h-2 w-2 shrink-0 rounded-full bg-[#C6F135]"'), `tags: ${f} eyebrow dot replaced by hairline`);
}
check(!expSrc.includes("animate-pulse rounded-full bg-[#C6F135] ring-4"), "tags: hero pulsing lime dot removed both modes");
check(!expSrc.includes('lockup-label font-semibold text-[#C6F135]') && !read("src/components/AppsStore.tsx").includes('lockup-label font-semibold text-[#C6F135]') && !read("src/components/ProofMockup.tsx").includes('lockup-label font-semibold text-[#C6F135]'), "tags: no full-lime lockup labels left");
check(expSrc.includes("FOR CLIENTS") && expSrc.includes("SERVICES + PRICING"), "tags: eyebrow words unchanged");

/* --- Cross-doc VT + Speculation Rules 2026-12-31 --- */
check(globalsSrc.includes("@view-transition { navigation: auto; }") && globalsSrc.includes("view-transition-name: apps-cta"), "xdoc-vt: navigation auto + shared apps-cta name");
check(expSrc.includes("vt-apps-cta") && read("src/components/AppsStore.tsx").includes("vt-apps-hero"), "xdoc-vt: GET MY APPS pill morphs to apps eyebrow");
const layoutSrc = read("src/app/layout.tsx");
check(layoutSrc.includes("speculationrules") && layoutSrc.includes('urls:["/apps"]') && layoutSrc.includes('eagerness:"moderate"'), "speculation: /apps prerender on hover intent");
check(layoutSrc.includes("saveData") && layoutSrc.includes("prefers-reduced-motion: reduce"), "speculation: data-saver/slow/reduced-motion opt-out");

/* --- Transition C 2027-01-01: one clock + shared morph + no remount --- */
check(navSrc.includes("const MORPH_MS = 560") && !navSrc.includes("MORPH_FAST_MS") && !navSrc.includes("1400"), "transition-smooth: one 560ms clock, no stacked morph budgets");
check(globalsSrc.includes("animation-duration: 560ms") && globalsSrc.includes("modeFade 560ms") && !globalsSrc.includes("vt-out 480ms"), "transition-smooth: root old/new same 560ms, fallback same clock");
check(globalsSrc.includes("html.mode-switching .vt-portrait") && globalsSrc.includes("view-transition-name: hero-portrait") && globalsSrc.includes("view-transition-name: site-header") && globalsSrc.includes("view-transition-name: ask-launcher"), "transition-c: shared header/portrait/chat morph names scoped to switch");
check(!speedPageSrc.includes("key={mode}") && speedPageSrc.includes("<WorkCards variant={mode} />") && speedPageSrc.includes("<Contact />"), "transition-c: shared work/ring/contact survive switch, no whole-page remount");
check(navSrc.includes("equivalentSectionMobile") && navSrc.includes('services: "proof-strip"'), "transition-c: mobile mid-page mapping lands upward");
check(navSrc.includes("max-lg:hidden") && navSrc.includes("morph.id === 1"), "transition-c: orientation label off mobile, sweep first toggle only");
check(navSrc.includes("flushSync(applyMode);\n          applyRestore();") && !navSrc.includes("vtFinished.then(() => applyRestore"), "transition-smooth: scroll restore inside VT callback, no finished jump");
check(read("src/components/AskSwapnil.tsx").includes("vt-chat") && !read("src/components/AskSwapnil.tsx").includes('mode === "recruiter" ? "h-11 w-11'), "transition-c: chat launcher one size both modes");

/* --- Portrait dolly 2027-01-01: recruiter close / client stepped back --- */
check(globalsSrc.includes("@keyframes portrait-dolly-in") && globalsSrc.includes("@keyframes portrait-dolly-out") && globalsSrc.includes("var(--morph-dir, 1) * var(--portrait-step)"), "portrait-dolly: direction-aware come-closer/step-back snapshots");
check(globalsSrc.includes("html.mode-fade-run .vt-portrait") && globalsSrc.includes("@keyframes portrait-step-settle"), "portrait-dolly: no-VT fallback settle inside modeFade clock");
check(globalsSrc.includes("::view-transition-old(hero-portrait), ::view-transition-new(hero-portrait),") && globalsSrc.includes("::view-transition-old(mode-dial), ::view-transition-new(mode-dial)"), "portrait-dolly: reduced-motion kills dolly + dial");

/* --- Transition smooth 2027-01-02: one authority, no ghost/pop --- */
check(globalsSrc.includes("::view-transition-old(site-header), ::view-transition-old(ask-launcher)") && globalsSrc.includes("opacity: 0; animation: none"), "transition-smooth: stable chrome new-snapshot only, no double ghost");
check(globalsSrc.includes("view-transition-name: mode-pill") && globalsSrc.includes("view-transition-name: mode-dial") && globalsSrc.includes("@keyframes mode-dial-in"), "transition-smooth: pill + dial shared morph inside VT clock");
check(navSrc.includes("if (useVT || reduced") && navSrc.includes("!morph.vt && morph.id === 1"), "transition-smooth: hero WAAPI + sweep fallback-only, no hand-back pop");
check(!globalsSrc.includes("blur(3px)") && globalsSrc.includes("--portrait-step: 0.035"), "transition-smooth: portrait dolly no blur filter, subtler step");
check(read("src/components/AskSwapnil.tsx").includes("vt-chat-panel") && globalsSrc.includes("view-transition-name: ask-panel"), "transition-smooth: open chat panel crossfades as shared element");

console.log(failures === 0 ? "\nAll content checks passed." : `\n${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
