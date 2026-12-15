"use client";

import ProjectRing from "@/components/ProjectRing";
import { Contact, Credentials, Direction, Identity, Process, SystemMap, Toolbox } from "@/components/Sections";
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
import { usePortfolioStore } from "@/lib/store";
import { CursorRing, Magnetic, StackMarquee, TiltCards } from "@/components/Effects";

/**
 * TWO TOTALLY DIFFERENT EXPERIENCES, one brand.
 * Recruiter = technical dossier: split hero, credentials rail, all 10
 * project cards with contributions, skills matrix, timeline. No pricing.
 * Client = agency studio: outcome hero, services+pricing cards, business
 * work first, process, trust, FAQ, WhatsApp everywhere. No academics.
 */
export default function Home() {
  const mode = usePortfolioStore((s) => s.mode);
  return (
    <div key={mode} className="mode-fade">
      <CursorRing />
      <Magnetic />
      <TiltCards />
      {mode === "recruiter" ? (
        <>
          <RecruiterHero />
          <StackMarquee />
          <WorkCards variant="recruiter" />
          <ProjectRing />
          <Identity />
          <Toolbox />
          <RecruiterTimeline />
          <Credentials />
          <Direction />
          <Contact />
        </>
      ) : (
        <>
          <ClientHero />
          <ClientServices />
          <WorkCards variant="client" />
          <ProjectRing />
          <SystemMap />
          <Process />
          <ClientTrust />
          <ClientFaq />
          <Contact />
        </>
      )}
      <StickyCta variant={mode} />
    </div>
  );
}
