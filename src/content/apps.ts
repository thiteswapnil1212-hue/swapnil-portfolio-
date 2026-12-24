import { allProjects, projectDetails } from "./projects";

/**
 * Apps store data (/apps) — derived from the single project source so
 * facts never drift. Installability verified 2026-12-23 against each
 * app's live site + repo:
 *  - SkillGrid: manifest.webmanifest + public/sw.js + InstallAppButton
 *    (beforeinstallprompt) — installable.
 *  - ANVIX: app/manifest.ts + app/sw.ts + InstallPrompt — installable.
 *  - SkillPath: src/app/manifest.ts but no service worker found —
 *    NOT labelled installable until a SW ships.
 *  - StockSense / CodeQuest: no manifest, no SW — open-only.
 * No ratings, download counts or sizes anywhere: none are known.
 */
export interface StoreApp {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  badge: string;
  image: string;
  monogram: string;
  url: string;
  installable: boolean;
  /** Direct Android APK download (signed TWA). Present only where a
   *  real APK is hosted in public/downloads/. sizeLabel is the true
   *  file size, updated on every APK rebuild. */
  apk?: { href: string; sizeLabel: string; version: string };
  about: string;
  features: string[];
  result: string;
  /** QR module matrix, generated locally (python-qrcode, EC level M,
      border 0) for the install/open URL. size = modules per side,
      data = base64 packed bits, row-major. Desktop scan-to-phone. */
  qr: { size: number; data: string };
}

const META: Record<
  string,
  {
    category: string;
    installable: boolean;
    apk?: { href: string; sizeLabel: string; version: string };
    qr: { size: number; data: string };
  }
> = {
  skillgrid: {
    category: "Education · Placement prep",
    installable: true,
    apk: { href: "/downloads/skillgrid.apk", sizeLabel: "1.1 MB", version: "1.0.0" },
    qr: { size: 33, data: "/mC9v8EI1lBuvuOLt10kpduufJrsFVCxB/qqqv4BEXwAvkxTvm6ufJv8w/KizhSPDcd3OPTA4ekvHVu+K+yJSkzUIolr2ObHX7vWl8sW0BiB0++0M13GxS55Jj0hQhVisXj2kzzT/YBWaEV/lXDq0F39MduoGO/d12kKZuufMNEErkwc/udD0QA=" },
  },
  anvix: {
    category: "Productivity · AI assistant",
    installable: true,
    qr: { size: 29, data: "/i57/BCYUG6s6rt1mMXbry+uwVSlB/qqr+ASdgC+QEPgYCXcS+vp4Wm6KKqiNMYidE/EfgSpjKJ1Mm8xwWQlNP1tg+kJYzhyK2i++4BgfH/5ZWuQWlMTuohvpdb2Q+6m9/0Ebh+v6cQKAA==" },
  },
  skillpath: {
    category: "Education · Coding practice",
    installable: false,
    qr: { size: 29, data: "/q8r/Bb6kG6zjrt0VpXbqtUuwT8FB/qqr+AERQCfv9y96tGNh9qQ6Pv2tJAkaLCMmAP+Hk/evx7XRY8RgUToi8W67e2Ts7goz+xU/wBSlGP6N2sQXpkTusWf3dRf4G6LZm8EOk7f60PcAA==" },
  },
  stocksense: {
    category: "Finance · In build",
    installable: false,
    qr: { size: 37, data: "/jcxo/wV9INQbqpPprt1OvmV26SZtq7BEFdVB/qqqq/gFtCRAIKuP9Z0SjBRrbnzC/aWIycCapCwy4mg7rvsrqk7RxPvdrMOB6+zaZRztEBhVMiNr0tWk6F4dWSQdf8l7gJXiphTeiSIdya7QIY6Skz0gx/I9APrLOqKb085YhIL6exGv/8Ab+3ES/msXaowRRxTE7pIhf+90sUEsK6M/KQbBFx1XZ/ompjUgA==" },
  },
  codequest: {
    category: "Education · Hackathon demo",
    installable: false,
    qr: { size: 29, data: "/nr7/BGJUG66Qrt1w4XbrMuuwUPlB/qqr+AUoQC+S1PkLAecROxLYPnFQ6CsBQYeLw3F2twDgba0MlLqeGUjB/1h+nJJMxdSKS2V+4BTRH/4X2uQWoUQuoNPpdZlA+6vxP0EyDqv6Z0qAA==" },
  },
};

/** Featured first (SkillGrid — the installable flagship), then ANVIX. */
const ORDER = ["skillgrid", "anvix", "skillpath", "stocksense", "codequest"];

export const storeApps: StoreApp[] = ORDER.map((slug) => {
  const p = allProjects.find((x) => x.id === slug)!;
  const meta = META[slug];
  return {
    slug,
    name: p.name,
    tagline: p.oneLiner,
    category: meta.category,
    badge: p.badge,
    image: p.image!,
    monogram: p.monogram,
    url: p.liveUrl!,
    installable: meta.installable,
    apk: meta.apk,
    about: projectDetails[slug].built,
    features: p.features,
    result: p.result,
    qr: meta.qr,
  };
});

export const installUrl = (app: StoreApp) =>
  app.installable ? `${app.url}/?install=1` : app.url;
