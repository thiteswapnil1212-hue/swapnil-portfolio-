"use client";

import {
  Award,
  Bot,
  BrainCircuit,
  Briefcase,
  Code2,
  Globe,
  GraduationCap,
  Handshake,
  LineChart,
  Megaphone,
  Scale,
  ShieldAlert,
  Terminal,
  Trophy,
  type LucideIcon,
} from "lucide-react";

/**
 * Real brand logos (Simple Icons CDN), monochrome silver to keep the
 * black + chrome + electric-lime theme — no colour logos; hover gets a
 * lime ring/glow + slight scale (motion-safe only). Non-brand terms
 * (Gamification, DSA, Outreach…) get a matching Lucide icon instead.
 */
const SLUGS: Record<string, string> = {
  "next.js": "nextdotjs",
  react: "react",
  typescript: "typescript",
  "tailwind css": "tailwindcss",
  tailwind: "tailwindcss",
  supabase: "supabase",
  postgresql: "postgresql",
  "three.js": "threedotjs",
  gsap: "greensock",
  python: "python",
  vercel: "vercel",
  github: "github",
  figma: "figma",
  blender: "blender",
  opencv: "opencv",
  mediapipe: "mediapipe",
  whatsapp: "whatsapp",
  gmail: "gmail",
  anthropic: "anthropic",
};

const FALLBACKS: Record<string, LucideIcon> = {
  gamification: Trophy,
  dsa: Code2,
  web: Globe,
  business: Briefcase,
  outreach: Megaphone,
  "client work": Handshake,
  "multi-model ai": BrainCircuit,
  "ai mentor": Bot,
  "code execution": Terminal,
  "risk analysis": ShieldAlert,
  "market data": LineChart,
  "decision tools": Scale,
  "college project": GraduationCap,
  "patent application": Award,
};

export default function TechLogo({
  name,
  className = "h-4 w-4",
  color = "c9cbd1",
}: {
  name: string;
  className?: string;
  color?: string;
}) {
  const key = name.trim().toLowerCase();
  const slug = SLUGS[key];
  if (slug) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/logos/${slug}${color === "050505" ? "-dark" : ""}.svg`}
        alt={`${name} logo`}
        loading="lazy"
        data-tech-logo={name}
        className={`${className} shrink-0 rounded-[3px] object-contain motion-safe:transition motion-safe:duration-300 motion-safe:hover:scale-110 hover:ring-2 hover:ring-[#C6F135]/70 hover:drop-shadow-[0_0_5px_rgba(198,241,53,0.55)]`}
      />
    );
  }
  const Icon = FALLBACKS[key] ?? Code2;
  return <Icon className={`${className} shrink-0 rounded-[3px] motion-safe:transition motion-safe:duration-300 motion-safe:hover:scale-110 hover:ring-2 hover:ring-[#C6F135]/70 hover:drop-shadow-[0_0_5px_rgba(198,241,53,0.55)]`} aria-hidden data-tech-logo={name} />;
}
