"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useAnimationControls } from "motion/react";
import { ArrowUpRight, Github, Linkedin, Mail } from "lucide-react";
import { usePortfolioStore, type AudienceMode } from "@/lib/store";
import { ResumeButton } from "@/components/ResumeViewer";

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
    { id: "hero", label: "Intern Profile" },
    { id: "cards", label: "All Projects" },
    { id: "work", label: "Flagships" },
    { id: "identity", label: "Identity" },
    { id: "toolbox", label: "Skills" },
    { id: "timeline", label: "Track Record" },
    { id: "credentials", label: "Credentials" },
    { id: "direction", label: "Direction" },
    { id: "contact", label: "Contact" },
  ],
  client: [
    { id: "hero", label: "Studio" },
    { id: "services", label: "Services + Prices" },
    { id: "cards", label: "Work" },
    { id: "map", label: "Services Map" },
    { id: "case-study", label: "Case Study" },
    { id: "plan", label: "Plan" },
    { id: "why", label: "Why Me" },
    { id: "faq", label: "FAQ" },
    { id: "contact", label: "Contact" },
  ],
};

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

/* Mode-toggle morph (~2.8s, premium re-orientation): the audience swap
   itself is instant (new content is clickable from the first frame —
   nothing ever overlays with pointer events or blocks it), while the
   header dial/label/hairline, a pointer-events-none light sweep, the
   hero pitch + stats/pricing crossfade-rise, and the Stage sculpture's
   side-crossing (Stage.tsx springs on the same mode change) all play
   over the morph so the switch reads deliberate, not a page glitch.
   Rapid clicks re-target everything mid-flight (dial controls, WAAPI
   hero animations cancelled + restarted, sculpture spring reverses);
   reduced motion collapses everything to an instant swap. */
const MORPH_MS = 2800;
const MORPH_EASE = [0.22, 1, 0.36, 1] as const;

