import { ArrowUpRight, BadgeCheck, Download, Github, Layers } from "lucide-react";

/**
 * Lane 2 — proof + free mockup (Client mode only).
 *
 * Placement: right after the apps entry card, where the visitor has
 * just seen all 10 builds and the installable apps — proof summarises
 * what they can verify themselves, then the free mockup is the
 * zero-risk next step. No hero clutter, no invented reviews, ratings
 * or numbers: every claim below is checkable from this page.
 *
 * Facts (sources):
 *  - 3 live builds + 10 honestly labelled: src/content/projects.ts,
 *    public/llms-full.txt ("only ANVIX, SkillGrid and Mauli Interior
 *    are live").
 *  - SkillGrid APK direct download 1.1 MB: src/content/apps.ts +
 *    public/downloads/skillgrid.apk.
 *  - 8 open-source PRs open, none merged: GitHub search
 *    author:thiteswapnil1212-hue is:pr is:open re-verified 2026-12-24 —
 *    Plane, Hoppscotch, Immich, Documenso, Excalidraw, Linkwarden,
 *    Langfuse, AFFiNE (2 further
 *    open PRs are on his own skillGrid repo and are not counted).
 *    This count drifts as PRs merge/close — re-check before push.
 *  - Credentials exist on the recruiter side: #credentials section.
 *  - Mauli numbers: none claimed (llms-full: "no sales numbers
 *    claimed"), so none are shown here.
 *
 * COMMITMENTS TO CONFIRM BEFORE PUSH: "mockup in 2 days" and
 * "replies within 24 hours" are Swapnil's promises to keep.
 */

const WA_MOCKUP =
  "https://wa.me/918208811046?text=Hi%20Swapnil%2C%20I%20want%20a%20free%20homepage%20mockup%20for%20my%20business%3A%20";

const proof = [
  {
    icon: BadgeCheck,
    title: "3 builds live right now",
    body: "ANVIX, SkillGrid and the Mauli Interior website — open them, use them. Not screenshots of work that never shipped.",
    href: "#cards",
    cta: "See the work",
    external: false,
  },
  {
    icon: Download,
    title: "SkillGrid APK, direct download",
    body: "A real Android app you can install from this site — 1.1 MB, tap Download, install, done. ANVIX installs too.",
    href: "/apps",
    cta: "Get the apps",
    external: false,
  },
  {
    icon: Layers,
    title: "10 projects, honestly labelled",
    body: "Live, Demo or Concept on every card. No demo dressed up as a client result, no fake ratings or download counts.",
    href: "#cards",
    cta: "All 10 builds",
    external: false,
  },
  {
    icon: Github,
    title: "Open-source PRs, in the open",
    body: "8 pull requests open for review — Plane, Hoppscotch, Immich, Documenso, Excalidraw, Linkwarden, Langfuse, AFFiNE. Honest status: open, none merged yet. Credentials sit on the recruiter side.",
    href: "https://github.com/thiteswapnil1212-hue",
    cta: "GitHub profile",
    external: true,
  },
];

const steps = [
  ["01", "Send your business name", "One WhatsApp message. That is all Swapnil needs to start."],
  ["02", "Mockup in 2 days", "Your homepage, designed for your business. Free — no payment, no obligation."],
  ["03", "Like it? We build it", "Fixed quote in writing, design approved first, 50% advance, 50% on launch."],
];

export function ProofMockup() {
  return (
    <section
      id="proof"
      data-sticky-standdown="proof"
      aria-label="Proof and free homepage mockup"
      className="relative overflow-hidden px-5 py-16 md:px-14 md:py-20"
    >
      {/* Subtle ring motif, same orbit language as the hero/apps —
          decorative only, clipped by the section, never over text. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-[#C6F135]/15 md:-right-16 md:h-96 md:w-96"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full border border-white/10 md:h-56 md:w-56"
      />
      <p data-reveal className="relative flex items-center gap-2.5 lockup-label font-semibold text-silver-300">
        <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#C6F135]" />
        PROOF <span className="text-[#C6F135]">/ CHECK IT YOURSELF</span>
      </p>
      <h2 data-reveal className="display relative mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">
        Proof, not <span className="accent-word text-[#C6F135]">promises.</span>
      </h2>
      <p data-reveal className="relative mt-5 max-w-xl leading-relaxed text-silver-300">
        No reviews wall, no star ratings, no invented numbers. Everything
        below opens, installs or reads in public.
      </p>

      <div className="relative mt-10 grid gap-px overflow-hidden rounded-2xl border hairline bg-white/10 sm:grid-cols-2">
        {proof.map(({ icon: Icon, title, body, href, cta, external }) => (
          <article key={title} data-reveal className="bg-[#141613] p-6 transition hover:bg-[#1B1E19] motion-reduce:transition-none md:p-8">
            <Icon className="h-6 w-6 text-[#C6F135]" aria-hidden />
            <h3 className="display mt-4 text-2xl font-semibold uppercase">{title}</h3>
            <p className="mt-2 leading-relaxed text-silver-300">{body}</p>
            <a
              href={href}
              {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
              className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold tracking-wider text-[#C6F135] transition hover:text-[#D8FF5C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.97] motion-reduce:transition-none"
            >
              {cta.toUpperCase()}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </article>
        ))}
      </div>

      {/* Free mockup offer — the conversion step after proof. */}
      <div
        data-reveal
        className="relative mt-5 overflow-hidden rounded-2xl border border-[#C6F135]/50 bg-[#141613] p-6 md:p-8"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full border border-[#C6F135]/20"
        />
        <p className="lockup-label font-semibold text-[#C6F135]">FREE HOMEPAGE MOCKUP / NO PAYMENT FIRST</p>
        <h3 className="display mt-3 text-3xl font-semibold uppercase leading-[0.95] md:text-5xl">
          See your homepage <span className="accent-word text-[#C6F135]">before you pay.</span>
        </h3>
        <ol className="relative mt-8 grid gap-6 md:grid-cols-3">
          {steps.map(([n, t, b]) => (
            <li key={n} data-reveal>
              <p className="display text-2xl font-semibold text-[#C6F135]">{n}</p>
              <h4 className="mt-2 font-semibold text-silver-100">{t}</h4>
              <p className="mt-1 text-sm leading-relaxed text-silver-300">{b}</p>
            </li>
          ))}
        </ol>
        <div className="relative mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            data-magnetic
            href={WA_MOCKUP}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp — get a free homepage mockup for my business"
            className="btn-shine group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] focus-visible:bg-[#D8FF5C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.97] motion-reduce:transition-none"
          >
            GET MY FREE MOCKUP
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
          </a>
          <p className="text-sm text-silver-300">
            Replies within 24 hours. Don&apos;t like the mockup? Pay nothing.
          </p>
        </div>
      </div>
    </section>
  );
}
