"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { motion, useAnimationControls, useReducedMotion } from "motion/react";
import { ArrowUpRight, Github, Linkedin, Mail } from "lucide-react";
import { usePathname } from "next/navigation";
import { usePortfolioStore, type AudienceMode } from "@/lib/store";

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

// Chapter dots follow the page.tsx section order exactly, per mode.
const chaptersByMode = {
  recruiter: [
    { id: "hero", label: "Profile" },
    { id: "proof-strip", label: "Highlights" },
    { id: "cards", label: "Projects" },
    { id: "backend-evidence", label: "Backend & AI" },
    { id: "toolbox", label: "Skills" },
    { id: "identity", label: "About" },
    { id: "credentials", label: "Credentials" },
    { id: "contact", label: "Contact" },
  ],
  client: [
    { id: "hero", label: "Overview" },
    { id: "services", label: "Services" },
    { id: "cards", label: "Work" },
    { id: "map", label: "What I Build" },
    { id: "case-study", label: "Case Study" },
    { id: "plan", label: "Plan" },
    { id: "why", label: "Why Swapnil" },
    { id: "faq", label: "FAQ" },
    { id: "hire-me", label: "Platforms" },
    { id: "contact", label: "Contact" },
  ],
};

/* Tab title per mode. The client string is also the static metadata
   title in layout.tsx (fresh-visitor default = client), and the
   recruiter string is duplicated in layout's pre-paint inline script —
   keep all three in sync. */
const TITLES: Record<AudienceMode, string> = {
  recruiter: "Swapnil Thite — Software Engineering / AI Product Intern",
  client: "Swapnil Thite — Premium Websites & AI Products",
};

/* useLayoutEffect on the client (title corrected before paint after
   hydration), useEffect on the server (no SSR warning). */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* Scroll preservation across the mode toggle: each chapter's equivalent
   section in the OTHER mode. Shared ids (hero/cards/contact) map to
   themselves; the rest map to the nearest semantic counterpart so the
   reader stays at the same point of the story instead of being thrown
   back to the hero. Keyed by the mode being LEFT. */
const equivalentSection: Record<AudienceMode, Record<string, string>> = {
  recruiter: {
    hero: "hero",
    cards: "cards",
    work: "cards",
    identity: "why",
    toolbox: "services",
    "backend-evidence": "services",
    "proof-strip": "cards",
    credentials: "why",
    contact: "contact",
  },
  client: {
    hero: "hero",
    services: "toolbox",
    cards: "cards",
    map: "toolbox",
    "case-study": "cards",
    plan: "credentials",
    why: "identity",
    faq: "credentials",
    "hire-me": "contact",
    contact: "contact",
  },
};

/* Mobile mapping (Transition C): semantic counterparts sit far down
   the recruiter page on a phone, so a mid-page switch felt like being
   thrown elsewhere. On small screens land UPWARD on proof/cards. */
const equivalentSectionMobile: Record<AudienceMode, Record<string, string>> = {
  recruiter: { ...equivalentSection.recruiter, toolbox: "cards", "backend-evidence": "cards", credentials: "faq" },
  client: { ...equivalentSection.client, services: "proof-strip", map: "cards", plan: "toolbox", faq: "identity" },
};

/* Document-space top of an element. offsetTop chain, NOT
   getBoundingClientRect: the .mode-fade wrapper's translateY entrance
   (and GSAP reveal transforms) would skew rect-based maths mid-morph,
   while offsetTop is transform-immune. */