export default function Nav() {
  const mode = usePortfolioStore((s) => s.mode);
  const setMode = usePortfolioStore((s) => s.setMode);
  const [active, setActive] = useState("hero");
  const [morph, setMorph] = useState<{
    id: number;
    reduced: boolean;
    active: boolean;
    dir: 1 | -1;
  } | null>(null);
  const morphSeq = useRef(0);
  const morphTimer = useRef<number | null>(null);
  /* In-flight hero crossfade-rise animations (WAAPI), so a rapid
     re-click cancels and restarts them instead of stacking. */
  const heroAnims = useRef<Animation[]>([]);
  /* Dial rest angle points at the selected side of the toggle:
     recruiter (left tab) = -90deg, client (right tab) = +90deg. The ref
     holds the accumulated target so an interrupted spin re-targets from
     wherever the dial currently is instead of snapping back. */
  const dialAngle = useRef(mode === "client" ? 90 : -90);
  const dialControls = useAnimationControls();

  useEffect(
    () => () => {
      if (morphTimer.current !== null) window.clearTimeout(morphTimer.current);
      heroAnims.current.forEach((a) => a.cancel());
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
    setMorph({ id: seq, reduced, active: true, dir: next === "client" ? 1 : -1 });
    morphTimer.current = window.setTimeout(() => {
      if (morphSeq.current === seq)
        setMorph((m) => (m && m.id === seq ? { ...m, active: false } : m));
    }, MORPH_MS);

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
      /* Full 2.8s dial turn with a gentle swell mid-crossing; starting
         again mid-flight re-targets from the current angle (interrupt). */
      void dialControls.start({
        rotate: dialAngle.current,
        scale: [1, 1.28, 1],
        transition: { duration: MORPH_MS / 1000, ease: [...MORPH_EASE], times: [0, 0.45, 1] },
      });
    }

    setMode(next);

    /* Shareable URL without a history entry or reload; other params are
       preserved and the stale section hash is dropped (we land on hero). */
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("mode", next);
      url.hash = "";
      window.history.replaceState(window.history.state, "", url);
    } catch {
      /* Sandboxed frames can reject replaceState; the swap still stands. */
    }

    /* Land on the new mode's hero immediately. Instant (not smooth) on
       purpose: Lenis (ScrollRig) owns animated scrolling and would fight
       a native smooth scrollTo, and the morph plays in the fixed header
       either way. */
    setActive("hero");
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      if (reduced || morphSeq.current !== seq) return;
      /* Hero content morph: the swapped pitch block and the
         stats/pricing block crossfade + rise with a stagger, timed to
         settle as the sculpture finishes crossing (~2.8s). WAAPI only —
         pointer events are never touched, so CTAs stay clickable
         throughout; a re-click cancels these above and restarts.
         Selectors are structural with guards: if the hero layout ever
         changes, this simply no-ops instead of breaking the swap. */
      const hero = document.getElementById("hero");
      const band = hero?.lastElementChild?.firstElementChild;
      const blocks = band ? Array.from(band.children) : [];
      blocks.forEach((el, i) => {
        if (!(el instanceof HTMLElement)) return;
        heroAnims.current.push(
          el.animate(
            [
              { opacity: 0.1, transform: "translateY(30px)", filter: "blur(6px)" },
              { opacity: 1, transform: "translateY(0px)", filter: "blur(0px)" },
            ],
            {
              duration: 1700,
              delay: 200 + i * 280,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              fill: "backwards",
            },
          ),
        );
      });
      /* Side rails carry Tailwind transforms — fade opacity only. */
      hero?.querySelectorAll(".vertical-label").forEach((el) => {
        if (!(el instanceof HTMLElement)) return;
        heroAnims.current.push(
          el.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 1900,
            delay: 350,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "backwards",
          }),
        );
      });
    });
  };
  const chapters = chaptersByMode[mode];
  const navLink = (id: string) => ({
    className: `link-underline inline-block whitespace-nowrap pb-1 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[#C6F135] focus-visible:text-[#C6F135] active:scale-[.97] motion-reduce:transition-none motion-reduce:active:scale-100 ${active === id ? "text-[#C6F135]" : ""}`,
    style: active === id ? { backgroundSize: "100% 1px" } : undefined,
    "aria-current": active === id ? ("true" as const) : undefined,
  });

  // Document title follows the audience mode, so a recruiter tab/bookmark
  // never carries the freelance positioning (and vice versa). The static
  // metadata title in layout.tsx matches the client default for SSR.
  useEffect(() => {
    document.title =
      mode === "recruiter"
        ? "Swapnil Thite — Software Engineering / AI Product Intern"
        : "Swapnil Thite — Premium Websites & AI Products";
  }, [mode]);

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

  return (
    <>
      {/* Scroll progress bar lives in Effects' <ScrollProgress /> (page.tsx) —
          no duplicate mobile bar here. */}
      {/* Morph light sweep: a soft lime/silver band crosses the viewport
          in the toggle's direction over the full 2.8s, echoing the
          sculpture's side-crossing. Pointer-events-none, below the
          header, unmounts when the morph timer ends. */}
      {morph?.active && !morph.reduced && (
        <motion.div
          key={morph.id}
          aria-hidden
          data-morph-sweep="true"
          className="pointer-events-none fixed inset-y-0 left-0 z-30 w-[45vw]"
          style={{
            background:
              "linear-gradient(100deg, transparent 0%, rgba(198,241,53,0.16) 42%, rgba(214,216,221,0.22) 55%, transparent 100%)",
          }}
          initial={{ x: morph.dir > 0 ? "-55vw" : "115vw", opacity: 0, skewX: -8 * morph.dir }}
          animate={{ x: morph.dir > 0 ? "115vw" : "-55vw", opacity: [0, 1, 1, 0] }}
          transition={{ duration: MORPH_MS / 1000, ease: [...MORPH_EASE], times: [0, 0.18, 0.75, 1] }}
        />
      )}
      <header className="fixed inset-x-0 top-0 z-40 border-b hairline bg-[#0B0C0A]/70 backdrop-blur-md">
        {/* QA fix (2026-12-16): one compact row at every width. The old
            mobile header wrapped to two rows / 149px tall, covering
            section eyebrows on anchor jumps and eating ~18% of a phone
            viewport while scrolling. */}
        <div className="mx-auto flex h-16 max-w-[1440px] flex-nowrap items-center justify-between gap-x-2 px-4 sm:gap-x-3 sm:px-5 md:px-10 xl:px-14">
          <span className="flex shrink-0 items-center gap-4">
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
            {mode === "recruiter" && (
              <span className="hidden whitespace-nowrap text-[10px] font-semibold tracking-[0.18em] text-silver-300 min-[1400px]:block">
                SOFTWARE ENGINEERING / AI PRODUCT INTERN
              </span>
            )}
          </span>
          <nav className="hidden shrink-0 items-center gap-4 text-[11px] font-medium tracking-[0.12em] text-silver-300 lg:flex xl:gap-7 xl:text-xs xl:tracking-[0.18em]" aria-label="Sections">
            {mode === "recruiter" ? (
              <>
                <a {...navLink("cards")} href="#cards">ALL PROJECTS</a>
                <a {...navLink("toolbox")} href="#toolbox">SKILLS</a>
                <a {...navLink("timeline")} href="#timeline">TRACK RECORD</a>
              </>
            ) : (
              <>
                <a {...navLink("services")} href="#services">SERVICES + PRICES</a>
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
                aria-label="Audience mode"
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
                    aria-label={m === "recruiter" ? "Recruiter mode — internships" : "Client mode"}
                    onClick={() => switchMode(m)}
                    className={`relative inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-full px-2 text-[10px] font-semibold tracking-wider transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[.97] motion-reduce:transition-none motion-reduce:active:scale-100 min-[480px]:px-2.5 min-[480px]:text-[11px] sm:px-4 ${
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
                            : { type: "spring", stiffness: 320, damping: 32, mass: 0.9 }
                        }
                      />
                    )}
                    <span className="relative">{m === "recruiter" ? "RECRUITER" : "CLIENT"}</span>
                  </button>
                ))}
              </div>
              {/* Morph progress hairline — purely decorative, never blocks. */}
              {morph?.active && !morph.reduced && (
                <motion.span
                  key={morph.id}
                  aria-hidden
                  className="pointer-events-none absolute -bottom-[5px] left-3 right-3 h-px origin-left bg-[#C6F135]"
                  initial={{ scaleX: 0, opacity: 1 }}
                  animate={{ scaleX: 1, opacity: 0 }}
                  transition={{
                    duration: MORPH_MS / 1000,
                    ease: [...MORPH_EASE],
                    opacity: { duration: 0.3, delay: MORPH_MS / 1000 - 0.3 },
                  }}
                />
              )}
              {/* Orientation label: names the view you just landed in while
                  the morph plays, then fades. Always in the DOM as a polite
                  live region so the switch is announced; pointer-events
                  none, so it can never block the hero beneath it. */}
              <motion.span
                role="status"
                aria-live="polite"
                className="pointer-events-none absolute right-0 top-full z-10 mt-2.5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border hairline bg-[#0B0C0A]/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-silver-100 shadow-lg backdrop-blur-md"
                initial={false}
                animate={morph?.active ? { opacity: 1, y: 0 } : { opacity: 0, y: -4 }}
                transition={
                  morph?.reduced ? { duration: 0 } : { duration: 0.5, ease: [...MORPH_EASE] }
                }
              >
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135]" />
                {mode === "client"
                  ? "Client view · services + pricing"
                  : "Recruiter view · projects + proof"}
              </motion.span>
            </div>
            {mode === "recruiter" ? (
              <ResumeButton label="RESUME" className="hidden min-h-10 items-center gap-1.5 rounded-full border border-silver-100/70 px-5 text-[11px] font-semibold tracking-wider transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px hover:bg-silver-100 hover:text-ink hover:shadow-[0_10px_30px_rgba(214,216,221,0.18)] active:scale-[.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:inline-flex" />
            ) : (
              <a href="https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20want%20a%20quote." target="_blank" rel="noreferrer" className="group relative hidden min-h-10 items-center gap-1.5 overflow-hidden rounded-full bg-[#C6F135] px-5 text-[11px] font-semibold tracking-wider text-[#0B0C0A] transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px hover:bg-[#D8FF5C] hover:shadow-[0_10px_30px_rgba(198,241,53,0.35)] focus-visible:bg-[#D8FF5C] active:scale-[.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 sm:inline-flex">
                {/* Shine sweep on hover/focus — decorative, never blocks. */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[320%] group-focus-visible:translate-x-[320%] motion-reduce:hidden"
                />
                <span className="relative">
                  <RollLabel text="GET A QUOTE" />
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="relative h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                />
              </a>
            )}
          </div>
        </div>
      </header>
      {/* Chapter rail sits on its own blurred pill so the dots never read
          as stray marks over card/text edges at the right margin. */}
      <div className="fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-1 rounded-full border hairline bg-[#0B0C0A]/55 py-2 backdrop-blur-md lg:flex">
        {chapters.map((c) => (
          <a
            key={c.id}
            href={`#${c.id}`}
            title={c.label}
            aria-label={c.label}
            className="group flex h-6 w-6 items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[.97] motion-reduce:transition-none motion-reduce:active:scale-100"
          >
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
