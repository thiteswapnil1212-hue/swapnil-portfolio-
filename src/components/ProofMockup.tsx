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
 *  - 3 live builds + 10 projects with badges: src/content/projects.ts,
 *    public/llms-full.txt ("only ANVIX, SkillGrid and Mauli Interior
 *    are live").
 *  - SkillGrid APK direct download 1.1 MB: src/content/apps.ts +
 *    public/downloads/skillgrid.apk.
 *  - Open source, verified 2026-12-26: 1 PR merged (AFFiNE #16127,
 *    2026-12-25) + 15 in review — Excalidraw, Documenso, Immich,
 *    Hoppscotch, Plane, Linkwarden, Langfuse, Supabase, PLANKA,
 *    Backstage, Appsmith, PostHog, Umami, Plausible, Ant Design. This tally drifts as PRs merge/close —
 *    re-check before push.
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
    body: "ANVIX, SkillGrid and the Mauli Interior website — open them, use them.",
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
    title: "10 projects",
    body: "Every card carries its Live, Demo or Concept badge — open any build and see where it stands.",
    href: "#cards",
    cta: "All 10 builds",
    external: false,
  },
  {
    icon: Github,
    title: "1 PR merged · 15 in review",
    body: "Open source: AFFiNE merged. In review across Excalidraw, Documenso, Immich, Hoppscotch, Plane, Linkwarden, Langfuse, Supabase, PLANKA, Backstage, Appsmith, PostHog, Umami, Plausible and Ant Design.",
    href: "https://github.com/thiteswapnil1212-hue",
    cta: "GitHub profile",
    external: true,
  },
];

const steps = [
  ["01", "Send your business name", "One WhatsApp message. That is all Swapnil needs to start."],
  ["02", "Mockup in 2 days", "Your homepage, designed for your business."],
  ["03", "Like it? We build it", "Fixed quote in writing, design approved first, 50% advance, 50% on launch."],
];

export function ProofMockup() {
  return (
    <section
      id="proof"
      data-sticky-standdown="proof"
      aria-label="Proof and homepage mockup"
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
        <span aria-hidden className="eyebrow-rule" />
        PROOF <span className="eyebrow-chapter">/ LIVE WORK</span>
      </p>
      <h2 data-reveal className="display relative mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">
        Work you can <span className="accent-word text-[#C6F135]">open.</span>
      </h2>
      <p data-reveal className="relative mt-5 max-w-xl leading-relaxed text-silver-300">
        Everything below opens, installs or reads in public.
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
        <p className="flex items-center gap-3.5 lockup-label font-semibold text-silver-300"><span aria-hidden className="eyebrow-rule" /><span>FREE HOMEPAGE MOCKUP <span className="eyebrow-chapter">/ 2 DAYS</span></span></p>
        <h3 className="display mt-3 text-3xl font-semibold uppercase leading-[0.95] md:text-5xl">
          See your homepage <span className="accent-word text-[#C6F135]">first.</span>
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
            aria-label="WhatsApp — get my homepage mockup"
            className="btn-shine group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#C6F135] px-7 text-xs font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] focus-visible:bg-[#D8FF5C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6F135] active:scale-[.97] motion-reduce:transition-none"
          >
            GET MY FREE MOCKUP
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
          </a>
          <p className="text-sm text-silver-300">
            Replies within 24 hours.
          </p>
        </div>
      </div>
    </section>
  );
}
