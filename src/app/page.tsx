"use client";

import { useEffect, useLayoutEffect } from "react";
import ProjectRing from "@/components/ProjectRing";
import { BackendEvidence, Contact, Credentials, Direction, HireMeOn, Identity, MauliCaseStudy, SystemMap, Toolbox } from "@/components/Sections";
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
import { AppsEntry } from "@/components/AppsStore";
import { ProofMockup } from "@/components/ProofMockup";
import PersonJsonLd from "@/components/PersonJsonLd";
import { hydrateMode, usePortfolioStore } from "@/lib/store";
import { CursorRing, Magnetic, ScrollProgress, StackMarquee, TextFx, TiltCards } from "@/components/Effects";
import dynamic from "next/dynamic";
const Intro = dynamic(() => import("@/components/Intro"), { ssr: false });
/* Lane 3: "Ask Swapnil" chat — lazy chunk, out of first load. */
const AskSwapnil = dynamic(() => import("@/components/AskSwapnil"), { ssr: false });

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
 *   ProjectRing is primary in BOTH modes; grid is the secondary toggle.
 */
/* Layout effect on the client: mode swap lands before first paint
   (no client-hero flash for reduced-motion users, whose intro cover
   is hidden). useEffect on the server avoids the SSR warning. */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function Home({ structuredData = "client" }: { structuredData?: "client" | "recruiter" } = {}) {
  const mode = usePortfolioStore((s) => s.mode);
  // First render is always client (matches SSR — no hydration error on
  // ?mode=recruiter or on the /recruiter route, which renders this same
  // component with recruiter metadata). Apply route/URL/persisted mode
  // right after mount, while the intro cover is still opaque. See
  // src/lib/store.ts.
  useIsoLayoutEffect(() => {
    hydrateMode();
  }, []);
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
    {/* Lane 3 chat: bottom-left, opposite the sticky pill; stands
        down with it over hero / pricing / contact. Mode-aware —
        recruiter answers never carry pricing. */}
    <AskSwapnil mode={mode} />
    </>
  );
}