function docTop(el: HTMLElement): number {
  let top = 0;
  let node: HTMLElement | null = el;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/* Header profile links, visible in both modes (40px tap targets).
   Lucide icons throughout: public/logos has github.svg/gmail.svg but no
   LinkedIn mark, and the fixed-fill logo files cannot take the lime
   hover/focus colour the rest of the header uses. */
const socialLinks = [
  {
    href: "https://github.com/thiteswapnil1212-hue",
    label: "Swapnil Thite on GitHub",
    Icon: Github,
    external: true,
  },
  {
    href: "https://www.linkedin.com/in/swapnil-thite",
    label: "Swapnil Thite on LinkedIn",
    Icon: Linkedin,
    external: true,
  },
  {
    href: "mailto:thiteswapnil1212@gmail.com",
    label: "Email Swapnil Thite at thiteswapnil1212@gmail.com",
    Icon: Mail,
    external: false,
  },
];

/* Mode-toggle morph (Transition C, 2027-01-01): ONE 600ms clock for
   every switch — VT root, dial, label, hero rise and pill all settle
   inside it (audit: six stacked clocks totalling 1.4s read as lag).
   The swap is instant/clickable from frame one; sweep plays only on
   the session's first hero toggle; rapid clicks re-target mid-flight;
   reduced motion collapses to an instant swap. */
const MORPH_MS = 600;
const MORPH_EASE = [0.22, 1, 0.36, 1] as const;

export default function Nav() {
  const pathname = usePathname();
  const isApps = pathname === "/apps" || pathname.startsWith("/apps/");
  const mode = usePortfolioStore((s) => s.mode);
  const setMode = usePortfolioStore((s) => s.setMode);
  const [active, setActive] = useState("hero");
  /* Scrolled: header goes near-solid so mid-scroll content (name/face)
     passes cleanly UNDER it instead of half-visible through a 70%
     translucent bar — the "nav cuts the face" look. At rest it stays
     lighter over the hero. */
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  /* Mobile chapter pill stand-down (Lane B): it is an orientation cue,
     not a permanent overlay — it shows briefly when the chapter
     changes, then retreats so it never sits over card tops while
     reading. Kept mounted (opacity/visibility) for the scrollspy. */
  const [chapterPillVisible, setChapterPillVisible] = useState(false);
  const [morph, setMorph] = useState<{
    id: number;
    reduced: boolean;
    active: boolean;
    dir: 1 | -1;
    ms: number;
    midPage: boolean;
  } | null>(null);
  const morphSeq = useRef(0);
  const morphTimer = useRef<number | null>(null);
  /* In-flight hero crossfade-rise animations (WAAPI), so a rapid
     re-click cancels and restarts them instead of stacking. */
  const heroAnims = useRef<Animation[]>([]);
  /* Cancels the pending scroll-restore re-asserts of the last toggle
     (timers + user-input listeners). A rapid re-toggle or any manual
     scroll input runs it, so restore never fights the reader. */
  const restoreCancel = useRef<(() => void) | null>(null);
  /* Dial rest angle points at the selected side of the toggle:
     recruiter (left tab) = -90deg, client (right tab) = +90deg. The ref
     holds the accumulated target so an interrupted spin re-targets from
     wherever the dial currently is instead of snapping back. */
  const dialAngle = useRef(mode === "client" ? 90 : -90);
  const dialControls = useAnimationControls();
  const prefersReduced = useReducedMotion();

  /* External mode change (deep-link/persisted mode applied after mount
     by hydrateMode): snap the dial to the selected side. Manual
     toggles set morph active before setMode, so they keep their spin. */
  useEffect(() => {
    if (morph?.active) return;
    dialAngle.current = mode === "client" ? 90 : -90;
    dialControls.set({ rotate: dialAngle.current, scale: 1 });
  }, [mode, morph?.active, dialControls]);

  useEffect(
    () => () => {
      if (morphTimer.current !== null) window.clearTimeout(morphTimer.current);
      heroAnims.current.forEach((a) => a.cancel());
      restoreCancel.current?.();
      dialControls.stop();
    },
    [dialControls],
  );

  const switchMode = (next: AudienceMode) => {
    if (next === mode) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seq = ++morphSeq.current;
    if (morphTimer.current !== null) window.clearTimeout(morphTimer.current);
    heroAnims.current.forEach((a) => a.cancel());
    heroAnims.current = [];
    restoreCancel.current?.();
    restoreCancel.current = null;

    /* Capture the reading position BEFORE the swap: which chapter owns
       the 45%-of-viewport line (same line the scrollspy/stage guide
       use), how far through that section the line sits, and the overall
       document scroll ratio as a fallback. After the swap we land on
       the equivalent section at the same intra-section ratio — the
       toggle must never throw the reader back to the top. */
    const vh = Math.max(window.innerHeight, 1);
    const scrollY = window.scrollY;
    const maxScroll = Math.max(document.documentElement.scrollHeight - vh, 0);
    const anchorLine = scrollY + vh * 0.45;
    let anchorId = chaptersByMode[mode][0].id;
    let anchorRatio = 0;
    let bestDist = Infinity;
    for (const c of chaptersByMode[mode]) {
      const el = document.getElementById(c.id);
      if (!el) continue;
      const top = docTop(el);
      const height = Math.max(el.offsetHeight, 1);
      const dist =
        anchorLine < top ? top - anchorLine : anchorLine > top + height ? anchorLine - (top + height) : 0;
      if (dist < bestDist) {
        bestDist = dist;
        anchorId = c.id;
        anchorRatio = clamp01((anchorLine - top) / height);
        if (dist === 0) break;
      }
    }
    const targetId =
      (window.innerWidth < 1024 ? equivalentSectionMobile : equivalentSection)[mode][anchorId] ??
      anchorId;
    const atTop = scrollY <= 2;
    const atBottom = maxScroll > 0 && scrollY >= maxScroll - 2;
    const docRatio = maxScroll > 0 ? clamp01(scrollY / maxScroll) : 0;

    const midPage = targetId !== "hero";
    const morphMs = MORPH_MS;
    document.documentElement.classList.add("mode-switched");
    document.documentElement.style.setProperty("--morph-dir", next === "client" ? "1" : "-1");
    setMorph({ id: seq, reduced, active: true, dir: next === "client" ? 1 : -1, ms: morphMs, midPage });
    morphTimer.current = window.setTimeout(() => {
      if (morphSeq.current === seq)
        setMorph((m) => (m && m.id === seq ? { ...m, active: false } : m));
    }, reduced ? 0 : morphMs);

    /* Spin the dial at least a half-turn (a full extra turn when the
       short way would be a barely-visible nudge), clockwise toward
       Client, counter-clockwise toward Recruiter, landing pointing at
       the newly selected tab. */
    const base = next === "client" ? 90 : -90;
    const dir = next === "client" ? 1 : -1;
    const raw = (((base - dialAngle.current) * dir) % 360 + 360) % 360;
    dialAngle.current += dir * (raw < 180 ? raw + 360 : raw);
    if (reduced) {
      dialControls.set({ rotate: dialAngle.current, scale: 1 });
    } else {
      /* Dial turn inside the morph budget with a gentle swell
         mid-crossing; starting again mid-flight re-targets from the
         current angle (interrupt). */
      void dialControls.start({
        rotate: dialAngle.current,
        scale: [1, 1.28, 1],
        transition: { duration: morphMs / 1000, ease: [0.65, 0, 0.2, 1], times: [0, 0.5, 1] },
      });
    }

    /* Title flips synchronously with the toggle, not in a later effect.
       View Transitions (2026-12-30): progressive enhancement — where
       supported and motion is allowed, the mode swap morphs as one
       crossfade/slide (globals ::view-transition-*); everywhere else
       the existing modeFade morph below is the fallback, unchanged.
       flushSync makes React commit the new mode inside the transition
       callback so the browser snapshots the real new DOM. */
    const applyMode = () => {
      document.title = TITLES[next];
      setMode(next);
    };
    const startVT = (document as Document & {
      startViewTransition?: (cb: () => void) => { finished?: Promise<unknown> };
    }).startViewTransition;
    let vtFinished: Promise<unknown> | null = null;
    if (!reduced && typeof startVT === "function") {
      /* Named shared-element morphs exist only for this capture. */
      document.documentElement.classList.add("mode-switching");
      document.documentElement.classList.remove("mode-fade-run");
      try {
        const vt = startVT.call(document, () => flushSync(applyMode));
        vtFinished = vt?.finished ?? null;
      } catch {
        applyMode();
      }
      const clearSwitching = () => {
        if (morphSeq.current === seq)
          document.documentElement.classList.remove("mode-switching");
      };
      if (vtFinished) vtFinished.then(clearSwitching, clearSwitching);
      /* Safety: names must never linger into a cross-document morph. */
      window.setTimeout(clearSwitching, 1600);
    } else {
      document.documentElement.classList.remove("mode-switching");
      if (!reduced) {
        /* Fallback clock: restart .mode-fade without remounting. */
        document.documentElement.classList.remove("mode-fade-run");
        void document.documentElement.offsetWidth;
        document.documentElement.classList.add("mode-fade-run");
      }
      applyMode();
    }

    /* Shareable URL without a history entry or reload; other params are
       preserved. An existing section hash is remapped to the equivalent
       section (we stay in place now, so it must not point at a section
       the new mode doesn't have); no hash is invented when there was
       none. */
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("mode", next);
      if (url.hash) url.hash = targetId;
      window.history.replaceState(window.history.state, "", url);
    } catch {
      /* Sandboxed frames can reject replaceState; the swap still stands. */
    }

    /* Restore the reading position in the new mode: equivalent section,
       same intra-section ratio at the 45% line (top stays top, bottom
       stays bottom, document ratio is the fallback if the target is
       missing). Instant (not smooth) on purpose: Lenis (ScrollRig) owns
       animated scrolling and would fight a native smooth scrollTo.
       Applied once on the next frame and once when the view
       transition finishes (shared sections no longer remount, so
       height is stable) — the old 180/600ms re-asserts caused the
       mobile jump/CLS. Any manual scroll input or rapid re-toggle
       cancels the pending restore so it never fights the reader. */
    setActive(targetId);
    const applyRestore = () => {
      if (morphSeq.current !== seq) return;
      const max = Math.max(document.documentElement.scrollHeight - vh, 0);
      const el = document.getElementById(targetId);
      const top = atTop
        ? 0
        : atBottom
          ? max
          : el
            ? docTop(el) + anchorRatio * Math.max(el.offsetHeight, 1) - vh * 0.45
            : docRatio * max;
      window.scrollTo({ top: Math.min(Math.max(top, 0), max), left: 0, behavior: "auto" });
    };
    const restoreTimers: number[] = [];
    const cancelRestore = () => {
      restoreTimers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("wheel", cancelRestore);
      window.removeEventListener("touchstart", cancelRestore);
      window.removeEventListener("pointerdown", cancelRestore);
      window.removeEventListener("keydown", cancelRestore);
      if (restoreCancel.current === cancelRestore) restoreCancel.current = null;
    };
    restoreCancel.current = cancelRestore;
    window.addEventListener("wheel", cancelRestore, { passive: true });
    window.addEventListener("touchstart", cancelRestore, { passive: true });
    window.addEventListener("pointerdown", cancelRestore, { passive: true });
    window.addEventListener("keydown", cancelRestore);
    restoreTimers.push(window.setTimeout(cancelRestore, morphMs + 120));
    if (vtFinished) vtFinished.then(() => applyRestore(), () => applyRestore());

    requestAnimationFrame(() => {
      applyRestore();
      /* Hero crossfade-rise only when the reader actually lands on the
         hero; mid-page toggles keep the header dial/sweep/label morph
         and leave the (off-screen) hero alone. */
      if (reduced || morphSeq.current !== seq || targetId !== "hero") return;
      /* Hero content morph: the swapped pitch block and the
         stats/pricing block crossfade + rise, stagger 35ms, NO blur —
         text readable from the first frame, settled inside the
         600ms clock. WAAPI only — pointer events are never
         touched, so CTAs stay clickable throughout; a re-click
         cancels these above and restarts. Selectors are structural
         with guards: if the hero layout ever changes, this simply
         no-ops instead of breaking the swap. */
      const hero = document.getElementById("hero");
      const band = hero?.lastElementChild?.firstElementChild;
      const blocks = band ? Array.from(band.children) : [];
      const dirSign = next === "client" ? 1 : -1;
      blocks.forEach((el, i) => {
        if (!(el instanceof HTMLElement)) return;
        const delay = Math.min(i * 35, 140);
        heroAnims.current.push(
          el.animate(
            [
              { opacity: 0.55, transform: `translate(${dirSign * 6}px, 8px)` },
              { opacity: 1, offset: 0.45 },
              { opacity: 1, transform: "translate(0px, 0px)" },
            ],
            { duration: 420, delay, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
          ),
        );
      });
      /* Side rails carry Tailwind transforms — fade opacity only. */
      hero?.querySelectorAll(".vertical-label").forEach((el) => {
        if (!(el instanceof HTMLElement)) return;
        heroAnims.current.push(
          el.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 380,
            delay: 60,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "backwards",
          }),
        );
      });
    });
  };
  const chapters = chaptersByMode[mode];
  const activeIndex = Math.max(0, chapters.findIndex((c) => c.id === active));
  const activeChapter = chapters[activeIndex];
  const navLink = (id: string) => ({
    className: `link-underline inline-block whitespace-nowrap pb-1 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[#C6F135] focus-visible:text-[#C6F135] active:scale-[.97] motion-reduce:transition-none motion-reduce:active:scale-100 ${active === id ? "text-[#C6F135]" : ""}`,
    style: active === id ? { backgroundSize: "100% 1px" } : undefined,
    "aria-current": active === id ? ("true" as const) : undefined,
  });

  // Document title follows the audience mode, so a recruiter tab/bookmark
  // never carries the freelance positioning (and vice versa). First paint
  // is already correct: layout.tsx's static metadata title is the client
  // title (the fresh-visitor default) and its pre-paint inline script
  // flips it for ?mode=recruiter / persisted recruiter before paint.
  // This layout effect is the pre-paint-after-hydration backstop, and
  // switchMode sets the title synchronously on toggle.
  useIsoLayoutEffect(() => {
    if (isApps) return; // /apps carries its own metadata title
    const want = TITLES[mode];
    if (document.title !== want) document.title = want;
    // Next metadata can re-assert static client title late; observer is deterministic.
    const titleEl = document.querySelector("title");
    if (!titleEl) return;
    const obs = new MutationObserver(() => {
      if (document.title !== want) document.title = want;
    });
    obs.observe(titleEl, { childList: true, characterData: true, subtree: true });
    const timer = window.setTimeout(() => obs.disconnect(), 5000);
    return () => { obs.disconnect(); window.clearTimeout(timer); };
  }, [mode, isApps]);

  // Scrollspy: chapter dot follows the section crossing viewport centre.
  useEffect(() => {
    const els = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [mode]);

  /* Chapter pill: flash on chapter change, retreat after 1.8s. Hero
     never shows it (the hero carries its own eyebrow). */
  useEffect(() => {
    if (active === "hero") {
      setChapterPillVisible(false);
      return;
    }
    setChapterPillVisible(true);
    const t = window.setTimeout(() => setChapterPillVisible(false), 1800);
    return () => window.clearTimeout(t);
  }, [active, mode]);

  // /apps is a light store page with its own header — no portfolio nav.
  if (isApps) return null;

  return (
    <>
      {/* Scroll progress bar lives in Effects' <ScrollProgress /> (page.tsx) —
          no duplicate mobile bar here. */}
      {/* Morph light sweep: a soft lime/silver band crosses in the
          toggle's direction inside the morph budget, echoing the
          sculpture's side-crossing. Mid-page toggles sweep the header
          band only — the reader's section is never washed over.
          Pointer-events-none, below the header, unmounts when the
          morph timer ends. */}
      {morph?.active && !morph.reduced && morph.id === 1 && !morph.midPage && (
        <motion.div
          key={morph.id}
          aria-hidden
          data-morph-sweep="true"
          className={`pointer-events-none fixed left-0 z-30 w-[45vw] ${morph.midPage ? "top-0 h-16" : "inset-y-0"}`}
          style={{
            background:
              "linear-gradient(100deg, transparent 0%, rgba(198,241,53,0.16) 42%, rgba(214,216,221,0.22) 55%, transparent 100%)",
          }}
          initial={{ x: morph.dir > 0 ? "-55vw" : "115vw", opacity: 0, skewX: -8 * morph.dir }}
          animate={{ x: morph.dir > 0 ? "115vw" : "-55vw", opacity: [0, 1, 1, 0] }}
          transition={{ duration: morph.ms / 1000, ease: [...MORPH_EASE], times: [0, 0.18, 0.75, 1] }}
        />
      )}
      <header data-scrolled={scrolled || undefined} className={`vt-header fixed inset-x-0 top-0 z-40 border-b hairline backdrop-blur-md transition-[background-color,box-shadow,opacity,transform] duration-500 ${scrolled ? "bg-[#0B0C0A]/92 shadow-[0_12px_36px_rgba(0,0,0,0.55)]" : "bg-[#0B0C0A]/60"}`}>
        {/* QA fix (2026-12-16): one compact row at every width. The old
            mobile header wrapped to two rows / 149px tall, covering
            section eyebrows on anchor jumps and eating ~18% of a phone
            viewport while scrolling. */}
        <div className="relative mx-auto flex h-16 max-w-[1440px] flex-nowrap items-center justify-between gap-x-2 px-4 sm:gap-x-3 sm:px-5 md:px-10 xl:px-14">
          <span className="relative flex shrink-0 items-center gap-4">
            <a
              href="#hero"
              className="display inline-flex min-h-10 items-center text-xl font-bold tracking-wide transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[.97] motion-reduce:transition-none motion-reduce:active:scale-100"
              aria-label={
                mode === "recruiter"
                  ? "Swapnil Thite — Software Engineering / AI Product Intern, home"
                  : "Swapnil Thite home"
              }
            >
              ST<span aria-hidden className="text-[#C6F135]">.</span>
            </a>
          </span>
          <nav className="hidden w-[340px] shrink-0 items-center justify-between gap-4 text-[11px] font-medium tracking-[0.12em] text-silver-300 lg:flex xl:w-[440px] xl:gap-7 xl:text-xs xl:tracking-[0.18em]" aria-label="Sections">
            {mode === "recruiter" ? (
              <>
                <a {...navLink("cards")} href="#cards">ALL PROJECTS</a>
                <a {...navLink("toolbox")} href="#toolbox">SKILLS</a>
                <a {...navLink("proof-strip")} href="#proof-strip">PROOF</a>
              </>
            ) : (
              <>
                <a {...navLink("services")} href="#services">SERVICES</a>
                <a {...navLink("cards")} href="#cards">WORK</a>
                <a {...navLink("plan")} href="#plan">PLAN</a>
                <a {...navLink("faq")} href="#faq">FAQ</a>
              </>
            )}
            <a {...navLink("contact")} href="#contact">CONTACT</a>
          </nav>
          <div className="flex shrink-0 flex-nowrap items-center justify-end gap-1.5 sm:gap-3">
            {/* Profile links stay inline at every width (36px on phones,
                40px from sm) so the header is a single 64px row. */}
            <nav
              className="flex items-center justify-end gap-1.5 sm:gap-2"
              aria-label="Profiles and email"
            >
              {socialLinks.map(({ href, label, Icon, external }) => (
                <a
                  key={href}
                  href={href}
                  aria-label={label}
                  title={label}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border hairline text-silver-300 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px hover:border-[#C6F135] hover:text-[#C6F135] focus-visible:text-[#C6F135] active:scale-[.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:h-10 sm:w-10"
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden />
                </a>
              ))}
            </nav>
            <div className="relative">
              <div
                className={`relative flex items-center rounded-full border hairline p-1 transition-colors duration-700 ${
                  morph?.active ? "border-[#C6F135]/60" : ""
                }`}
                role="tablist"
                aria-label="Portfolio view"
                data-mode-morphing={morph?.active ? "true" : undefined}
              >
                {/* Orientation dial: ring + marker dot rotate to point at
                    the selected tab over the morph (see switchMode). */}
                <motion.span
                  aria-hidden
                  className="pointer-events-none ml-1.5 mr-1 hidden h-5 w-5 shrink-0 min-[480px]:inline-flex"
                  initial={{ rotate: dialAngle.current }}
                  animate={dialControls}
                >
                  <svg viewBox="0 0 24 24" fill="none" className="h-full w-full">
                    <circle cx="12" cy="12" r="9" stroke="rgba(214,216,221,0.28)" strokeWidth="1.5" />
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="#C6F135"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeDasharray="16 40.55"
                      transform="rotate(-90 12 12)"
                    />
                    <circle cx="12" cy="3" r="1.8" fill="#C6F135" />
                    <circle cx="12" cy="12" r="1.2" fill="#D6D8DD" />
                  </svg>
                </motion.span>
                {(["recruiter", "client"] as AudienceMode[]).map((m) => (
                  <button
                    key={m}
                    role="tab"
                    aria-selected={mode === m}
                    aria-label={m === "recruiter" ? "Recruiter view — internships" : "Client view — websites and AI products"}
                    onClick={() => switchMode(m)}
                    onKeyDown={(e) => {
                      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                      e.preventDefault();
                      const other: AudienceMode = m === "recruiter" ? "client" : "recruiter";
                      switchMode(other);
                      document
                        .querySelector<HTMLElement>(`[role="tab"][aria-label^="${other === "recruiter" ? "Recruiter" : "Client"}"]`)
                        ?.focus();
                    }}
                    className={`relative inline-flex min-h-10 w-[86px] sm:w-[108px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-2 text-[10px] font-semibold tracking-wider transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[.97] motion-reduce:transition-none motion-reduce:active:scale-100 min-[480px]:px-2.5 min-[480px]:text-[11px] sm:px-4 ${
                      mode === m
                        ? "text-[#0B0C0A]"
                        : "text-silver-300 hover:bg-white/[0.06] hover:text-silver-100"
                    }`}
                  >
                    {mode === m && (
                      <motion.span
                        layoutId="mode-pill"
                        aria-hidden
                        className="absolute inset-0 rounded-full bg-[#C6F135] shadow-[0_6px_24px_rgba(198,241,53,0.35)]"
                        transition={
                          morph?.reduced
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 36, mass: 0.9 }
                        }
                      />
                    )}
                    <span className="relative">{m === "recruiter" ? "RECRUITER" : "CLIENT"}</span>
                  </button>
                ))}
              </div>
              {/* Orientation label: names the view you just landed in while
                  the morph plays, then fades. Always in the DOM as a polite
                  live region so the switch is announced; pointer-events
                  none, so it can never block the hero beneath it. */}
              <motion.span
                role="status"
                aria-live="polite"
                className="pointer-events-none absolute right-0 top-full z-10 mt-2.5 inline-flex w-[230px] max-lg:hidden items-center justify-center gap-1.5 whitespace-nowrap rounded-full border hairline bg-[#0B0C0A]/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-silver-100 shadow-lg backdrop-blur-md"
                initial={false}
                animate={morph?.active ? { opacity: 1, y: 0 } : { opacity: 0, y: -4 }}
                transition={
                  morph?.reduced ? { duration: 0 } : { duration: 0.3, ease: [...MORPH_EASE] }
                }
              >
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135]" />
                {mode === "client"
                  ? "Websites & AI products"
                  : "Projects & credentials"}
              </motion.span>
            </div>
            {/* Fixed CTA slot BOTH modes, same width: client START A
                PROJECT / recruiter VIEW RESUME. Previously recruiter had
                no CTA, so toggle+socials jumped sideways on every switch. */}
            <a
              data-header-cta={mode}
              href={mode === "client" ? "#contact" : "/Swapnil_Thite_Resume.pdf"}
              {...(mode === "recruiter" ? { target: "_blank", rel: "noreferrer" } : {})}
              className="group relative hidden min-h-10 w-[176px] shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full bg-[#C6F135] px-5 text-[11px] font-semibold tracking-wider text-[#0B0C0A] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px hover:bg-[#D8FF5C] hover:shadow-[0_10px_30px_rgba(198,241,53,0.35)] focus-visible:bg-[#D8FF5C] active:scale-[.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:inline-flex"
            >
              <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[320%] group-focus-visible:translate-x-[320%] motion-reduce:hidden" />
              <motion.span key={mode} initial={prefersReduced ? false : { y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.3, ease: [...MORPH_EASE] }} className="relative">
                <RollLabel text={mode === "client" ? "START A PROJECT" : "VIEW RESUME"} />
              </motion.span>
              <ArrowUpRight aria-hidden className="relative h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0" />
            </a>
          </div>
        </div>
      </header>
      {/* Current-section label for widths without the chapter rail: sits
          just under the header/progress bar, appears once past the hero,
          and hides during the mode morph so it never collides with the
          orientation label. Lane B stand-down: flashes for 1.8s on a
          chapter change, then retreats (invisible, still mounted) so it
          never permanently covers card tops. z-30 keeps it under the
          header and the plan sticky rail. Pointer-events-none. */}
      {!morph?.active && active !== "hero" && (
        <span
          key={activeChapter.id}
          data-scroll-section-label-mobile={activeChapter.id}
          data-chapter-pill-visible={chapterPillVisible || undefined}
          aria-hidden
          className={`rise pointer-events-none fixed right-[max(0.75rem,env(safe-area-inset-right,0px))] top-[calc(4.25rem+env(safe-area-inset-top,0px))] z-30 inline-flex max-w-[calc(100vw-1.5rem)] items-center gap-1.5 truncate rounded-full border hairline bg-[#0B0C0A]/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-silver-100 backdrop-blur-md transition-[opacity,transform,visibility] duration-500 ease-out motion-reduce:transition-none lg:hidden ${
            chapterPillVisible
              ? "visible translate-y-0 opacity-100"
              : "invisible -translate-y-1 opacity-0"
          }`}
        >
          <span className="font-bold text-[#C6F135]">
            {String(activeIndex + 1).padStart(2, "0")}
          </span>
          <span aria-hidden className="h-3 w-px bg-[#C6F135]/50" />
          <span className="truncate">{activeChapter.label}</span>
        </span>
      )}
      {/* Chapter rail sits on its own blurred pill so the dots never read
          as stray marks over card/text edges at the right margin.
          overflow-visible (not hidden) so each dot's hover/focus label
          can slide out to the left of the rail instead of clipping. */}
      <div
        data-side-rail="labels"
        className="fixed right-[max(0.75rem,env(safe-area-inset-right,0px))] top-1/2 z-30 hidden h-[min(560px,calc(100dvh-6rem))] -translate-y-1/2 flex-col items-center justify-between gap-1 rounded-full border hairline bg-[#0B0C0A]/55 px-1 py-3 backdrop-blur-md lg:flex"
      >
        <span
          key={activeChapter.id}
          data-scroll-section-label={activeChapter.id}
          aria-hidden
          className="rise mb-1 flex h-36 shrink-0 flex-col items-center justify-start gap-2 overflow-hidden [@media(max-height:560px)]:hidden"
        >
          <span className="text-[9px] font-bold tracking-[0.18em] text-[#C6F135]">
            {String(activeIndex + 1).padStart(2, "0")}
          </span>
          <span className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.24em] text-silver-100 [writing-mode:vertical-rl]">
            {activeChapter.label}
          </span>
          <span aria-hidden className="h-6 w-px bg-[#C6F135]/50" />
        </span>
        {chapters.map((c, i) => (
          <a
            key={c.id}
            href={`#${c.id}`}
            aria-label={c.label}
            aria-current={active === c.id ? "true" : undefined}
            data-side-rail-dot={c.id}
            className="group relative flex h-6 w-6 items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[.97] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            {/* Side-rail label: slides out left of the dot on hover /
                keyboard focus (active chapter also names itself in the
                vertical label at the rail's head). */}
            <span
              aria-hidden
              data-side-rail-label={c.id}
              className={`pointer-events-none absolute right-full top-1/2 mr-2.5 flex -translate-y-1/2 translate-x-1 items-center gap-2 whitespace-nowrap rounded-full border bg-[#0B0C0A]/90 py-1 pl-2.5 pr-3 text-[9px] font-semibold uppercase tracking-[0.2em] shadow-lg backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none ${
                active === c.id
                  ? "border-[#C6F135]/60 text-silver-100 opacity-0"
                  : "hairline text-silver-300 opacity-0"
              }`}
            >
              <span className="font-bold text-[#C6F135]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span aria-hidden className="h-3 w-px bg-[#C6F135]/50" />
              {c.label}
            </span>
            <span
              aria-hidden
              className={`block rounded-full transition-all duration-500 ${active === c.id ? "h-2.5 w-2.5 bg-[#C6F135]" : "h-1.5 w-1.5 bg-silver-300/70 group-hover:bg-[#C6F135]/70"}`}
            />
          </a>
        ))}
      </div>
    </>
  );
}
