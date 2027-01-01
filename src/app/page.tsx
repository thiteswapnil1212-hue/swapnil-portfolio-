"use client";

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
import PersonJsonLd from "@/components/PersonJsonLd";
import { usePortfolioStore } from "@/lib/store";
import { CursorRing, Magnetic, ScrollProgress, TextFx, TiltCards } from "@/components/Effects";
import dynamic from "next/dynamic";
import Intro from "@/components/Intro"; /* static: entry mounts with hydration, no extra chunk wait; SSR renders null, cover holds first paint */
/* Lane 3: "Ask Swapnil" chat — lazy chunk, out of first load. */
const AskSwapnil = dynamic(() => import("@/components/AskSwapnil"), { ssr: false });
/* Speed lane: below-fold client-only surfaces split out of first load.
   SSR stays on (default) so content/SEO HTML is unchanged; the browser
   fetches these chunks after the hero chunk instead of inside it. */
const ProjectRing = dynamic(() => import("@/components/ProjectRing"));
const ClientPlan = dynamic(() => import("@/components/ClientPlan").then((m) => m.ClientPlan));
const AppsEntry = dynamic(() => import("@/components/AppsStore").then((m) => m.AppsEntry));
const ProofMockup = dynamic(() => import("@/components/ProofMockup").then((m) => m.ProofMockup));

/**
 * TWO TOTALLY DIFFERENT EXPERIENCES, one brand — numbered flow per mode.
 *
 * Recruiter = technical dossier, proof first, no pricing:
 *   1 Hero -> 2 ProofStrip -> 3 WorkCards + ProjectRing (all 10, ring primary, grid toggle)
 *   -> 4 BackendEvidence -> 5 Toolbox -> 6 Identity (compact)
 *   -> 7 Credentials (compact) -> 8 Contact
 *   (P1 2026-12-27: Backend & AI right after projects; marquee cut —
 *   Toolbox carries the skills once; ring restored recruiter-side
 *   2026-12-30 (Swapnil: showcase ring in recruiter too) — ring
 *   primary like client, grid secondary with weak 3 "also built".
 *   Track Record + Current Focus cut 2026-12-24 P0 audit.)
 *
 * Client = agency studio, outcome + price first, no academics:
 *   1 Hero -> 2 ClientServices (services + prices) -> 3 WorkCards
 *   (work anchor) -> 4 SystemMap -> 5 MauliCaseStudy -> 6 ClientPlan
 *   (replaces Process) -> 7 ClientTrust -> 8 ClientFaq -> 9 Contact
 *   Both modes ring-primary + grid toggle (recruiter since 2026-12-30).
 */
export default function Home({ structuredData = "client" }: { structuredData?: "client" | "recruiter" } = {}) {
  /* Mode comes from the route-seeded store (src/lib/store.ts):
     /recruiter server-renders recruiter, root client; ?mode= and the
     persisted choice apply in the provider's layout effect. */
  const mode = usePortfolioStore((s) => s.mode);
  return (
    <>
    <PersonJsonLd variant={structuredData} />
    {/* StickyCta lives OUTSIDE the .mode-fade wrapper (and portals
        to document.body): the modeFade
        transform animation makes this div the containing block for any
        fixed descendant, which pinned the pill to the page bottom
        instead of the viewport. */}
    <Intro />
    <ScrollProgress />
    <CursorRing />
    {/* Transition C (2027-01-01): no whole-page keyed remount.
        Shared surfaces (WorkCards/ProjectRing/Contact + delegated
        Effects) keep one identity across the switch, so ring position,
        grid view/filter and contact draft survive; only the
        mode-specific blocks remount. Order per mode is unchanged. */}
    <div className="mode-fade">
      <TextFx />
      <Magnetic />
      <TiltCards />
      {mode === "recruiter" ? (
        <div key="recruiter-top">
          {/* 1 */} <RecruiterHero />
          {/* 2 — proof first: live links, PRs, tests, APK */}
          <RecruiterProofStrip />
        </div>
      ) : (
        <div key="client-top">
          {/* 1 */} <ClientHero />
          {/* 2 — services + prices up front */}
          <ClientServices />
        </div>
      )}
      {/* 3 — shared work: ring primary (all 10), grid secondary toggle */}
      <WorkCards variant={mode} />
      <ProjectRing />
      {mode === "recruiter" ? (
        <div key="recruiter-rest">
          {/* 4 — Backend & AI up: the technical proof, right after
              the projects it describes */}
          <BackendEvidence />
          {/* 5 — skills once (marquee cut, P1) */}
          <Toolbox />
          {/* 6 — compact about, proof rows not label cards */}
          <Identity />
          {/* 7 — compact strip, exact titles + IDs */}
          <Credentials />
        </div>
      ) : (
        <div key="client-rest">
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
        </div>
      )}
      {/* Last — shared contact, draft survives the switch */}
      <Contact />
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
