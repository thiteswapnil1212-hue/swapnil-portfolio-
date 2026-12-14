"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Award,
  BadgeCheck,
  ChevronDown,
  Download,
  GraduationCap,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import PortraitSlot from "@/components/PortraitSlot";
import ProjectCards from "@/components/ProjectCards";

const WA = "https://wa.me/918208811046";

/* =====================================================================
   RECRUITER EXPERIENCE — technical dossier.
   Editorial split hero, credentials rail, evidence first. No pricing.
   ===================================================================== */

const dossierStats = [
  ["CGPA", "8.93"],
  ["GRADUATING", "2029"],
  ["LIVE PRODUCTS", "3+"],
  ["TOTAL BUILDS", "10"],
];

export function RecruiterHero() {
  return (
    <section id="hero" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_78%_40%,#232529_0%,#101113_48%,#050505_80%)]" />
      <div aria-hidden className="blueprint pointer-events-none absolute inset-0" />
      <div className="relative mx-auto grid min-h-svh max-w-[1440px] items-center gap-10 px-5 pb-16 pt-28 md:px-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pt-20">
        <div>
          <p className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.32em] text-silver-500">
            <span aria-hidden className="h-2 w-2 rounded-full bg-silver-100" />
            FOR RECRUITERS · OPEN TO REMOTE INTERNSHIPS
          </p>
          <h1 className="display mt-6 font-semibold uppercase leading-[0.88] tracking-tight">
            <span className="metallic-text block text-[15vw] sm:text-7xl lg:text-8xl xl:text-9xl">Swapnil</span>
            <span className="outline-text block text-[15vw] sm:text-7xl lg:text-8xl xl:text-9xl">Thite</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-silver-300">
            Second-year B.E. (AI &amp; DS) at DY Patil, Pune — I ship live products, not tutorial
            projects. ANVIX, SkillGrid and eight more builds below, every claim linked to proof.
          </p>
          <dl className="mt-9 grid max-w-xl grid-cols-2 gap-px overflow-hidden rounded-xl border hairline bg-white/10 sm:grid-cols-4">
            {dossierStats.map(([k, v]) => (
              <div key={k} className="bg-[#0a0a0b] px-4 py-4">
                <dt className="text-[10px] font-semibold tracking-[0.22em] text-silver-500">{k}</dt>
                <dd className="display mt-1 text-3xl font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-9 flex flex-wrap gap-3">
            <a data-magnetic href="#work" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-silver-100 px-7 text-xs font-semibold tracking-wider text-ink transition hover:bg-white">
              SEE ALL 10 PROJECTS <ArrowDown className="h-4 w-4" aria-hidden />
            </a>
            <a href="/Swapnil_Thite_Resume.pdf" download className="inline-flex min-h-12 items-center gap-2 rounded-full border border-silver-100 px-7 text-xs font-semibold tracking-wider transition hover:bg-silver-100 hover:text-ink">
              <Download className="h-4 w-4" aria-hidden /> RESUME PDF
            </a>
          </div>
          <p className="mt-5 text-xs tracking-wide text-silver-500">
            Remote · part-time · can start immediately · Pune, India
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-[420px]">
          <PortraitSlot label={"SWAPNIL\nTHITE"} sub="Pune, India" className="aspect-[900/1100] w-full" />
          <div className="mt-2 grid grid-cols-3 gap-2 text-center text-[10px] font-semibold tracking-[0.18em] text-silver-500">
            <span className="rounded-lg border hairline bg-ink/70 px-2 py-2.5">DY PATIL · PUNE</span>
            <span className="rounded-lg border hairline bg-ink/70 px-2 py-2.5">AI &amp; DS</span>
            <span className="rounded-lg border hairline bg-ink/70 px-2 py-2.5">CLASS OF 2029</span>
          </div>
        </div>
      </div>
    </section>
  );
}

const timeline = [
  { when: "2025 — NOW", title: "ANVIX + SkillGrid, live", body: "Two products with real users, iterated in public commits. Reliability first: error-less before feature-rich." },
  { when: "HACKATHONS", title: "SIH · CodeQuest · SkillPath", body: "Smart India Hackathon internal round (Nirman Drushti), gamified DSA missions, adaptive learning portal with code arena." },
  { when: "COLLEGE", title: "Smart Cinema — patent filed", body: "CEPL team project taken from build to patent documentation, guide-reviewed at DY Patil." },
  { when: "BUSINESS", title: "Mauli Interior operations", body: "Runs the family furnishing business online — website, Google presence, outreach systems with human approval." },
  { when: "CERTIFIED", title: "JPMorgan · Deloitte · Anthropic · HP LIFE", body: "Virtual internships and certifications completed alongside the degree. CGPA 8.93." },
];

export function RecruiterTimeline() {
  return (
    <section id="timeline" className="relative overflow-hidden px-5 py-28 md:px-14 md:py-32">
      <p data-reveal className="text-[11px] font-medium tracking-[0.3em] text-silver-500">TRACK RECORD / RECRUITER</p>
      <h2 data-reveal className="display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">The dossier.</h2>
      <ol data-reveal className="relative mt-14 border-l border-silver-100/25 pl-8 md:ml-40 md:pl-14">
        {timeline.map((t) => (
          <li key={t.title} className="relative pb-12 last:pb-0">
            <span aria-hidden className="absolute -left-[37px] top-1.5 h-3 w-3 rounded-full border-2 border-silver-100 bg-ink md:-left-[61px]" />
            <p className="text-[10px] font-semibold tracking-[0.3em] text-silver-500">{t.when}</p>
            <h3 className="display mt-2 text-3xl font-semibold uppercase md:text-4xl">{t.title}</h3>
            <p className="mt-2 max-w-2xl leading-relaxed text-silver-300">{t.body}</p>
          </li>
        ))}
      </ol>
      <div data-reveal className="mt-14 flex flex-wrap gap-3 text-[11px] font-semibold tracking-[0.18em] text-silver-300">
        <span className="inline-flex items-center gap-2 rounded-full border hairline px-4 py-2.5"><GraduationCap className="h-4 w-4" aria-hidden /> B.E. AI &amp; DS · 2029</span>
        <span className="inline-flex items-center gap-2 rounded-full border hairline px-4 py-2.5"><Trophy className="h-4 w-4" aria-hidden /> HACKATHON BUILDER</span>
        <span className="inline-flex items-center gap-2 rounded-full border hairline px-4 py-2.5"><Award className="h-4 w-4" aria-hidden /> PATENT FILED</span>
        <span className="inline-flex items-center gap-2 rounded-full border hairline px-4 py-2.5"><BadgeCheck className="h-4 w-4" aria-hidden /> CGPA 8.93</span>
      </div>
    </section>
  );
}

/* =====================================================================
   CLIENT EXPERIENCE — agency / studio.
   Outcome headline, services + pricing cards, trust, FAQ. No academics.
   ===================================================================== */

export function ClientHero() {
  return (
    <section id="hero" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_65%_at_50%_30%,#26282d_0%,#121316_50%,#050505_82%)]" />
      <div aria-hidden className="blueprint pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-[1440px] px-5 pb-20 pt-32 text-center md:px-14 md:pt-40">
        <p className="text-[11px] font-semibold tracking-[0.34em] text-silver-500">
          FOR CLIENTS · PREMIUM WEBSITES &amp; AI TOOLS · PUNE / REMOTE
        </p>
        <h1 className="display mx-auto mt-7 max-w-5xl font-semibold uppercase leading-[0.92] tracking-tight">
          <span className="block text-[11vw] sm:text-6xl lg:text-8xl">Your business,</span>
          <span className="metallic-text block text-[11vw] sm:text-6xl lg:text-8xl">looking expensive</span>
          <span className="outline-text block text-[11vw] sm:text-6xl lg:text-8xl">online.</span>
        </h1>
        <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-silver-300">
          I build premium websites and AI tools for businesses — design first, live preview while
          building, launch link at the end. Starting at ₹9,999, 50% advance.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <a data-magnetic href={`${WA}?text=Hi%20Swapnil%2C%20I%20want%20a%20website%20for%20my%20business.`} target="_blank" rel="noreferrer" className="inline-flex min-h-13 items-center gap-2 rounded-full bg-silver-100 px-8 py-3.5 text-xs font-semibold tracking-wider text-ink transition hover:bg-white">
            WHATSAPP DM — GET A QUOTE <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
          <a href="#services" className="inline-flex items-center gap-2 rounded-full border hairline px-8 py-3.5 text-xs font-semibold tracking-wider transition hover:border-silver-100">
            SEE SERVICES + PRICES <ArrowDown className="h-4 w-4" aria-hidden />
          </a>
        </div>
        <div className="relative mx-auto mt-14 w-full max-w-[340px]">
          <PortraitSlot label={"SWAPNIL\nTHITE"} sub="Your builder" className="aspect-[900/1050] w-full" />
        </div>
        <p className="mt-4 text-[11px] font-semibold tracking-[0.28em] text-silver-500">
          SWAPNIL THITE · DESIGN FIRST · 50% ADVANCE · LIVE PREVIEW
        </p>
      </div>
    </section>
  );
}

const services = [
  { name: "Landing Page", price: "₹9,999", note: "One premium page that sells the offer — hero, proof, WhatsApp CTA.", points: ["Design-first, mobile-ready", "WhatsApp + call buttons", "Live preview link"] },
  { name: "Business Website", price: "₹19,999", note: "Multi-page site for a real business — services, gallery, contact, Google-ready.", points: ["Up to 6 pages", "Enquiry + WhatsApp flow", "SEO basics included"] },
  { name: "AI Chatbot & Automation", price: "₹14,999", note: "WhatsApp / website assistant and follow-up flows that answer while you sleep.", points: ["Trained on your business", "Human approval before sends", "Lead capture to sheet/CRM"] },
  { name: "Web App / MVP", price: "₹49,999", note: "Auth, database, dashboard — a working product, not a brochure.", points: ["Login + database", "Admin dashboard", "Deploy + handover"] },
];

export function ClientServices() {
  return (
    <section id="services" className="relative overflow-hidden bg-[#070708] px-5 py-28 md:px-14 md:py-32">
      <p data-reveal className="text-[11px] font-medium tracking-[0.3em] text-silver-500">SERVICES + PRICING / CLIENT</p>
      <h2 data-reveal className="display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">Pick your build.</h2>
      <p data-reveal className="mt-5 max-w-xl leading-relaxed text-silver-300">
        Market-rate starting prices, no surprises later. Final quote after a short discussion —
        50% advance to start, balance only on launch.
      </p>
      <div data-reveal className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {services.map((s, i) => (
          <article key={s.name} className={`flex flex-col rounded-2xl border p-7 transition duration-500 hover:-translate-y-1.5 ${i === 1 ? "border-silver-100/80 bg-silver-100 text-ink" : "hairline bg-[#0a0a0b] hover:border-silver-100/60"}`}>
            <p className={`text-[10px] font-semibold tracking-[0.28em] ${i === 1 ? "text-neutral-500" : "text-silver-500"}`}>
              0{i + 1}{i === 1 ? " · MOST BOOKED" : ""}
            </p>
            <h3 className="display mt-3 text-3xl font-semibold uppercase leading-tight">{s.name}</h3>
            <p className={`mt-3 text-sm leading-relaxed ${i === 1 ? "text-neutral-600" : "text-silver-300"}`}>{s.note}</p>
            <ul className={`mt-5 space-y-2 text-sm ${i === 1 ? "text-neutral-700" : "text-silver-500"}`}>
              {s.points.map((pt) => (
                <li key={pt} className="flex gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />{pt}</li>
              ))}
            </ul>
            <p className="display mt-auto pt-8 text-4xl font-semibold">
              <span className={`mr-2 align-middle text-[10px] font-medium tracking-[0.25em] ${i === 1 ? "text-neutral-500" : "text-silver-500"}`}>FROM</span>
              {s.price}
            </p>
            <a
              href={`${WA}?text=${encodeURIComponent(`Hi Swapnil, I want a quote for: ${s.name} (from ${s.price}).`)}`}
              target="_blank" rel="noreferrer"
              className={`mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[11px] font-semibold tracking-wider transition ${i === 1 ? "bg-ink text-silver-100 hover:bg-neutral-800" : "bg-silver-100 text-ink hover:bg-white"}`}
            >
              DM FOR THIS <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

const trust = [
  ["Design first", "You see the design before build starts. Pasand aaya, tabhi aage."],
  ["50% advance, balance on launch", "Half to start, half only when your site is live. No full payment upfront."],
  ["Live preview while building", "A preview link from day one — you watch it take shape, no black box."],
  ["Real business proof", "Mauli Interior runs on the same systems — a real Pune business, not a demo."],
];

export function ClientTrust() {
  return (
    <section id="why" className="relative overflow-hidden px-5 py-24 md:px-14 md:py-32">
      <p data-reveal className="text-[11px] font-medium tracking-[0.3em] text-silver-500">WHY WORK WITH ME</p>
      <h2 data-reveal className="display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">No risk. Only proof.</h2>
      <div data-reveal className="mt-12 grid gap-px overflow-hidden rounded-2xl border hairline bg-white/10 sm:grid-cols-2">
        {trust.map(([t, b]) => (
          <article key={t} className="bg-[#0a0a0b] p-8 transition hover:bg-[#101012]">
            <ShieldCheck className="h-6 w-6 text-silver-100" aria-hidden />
            <h3 className="display mt-4 text-2xl font-semibold uppercase">{t}</h3>
            <p className="mt-2 leading-relaxed text-silver-300">{b}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

const faqs = [
  ["Kitna time lagega?", "Landing page typically 5–7 days, business website 2–3 weeks, web app depends on scope. Exact date design approval par fix ho jati hai — aur date miss ho to pehle main bataunga, chhupaya nahi jayega."],
  ["Price final hai ya badhega?", "Starting price upar likha hai. Final quote scope discuss karke ek baar fix hota hai — beech me surprise charges nahi. Extra feature chahiye to pehle price, phir kaam."],
  ["Revisions milenge?", "Design stage par revisions included hain — wahi time hai badalne ka. Build ke baad chhote text/photo changes included; bada redesign naya quote hoga, pehle bata kar."],
  ["Payment kaise hoga?", "50% advance kaam start karne par, balance launch par jab site live ho. UPI / bank transfer — invoice ke saath."],
  ["Mere paas photos/content nahi hai?", "Koi baat nahi — main structure, copy direction aur photo list bana dunga. Aapke phone ki real photos hi sabse achhi lagti hain, stock se zyada trust banati hain."],
];

export function ClientFaq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="relative overflow-hidden bg-[#070708] px-5 py-24 md:px-14 md:py-32">
      <p data-reveal className="text-[11px] font-medium tracking-[0.3em] text-silver-500">FAQ / CLIENT</p>
      <h2 data-reveal className="display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">Seedhe jawab.</h2>
      <div data-reveal className="mx-auto mt-12 max-w-3xl divide-y divide-white/10 border-y hairline">
        {faqs.map(([q, a], i) => (
          <div key={q}>
            <button
              onClick={() => setOpen(open === i ? -1 : i)}
              aria-expanded={open === i}
              className="flex min-h-14 w-full items-center justify-between gap-4 py-5 text-left"
            >
              <span className="display text-xl font-semibold uppercase tracking-wide md:text-2xl">{q}</span>
              <ChevronDown className={`h-5 w-5 shrink-0 transition duration-300 ${open === i ? "rotate-180" : ""}`} aria-hidden />
            </button>
            {open === i && <p className="rise max-w-2xl pb-6 leading-relaxed text-silver-300">{a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------- Shared work-cards band ------------------------- */

export function WorkCards({ variant }: { variant: "recruiter" | "client" }) {
  return (
    <section id="cards" className="relative overflow-hidden px-5 py-28 md:px-14 md:py-32">
      <p data-reveal className="text-[11px] font-medium tracking-[0.3em] text-silver-500">
        {variant === "recruiter" ? "ALL PROJECTS / 10 CARDS" : "SELECTED WORK / 10 CARDS"}
      </p>
      <h2 data-reveal className="display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl">
        {variant === "recruiter" ? "Every build. One grid." : "Work that sells."}
      </h2>
      <p data-reveal className="mt-5 max-w-xl leading-relaxed text-silver-300">
        {variant === "recruiter"
          ? "All ten projects as cards — contribution, stack, live demo and code. Filter by type; nothing is hidden behind a drag."
          : "Real builds for real businesses and products. Business work first — tap any card's live demo to see it yourself."}
      </p>
      <div className="mt-10">
        <ProjectCards variant={variant} />
      </div>
    </section>
  );
}

/* --------------------------- Sticky mode CTAs --------------------------- */

export function StickyCta({ variant }: { variant: "recruiter" | "client" }) {
  return (
    <div className="fixed inset-x-4 bottom-4 z-40 md:left-auto md:right-8 md:w-auto">
      {variant === "recruiter" ? (
        <a href="/Swapnil_Thite_Resume.pdf" download className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-silver-100 px-6 text-xs font-semibold tracking-wider text-ink shadow-[0_18px_50px_rgba(0,0,0,0.65)] transition hover:bg-white">
          <Download className="h-4 w-4" aria-hidden /> DOWNLOAD RESUME
        </a>
      ) : (
        <a href={`${WA}?text=Hi%20Swapnil%2C%20I%20want%20a%20quote%20for%20a%20project.`} target="_blank" rel="noreferrer" className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-silver-100 px-6 text-xs font-semibold tracking-wider text-ink shadow-[0_18px_50px_rgba(0,0,0,0.65)] transition hover:bg-white">
          WHATSAPP — GET A QUOTE <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
      )}
    </div>
  );
}
