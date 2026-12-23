import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, ChevronRight, Download, Share, Smartphone } from "lucide-react";
import { installUrl, storeApps, type StoreApp } from "@/content/apps";

/**
 * Play Store-style apps store (/apps + /apps/<slug>) — layout
 * principles only, no Google branding. Mobile-first: this page is
 * opened on phones. Small icon tiles (52px list / 64px detail),
 * compact rows, >=44px tap targets, sticky thumb Install bar on
 * detail, swipeable screenshot strip with snap, lazy images, zero
 * client JS and no 3D canvas (Stage/Nav/ScrollRig skip /apps).
 * Honest labels: Install only where PWA installability was verified
 * (see src/content/apps.ts); no ratings/downloads/sizes invented.
 */

function AppIcon({ app, size = 52 }: { app: StoreApp; size?: number }) {
  return (
    <span
      aria-hidden
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-[22%] border border-white/10 bg-[#141613]"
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

function InstallButton({ app, className = "" }: { app: StoreApp; className?: string }) {
  return (
    <a
      href={installUrl(app)}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#C6F135] px-7 text-[15px] font-semibold text-[#0B0C0A] transition active:scale-[.98] ${className}`}
    >
      {app.installable ? <Download size={18} aria-hidden /> : <ArrowUpRight size={18} aria-hidden />}
      {app.installable ? "Install" : "Open app"}
    </a>
  );
}

function AppRow({ app }: { app: StoreApp }) {
  return (
    <Link
      href={`/apps/${app.slug}`}
      className="flex min-h-[72px] items-center gap-3.5 rounded-2xl px-3 py-2.5 transition hover:bg-white/[.04] active:bg-white/[.06]"
    >
      <AppIcon app={app} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold leading-snug text-zinc-50">
          {app.name}
        </span>
        <span className="block truncate text-[13px] leading-snug text-zinc-400">
          {app.category}
        </span>
        <span className="mt-0.5 block text-[12px] font-medium leading-snug text-[#C6F135]">
          {app.installable ? "Free · Installable" : `Free · ${app.badge}`}
        </span>
      </span>
      <ChevronRight size={20} aria-hidden className="shrink-0 text-zinc-500" />
    </Link>
  );
}

export function AppsList() {
  const featured = storeApps[0];
  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-16 pt-6 sm:px-6 md:pt-12">
      <Link
        href="/"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-zinc-300"
      >
        <ArrowLeft size={18} aria-hidden /> Swapnil Thite
      </Link>
      <p className="lockup-label mt-4 text-[#C6F135]">Apps by Swapnil</p>
      <h1 className="display mt-2 text-4xl font-semibold leading-[1.05] text-zinc-50">
        Get my apps on your mobile.
      </h1>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-zinc-400">
        Free web apps. Installable ones go straight to your home screen —
        no Play Store needed.
      </p>

      {/* Featured: SkillGrid */}
      <section aria-label="Featured app" className="mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[#141613]">
        <Link href={`/apps/${featured.slug}`} className="block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={featured.image}
            alt={`${featured.name} screenshot`}
            loading="eager"
            className="aspect-[16/9] w-full object-cover object-top"
          />
        </Link>
        <div className="flex items-center gap-3.5 p-4">
          <AppIcon app={featured} size={56} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-semibold text-zinc-50">{featured.name}</p>
            <p className="truncate text-[13px] text-zinc-400">{featured.tagline}</p>
          </div>
          <InstallButton app={featured} className="shrink-0 px-5" />
        </div>
      </section>

      <h2 className="display mt-10 text-xl font-semibold text-zinc-50">All apps</h2>
      <div className="mt-2 divide-y divide-white/[.06]">
        {storeApps.map((app) => (
          <AppRow key={app.slug} app={app} />
        ))}
      </div>
      <p className="mt-8 text-[13px] leading-relaxed text-zinc-500">
        Built by Swapnil Thite, Pune. Installable apps open with an install
        prompt on Android; on iPhone use Share → Add to Home Screen.
      </p>
    </div>
  );
}

export function AppDetail({ app }: { app: StoreApp }) {
  const others = storeApps.filter((a) => a.slug !== app.slug);
  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-32 pt-6 sm:px-6 md:pb-16 md:pt-12">
      <Link
        href="/apps"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-zinc-300"
      >
        <ArrowLeft size={18} aria-hidden /> All apps
      </Link>

      <header className="mt-4 flex items-start gap-4">
        <AppIcon app={app} size={64} />
        <div className="min-w-0 flex-1">
          <h1 className="display text-[28px] font-semibold leading-tight text-zinc-50">
            {app.name}
          </h1>
          <p className="mt-0.5 text-sm font-medium text-[#C6F135]">Swapnil Thite</p>
          <p className="mt-0.5 text-[13px] text-zinc-400">
            {app.category} · {app.badge}
          </p>
        </div>
      </header>

      <div className="mt-6 hidden items-center gap-5 md:flex">
        <InstallButton app={app} />
        <p className="text-[13px] leading-relaxed text-zinc-400">
          {app.installable
            ? "Free web app · No Play Store needed. Scan to install on your phone:"
            : "Free web app. Scan to open on your phone:"}
        </p>
        <QrCode app={app} />
      </div>
      <p className="mt-4 text-[13px] font-medium text-zinc-400 md:hidden">
        {app.installable ? "Free web app · No Play Store needed" : "Free web app"}
      </p>

      {/* Screenshot + feature strip: swipe with snap */}
      <div
        className="-mx-4 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6"
        aria-label={`${app.name} screenshots and highlights`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={app.image}
          alt={`${app.name} screenshot`}
          loading="eager"
          className="aspect-[16/10] w-[86%] shrink-0 snap-start rounded-2xl border border-white/10 object-cover object-top sm:w-[70%]"
        />
        {app.features.slice(0, 3).map((f) => (
          <div
            key={f}
            className="flex aspect-[16/10] w-[62%] shrink-0 snap-start flex-col justify-end rounded-2xl border border-white/10 bg-[#141613] p-4 sm:w-[44%]"
          >
            <Check size={20} aria-hidden className="mb-2 text-[#C6F135]" />
            <p className="text-sm leading-relaxed text-zinc-200">{f}</p>
          </div>
        ))}
      </div>

      <section aria-label="About this app" className="mt-8">
        <h2 className="display text-xl font-semibold text-zinc-50">About this app</h2>
        <p className="mt-2.5 text-[15px] leading-relaxed text-zinc-300">{app.about}</p>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">{app.result}</p>
      </section>

      <section aria-label="Features" className="mt-8">
        <h2 className="display text-xl font-semibold text-zinc-50">Features</h2>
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
        <section aria-label="How to install" className="mt-8 rounded-3xl border border-white/10 bg-[#141613] p-4">
          <h2 className="display text-lg font-semibold text-zinc-50">How install works</h2>
          <ol className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-zinc-300">
            <li className="flex gap-2.5">
              <Smartphone size={18} aria-hidden className="mt-0.5 shrink-0 text-[#C6F135]" />
              Android: tap Install — the app opens with an install prompt. One tap, it is on your home screen.
            </li>
            <li className="flex gap-2.5">
              <Share size={18} aria-hidden className="mt-0.5 shrink-0 text-[#C6F135]" />
              iPhone: open the app, tap Share, then Add to Home Screen.
            </li>
          </ol>
        </section>
      )}

      <h2 className="display mt-10 text-xl font-semibold text-zinc-50">More apps</h2>
      <div className="mt-2 divide-y divide-white/[.06]">
        {others.map((a) => (
          <AppRow key={a.slug} app={a} />
        ))}
      </div>

      {/* Sticky thumb Install bar — mobile only, safe-area aware */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0B0C0A]/92 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-3 backdrop-blur md:hidden">
        <InstallButton app={app} className="w-full" />
      </div>
    </div>
  );
}

/** Client-mode entry strip linking to /apps. */
export function AppsEntry() {
  return (
    <section aria-label="Get my apps on your mobile" className="relative z-10 mx-auto w-full max-w-6xl px-5 py-10 md:py-14">
      <Link
        href="/apps"
        className="group flex min-h-[88px] items-center gap-4 rounded-3xl border border-white/10 bg-[#141613] p-4 transition hover:border-[#C6F135]/40 sm:p-5"
      >
        <span className="flex -space-x-2.5" aria-hidden>
          {storeApps.slice(0, 3).map((app) => (
            <span key={app.slug} className="rounded-[22%] ring-2 ring-[#141613]">
              <AppIcon app={app} size={48} />
            </span>
          ))}
        </span>
        <span className="min-w-0 flex-1">
          <span className="display block text-lg font-semibold leading-snug text-zinc-50 sm:text-xl">
            Get my apps on your mobile
          </span>
          <span className="mt-0.5 block text-sm leading-snug text-zinc-400">
            SkillGrid, ANVIX and more — free, install in one tap.
          </span>
        </span>
        <ChevronRight
          size={24}
          aria-hidden
          className="shrink-0 text-[#C6F135] transition group-hover:translate-x-0.5"
        />
      </Link>
    </section>
  );
}
