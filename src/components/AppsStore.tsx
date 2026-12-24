import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Download,
  Share,
  Smartphone,
} from "lucide-react";
import { installUrl, storeApps, type StoreApp } from "@/content/apps";
import { AppsStrip } from "@/components/AppsStrip";

/**
 * Play Store-style apps store (/apps + /apps/<slug>) — layout
 * principles only, no Google branding. Fix lane 2026-12-23 (Swapnil:
 * "button nhi diya... page relateble nhi... feel na ek hi web hai"):
 * the first version skipped all portfolio chrome for lightness and
 * read as a different site. Now it carries the portfolio's own
 * header (ST. wordmark, section links, lime CTA), lockup eyebrows,
 * uppercase Clash headings, blueprint + orbit-ring motif and the
 * site's entry choreography (headline rise, 70ms card stagger, icon
 * pop) — same website, store layout. Still mobile-first: small icon
 * tiles (52px list / 64px detail), Install/Open button on EVERY row,
 * >=44px tap targets, sticky thumb Install bar on detail, light CSS
 * motif instead of the R3F canvas. Honest labels: Install only where
 * PWA installability was verified (src/content/apps.ts); no
 * ratings/downloads/sizes invented.
 */

const rise = (i: number) => ({ animationDelay: `${i * 70}ms` });

function AppIcon({
  app,
  size = 52,
  pop = false,
}: {
  app: StoreApp;
  size?: number;
  pop?: boolean;
}) {
  return (
    <span
      aria-hidden
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-[22%] border border-white/10 bg-[#141613] ${
        pop ? "apps-icon-pop" : ""
      }`}
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={app.image}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover opacity-45"
      />
      <span className="display relative text-[15px] font-semibold tracking-tight text-white">
        {app.monogram}
        <span className="text-[#C6F135]">.</span>
      </span>
    </span>
  );
}

/** Orbit-ring motif: the hero/contact chrome ring + lime arc, as
 *  light SVG. Sits behind content, never crosses text. */
function RingMotif({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 200"
      fill="none"
      className={`pointer-events-none absolute ${className}`}
    >
      <circle cx="100" cy="100" r="88" stroke="rgba(220,222,228,0.22)" strokeWidth="1.5" />
      <circle
        cx="100"
        cy="100"
        r="88"
        stroke="#C6F135"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="120 433"
        transform="rotate(-90 100 100)"
        className="apps-ring-draw"
      />
      <circle cx="100" cy="100" r="64" stroke="rgba(220,222,228,0.12)" strokeWidth="1" />
      <circle cx="100" cy="12" r="3.5" fill="#C6F135" />
    </svg>
  );
}

/** Shared portfolio header — same ST. wordmark, hairline, blur and
 *  lime CTA language as the main Nav, so /apps reads as one website. */
function AppsHeader() {
  return (
    <header className="sticky top-0 z-40 border-b hairline bg-[#0B0C0A]/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl flex-nowrap items-center justify-between gap-x-2 px-4 sm:gap-x-3 sm:px-5 md:px-10">
        <Link
          href="/"
          aria-label="Swapnil Thite home"
          className="display inline-flex min-h-11 items-center gap-2.5 text-xl font-bold tracking-wide"
        >
          ST<span aria-hidden className="-ml-2.5 text-[#C6F135]">.</span>
          <span className="hidden text-[11px] font-medium uppercase tracking-[0.18em] text-silver-300 min-[420px]:inline">
            Swapnil Thite
          </span>
        </Link>
        <nav
          aria-label="Sections"
          className="flex items-center gap-4 text-[11px] font-medium tracking-[0.12em] text-silver-300 sm:gap-7 sm:text-xs sm:tracking-[0.18em]"
        >
          <Link href="/#cards" className="link-underline inline-flex min-h-11 items-center">
            WORK
          </Link>
          <span aria-current="page" className="inline-flex min-h-11 items-center font-semibold text-[#C6F135]">
            APPS
          </span>
          <Link href="/#contact" className="link-underline inline-flex min-h-11 items-center">
            CONTACT
          </Link>
        </nav>
        <Link
          href="/#contact"
          className="cta-shine group hidden min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#C6F135] px-5 text-[11px] font-semibold tracking-wider text-[#0B0C0A] transition hover:bg-[#D8FF5C] sm:inline-flex"
        >
          START A PROJECT
          <ArrowUpRight aria-hidden className="cta-arrow cta-arrow--diag h-3.5 w-3.5" />
        </Link>
      </div>
    </header>
  );
}

function QrCode({ app }: { app: StoreApp }) {
  const { size, data } = app.qr;
  const bytes = Buffer.from(data, "base64");
  const cells: string[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      if (bytes[i >> 3] & (0x80 >> (i & 7))) cells.push(`M${x} ${y}h1v1h-1z`);
    }
  }
  return (
    <svg
      viewBox={`-2 -2 ${size + 4} ${size + 4}`}
      className="h-36 w-36 rounded-2xl bg-white p-0"
      role="img"
      aria-label={`QR code to open ${app.name} on your phone`}
    >
      <rect x={-2} y={-2} width={size + 4} height={size + 4} fill="#ffffff" />
      <path d={cells.join("")} fill="#0B0C0A" />
    </svg>
  );
}

/** Install (lime) / Open (outline) action. `compact` = list-row size,
 *  still a >=44px thumb target. */
function InstallButton({
  app,
  className = "",
  compact = false,
}: {
  app: StoreApp;
  className?: string;
  compact?: boolean;
}) {
  const label = app.apk ? "Download" : app.installable ? "Install" : "Open";
  return (
    <a
      href={app.apk ? app.apk.href : installUrl(app)}
      {...(app.apk
        ? { download: "skillgrid.apk" }
        : { target: "_blank", rel: "noopener noreferrer" })}
      aria-label={`${label} ${app.name}${app.apk ? " Android APK" : ""}`}
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full font-semibold ${
        compact ? "min-h-11 px-4 text-sm" : "min-h-[48px] px-7 text-[15px]"
      } ${
        app.installable
          ? "cta-shine bg-[#C6F135] text-[#0B0C0A] transition hover:bg-[#D8FF5C]"
          : "border hairline text-silver-100 transition hover:border-[#C6F135]/60 hover:text-[#C6F135]"
      } ${className}`}
    >
      {app.apk || app.installable ? (
        <Download size={compact ? 16 : 18} aria-hidden />
      ) : (
        <ArrowUpRight size={compact ? 16 : 18} aria-hidden className="cta-arrow cta-arrow--diag" />
      )}
      <span className="btn-roll">
        <span>{label}</span>
        <span aria-hidden>{label}</span>
      </span>
    </a>
  );
}

