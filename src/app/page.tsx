"use client";

import ProjectRing from "@/components/ProjectRing";
import { BackendEvidence, Contact, Credentials, HireMeOn, Identity, MauliCaseStudy, SystemMap, Toolbox } from "@/components/Sections";
import {
  ClientFaq,
  ClientHero,
  ClientServices,
  ClientTrust,
  RecruiterHero,
  RecruiterProofStrip,
  StickyCta,
  WorkCards,
} from "@/components/Experiences";
import { ClientPlan } from "@/components/ClientPlan";
import { AppsEntry } from "@/components/AppsStore";
import { ProofMockup } from "@/components/ProofMockup";
import PersonJsonLd from "@/components/PersonJsonLd";
import { usePortfolioStore } from "@/lib/store";
import { CursorRing, Magnetic, ScrollProgress, StackMarquee, TextFx, TiltCards } from "@/components/Effects";
import dynamic from "next/dynamic";
import Intro from "@/components/Intro"; /* static: entry mounts with hydration, no extra chunk wait; SSR renders null, cover holds first paint */
/* Lane 3: "Ask Swapnil" chat — lazy chunk, out of first load. */
const AskSwapnil = dynamic(() => import("@/components/AskSwapnil"), { ssr: false });

/**
 * TWO TOTALLY DIFFERENT EXPERIENCES, one brand — numbered flow per mode.
 *
 * Recruiter = technical dossier, proof first, no pricing:
 *   1 Hero -> 2 ProofStrip -> 3 StackMarquee -> 4 WorkCards (all 10)
 *   -> 5 ProjectRing (flagships) -> 6 Identity -> 7 Toolbox
 *   -> 8 BackendEvidence -> 9 Credentials (compact) -> 10 Contact
 *   (Track Record + Current Focus cut 2026-12-24 P0 audit: repeat /
 *   weakness sections; components kept in source, unmounted.)
 *
 * Client = agency studio, outcome + price first, no academics:
 *   1 Hero -> 2 ClientServices (services + prices) -> 3 WorkCards
 *   (work anchor) -> 4 SystemMap -> 5 MauliCaseStudy -> 6 ClientPlan
 *   (replaces Process) -> 7 ClientTrust -> 8 ClientFaq -> 9 Contact
 *   ProjectRing is primary in BOTH modes; grid is the secondary toggle.
 */
export default function Home({ structuredData = "client" }: { structuredData?: "client" | "recruiter" } = {}) {
  /* Mode comes from the route-seeded store (src/lib/store.ts):
     /recruiter server-renders recruiter, root client; ?mode= and the
     persisted choice apply in the provider's layout effect. */
  const mode = usePortfolioStore((s) => s.mode);
  return (
    <>
    <PersonJsonLd variant={structuredData} />
    {/* StickyCta lives OUTSIDE this keyed .mode-fade wrapper (and portals
        to document.body): the retained `both` fill of the modeFade
        transform animation makes this div the containing block for any
        fixed descendant, which pinned the pill to the page bottom
        instead of the viewport. */}
    <Intro />
    <ScrollProgress />
    <CursorRing />
    <div key={mode} className="mode-fade">
      <TextFx />
      <Magnetic />
      <TiltCards />
      {mode === "recruiter" ? (
        <>
          {/* 1 */} <RecruiterHero />
          {/* 2 — proof first: live links, PRs, tests, APK */}
          <RecruiterProofStrip />
          {/* 3 */} <StackMarquee />
          {/* 3 — all 10 projects, first thing after the hero */}
          <WorkCards variant="recruiter" />
          {/* 4 — flagship ring */}
          <ProjectRing />
          {/* 5 */} <Identity />
          {/* 6 */} <Toolbox />
          {/* 8 */} <BackendEvidence />
          {/* 9 — compact strip, exact titles + IDs */}
          <Credentials />
          {/* 10 */} <Contact />
        </>
      ) : (
        <>
          {/* 1 */} <ClientHero />
          {/* 2 — services + prices up front */}
          <ClientServices />
          {/* 3 — work: ring primary (all 10), grid secondary toggle */}
          <WorkCards variant="client" />
          <ProjectRing />
          {/* Apps store entry — installable products, Play Store-style /apps */}
          <AppsEntry />
          {/* Lane 2: proof (checkable only) + free homepage mockup —
              converts right after the visitor has seen the work/apps */}
          <ProofMockup />
          {/* 4 */} <SystemMap />
          {/* 5 — Mauli Interior case study */}
          <MauliCaseStudy />
          {/* 6 — plan (replaces Process) */}
          <ClientPlan />
          {/* 7 */} <ClientTrust />
          {/* 8 */} <ClientFaq />
          {/* 9 — platform profiles, client only */} <HireMeOn />
          {/* 10 */} <Contact />
        </>
      )}
    </div>
    {/* Footer clearance: lets the last footer line scroll clear of the
        fixed pill (Contact's own pb-16 only just matches the pill's
        height + offset, and the safe-area inset pushes it higher). */}
    <div aria-hidden className="h-[calc(1.5rem+env(safe-area-inset-bottom,0px))]" />
    <StickyCta variant={mode} />
    {/* Lane 3 chat: bottom-left, always visible after the intro.
        Mode-aware — recruiter answers never carry pricing. */}
    <AskSwapnil mode={mode} />
    </>
  );
}
