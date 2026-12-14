"use client";

import Hero from "@/components/Hero";
import ProjectRing from "@/components/ProjectRing";
import { Contact, Credentials, Direction, Identity, Pricing, Process, SystemMap, Toolbox } from "@/components/Sections";
import { usePortfolioStore } from "@/lib/store";
import { CursorRing, Magnetic, StackMarquee } from "@/components/Effects";

/**
 * Two audiences, two journeys — not one page with swapped labels.
 * Recruiter: proof of skill first, pricing never shown.
 * Client: services + price first, academic sections removed.
 */
export default function Home() {
  const mode = usePortfolioStore((s) => s.mode);
  return (
    <div key={mode} className="mode-fade">
      <CursorRing /><Magnetic /><Hero /><StackMarquee />
      {mode === "recruiter" ? (
        <>
          <ProjectRing />
          <Identity />
          <Toolbox />
          <Credentials />
          <Direction />
          <Contact />
        </>
      ) : (
        <>
          <Pricing />
          <ProjectRing />
          <SystemMap />
          <Process />
          <Contact />
        </>
      )}
    </div>
  );
}
