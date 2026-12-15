"use client";

import ProjectRing from "@/components/ProjectRing";
import { BackendEvidence, Contact, Credentials, Direction, Identity, MauliCaseStudy, SystemMap, Toolbox } from "@/components/Sections";
import {
  ClientFaq,
  ClientHero,
  ClientServices,
  ClientTrust,
  RecruiterHero,
  RecruiterTimeline,
  StickyCta,
  WorkCards,
} from "@/components/Experiences";
import { ClientPlan } from "@/components/ClientPlan";
import { usePortfolioStore } from "@/lib/store";
import { CursorRing, Magnetic, ScrollProgress, StackMarquee, TextFx, TiltCards } from "@/components/Effects";

/**
 * TWO TOTALLY DIFFERENT EXPERIENCES, one brand — numbered flow per mode.
 *
 * Recruiter = technical dossier, proof first, no pricing:
 *   1 Hero -> 2 StackMarquee -> 3 WorkCards (all 10, first after hero)
 *   -> 4 ProjectRing (flagships) -> 5 Identity -> 6 Toolbox
 *   -> 7 Timeline -> 8 Credentials -> 9 Direction -> 10 Contact
 *
 * Client = agency studio, outcome + price first, no academics:
 *   1 Hero -> 2 ClientServices (services + prices) -> 3 WorkCards
 *   (work anchor) -> 4 SystemMap -> 5 MauliCaseStudy -> 6 ClientPlan
 *   (replaces Process) -> 7 ClientTrust -> 8 ClientFaq -> 9 Contact
 *   (No ProjectRing in client mode — recruiter only.)
 */
export default function Home() {
  const mode = usePortfolioStore((s) => s.mode);
  return (
    <div key={mode} className="mode-fade">
      <ScrollProgress />
      <TextFx />
      <CursorRing />
      <Magnetic />
      <TiltCards />
      {mode === "recruiter" ? (
        <>
          {/* 1 */} <RecruiterHero />
          {/* 2 */} <StackMarquee />
          {/* 3 — all 10 projects, first thing after the hero */}
          <WorkCards variant="recruiter" />
          {/* 4 — flagship ring */}
          <ProjectRing />
          {/* 5 */} <Identity />
          {/* 6 */} <Toolbox />
          {/* 7 */} <BackendEvidence />
          {/* 8 */} <RecruiterTimeline />
          {/* 8 */} <Credentials />
          {/* 9 */} <Direction />
          {/* 10 */} <Contact />
        </>
      ) : (
        <>
          {/* 1 */} <ClientHero />
          {/* 2 — services + prices up front */}
          <ClientServices />
          {/* 3 — work cards (work anchor) */}
          <WorkCards variant="client" />
          {/* 4 */} <SystemMap />
          {/* 5 — Mauli Interior case study */}
          <MauliCaseStudy />
          {/* 6 — plan (replaces Process) */}
          <ClientPlan />
          {/* 7 */} <ClientTrust />
          {/* 8 */} <ClientFaq />
          {/* 9 */} <Contact />
        </>
      )}
      <StickyCta variant={mode} />
    </div>
  );
}
