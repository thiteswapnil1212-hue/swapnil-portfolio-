"use client";

import { useState } from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { usePortfolioStore } from "@/lib/store";

function Heading({ eyebrow, title, light = false }: { eyebrow: string; title: string; light?: boolean }) {
  return (
    <div data-reveal>
      <p className={`text-[11px] font-medium tracking-[0.3em] ${light ? "text-neutral-500" : "text-silver-500"}`}>{eyebrow}</p>
      <h2 className={`display mt-4 text-5xl font-semibold uppercase leading-[0.95] md:text-7xl ${light ? "text-neutral-900" : ""}`}>{title}</h2>
    </div>
  );
}

const roles = [
  { name: "AI & DS Student", detail: "DY Patil Institute of Technology, Pimpri Pune. CGPA 8.93, graduating 2029." },
  { name: "Product Builder", detail: "ANVIX and SkillGrid — live products, built end to end and iterated with real users." },
  { name: "Business Operator", detail: "Mauli Interior, the family furnishing business in Pune/PCMC — website, outreach, operations." },
  { name: "Freelance Developer", detail: "Premium websites and AI tools for businesses that want to look expensive online." },
];

export function Identity() {
  const [selected, setSelected] = useState(1);
  return (
    <section id="identity" className="relative px-5 py-28 md:px-14">
      <Heading eyebrow="IDENTITY / 01" title="Three roles. One builder." />
      <div data-reveal className="mt-14 grid gap-3 md:grid-cols-2">
        {roles.map((role, i) => (
          <button
            key={role.name}
            onClick={() => setSelected(i)}
            aria-pressed={selected === i}
            className={`rounded-lg border p-6 text-left transition duration-500 ${
              selected === i ? "border-silver-100/80 bg-panel/90" : "hairline bg-panel/50 opacity-55 hover:opacity-90"
            }`}
          >
            <span className="display text-2xl font-semibold uppercase">{role.name}</span>
            <span className="mt-3 block text-sm leading-relaxed text-silver-300">{role.detail}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

const skillTabs: Record<string, string[]> = {
  "Frontend & 3D": ["Next.js / React / TypeScript", "Three.js · React Three Fiber · Drei", "GSAP · ScrollTrigger · Lenis", "Tailwind CSS · Lucide · Motion"],
  "Backend & DB": ["Supabase · PostgreSQL", "REST APIs", "Auth · Row Level Security"],
  "AI & Data": ["Multi-model AI integration", "Prompt systems", "Data Science fundamentals"],
  Tools: ["GitHub · Vercel", "Figma · Blender", "Playwright · Lighthouse"],
};

export function Toolbox() {
  const [tab, setTab] = useState("Frontend & 3D");
  return (
    <section id="toolbox" className="relative px-5 py-28 md:px-14">
      <Heading eyebrow="TOOLBOX / 03" title="The vault is open." />
      <p data-reveal className="mt-5 max-w-xl text-silver-300">Skills are never gated. The chrome vault is theatre; the tabs are information.</p>
      <div data-reveal className="mt-10 flex flex-wrap gap-2">
        {Object.keys(skillTabs).map((t) => (
          <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t} className={`rounded-full px-5 py-2.5 text-xs font-semibold tracking-wider transition ${tab === t ? "bg-silver-100 text-ink" : "border hairline text-silver-500"}`}>
            {t.toUpperCase()}
          </button>
        ))}
      </div>
      <ul data-reveal className="mt-8 max-w-3xl divide-y divide-white/10 border-y hairline">
        {skillTabs[tab].map((s) => (
          <li key={s} className="py-5 text-lg text-silver-100">{s}</li>
        ))}
      </ul>
    </section>
  );
}

const nodes = [
  { name: "AI Products", proof: "ANVIX — live AI assistant that adapts per user.", href: "https://anvix-ai.vercel.app" },
  { name: "Web Apps", proof: "SkillGrid — placement prep used by real students.", href: "https://skill-grid-weld.vercel.app" },
  { name: "Business Websites", proof: "Mauli Interior — a real Pune business online.", href: "https://mauliinterior-stores-web.vercel.app" },
  { name: "Automation", proof: "Outreach and reply-tracking systems for Mauli Interior.", href: "#contact" },
];

export function SystemMap() {
  const mode = usePortfolioStore((s) => s.mode);
  const [active, setActive] = useState(0);
  return (
    <section id="map" className="relative px-5 py-28 md:px-14">
      <Heading eyebrow="SYSTEM MAP / 04" title={mode === "client" ? "Services, guided." : "Pick your path."} />
      <div data-reveal className="mt-14 grid gap-10 lg:grid-cols-2">
        <div className="relative mx-auto aspect-square w-full max-w-[520px] rounded-full border border-silver-100/25">
          {nodes.map((n, i) => {
            const angle = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
            const x = 50 + Math.cos(angle) * 50;
            const y = 50 + Math.sin(angle) * 50;
            return (
              <button
                key={n.name}
                onClick={() => setActive(i)}
                aria-pressed={active === i}
                className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <span className={`block h-5 w-5 rounded-full border-2 border-silver-100 transition ${active === i ? "bg-silver-100" : "bg-ink"}`} />
                <span className="whitespace-nowrap text-[11px] font-semibold tracking-[0.18em]">{n.name.toUpperCase()}</span>
              </button>
            );
          })}
          <span className="display absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-3xl font-semibold">ST</span>
        </div>
        <div className="self-center rounded-xl border hairline bg-panel/80 p-8">
          <h3 className="display text-4xl font-semibold uppercase">{nodes[active].name}</h3>
          <p className="mt-4 leading-relaxed text-silver-300">{nodes[active].proof}</p>
          <a href={nodes[active].href} target={nodes[active].href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-silver-100 px-7 text-xs font-semibold tracking-wider text-ink">
            SEE PROOF <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
          {mode === "client" && <p className="mt-6 text-sm text-silver-500">Process: Discuss → Design → Build → Launch.</p>}
        </div>
      </div>
    </section>
  );
}

export function Direction() {
  const cards = [
    ["Now Building", "ANVIX + SkillGrid — error-less first, features second."],
    ["Learning", "DSA depth and spoken English, daily."],
    ["Open To", "Internships and freelance projects."],
  ];
  return (
    <section id="direction" className="relative bg-[#f4f4f2] px-5 py-28 text-neutral-900 md:px-14">
      <Heading eyebrow="CURRENT DIRECTION / 05" title="Building the next thing." light />
      <div data-reveal className="mt-14 grid gap-5 md:grid-cols-3">
        {cards.map(([title, body], i) => (
          <article key={title} className={`rounded-lg border border-neutral-300 bg-white p-8 ${i === 1 ? "md:translate-y-10" : ""}`}>
            <p className="text-xs font-semibold tracking-[0.25em] text-neutral-500">0{i + 1}</p>
            <h3 className="display mt-5 text-3xl font-semibold uppercase">{title}</h3>
            <p className="mt-4 leading-relaxed text-neutral-600">{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="relative px-5 py-32 md:px-14">
      <Heading eyebrow="CLOSING LOOP / 06" title="Have an idea? Let's build it." />
      <div data-reveal className="mt-12 flex flex-wrap gap-3">
        <a href="mailto:thiteswapnil1212@gmail.com" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-silver-100 px-7 text-xs font-semibold tracking-wider text-ink">
          <Mail className="h-4 w-4" aria-hidden /> EMAIL ME
        </a>
        <a href="https://github.com/thiteswapnil1212-hue" target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full border hairline px-7 text-xs font-semibold tracking-wider">
          GITHUB <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
        <a href="#hero" className="inline-flex min-h-12 items-center rounded-full border hairline px-7 text-xs font-semibold tracking-wider">
          BACK TO TOP ↑
        </a>
      </div>
      <footer className="mt-24 flex flex-wrap justify-between gap-4 border-t hairline pt-6 text-[11px] tracking-[0.22em] text-silver-500">
        <span>SWAPNIL THITE · PUNE, INDIA</span>
        <span>LOOP COMPLETE</span>
      </footer>
    </section>
  );
}