/** List row: body tap = detail page, button tap = install/open. The
 *  two targets are siblings, never nested, so taps cannot conflict. */
function AppRow({ app, index = 0 }: { app: StoreApp; index?: number }) {
  return (
    <div
      className="apps-rise flex min-h-[76px] items-center gap-3 rounded-3xl border border-white/[.07] bg-[#141613]/70 px-3 py-2.5 transition hover:border-[#C6F135]/35"
      style={rise(index)}
    >
      <Link
        href={`/apps/${app.slug}`}
        className="group flex min-h-11 min-w-0 flex-1 items-center gap-3.5"
        aria-label={`${app.name} details`}
      >
        <AppIcon app={app} pop />
        <span className="min-w-0 flex-1">
          <span className="card-title block truncate text-[15px] font-semibold leading-snug">
            {app.name}
          </span>
          <span className="block truncate text-[13px] leading-snug text-zinc-400">
            {app.category}
          </span>
          <span className="mt-0.5 block text-[12px] font-medium leading-snug text-[#C6F135]">
            {app.apk
              ? `Free · Android APK · ${app.apk.sizeLabel}`
              : app.installable
                ? "Free · Installable"
                : `Free · ${app.badge}`}
          </span>
        </span>
        <ChevronRight
          size={18}
          aria-hidden
          className="shrink-0 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-[#C6F135]"
        />
      </Link>
      <InstallButton app={app} compact />
    </div>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2.5 lockup-label font-semibold text-silver-300">
      <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-[#C6F135]" />
      {children}
    </p>
  );
}

export function AppsList() {
  const featured = storeApps[0];
  return (
    <>
      <AppsHeader />
      <div className="relative mx-auto w-full max-w-2xl px-4 pb-16 sm:px-6">
        {/* Hero: blueprint + orbit ring, same stage language as home */}
        <section className="blueprint relative overflow-hidden pb-2 pt-8 md:pt-12">
          <RingMotif className="-right-16 -top-10 h-52 w-52 opacity-70 sm:-right-8 sm:h-64 sm:w-64" />
          <div className="apps-rise relative" style={rise(0)}>
            <Eyebrow>
              GET MY APPS <span className="text-[#C6F135]">/ MOBILE</span>
            </Eyebrow>
          </div>
          <h1 className="display relative mt-4 text-5xl font-semibold uppercase leading-[0.95] text-zinc-50 md:text-6xl">
            <span className="word-mask">
              <span className="word-rise" style={{ animationDelay: "60ms" }}>Apps</span>
            </span>{" "}
            <span className="word-mask">
              <span className="word-rise" style={{ animationDelay: "130ms" }}>on</span>
            </span>{" "}
            <span className="word-mask">
              <span className="word-rise" style={{ animationDelay: "200ms" }}>your</span>
            </span>{" "}
            <span className="word-mask">
              <span className="word-rise accent-word" style={{ animationDelay: "270ms" }}>mobile.</span>
            </span>
          </h1>
          <p className="apps-rise relative mt-4 max-w-md text-[15px] leading-relaxed text-zinc-400" style={rise(3)}>
            Free apps by Swapnil Thite. SkillGrid downloads direct as an
            Android app — tap Download, install, done.
          </p>
          <div className="apps-rise relative mt-5 flex items-center gap-3" style={rise(4)}>
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#C6F135]/50 bg-[radial-gradient(circle_at_50%_35%,#3a3e35,#141613_75%)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/swapnil-cutout.webp"
                alt="Swapnil Thite"
                loading="lazy"
                className="h-full w-full object-cover object-top brightness-125"
              />
            </span>
            <p className="text-sm leading-snug text-zinc-400">
              <span className="font-semibold text-zinc-100">Swapnil Thite</span>
              <span className="block text-[13px]">Builder · Pune, India</span>
            </p>
          </div>
        </section>

        {/* Featured: SkillGrid */}
        <section
          aria-label="Featured app"
          className="apps-rise mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[#141613]"
          style={rise(5)}
        >
          <Link href={`/apps/${featured.slug}`} className="group block" aria-label={`${featured.name} details`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={featured.image}
              alt={`${featured.name} screenshot`}
              loading="eager"
              className="aspect-[16/9] w-full object-cover object-top transition duration-500 group-hover:scale-[1.02]"
            />
          </Link>
          <div className="flex items-center gap-3.5 p-4">
            <AppIcon app={featured} size={56} pop />
            <div className="min-w-0 flex-1">
              <p className="lockup-label font-semibold text-[#C6F135]">FEATURED</p>
              <p className="truncate text-base font-semibold text-zinc-50">{featured.name}</p>
              <p className="truncate text-[13px] text-zinc-400">{featured.tagline}</p>
            </div>
            <InstallButton app={featured} className="px-5" />
          </div>
          {featured.apk && (
            <p className="border-t border-white/[.06] px-4 py-2.5 text-[12px] text-zinc-500">
              Android APK · v{featured.apk.version} · {featured.apk.sizeLabel} · one-time allow
              install from browser ·{" "}
              <a
                href={installUrl(featured)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-zinc-300 underline decoration-[#C6F135]/60 underline-offset-4 transition hover:text-[#C6F135]"
              >
                web install instead
              </a>
            </p>
          )}
        </section>

        <div className="apps-rise mt-10" style={rise(6)}>
          <Eyebrow>
            ALL APPS <span className="text-[#C6F135]">/ {String(storeApps.length).padStart(2, "0")}</span>
          </Eyebrow>
        </div>
        <div className="mt-4 space-y-2.5">
          {storeApps.map((app, i) => (
            <AppRow key={app.slug} app={app} index={7 + i} />
          ))}
        </div>
        <p className="mt-8 text-[13px] leading-relaxed text-zinc-500">
          Built by Swapnil Thite, Pune. SkillGrid APK: one-time allow
          install from your browser. On iPhone use Share → Add to Home Screen.
        </p>
        <Link
          href="/"
          className="group mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-zinc-300 transition hover:text-[#C6F135]"
        >
          <ArrowLeft size={18} aria-hidden className="transition group-hover:-translate-x-0.5" />
          Back to portfolio
        </Link>
      </div>
    </>
  );
}

export function AppDetail({ app }: { app: StoreApp }) {
  const others = storeApps.filter((a) => a.slug !== app.slug);
  return (
    <>
      <AppsHeader />
      <div className="relative mx-auto w-full max-w-2xl px-4 pb-32 sm:px-6 md:pb-16">
        <section className="blueprint relative overflow-hidden pt-6 md:pt-10">
          <RingMotif className="-right-20 -top-16 h-56 w-56 opacity-60" />
          <Link
            href="/apps"
            className="group relative inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-zinc-300 transition hover:text-[#C6F135]"
          >
            <ArrowLeft size={18} aria-hidden className="transition group-hover:-translate-x-0.5" />
            All apps
          </Link>

          <header className="apps-rise relative mt-2 flex items-start gap-4" style={rise(0)}>
            <AppIcon app={app} size={64} pop />
            <div className="min-w-0 flex-1">
              <h1 className="display text-[30px] font-semibold uppercase leading-tight text-zinc-50">
                {app.name}
              </h1>
              <p className="mt-0.5 text-sm font-medium text-[#C6F135]">Swapnil Thite</p>
              <p className="mt-0.5 text-[13px] text-zinc-400">
                {app.category} · {app.badge}
              </p>
            </div>
          </header>
        </section>

        <div className="apps-rise mt-6 hidden items-center gap-5 md:flex" style={rise(1)}>
          <InstallButton app={app} />
          <p className="text-[13px] leading-relaxed text-zinc-400">
            {app.apk
              ? `Android APK · v${app.apk.version} · ${app.apk.sizeLabel}. Scan to download on your phone:`
              : app.installable
                ? "Free web app · No Play Store needed. Scan to install on your phone:"
                : "Free web app. Scan to open on your phone:"}
          </p>
          <QrCode app={app} />
        </div>
        <p className="apps-rise mt-4 text-[13px] font-medium text-zinc-400 md:hidden" style={rise(1)}>
          {app.apk
            ? `Android APK · v${app.apk.version} · ${app.apk.sizeLabel}. Tap Download below — the file downloads, open it and install.`
            : app.installable
              ? "Free web app · No Play Store needed. Tap Install below — the app opens, then confirm Install in the popup."
              : "Free web app"}
        </p>
        {app.apk && (
          <p className="apps-rise mt-2 text-[13px] text-zinc-500" style={rise(1)}>
            Prefer no download?{" "}
            <a
              href={installUrl(app)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-zinc-300 underline decoration-[#C6F135]/60 underline-offset-4 transition hover:text-[#C6F135]"
            >
              Install the web app instead
            </a>
          </p>
        )}

        <div className="apps-rise" style={rise(2)}>
          <AppsStrip
            image={app.image}
            alt={`${app.name} screenshot`}
            features={app.features}
          />
        </div>

        <section aria-label="About this app" className="apps-rise mt-8" style={rise(3)}>
          <Eyebrow>
            ABOUT <span className="text-[#C6F135]">/ THIS APP</span>
          </Eyebrow>
          <p className="mt-3 text-[15px] leading-relaxed text-zinc-300">{app.about}</p>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">{app.result}</p>
        </section>

        <section aria-label="Features" className="apps-rise mt-8" style={rise(4)}>
          <Eyebrow>
            FEATURES <span className="text-[#C6F135]">/ {String(app.features.length).padStart(2, "0")}</span>
          </Eyebrow>
          <ul className="mt-3 space-y-2.5">
            {app.features.map((f) => (
              <li key={f} className="flex gap-2.5 text-[15px] leading-relaxed text-zinc-300">
                <Check size={18} aria-hidden className="mt-0.5 shrink-0 text-[#C6F135]" />
                {f}
              </li>
            ))}
          </ul>
        </section>

        {app.installable && (
          <section
            aria-label="How to install"
            className="apps-rise relative mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[#141613] p-4"
            style={rise(5)}
          >
            <RingMotif className="-bottom-24 -right-16 h-44 w-44 opacity-40" />
            <h2 className="display relative text-lg font-semibold uppercase text-zinc-50">
              How install works
            </h2>
            <ol className="relative mt-3 space-y-2.5 text-[15px] leading-relaxed text-zinc-300">
              {app.apk ? (
                <>
                  <li className="flex gap-2.5">
                    <Download size={18} aria-hidden className="mt-0.5 shrink-0 text-[#C6F135]" />
                    Android: tap Download — the {app.name} APK file downloads to your phone.
                  </li>
                  <li className="flex gap-2.5">
                    <Smartphone size={18} aria-hidden className="mt-0.5 shrink-0 text-[#C6F135]" />
                    Open the file, allow install from your browser one time, tap Install — {app.name} lands on your home screen like a normal app.
                  </li>
                </>
              ) : (
                <li className="flex gap-2.5">
                  <Smartphone size={18} aria-hidden className="mt-0.5 shrink-0 text-[#C6F135]" />
                  Android: tap Install — the app opens with an install prompt. One tap, it is on your home screen.
                </li>
              )}
              <li className="flex gap-2.5">
                <Share size={18} aria-hidden className="mt-0.5 shrink-0 text-[#C6F135]" />
                iPhone: open the app, tap Share, then Add to Home Screen.
              </li>
            </ol>
          </section>
        )}

        <div className="apps-rise mt-10" style={rise(6)}>
          <Eyebrow>
            MORE APPS <span className="text-[#C6F135]">/ BY SWAPNIL</span>
          </Eyebrow>
        </div>
        <div className="mt-4 space-y-2.5">
          {others.map((a, i) => (
            <AppRow key={a.slug} app={a} index={7 + i} />
          ))}
        </div>

        {/* Sticky thumb Install bar — mobile only, safe-area aware */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t hairline bg-[#0B0C0A]/92 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-3 backdrop-blur md:hidden">
          <InstallButton app={app} className="w-full" />
        </div>
      </div>
    </>
  );
}

/** Client-mode entry card linking to /apps — same card, eyebrow and
 *  button language as the rest of the portfolio, with an explicit
 *  "Get apps" button so the action is unmissable. */
export function AppsEntry() {
  return (
    <section aria-label="Get my apps on your mobile" className="relative z-10 mx-auto w-full max-w-6xl px-5 py-10 md:py-14">
      <Link
        href="/apps"
        className="group relative block overflow-hidden rounded-3xl border border-white/10 bg-[#141613] p-5 transition hover:border-[#C6F135]/40 sm:p-6"
      >
        <RingMotif className="-right-14 -top-20 h-52 w-52 opacity-50" />
        <span className="relative block">
          <Eyebrow>
            MY APPS <span className="text-[#C6F135]">/ ON YOUR MOBILE</span>
          </Eyebrow>
          <span className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-4">
            <span className="flex -space-x-2.5" aria-hidden>
              {storeApps.slice(0, 3).map((app) => (
                <span key={app.slug} className="rounded-[22%] ring-2 ring-[#141613]">
                  <AppIcon app={app} size={48} />
                </span>
              ))}
            </span>
            <span className="min-w-[220px] flex-1">
              <span className="display block text-2xl font-semibold uppercase leading-tight text-zinc-50 sm:text-3xl">
                Get my apps on your <span className="accent-word">mobile.</span>
              </span>
              <span className="mt-1 block text-sm leading-snug text-zinc-400">
                SkillGrid, ANVIX and more — free, install in one tap.
              </span>
            </span>
            <span className="cta-shine inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#C6F135] px-6 text-[15px] font-semibold text-[#0B0C0A] transition group-hover:bg-[#D8FF5C]">
              <Smartphone size={18} aria-hidden />
              <span className="btn-roll">
                <span>Get apps</span>
                <span aria-hidden>Get apps</span>
              </span>
              <ArrowRight aria-hidden className="cta-arrow h-4 w-4" />
            </span>
          </span>
        </span>
      </Link>
    </section>
  );
}
