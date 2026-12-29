"use client";

import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { stageState, usePortfolioStore, usePortfolioStoreHandle } from "@/lib/store";

/**
 * GROUP C — background 3D as SECTION GUIDE (one persistent canvas).
 *
 * The sculpture keeps the scroll journey the user loves, but now travels
 * with intent: ScrollRig publishes which section owns the viewport centre
 * (guideId / guideT / heroPresence / scrollVelocity on stageState — shape
 * duplicated there, keep in sync; store.ts is outside this lane), and each
 * section has a SAFE-ZONE pose:
 *  - Headings are left-aligned almost everywhere, so right parks are the
 *    default; left parks sit further out, smaller, in the BOTTOM corner,
 *    below the heading band. FAQ's centred column frees both edges.
 *  - Dense sections (card grids, plan, backend) shrink + push deep into
 *    fog + dim; sparse sections let it come closer and brighter.
 *  - Side flips cross BEHIND content: mid-crossing it shrinks, sinks in z
 *    and dims, so it never sits on a heading while travelling.
 *  - Form hints per section: ring opens over projects, a node network
 *    fades in for toolbox / system map / backend, the lime arc becomes a
 *    track dial for timeline / credentials / plan, and the ring closes
 *    down at contact. The lime arc length IS scroll progress.
 * HARD CLIP (premium lane A): park maths alone cannot guarantee the
 * orbit never crosses copy — perspective at z<0 pulls a world-space
 * edge park back toward centre (the old dense park projected to ~81%
 * of the width, contact ~76%, mobile ~67-74%: across cards/form).
 * So outside the hero the whole canvas is feather-masked to the
 * content-padding strips at the screen edges (plus a top nav band and
 * a bottom band where the next section enters), parks are solved in
 * PROJECTED NDC by unprojecting through the live camera, and side
 * flips travel clipped behind that mask while shrunk/sunk/dimmed.
 * The rim/blob sliver stays visible in the strip; widened safe zones
 * (FAQ left of its centred column, timeline right of its text) open
 * only while that section alone fills the viewport, so a neighbour
 * section's full-width copy can never be exposed. The full-bleed
 * marquee is the one text strip with no padding: the sculpture
 * retreats/dims while it is on screen (guide.marquee from ScrollRig).
 * Hero keeps full centre-stage presence (the loved opening), blended out
 * by heroPresence as the hero leaves; the mask closes as it does.
 * LANE F: outside the hero the park centre sits at/past the right
 * edge (outside the text column), the canvas mask caps alpha at
 * <=0.35 wherever it overlaps content (full strength only in the
 * right padding strip), and fast scroll (>~2,500px/s) fades it to
 * ~0.15. Scroll travel stays visible — rim arc drifting down the
 * edge, rotating with progress — it just never crosses copy strong.
 * guideT (0..1 through the current section) is the within-section guide:
 * the node network lights node-by-node as you read down, the lime arc
 * becomes a section dial that fills in arcTrack sections, the ring
 * turns a little with your progress, and the park drifts gently down
 * the edge — the sculpture leads the eye, never crosses the copy.
 */

interface GuideState {
  guideId?: string;
  guideT?: number;
  heroPresence?: number;
  scrollVelocity?: number;
  /** Viewport-relative rect of the guide section (px), for safe-zone widening. */
  guideTop?: number;
  guideBottom?: number;
  /** 1 while the full-bleed stack marquee is in the viewport. */
  marquee?: number;
}
const guide = stageState as typeof stageState & GuideState;
/* Premium animation lane (2026-12-29): sculpture -> dust-trail channel.
   ChromeRing publishes its world position/velocity each frame (no React
   re-renders); SculptureTrail emits capped chrome dust from it during
   entry, hero idle and scroll travel. Canvas frameloop already pauses
   offscreen/hidden, so the trail pauses with it. */
const sculptureTrail = {
  x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
  speed: 0, scale: 1, entryW: 0, presence: 1, dim: 1, ready: false,
};

/* Shared chrome-shader uniforms: one clock + one glow dimmer for every
   sculpture material, updated once per frame in ChromeRing. */
const chromeUniforms = {
  uChromeTime: { value: 0 },
  uChromeGlow: { value: 1 },
};

/**
 * Enhanced chrome: MeshPhysicalMaterial (env reflections stay) plus a
 * shader-injected fresnel rim and a slow silver light band sweeping the
 * form, with a whisper of lime only where the band crosses the rim.
 * No postprocessing pass — one extra term in the existing fragment
 * shader, so mobile cost is unchanged in practice.
 */
function makeChromeMaterial(params: THREE.MeshPhysicalMaterialParameters) {
  const mat = new THREE.MeshPhysicalMaterial(params);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uChromeTime = chromeUniforms.uChromeTime;
    shader.uniforms.uChromeGlow = chromeUniforms.uChromeGlow;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vChromeObj;",
      )
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvChromeObj = position;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float uChromeTime;\nuniform float uChromeGlow;\nvarying vec3 vChromeObj;",
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        {
          vec3 chromeView = normalize(vViewPosition);
          float chromeFresnel = pow(1.0 - clamp(dot(chromeView, normalize(normal)), 0.0, 1.0), 3.0);
          float chromeCoord = dot(normalize(vChromeObj + vec3(0.001)), normalize(vec3(0.72, 0.48, 0.35)));
          float chromeBand = pow(max(0.0, sin(chromeCoord * 3.14159 - uChromeTime * 0.85)), 8.0);
          totalEmissiveRadiance += vec3(0.82, 0.86, 0.92) * chromeFresnel * 0.34 * uChromeGlow;
          totalEmissiveRadiance += vec3(0.78, 0.95, 0.21) * chromeBand * (0.2 + 0.8 * chromeFresnel) * 0.16 * uChromeGlow;
        }`,
      );
  };
  mat.customProgramCacheKey = () => "premium-chrome-v1";
  return mat;
}

class StageErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return <PosterFallback />;
    return this.props.children;
  }
}

function PosterFallback() {
  // Static poster (reduced-motion / save-data / no WebGL): the guide motif
  // frozen — chrome rings parked in opposite corners, one lime arc.
  return (
    <div aria-hidden className="stage-canvas-wrap pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0B0C0A]">
      <div className="absolute -right-[34vmin] -top-[34vmin] h-[40vmin] w-[40vmin] rounded-full border border-white/15 opacity-25 md:opacity-45" />
      <div
        className="absolute -right-[34vmin] -top-[34vmin] h-[40vmin] w-[40vmin] rounded-full opacity-30 md:opacity-55"
        style={{
          background:
            "conic-gradient(from -90deg, rgba(198,241,53,0.75) 0deg 70deg, transparent 70deg 360deg)",
          WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))",
          mask: "radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))",
        }}
      />
      <div className="absolute -bottom-[40vmin] -left-[40vmin] h-[46vmin] w-[46vmin] rounded-full border border-white/10 border-b-[#C6F135]/40 opacity-20 md:opacity-35" />
      {/* Hero-park glow (top-right, beside the portrait): the poster
          already hints where the sculpture will awaken, so the
          poster->canvas swap is a brightening, not a jump. */}
      <div className="absolute right-[2%] top-[4%] h-[52vmin] w-[52vmin] rounded-full opacity-70" style={{ background: "radial-gradient(circle, rgba(214,218,226,0.20) 0%, rgba(198,241,53,0.07) 42%, transparent 68%)" }} />
      <div className="absolute right-[7%] top-[9%] h-[38vmin] w-[38vmin] rounded-full border border-white/20 opacity-50" />
    </div>
  );
}

interface Pose {
  /** -1 left park, +1 right park (headings live left, so right is home). */
  side: -1 | 1;
  /** Vertical park as a fraction of half-height: + top corner, - bottom. */
  y: number;
  scale: number;
  z: number;
  /** 0..1 material brightness (fog does the rest). */
  dim: number;
  ringOpen: number;
  nodes: number;
  arcTrack: number;
  close: number;
  /** Projected centre |NDC| override (1 = screen edge). Default by density. */
  park?: number;
}

const POSES: Record<string, Pose> = {
  // Recruiter flow
  cards:      { side: 1,  y: 0.52,  scale: 0.5,  z: -2.5, dim: 0.62, ringOpen: 0.8, nodes: 0,    arcTrack: 0.25, close: 0 },
  work:       { side: 1,  y: -0.55, scale: 0.46, z: -2.7, dim: 0.58, ringOpen: 1,   nodes: 0,    arcTrack: 0.3,  close: 0 },
  identity:   { side: -1, y: -0.58, scale: 0.56, z: -1.9, dim: 0.85, ringOpen: 0.25, nodes: 0.15, arcTrack: 0.2, close: 0 },
  toolbox:    { side: 1,  y: 0.5,   scale: 0.52, z: -2.3, dim: 0.72, ringOpen: 0.1, nodes: 0.85, arcTrack: 0.15, close: 0 },
  "backend-evidence": { side: -1, y: -0.6, scale: 0.47, z: -2.6, dim: 0.6, ringOpen: 0, nodes: 1, arcTrack: 0.1, close: 0 },
  timeline:   { side: 1,  y: 0.48,  scale: 0.54, z: -2.1, dim: 0.8,  ringOpen: 0.3, nodes: 0,    arcTrack: 1,    close: 0 },
  // Credentials is a full-width 3-col grid of small text + IDs: hard
  // safe-zone (see cred override in ChromeRing) — parked past the left
  // edge in the bottom corner, small, deep and dim, dial muted.
  credentials:{ side: -1, y: -0.78, scale: 0.42, z: -3.1, dim: 0.42, ringOpen: 0.1, nodes: 0,    arcTrack: 0.55, close: 0, park: 1.09 },
  // Light section: sculpture is behind an opaque panel — park tiny/deep.
  direction:  { side: 1,  y: -0.62, scale: 0.38, z: -3.4, dim: 0.35, ringOpen: 0,   nodes: 0,    arcTrack: 0.4,  close: 0, park: 1.12 },
  // Client flow
  services:   { side: 1,  y: 0.52,  scale: 0.48, z: -2.6, dim: 0.6,  ringOpen: 0.45, nodes: 0,   arcTrack: 0.2,  close: 0 },
  map:        { side: -1, y: -0.58, scale: 0.52, z: -2.3, dim: 0.72, ringOpen: 0.1, nodes: 0.9,  arcTrack: 0.15, close: 0 },
  "case-study": { side: 1, y: 0.5,  scale: 0.52, z: -2.3, dim: 0.74, ringOpen: 0.55, nodes: 0.2, arcTrack: 0.3, close: 0 },
  plan:       { side: -1, y: -0.6,  scale: 0.46, z: -2.7, dim: 0.58, ringOpen: 0.15, nodes: 0.1, arcTrack: 1,    close: 0 },
  why:        { side: 1,  y: 0.52,  scale: 0.56, z: -2.0, dim: 0.84, ringOpen: 0.35, nodes: 0.1, arcTrack: 0.35, close: 0 },
  faq:        { side: -1, y: -0.5,  scale: 0.52, z: -2.2, dim: 0.76, ringOpen: 0.3, nodes: 0,    arcTrack: 0.5,  close: 0 },
  pricing:    { side: 1,  y: -0.58, scale: 0.46, z: -2.7, dim: 0.58, ringOpen: 0.2, nodes: 0,    arcTrack: 0.6,  close: 0 },
  // Hire-me: dense platform/logo cards — hard safe-zone like pricing,
  // parked past the left edge in the bottom corner, small/deep/dim.
  // A faint node network (platforms lighting up with guideT) + muted
  // dial give the guide presence without sitting on the cards.
  // y corners harder than pricing: the heading sits top-left. The
  // hire-only x override that used to live in ChromeRing is now the
  // projected park below (centre past the edge, ~the old 1.62 world
  // park's projection) + the canvas edge mask — same intent, exact.
  "hire-me":  { side: -1, y: -0.8, scale: 0.44, z: -2.8, dim: 0.52, ringOpen: 0.15, nodes: 0.5, arcTrack: 0.45, close: 0, park: 1.07 },
  // Finale: ring closes and the arc completes, but the enquiry form is
  // full-width — park past the edge, smaller and dimmer than the old
  // bright 0.96 park that projected across the form/portrait column.
  contact:    { side: 1,  y: 0.46,  scale: 0.46, z: -2.2, dim: 0.6,  ringOpen: 0,   nodes: 0,    arcTrack: 0.35, close: 1, park: 1.04 },
};

const DEFAULT_POSE: Pose = { side: 1, y: 0.52, scale: 0.5, z: -2.5, dim: 0.65, ringOpen: 0.3, nodes: 0, arcTrack: 0.3, close: 0 };

/* Text-dense sections (card grids, plan, pricing, evidence): the guide
   parks hardest here — centre pushed past the edge, cornered vertically,
   shrunk, sunk in fog and dimmed well under the sparse-section level, so
   it can never cross a heading or body copy at full brightness. Mobile
   text is full-width, so every section gets the hard park there. */
const DENSE_SECTIONS = new Set([
  "cards", "work", "toolbox", "backend-evidence", "credentials",
  "services", "map", "plan", "pricing", "case-study", "hire-me",
]);

/** Deterministic node-network shell (seeded, no per-render randomness). */
function useNodeNetwork(lite: boolean) {
  return useMemo(() => {
    const N = lite ? 10 : 16;
    const pts: THREE.Vector3[] = [];
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let i = 0; i < N; i++) {
      // Fibonacci-ish shell with jitter, radius around the knot.
      const phi = Math.acos(1 - (2 * (i + 0.5)) / N);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i + rand() * 0.5;
      const r = 1.45 + rand() * 0.55;
      pts.push(
        new THREE.Vector3(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.cos(phi) * 0.82,
          r * Math.sin(phi) * Math.sin(theta),
        ),
      );
    }
    const linePos: number[] = [];
    for (let i = 0; i < N; i++) {
      // Connect each node to its two nearest neighbours.
      const near = pts
        .map((p, j) => ({ j, d: p.distanceTo(pts[i]) }))
        .filter((e) => e.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 2);
      for (const { j } of near) {
        if (j > i) linePos.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(linePos), 3));
    return { pts, geo };
  }, [lite]);
}

function ChromeRing({ lite, wrapRef }: { lite: boolean; wrapRef: RefObject<HTMLDivElement | null> }) {
  const group = useRef<THREE.Group>(null);
  const blob = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Group>(null);
  const track = useRef<THREE.Mesh>(null);
  const arcMesh = useRef<THREE.Mesh>(null);
  const nodesGroup = useRef<THREE.Group>(null);
  const orbitLight = useRef<THREE.PointLight>(null);
  const prevTrailPos = useRef<THREE.Vector3 | null>(null);
  const nodeLines = useRef<THREE.LineSegments>(null);
  const placed = useRef(false);
  const wasEntry = useRef(false);
  // Smoothed within-section progress + last section id (snap on change
  // so sequential lighting restarts instead of sweeping backwards).
  const guideTS = useRef(0.5);
  const prevGuideId = useRef<string | null>(null);
  const nodeMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const rotY = useRef(0);
  const ringZ = useRef(0);
  const prevSp = useRef(0);
  // Damped form weights so hints morph, never pop.
  const form = useRef({ ringOpen: 0, nodes: 0, arcTrack: 0, close: 0, dim: 1 });
  /* Audience-mode crossing spring: p = -1 parks the hero sculpture on
     the recruiter (left) side, +1 on the client (right) side. A
     critically-damped spring (omega ~1.75) settles in ~2.8s, matching
     Nav's MORPH_MS; position + velocity are continuous, so clicking
     the toggle again mid-crossing reverses smoothly from wherever the
     sculpture is — never a snap. Read via getState() per frame: no
     React re-render. Reduced-motion never mounts the canvas (poster). */
  const modeP = useRef(0);
  const modeV = useRef(0);
  /* Safe-zone mask state: widenW = damped FAQ/timeline widening (side/
     zone remembered so the mask can shrink back after the gate closes),
     marqueeW = damped marquee retreat, maskKey = last applied mask
     (quantised, so style writes happen only on real change). ray /
     parkOut are unprojection scratch for the projected park solve. */
  const widen = useRef({ w: 0, side: 0, zone: 0 });
  const marqueeW = useRef(0);
  const maskKey = useRef("");
  /* Damped mask alphas (left/mid/right) so contact/dense free-zone
     tightening fades in with the travel, never pops. */
  const maskAlpha = useRef({ left: 0.08, mid: 0.2, right: 0.35 });
  const velS = useRef(0); // smoothed scroll velocity px/s (fast-scroll fade)
  /* Scroll handoff (2026-12-29): hero->guide travel is a curved,
     eased arc with spin tied to presence delta, not a straight lerp.
     Scrolling down rotates the sculpture as it shrinks to the side
     park; scrolling back up unwinds it exactly. */
  const prevPresence = useRef(1);
  const handoffSpin = useRef(0);
  const ray = useRef(new THREE.Vector3());
  const parkOut = useRef(new THREE.Vector3());
  const mats = useRef<{ mat: THREE.MeshPhysicalMaterial; env: number; emissive: number }[]>([]);
  const setSceneReady = usePortfolioStore((s) => s.setSceneReady);
  const storeHandle = usePortfolioStoreHandle();
  const network = useNodeNetwork(lite);
  /* Shader-enhanced chrome for the three hero forms (knot, core, ring). */
  const chromeMats = useMemo(
    () => ({
      knot: makeChromeMaterial({ color: "#eef1f5", metalness: 0.88, roughness: 0.16, envMapIntensity: 4.4, clearcoat: 0.6, emissive: "#5b636e", emissiveIntensity: 0.6 }),
      core: makeChromeMaterial({ color: "#f4f6f9", metalness: 0.88, roughness: 0.14, envMapIntensity: 4.6, emissive: "#6a727d", emissiveIntensity: 0.65 }),
      ring: makeChromeMaterial({ color: "#eef1f5", metalness: 0.88, roughness: 0.18, envMapIntensity: 4.2, emissive: "#4c545e", emissiveIntensity: 0.55 }),
    }),
    [],
  );
  useEffect(
    () => () => Object.values(chromeMats).forEach((m) => m.dispose()),
    [chromeMats],
  );

  useEffect(() => {
    setSceneReady(true);
  }, [setSceneReady]);

  useEffect(() => {
    // Cache base material intensities for per-section dimming.
    mats.current = [];
    group.current?.traverse((o) => {
      const mesh = o as THREE.Mesh;
      const mat = mesh.material as THREE.MeshPhysicalMaterial | undefined;
      if (mat && "envMapIntensity" in mat && !mat.transparent) {
        mats.current.push({ mat, env: mat.envMapIntensity, emissive: mat.emissiveIntensity ?? 0 });
      }
    });
    return () => network.geo.dispose();
  }, [network]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    const sp = THREE.MathUtils.clamp(stageState.scrollProgress, 0, 1);
    const presence = THREE.MathUtils.clamp(
      guide.heroPresence ?? 1 - THREE.MathUtils.smoothstep(sp, 0.03, 0.08),
      0,
      1,
    );
    const pose = POSES[guide.guideId ?? ""] ?? DEFAULT_POSE;
    const isMobile = state.size.width < 768;
    const halfW = state.viewport.width / 2;
    /* Within-section progress. Missing guideT (older rig) stays neutral
       at 0.5 and disables the dial blend, so nothing regresses. On a
       section change (or anchor jump) snap: node lighting restarts at
       the top of the new section and the ring gets no spin kick from
       the 0.9 -> 0 reset. Scrolling back up reverses it naturally. */
    const hasGuideT = typeof guide.guideT === "number";
    const gtRaw = THREE.MathUtils.clamp(guide.guideT ?? 0.5, 0, 1);
    const guideIdNow = guide.guideId ?? "";
    const sectionChanged = prevGuideId.current !== guideIdNow;
    let gtS = guideTS.current;
    if (sectionChanged || !placed.current || Math.abs(gtRaw - gtS) > 0.4) {
      gtS = gtRaw;
    } else {
      gtS += (gtRaw - gtS) * (1 - Math.exp(-8 * dt));
    }
    const dGt = sectionChanged || !placed.current ? 0 : gtS - guideTS.current;
    guideTS.current = gtS;
    prevGuideId.current = guideIdNow;

    // --- Audience-mode crossing spring (see modeP ref) --------------------
    const modeTarget = storeHandle.getState().mode === "client" ? 1 : -1;
    if (!placed.current) {
      modeP.current = modeTarget; // load: already parked, no crossing
      modeV.current = 0;
    } else {
      const OMEGA = 1.75; // critically damped, ~2.8s settle = Nav morph
      const accel = OMEGA * OMEGA * (modeTarget - modeP.current) - 2 * OMEGA * modeV.current;
      modeV.current += accel * dt;
      modeP.current += modeV.current * dt;
    }
    /* Crossing envelope: 0 parked either side, 1 mid-crossing. Drives
       the arc lift, sink-behind, shrink, dim and lime-arc flare so the
       sculpture passes BEHIND the portrait, never over the pitch. */
    const crossE = THREE.MathUtils.clamp(1 - modeP.current * modeP.current, 0, 1);

    // --- Safe-zone target (projected park + hard edge mask) ---------------
    // Unknown sections park as dense (safe default); hero uses DEFAULT_POSE
    // but presence blends it to the hero park and opens the mask.
    const dense = DENSE_SECTIONS.has(guideIdNow) || !POSES[guideIdNow];
    const cred = guideIdNow === "credentials";
    const hire = guideIdNow === "hire-me";
    const contact = guideIdNow === "contact";
    const direction = guideIdNow === "direction";
    const W = state.size.width;
    const H = state.size.height;

    /* Widened safe zones, gated on the section ALONE filling the
       viewport (ScrollRig rect): FAQ's list is a centred max-w-3xl
       column (free zone left of it, park side), timeline copy ends
       ~940px from the left (heading/list/chips), freeing the right.
       The instant a neighbour section enters top/bottom the gate
       closes and the mask shrinks fast (rate 9) back to the padding
       strip, so full-width neighbour copy is never exposed. Widening
       itself is slower (rate 2) — a reveal, not a pop. */
    const fillsViewport =
      presence < 0.05 &&
      W >= 1024 &&
      typeof guide.guideTop === "number" &&
      typeof guide.guideBottom === "number" &&
      guide.guideTop <= 8 &&
      guide.guideBottom >= H - 8;
    const faqZone = fillsViewport && guideIdNow === "faq" ? Math.max(0, (W - 768) / 2) : 0;
    const timelineZone = fillsViewport && guideIdNow === "timeline" ? Math.max(0, W - 940) : 0;
    const widenTarget = faqZone > 150 || timelineZone > 150 ? 1 : 0;
    if (widenTarget) {
      widen.current.side = faqZone ? -1 : 1;
      widen.current.zone = faqZone || timelineZone;
    }
    if (!placed.current) {
      widen.current.w = widenTarget;
      marqueeW.current = guide.marquee ? 1 : 0;
    } else {
      const wr = widenTarget > widen.current.w ? 2.0 : 9.0;
      widen.current.w += (widenTarget - widen.current.w) * (1 - Math.exp(-wr * dt));
      marqueeW.current += ((guide.marquee ? 1 : 0) - marqueeW.current) * (1 - Math.exp(-4 * dt));
    }
    const wW = widen.current.w;
    const mW = marqueeW.current;

    /* Content inset: sections pad px-5 (20px) on mobile, md:px-14
       (56px) on desktop — except hire-me (px-5, max-w-6xl centred),
       whose inset only reaches 56px past ~1224px viewport. The mask
       strip is the minimum inset any visible section can have, so
       the feather always finishes before copy starts. */
    const inset = isMobile ? 20 : Math.min(56, Math.max(20, (W - 1152) / 2 + 20));
    const stripL = THREE.MathUtils.lerp(
      inset,
      Math.max(inset, widen.current.zone - 18),
      widen.current.side < 0 ? wW : 0,
    );
    const stripR = THREE.MathUtils.lerp(
      inset,
      Math.max(inset, widen.current.zone - 18),
      widen.current.side > 0 ? wW : 0,
    );

    /* Park centre in PROJECTED NDC (1 = screen edge), solved below by
       unprojecting through the live camera at the park depth — exact
       under perspective, camera lean and dolly, unlike the old
       world-space xFrac that projected back across the copy. Dense
       parks sit on the edge (rim + blob sliver in the strip), sparse
       a hair inside it; cred/hire/contact/direction override further
       out (Pose.park). The marquee pushes it out and dims it (below):
       full-bleed text has no padding strip to hide in. */
    /* Lane D: explicit Pose.park (contact/credentials/hire-me/direction)
       must actually park past the edge — the old 0.68 cap silently
       defeated it and the contact arc sliced HAVE A PROJECT?/form/footer
       as a giant lime U. Non-park sections keep the loved visible
       centre-right travel; mobile parks further right too (full-width
       text), edge sliver + travel still read. */
    // Lane F park: centre at/past the right edge, outside the text
    // column (was 0.56-0.64 = centre-right, across headings/cards).
    // The rim still reaches into frame and travels with scroll.
    let parkNdc = pose.park ? Math.max(pose.park, 1.0) : dense ? 0.94 : 0.88;
    if (isMobile) parkNdc = pose.park ? Math.max(pose.park, 1.22) : dense ? 1.32 : 1.0;
    parkNdc += mW * 0.1;
    let centreNdc = parkNdc; // always centre/right background
    if (false && wW > 0.001) {
      // Centre the sculpture in the widened free zone, clear of copy:
      // FAQ centre stays left of the centred column, timeline centre
      // right of the ~940px copy edge (zone = W - 940 there).
      const zone = widen.current.zone;
      const centrePx =
        pose.side < 0
          ? THREE.MathUtils.clamp(zone * 0.48, 120, 190)
          : W - THREE.MathUtils.clamp(zone * 0.48, 120, 210);
      centreNdc = THREE.MathUtils.lerp(centreNdc, (centrePx / W) * 2 - 1, wW);
    }
    // Eye guide: breathe a hair inward mid-section (mask still clips
    // anything past the strip) and drift down the edge as it is read.
    centreNdc -= Math.sin(gtS * Math.PI) * 0.012 * (1 - presence); // breathe, never into copy
    const yNdc = THREE.MathUtils.clamp(
      pose.y * 0.45 +
        (0.5 - gtS) * (isMobile ? 0.85 : 1.05) * (1 - presence),
      -0.82,
      0.82,
    );
    /* Scale/dim can come back up versus the old parks: the mask, not
       faintness, now guarantees copy is never crossed, so the rim in
       the strip should actually read. Form/ID/platform sections stay
       the dimmest; direction is behind an opaque light panel. */
    const guideScale =
      pose.scale *
      (isMobile ? (dense ? 0.6 : 0.72) : dense ? 1.35 : 1.55) *
      (cred || hire ? 0.85 : contact ? 0.62 : 1) *
      (1 + 0.12 * wW) *
      (1 - 0.15 * mW);
    const guideZ = pose.z - (isMobile ? 1.0 : dense ? 0.6 : 0) - (cred ? 0.4 : 0);
    const guideDim =
      Math.min(0.62, pose.dim * 0.95) *
      (isMobile ? (dense ? 0.7 : 0.95) : dense ? 0.92 : 1.0) *
      (cred ? 0.6 : hire ? 0.7 : contact ? 0.5 : direction ? 0.5 : 1) *
      (1 + 0.15 * wW) *
      (1 - 0.65 * mW);
    // Solve the world park point for (centreNdc, yNdc) at guideZ.
    ray.current.set(centreNdc, yNdc, 0.5).unproject(state.camera);
    ray.current.sub(state.camera.position);
    parkOut.current
      .copy(state.camera.position)
      .addScaledVector(ray.current, (guideZ - state.camera.position.z) / ray.current.z);
    const guideX = parkOut.current.x;
    const guideY = parkOut.current.y;

    /* Hard edge mask on the canvas wrap (feathered, intersected):
       horizontal = padding strips (widened zones above), vertical =
       nav band on top + the band where the next section enters at
       the bottom during hero exit. It opens with heroPresence (the
       loved centre-stage hero is unmasked) and closes as the hero
       leaves, so the sculpture retreats behind the content panel
       instead of travelling across the entering section. Quantised
       to whole px and cached — no style write on unchanged frames. */
    /* Entry 3D (Swapnil 2026-12-25 "3js ka use krke 3d bna"): while
       Intro publishes entryT, the sculpture awakens centre-stage
       between the entry curtain (z-200) and the name (z-210) — liquid
       chrome ring opening, lime arc filling with entry progress,
       camera dolly in CameraRig. Exit blends back to the hero park.
       Repeat micro-entry never sets entryT; blocked/low-power never
       mounts early, so the 2D entry carries alone there. */
    const entryT = (window as unknown as { __entryT?: number }).__entryT ?? -1;
    const entryActive = entryT >= 0;
    const entryW = entryActive
      ? THREE.MathUtils.smoothstep(entryT, 0, 0.14) *
        (1 - THREE.MathUtils.smoothstep(entryT, 0.84, 1))
      : 0;
    /* Late-pop fix: first frame after entry ends, snap to the hero
       park instead of damping across the headline at full size. */
    if (entryActive) wasEntry.current = true;
    else if (wasEntry.current) { wasEntry.current = false; placed.current = false; }
    const wrap = wrapRef.current;
    if (wrap) {
      wrap.style.zIndex = entryActive ? "205" : presence > 0.5 ? "0" : "15";
      if (entryActive || presence >= 0.99) {
        if (maskKey.current !== "none") {
          maskKey.current = "none";
          wrap.style.setProperty("mask-image", "none");
          wrap.style.setProperty("-webkit-mask-image", "none");
        }
      } else {
        const open = THREE.MathUtils.smoothstep(presence, 0.45, 0.95);
        // Soft reveal: sculpture clearly visible centre/right behind
        // content at reduced strength on the left where headings sit.
        // No hard edge strip — readability comes from dimming + the
        // left fade, not from hiding the sculpture. Lane D free zone:
        // contact (heading/form/footer) and dense sections tighten the
        // mask further — damped, so travel stays visible, text wins.
        const ma = maskAlpha.current;
        // Lane F: overlap alpha capped at 0.35 everywhere content
        // sits; full strength only in the right padding strip below.
        const mTarget = contact
          ? { left: 0.05, mid: 0.1, right: 0.2 }
          : dense
            ? isMobile
              ? { left: 0.03, mid: 0.07, right: 0.14 }
              : { left: 0.06, mid: 0.16, right: 0.32 }
            : { left: 0.08, mid: 0.2, right: 0.35 };
        const mk = 1 - Math.exp(-3 * dt);
        ma.left += (mTarget.left - ma.left) * mk;
        ma.mid += (mTarget.mid - ma.mid) * mk;
        ma.right += (mTarget.right - ma.right) * mk;
        const key = `soft-${Math.round(open * 20)}-${Math.round(ma.right * 50)}-${Math.round(ma.mid * 50)}-${isMobile ? 1 : 0}-${inset}`;
        if (key !== maskKey.current) {
          maskKey.current = key;
          const leftA = (ma.left + (1 - ma.left) * open).toFixed(2);
          const midA = (ma.mid + (1 - ma.mid) * open).toFixed(2);
          const rightA = (ma.right + (1 - ma.right) * open).toFixed(2);
          // Right padding strip (no copy there) may run strong so the
          // travelling rim still reads; feather ends at the inset.
          const stripA = (0.9 + 0.1 * open).toFixed(2);
          const horiz = `linear-gradient(to right, rgba(0,0,0,${leftA}) 0, rgba(0,0,0,${midA}) 38%, rgba(0,0,0,${rightA}) 72%, rgba(0,0,0,${rightA}) calc(100% - ${inset}px), rgba(0,0,0,${stripA}) calc(100% - ${Math.max(inset - 12, 6)}px), rgba(0,0,0,${stripA}) 100%)`;
          const vert = `linear-gradient(to bottom, transparent 0, #000 90px, #000 calc(100% - 40px), transparent 100%)`;
          const mask = `${horiz}, ${vert}`;
          wrap.style.setProperty("mask-image", mask);
          wrap.style.setProperty("-webkit-mask-image", mask);
          wrap.style.setProperty("mask-composite", "intersect");
          wrap.style.setProperty("-webkit-mask-composite", "source-in");
        }
      }
    }

    // Hero on mobile: smaller, pushed off the centred name, and dimmed —
    // the portrait is the subject there, not the sculpture.
    const heroDim = isMobile ? 0.88 : 1;
    /* Hero-exit transit envelope: peaks mid-exit, where the sculpture
       is between hero park and edge park — shrink/sink/dim there (in
       targetScale/targetZ below) on top of the closing mask. */
    const exitE = presence > 0 && presence < 1 ? Math.sin(Math.PI * presence) : 0;
    /* Fast-scroll fade (Lane F): velocity from scrollProgress delta
       (guide.scrollVelocity goes stale when scrolling stops; this
       decays to 0 on its own). >2,500px/s starts the fade, ~4,000
       reaches ~0.15 strength outside the hero; anchor jumps fade
       instead of streaking across copy. */
    const scrollable = Math.max(document.documentElement.scrollHeight - H, 1);
    const rawVel = dt > 0 ? (Math.abs(sp - prevSp.current) * scrollable) / dt : 0;
    velS.current += (rawVel - velS.current) * (1 - Math.exp(-10 * dt));
    const fast = THREE.MathUtils.clamp((velS.current - 2500) / 1500, 0, 1);
    const fastFade = 1 - 0.85 * fast * (1 - presence * 0.5);
    const dimTarget =
      THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(guideDim, heroDim, presence),
        1,
        entryW,
      ) *
      (1 - 0.45 * exitE) *
      (1 - 0.5 * mW * presence) *
      fastFade *
      (entryActive ? 1 - 0.85 * THREE.MathUtils.smoothstep(entryT, 0.8, 0.97) : 1);
    /* Hero park is mode-sided: recruiter left, client right — toggling
       sends the sculpture across the portrait with rotation (below),
       arcing up and sinking back mid-crossing, settling ~2.8s later. */
    /* Park BESIDE the portrait, top-right, in BOTH modes (2026-12-26
       "3d element nhi dikhta"): the old mode-sided park put recruiter
       behind the headline (left) and client behind the portrait
       centre — knot body invisible either way. Portrait centre sits
       ~0.55 NDC right on desktop; park at ~0.68 halfW / y +0.85 so
       the knot peeks over the portrait's top-right shoulder, clear of
       headline, pitch and face (canvas is behind main, so it can
       never cover the face). Mode toggle now shifts it a short
       travel + spin instead of crossing the copy. Mobile: upper-right
       corner, smaller but actually visible. */
    const heroX =
      stageState.pointerX * 0.3 +
      halfW * (isMobile ? 0.84 : 0.74) +
      modeP.current * halfW * (isMobile ? 0.05 : 0.055);
    const heroY =
      (isMobile ? 1.42 : 0.95) + stageState.pointerY * 0.22 + crossE * 0.3 - modeP.current * 0.1;

    /* Handoff easing: smootherstep presence so travel starts gentle,
       moves with intent mid-exit, and settles into the park without
       a velocity kink. Arc lifts up-right (away from headline copy)
       and sinks in z mid-travel; mask + dim already guard text. */
    const handoff = presence * presence * presence * (presence * (presence * 6 - 15) + 10);
    const arcE = Math.sin(Math.PI * handoff);
    let targetX = THREE.MathUtils.lerp(guideX, heroX, handoff) + arcE * (isMobile ? 0.12 : 0.22);
    let targetY = THREE.MathUtils.lerp(guideY, heroY, handoff) + arcE * (isMobile ? 0.18 : 0.34);
    let targetZ =
      THREE.MathUtils.lerp(guideZ, 0, handoff) - crossE * 0.9 * presence - 0.7 * exitE - arcE * 0.55;
    let targetScale =
      THREE.MathUtils.lerp(guideScale, isMobile ? 0.36 : 0.82, handoff) *
      (1 - 0.16 * crossE * presence) *
      (1 - 0.18 * exitE) *
      (1 - 0.12 * mW * presence);

    if (entryW > 0) {
      // Awakening: rise from deep/small to a ring framing the name,
      // slight orbit drift, then hand back to the hero park on exit.
      const awaken = THREE.MathUtils.smoothstep(entryT, 0, 0.3);
      const entryScale = (isMobile ? 0.62 : 0.8) * (0.6 + 0.4 * awaken);
      targetX = THREE.MathUtils.lerp(targetX, Math.sin(entryT * Math.PI * 1.2) * 0.18, entryW);
      targetY = THREE.MathUtils.lerp(targetY, 0.38, entryW);
      targetZ = THREE.MathUtils.lerp(targetZ, -0.95 + awaken * 0.35, entryW);
      targetScale = THREE.MathUtils.lerp(targetScale, entryScale, entryW);
    }

    if (!placed.current) {
      // First frame: snap — a mid-scroll load / anchor jump must not
      // flash the sculpture across cards while damping catches up.
      placed.current = true;
      g.position.set(targetX, targetY, targetZ);
      g.scale.setScalar(targetScale);
      rotY.current = sp * Math.PI * 6;
      prevSp.current = sp;
      form.current.dim = dimTarget;
    } else {
      // Transit guard: while crossing the centre column (side flip),
      // shrink + sink + dim so travel happens deep behind the mask,
      // never on top of a heading. Projected x (perspective-corrected),
      // not world x — at park depth world x overstates screen x.
      const projX =
        g.position.x /
        Math.max(
          (halfW * (state.camera.position.z - g.position.z)) /
            Math.max(state.camera.position.z, 1),
          0.001,
        );
      const crossing =
        presence < 0.5 ? THREE.MathUtils.clamp(1 - Math.abs(projX) / 0.85, 0, 1) : 0;
      targetScale *= 1 - 0.62 * crossing;
      targetZ -= 2.1 * crossing;
      /* Guide travel ~1.3s; in the hero, track tighter so the mode
         spring itself (not this damp) sets the 2.8s crossing pace. */
      const damp = 1 - Math.exp(-(2.35 + presence * 2.2) * dt);
      g.position.x += (targetX - g.position.x) * damp;
      g.position.y += (targetY - g.position.y) * damp;
      g.position.z += (targetZ - g.position.z) * damp;
      g.scale.setScalar(g.scale.x + (targetScale - g.scale.x) * damp);
      form.current.dim +=
        (dimTarget *
          (1 - 0.78 * crossing) *
          (1 - 0.25 * crossE * presence) -
          form.current.dim) *
        (1 - Math.exp(-3.2 * dt));
    }

    // --- Form hints (damped weights) --------------------------------------
    const f = form.current;
    const fd = 1 - Math.exp(-2.0 * dt);
    f.ringOpen +=
      (THREE.MathUtils.lerp(pose.ringOpen * (1 - presence), 0.9, entryW) - f.ringOpen) * fd;
    f.nodes += (pose.nodes * (1 - presence) - f.nodes) * fd;
    f.arcTrack += (pose.arcTrack * (1 - presence) - f.arcTrack) * fd;
    f.close += (pose.close * (1 - presence) - f.close) * fd;

    // Scroll spin (the loved effect), integrated so form hints can ease
    // it down when the ring turns to face the reader (open / dial / close).
    const facing = Math.max(f.ringOpen, f.arcTrack, f.close);
    const dSp = sp - prevSp.current;
    prevSp.current = sp;
    rotY.current +=
      dSp * Math.PI * 6 * (1 - 0.72 * facing) +
      dt * (0.1 + presence * 0.2 + entryW * 0.55) * (1 - 0.6 * facing);
    /* Mode crossing spin: integral of spring velocity is the side
       change itself, so a full toggle adds ~3.8rad in the crossing
       direction and an interrupted reversal unwinds it naturally. */
    rotY.current += modeV.current * dt * 1.9;
    /* Handoff spin: presence delta drives ~140deg of rotation across
       the hero exit (down = spin into park, up = unwind). Snap-safe:
       placed/first frame and anchor teleports skip the kick. */
    if (placed.current && Math.abs(presence - prevPresence.current) < 0.25) {
      handoffSpin.current += (prevPresence.current - presence) * 2.45;
    }
    prevPresence.current = presence;
    g.rotation.z = Math.sin(handoffSpin.current) * 0.12 * exitE;
    g.rotation.y = rotY.current + handoffSpin.current;
    g.rotation.x =
      Math.sin(sp * Math.PI * 7) * 0.22 * (1 - facing) +
      Math.sin(t * 0.3) * 0.05 -
      f.arcTrack * 0.12 +
      crossE * 0.3 * presence;

    if (ring.current) {
      // Open: ring grows + turns face-on. Close: contracts face-on.
      // Arc-track: settles into a dial. Idle: the old tilted orbit.
      const tilt =
        THREE.MathUtils.lerp(Math.PI / 2.6, 0.32, Math.max(f.ringOpen, f.close)) -
        f.arcTrack * 0.55;
      ring.current.rotation.x =
        THREE.MathUtils.lerp(
          tilt + Math.sin(t * 0.4) * 0.05 * (1 - facing) - (gtS - 0.5) * 0.12 * facing * (1 - presence),
          0.16 + Math.sin(t * 0.6) * 0.06,
          entryW,
        );
      ringZ.current +=
        dt * 0.05 * (1 - facing) +
        dSp * Math.PI * 4 * (1 - 0.8 * facing) +
        modeV.current * dt * 1.1 +
        // Section progress turns the ring/dial ~0.65pi across a section.
        dGt * Math.PI * 0.65 * (0.35 + 0.65 * facing) * (1 - presence);
      ring.current.rotation.z = ringZ.current;
      const rs = 1 + f.ringOpen * 0.2 - f.close * 0.24 + f.arcTrack * 0.08;
      ring.current.scale.setScalar(rs);
    }
    if (track.current) {
      // Faint full track the lime progress arc runs against; brightens
      // when the section asks for the dial (timeline / plan / credentials).
      const m = track.current.material as THREE.MeshBasicMaterial;
      m.opacity = (0.1 + f.arcTrack * (0.16 + 0.24 * gtS)) * (0.3 + 0.7 * f.dim);
      track.current.scale.setScalar(1 + f.arcTrack * 0.14);
    }
    if (arcMesh.current) {
      // Lime arc = scroll progress, revealed via index drawRange on a
      // full torus (indices are ordered along the tube). Starts at top,
      // grows clockwise (mirrored x + DoubleSide emissive).
      const TUBULAR = 128;
      const RADIAL = 16;
      /* Dial sections (timeline / plan / hire-me): the arc fills with
         guideT through the section instead of global progress, so it
         reads as "how far through this part" — damped arcTrack +
         smoothed guideT keep the hand-off jump-free, and close still
         completes the ring at contact. */
      const dialFrac = 0.06 + 0.88 * gtS;
      const dialW = hasGuideT ? Math.max(0.55, f.arcTrack) * (1 - presence) : 0; // arc always reads section progress = guide, not decoration
      let frac = THREE.MathUtils.lerp(sp, dialFrac, dialW);
      if (entryActive) frac = THREE.MathUtils.lerp(frac, Math.max(entryT, 0.02), entryW);
      frac = THREE.MathUtils.lerp(frac, 1, f.close * 0.75);
      frac = Math.max(frac, 0.02);
      arcMesh.current.geometry.setDrawRange(0, Math.floor(frac * TUBULAR) * RADIAL * 6);
      const m = arcMesh.current.material as THREE.MeshPhysicalMaterial;
      m.emissiveIntensity =
        (0.9 + f.arcTrack * (0.45 + 0.45 * gtS) + f.close * 0.5 + crossE * 0.8 * presence + entryW * 0.9) *
        Math.max(f.dim, 0.16);
    }
    if (blob.current) {
      const morph = 1 + Math.sin(t * 0.9) * 0.06;
      const shrink =
        (1 - f.ringOpen * 0.16 - f.close * 0.3 - f.nodes * 0.12) * (1 + entryW * 0.15);
      blob.current.scale.set(morph * shrink, (2 - morph) * shrink, morph * shrink);
      blob.current.rotation.y = -t * 0.18 * (1 - 0.5 * facing);
      blob.current.rotation.x = Math.sin(t * 0.5) * 0.25;
    }
    if (core.current) {
      core.current.scale.setScalar(1 + f.close * 0.35 + Math.sin(t * 1.4) * 0.04);
    }
    if (nodesGroup.current) {
      const w = f.nodes;
      nodesGroup.current.visible = w > 0.02;
      if (nodesGroup.current.visible) {
        nodesGroup.current.scale.setScalar(0.55 + 0.45 * w);
        nodesGroup.current.rotation.y = t * 0.14;
        nodesGroup.current.rotation.x = Math.sin(t * 0.22) * 0.18;
        /* Sequential lighting: a wavefront sweeps the network with
           guideT — nodes behind it are lit (lime emissive, full
           opacity), ahead of it faint ghosts, the node at the front
           pulses. Reading down a toolbox/map/backend/hire-me section
           lights the network up; scrolling back un-lights it. */
        const meshes = nodeMeshes.current;
        const wave = gtS * Math.max(meshes.length - 1, 1);
        for (let i = 0; i < meshes.length; i++) {
          const mesh = meshes[i];
          if (!mesh) continue;
          const a0 = THREE.MathUtils.clamp((wave - i + 1) / 2, 0, 1);
          const lit = a0 * a0 * (3 - 2 * a0);
          const dist = wave - i;
          const front = Math.exp(-dist * dist * 0.9);
          mesh.scale.setScalar(1 + 0.6 * front * w * (isMobile ? 0.6 : 1));
          const mat = mesh.material as THREE.MeshPhysicalMaterial;
          mat.opacity = w * (0.22 + 0.78 * lit);
          mat.emissiveIntensity =
            lit * (i % 4 === 0 ? 1.5 : 0.4) * w * Math.max(f.dim, 0.16) * (isMobile ? 0.6 : 1);
        }
        if (nodeLines.current) {
          (nodeLines.current.material as THREE.LineBasicMaterial).opacity = w * (0.16 + 0.34 * gtS);
        }
      }
    }

    // --- Premium lane: chrome clock/glow, orbiting light, dust trail ----
    chromeUniforms.uChromeTime.value = t;
    chromeUniforms.uChromeGlow.value = 0.3 + 0.7 * f.dim + entryW * 0.35;
    if (orbitLight.current) {
      /* One silver point light slowly orbiting the sculpture: the
         reflection travels across the chrome even when the form is
         parked, which static env light alone never does. Intensity
         scales with group scale squared (distance scales with it). */
      const la = t * 0.55;
      orbitLight.current.position.set(Math.cos(la) * 3.1, Math.sin(t * 0.37) * 1.6 + 0.6, Math.sin(la) * 2.2 + 1.4);
      orbitLight.current.intensity =
        15 * g.scale.x * g.scale.x * (0.45 + 0.55 * f.dim) * (1 + entryW * 0.8);
    }
    {
      const prev = prevTrailPos.current;
      if (prev && dt > 0) {
        const k = 1 - Math.exp(-6 * dt);
        sculptureTrail.vx += ((g.position.x - prev.x) / dt - sculptureTrail.vx) * k;
        sculptureTrail.vy += ((g.position.y - prev.y) / dt - sculptureTrail.vy) * k;
        sculptureTrail.vz += ((g.position.z - prev.z) / dt - sculptureTrail.vz) * k;
      } else {
        sculptureTrail.vx = sculptureTrail.vy = sculptureTrail.vz = 0;
      }
      prevTrailPos.current = prev
        ? prev.copy(g.position)
        : g.position.clone();
      sculptureTrail.x = g.position.x;
      sculptureTrail.y = g.position.y;
      sculptureTrail.z = g.position.z;
      sculptureTrail.speed = Math.hypot(sculptureTrail.vx, sculptureTrail.vy, sculptureTrail.vz);
      sculptureTrail.scale = g.scale.x;
      sculptureTrail.entryW = entryW;
      sculptureTrail.presence = presence;
      sculptureTrail.dim = f.dim;
      sculptureTrail.ready = true;
    }

    // --- Dimming ------------------------------------------------------------
    for (const { mat, env, emissive } of mats.current) {
      mat.envMapIntensity = env * (0.16 + 0.84 * f.dim);
      if (emissive > 0 && mat !== (arcMesh.current?.material as THREE.Material)) {
        mat.emissiveIntensity = emissive * (0.22 + 0.78 * f.dim);
      }
    }
  });

  return (
    <group ref={group}>
      <pointLight ref={orbitLight} color="#ffffff" intensity={0} distance={0} decay={2} />
      {/* Backlight halo: depth layer behind the knot so the chrome
          reads against charcoal even where the portrait occludes its
          centre. Basic material, fog-free, never over copy (canvas
          mask + behind main). */}
      <mesh position={[0, 0, -0.9]}>
        <circleGeometry args={[1.3, 48]} />
        <meshBasicMaterial color="#9aa3ad" transparent opacity={0.1} depthWrite={false} fog={false} />
      </mesh>
      <mesh position={[0.35, 0.3, -1.1]}>
        <circleGeometry args={[1.05, 48]} />
        <meshBasicMaterial color="#C6F135" transparent opacity={0.06} depthWrite={false} fog={false} />
      </mesh>
      {/* Liquid chrome sculpture: twisted ribbon knot + small core. */}
      <mesh ref={blob}>
        <torusKnotGeometry args={[0.72, 0.23, lite ? 140 : 220, lite ? 24 : 36]} />
        <primitive object={chromeMats.knot} attach="material" />
      </mesh>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.34, lite ? 12 : 24]} />
        <primitive object={chromeMats.core} attach="material" />
      </mesh>
      {/* Chrome orbit ring + lime progress arc on its faint track. */}
      <group ref={ring}>
        <mesh>
          <torusGeometry args={[1.85, 0.095, lite ? 20 : 28, lite ? 120 : 180]} />
          <primitive object={chromeMats.ring} attach="material" />
        </mesh>
        <mesh ref={track} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[1.85, 0.028, 10, lite ? 90 : 140]} />
          <meshBasicMaterial color="#C6F135" transparent opacity={0.1} depthWrite={false} />
        </mesh>
        <mesh ref={arcMesh} rotation={[0, 0, Math.PI / 2]} scale={[-1, 1, 1]}>
          <torusGeometry args={[1.85, 0.105, 16, 128]} />
          <meshPhysicalMaterial
            color="#C6F135"
            emissive="#C6F135"
            emissiveIntensity={0.55}
            metalness={0.35}
            roughness={0.3}
            envMapIntensity={1.6}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
      <mesh rotation={[Math.PI / 1.7, 0.5, 0]}>
        <torusGeometry args={[2.15, 0.016, 12, lite ? 110 : 180]} />
        <meshPhysicalMaterial color="#c9cbd1" metalness={1} roughness={0.12} envMapIntensity={2.6} />
      </mesh>
      {/* Node network — backend / toolbox / system-map hint. */}
      <group ref={nodesGroup} visible={false}>
        <lineSegments ref={nodeLines} geometry={network.geo}>
          <lineBasicMaterial color="#C6F135" transparent opacity={0} depthWrite={false} />
        </lineSegments>
        {network.pts.map((p, i) => (
          <mesh
            key={i}
            position={p}
            ref={(el) => {
              nodeMeshes.current[i] = el;
            }}
          >
            <icosahedronGeometry args={[i % 4 === 0 ? 0.085 : 0.055, 1]} />
            <meshPhysicalMaterial
              color={i % 4 === 0 ? "#D8FF5C" : "#e8eaee"}
              emissive="#C6F135"
              emissiveIntensity={0}
              metalness={0.9}
              roughness={0.12}
              envMapIntensity={2.6}
              transparent
              opacity={0}
            />
          </mesh>
        ))}
      </group>
      <mesh position={[1.85, 0.55, 0.2]}>
        <sphereGeometry args={[0.11, lite ? 20 : 32, lite ? 20 : 32]} />
        <meshPhysicalMaterial color="#D8FF5C" emissive="#C6F135" emissiveIntensity={0.35} metalness={0.6} roughness={0.08} envMapIntensity={2} />
      </mesh>
      <mesh position={[-1.6, -0.9, -0.3]}>
        <sphereGeometry args={[0.07, lite ? 20 : 32, lite ? 20 : 32]} />
        <meshPhysicalMaterial color="#dfe2e7" metalness={1} roughness={0.1} envMapIntensity={2.8} />
      </mesh>
    </group>
  );
}

function CameraRig() {
  const storeHandle = usePortfolioStoreHandle();
  // Camera leans AWAY from the guide's park side and dollies gently with
  // overall progress — travelling past it, never chasing it into text.
  useFrame((state, delta) => {
    const sp = stageState.scrollProgress;
    const presence = THREE.MathUtils.clamp(guide.heroPresence ?? 1, 0, 1);
    const side = (POSES[guide.guideId ?? ""] ?? DEFAULT_POSE).side;
    /* Hero: camera leans away from the mode park side, so a toggle
       reads as sculpture + camera counter-moving (parallax crossing);
       the damp makes it interruptible like everything else. */
    const modeSide = storeHandle.getState().mode === "client" ? 1 : -1;
    const tx =
      -side * 0.26 * (1 - presence) - modeSide * 0.22 * presence + stageState.pointerX * 0.18;
    const ty = Math.cos(sp * Math.PI * 5) * 0.16 * (1 - presence) + stageState.pointerY * 0.12;
    const entryT = (window as unknown as { __entryT?: number }).__entryT ?? -1;
    const entryW =
      entryT >= 0
        ? THREE.MathUtils.smoothstep(entryT, 0, 0.5) *
          (1 - THREE.MathUtils.smoothstep(entryT, 0.84, 1))
        : 0;
    // Entry dolly: push in as the ring awakens, ease back for hero.
    const tz = 6.4 - Math.sin(sp * Math.PI) * 0.45 - entryW * 1.15;
    const d = 1 - Math.exp(-2.8 * Math.min(delta, 0.05));
    state.camera.position.x += (tx - state.camera.position.x) * d;
    state.camera.position.y += (ty - state.camera.position.y) * d;
    state.camera.position.z += (tz - state.camera.position.z) * d;
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

/* Shared dust sprite shader: round soft points (the old PointsMaterial
   drew hard squares), silver chrome dust with ~12% lime, per-particle
   size/phase/twinkle. One program for ambient dust and the trail. */
const DUST_VERTEX = /* glsl */ `
  attribute vec4 aSeed; // size, phase, lime flag, speed
  attribute float aLife; // 1 = ambient (always), trail = remaining life
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uDrift;
  varying float vAlpha;
  varying float vLime;
  void main() {
    vec3 pos = position;
    float ph = aSeed.y * 6.28318;
    pos.x += sin(uTime * 0.11 * aSeed.w + ph) * 0.22 * uDrift;
    pos.y += cos(uTime * 0.09 * aSeed.w + ph * 1.7) * 0.16 * uDrift;
    pos.z += sin(uTime * 0.07 * aSeed.w + ph * 0.6) * 0.12 * uDrift;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    float twinkle = 0.72 + 0.28 * sin(uTime * (0.6 + aSeed.w) + ph * 3.0);
    vAlpha = twinkle * smoothstep(0.0, 0.18, aLife) * (0.35 + 0.65 * aLife);
    vLime = aSeed.z;
    gl_PointSize = clamp(aSeed.x * uPixelRatio * (7.5 / max(1.0, -mv.z)), 1.0, 7.0 * uPixelRatio);
    gl_Position = projectionMatrix * mv;
  }
`;
const DUST_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying float vAlpha;
  varying float vLime;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.08, d);
    vec3 silver = vec3(0.87, 0.89, 0.93);
    vec3 lime = vec3(0.78, 0.95, 0.21);
    vec3 col = mix(silver, lime, vLime);
    gl_FragColor = vec4(col, disc * vAlpha * uOpacity);
    if (gl_FragColor.a < 0.004) discard;
  }
`;
function makeDustMaterial(drift: number) {
  return new THREE.ShaderMaterial({
    vertexShader: DUST_VERTEX,
    fragmentShader: DUST_FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uPixelRatio: { value: 1 },
      uDrift: { value: drift },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
/** Deterministic pseudo-random (stable field, no per-render reshuffle). */
function seededRand(seedStart: number) {
  let seed = seedStart;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/**
 * Ambient chrome dust (premium lane): capped 80 lite / 170 desktop
 * (down from 110/260 square lime points), slow shader drift + twinkle,
 * brightest during entry/hero, faint in the edge strips outside it.
 * Pauses with the canvas frameloop when hidden/offscreen.
 */
function ChromeDust({ lite }: { lite: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const { geo, mat } = useMemo(() => {
    const N = lite ? 80 : 170;
    const rand = seededRand(1234567);
    const pos = new Float32Array(N * 3);
    const seed = new Float32Array(N * 4);
    const life = new Float32Array(N).fill(1);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (rand() - 0.5) * 15;
      pos[i * 3 + 1] = (rand() - 0.5) * 9.5;
      pos[i * 3 + 2] = -3.2 - rand() * 3;
      seed[i * 4] = 1.1 + rand() * 2.1; // size px-ish
      seed[i * 4 + 1] = rand();
      seed[i * 4 + 2] = rand() < 0.12 ? 1 : 0; // lime minority
      seed[i * 4 + 3] = 0.5 + rand();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
    g.setAttribute("aLife", new THREE.BufferAttribute(life, 1));
    return { geo: g, mat: makeDustMaterial(1) };
  }, [lite]);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  useFrame((state, delta) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    mat.uniforms.uTime.value = t;
    mat.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
    ref.current.rotation.z += delta * 0.006;
    ref.current.position.y =
      Math.sin(t * 0.12) * 0.18 + stageState.scrollProgress * 1.2;
    ref.current.position.x = stageState.pointerX * 0.22;
    // Same presence law as the old particles: hero/entry bright, dense
    // and form sections faint, marquee retreats.
    const id = guide.guideId ?? "";
    const base =
      id === "credentials" || id === "hire-me" || id === "contact"
        ? 0.1
        : DENSE_SECTIONS.has(id)
          ? 0.14
          : 0.2;
    const presence = THREE.MathUtils.clamp(guide.heroPresence ?? 1, 0, 1);
    const entryBoost = ((window as unknown as { __entryT?: number }).__entryT ?? -1) >= 0 ? 0.75 : 0;
    const target =
      Math.max(THREE.MathUtils.lerp(base, 0.55, presence), entryBoost) *
      (guide.marquee ? 0.35 : 1);
    const u = mat.uniforms.uOpacity;
    u.value += (target - u.value) * (1 - Math.exp(-2.5 * delta));
  });
  return <points ref={ref} geometry={geo} material={mat} frustumCulled={false} />;
}

/**
 * Sculpture dust trail (premium lane): capped ring buffer (64 lite /
 * 128 desktop) emitted from the sculpture while it awakens in the
 * entry, idles in the hero and travels on scroll/mode-crossing.
 * Emission rate follows sculpture speed, so a parked guide in a dense
 * section sheds almost nothing; life 1.1-2.0s, gentle rise + drag.
 * CPU update is O(cap) with preallocated arrays — no allocation/frame.
 */
function SculptureTrail({ lite }: { lite: boolean }) {
  const cap = lite ? 64 : 128;
  const sim = useMemo(() => {
    const rand = seededRand(987654);
    const pos = new Float32Array(cap * 3);
    const vel = new Float32Array(cap * 3);
    const seed = new Float32Array(cap * 4);
    const life = new Float32Array(cap); // remaining fraction, 0 = dead
    const age = new Float32Array(cap);
    const span = new Float32Array(cap).fill(1);
    for (let i = 0; i < cap; i++) {
      pos[i * 3 + 1] = -100; // parked offscreen until first emission
      seed[i * 4] = 1.4 + rand() * 2.4;
      seed[i * 4 + 1] = rand();
      seed[i * 4 + 2] = rand() < 0.18 ? 1 : 0;
      seed[i * 4 + 3] = 0.5 + rand();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
    geo.setAttribute("aLife", new THREE.BufferAttribute(life, 1));
    return { geo, mat: makeDustMaterial(0.35), pos, vel, life, age, span, rand, head: 0, emitAcc: 0 };
  }, [cap]);
  useEffect(() => () => { sim.geo.dispose(); sim.mat.dispose(); }, [sim]);
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    sim.mat.uniforms.uTime.value = state.clock.elapsedTime;
    sim.mat.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
    const tr = sculptureTrail;
    if (tr.ready) {
      const rate =
        tr.entryW > 0.05
          ? 85
          : tr.presence > 0.5
            ? 20 + Math.min(45, tr.speed * 26)
            : Math.min(60, tr.speed * 30) * (0.35 + 0.65 * tr.dim);
      sim.emitAcc += rate * dt;
      const jitter = 0.85 * tr.scale;
      while (sim.emitAcc >= 1) {
        sim.emitAcc -= 1;
        const i = sim.head;
        sim.head = (sim.head + 1) % cap;
        const r = sim.rand;
        sim.pos[i * 3] = tr.x + (r() - 0.5) * 2 * jitter;
        sim.pos[i * 3 + 1] = tr.y + (r() - 0.5) * 2 * jitter * 0.8;
        sim.pos[i * 3 + 2] = tr.z + (r() - 0.5) * 0.7;
        sim.vel[i * 3] = -tr.vx * 0.22 + (r() - 0.5) * 0.22;
        sim.vel[i * 3 + 1] = -tr.vy * 0.22 + 0.05 + r() * 0.12;
        sim.vel[i * 3 + 2] = -tr.vz * 0.22 + (r() - 0.5) * 0.1;
        sim.age[i] = 0;
        sim.span[i] = 1.1 + r() * 0.9;
        sim.life[i] = 1;
      }
    }
    const drag = Math.exp(-1.15 * dt);
    for (let i = 0; i < cap; i++) {
      if (sim.life[i] <= 0) continue;
      sim.age[i] += dt;
      const left = 1 - sim.age[i] / sim.span[i];
      if (left <= 0) {
        sim.life[i] = 0;
        sim.pos[i * 3 + 1] = -100;
        continue;
      }
      sim.life[i] = left;
      sim.vel[i * 3] *= drag;
      sim.vel[i * 3 + 1] = sim.vel[i * 3 + 1] * drag + 0.045 * dt;
      sim.vel[i * 3 + 2] *= drag;
      sim.pos[i * 3] += sim.vel[i * 3] * dt;
      sim.pos[i * 3 + 1] += sim.vel[i * 3 + 1] * dt;
      sim.pos[i * 3 + 2] += sim.vel[i * 3 + 2] * dt;
    }
    sim.geo.attributes.position.needsUpdate = true;
    sim.geo.attributes.aLife.needsUpdate = true;
    const target = 0.85 * (0.35 + 0.65 * Math.max(tr.dim, tr.entryW));
    const u = sim.mat.uniforms.uOpacity;
    u.value += (target - u.value) * (1 - Math.exp(-3 * dt));
  });
  return <points geometry={sim.geo} material={sim.mat} frustumCulled={false} />;
}

export default function Stage() {
  const [mounted, setMounted] = useState(false);
  const [posterGone, setPosterGone] = useState(false);
  const [active, setActive] = useState(true);
  const [staticMode, setStaticMode] = useState(false);
  const [lite, setLite] = useState(false);
  const [dpr, setDpr] = useState(1.25);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let webgl = true;
    try {
      const c = document.createElement("canvas");
      webgl = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webgl = false;
    }
    if (reduced.matches || saveData || !webgl) {
      setStaticMode(true);
      return;
    }
    // DPR cap: 1.5 desktop / 1.25 mobile / 1 on low-core or low-memory.
    const lowEnd =
      (navigator.hardwareConcurrency ?? 8) <= 4 ||
      ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
    const applySize = () => {
      const mobile = window.innerWidth < 768;
      setLite(mobile || lowEnd);
      setDpr(Math.min(window.devicePixelRatio || 1, lowEnd ? 1 : mobile ? 1.25 : 1.5));
    };
    applySize();
    // Lazy: mount after first paint so canvas never blocks content/SEO.
    const id = window.requestIdleCallback
      ? window.requestIdleCallback(() => setMounted(true))
      : window.setTimeout(() => setMounted(true), 60);
    // Pause offscreen / inactive tab / reduced-motion switched on live.
    const onVis = () => setActive(!document.hidden);
    const onReduced = () => {
      if (reduced.matches) setStaticMode(true);
    };
    document.addEventListener("visibilitychange", onVis);
    reduced.addEventListener?.("change", onReduced);
    window.addEventListener("resize", applySize);
    const onPointer = (e: PointerEvent) => {
      stageState.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      stageState.pointerY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      reduced.removeEventListener?.("change", onReduced);
      window.removeEventListener("resize", applySize);
      window.removeEventListener("pointermove", onPointer);
      if (window.cancelIdleCallback && typeof id === "number") window.cancelIdleCallback(id);
    };
  }, []);

  useEffect(() => {
    // Fixed canvas is normally always onscreen; IO guards embeds/iframes.
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting && !document.hidden),
      { threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    const t = window.setTimeout(() => setPosterGone(true), 900);
    return () => window.clearTimeout(t);
  }, [mounted]);

  if (staticMode) return <PosterFallback />;
  if (!mounted) return <PosterFallback />;

  return (
    <StageErrorBoundary>
      {/* Poster crossfades out under the awakening canvas (900ms) and
          the canvas fades in — no late-pop swap on refresh. */}
      {!posterGone && (
        <div aria-hidden className="stage-poster-fade pointer-events-none fixed inset-0 z-0">
          <PosterFallback />
        </div>
      )}
      <div ref={wrapRef} aria-hidden className="stage-canvas-wrap stage-canvas-in pointer-events-none fixed inset-0 z-[15]">
        <Canvas
          dpr={dpr}
          frameloop={active ? "always" : "never"}
          camera={{ position: [0, 0, 6.4], fov: 42 }}
          gl={{ antialias: !lite, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.toneMappingExposure = 1.78;
          }}
        >
          <Suspense fallback={null}>
            <fog attach="fog" args={["#0B0C0A", 8, 16]} />
            <ambientLight intensity={0.35} />
            <directionalLight position={[4, 6, 6]} intensity={2.7} />
            {/* Subtle electric-lime rim from behind-left; chrome stays silver. */}
            <directionalLight position={[-6, 3, -4]} intensity={1.5} color="#C6F135" />
            <directionalLight position={[6, 4, -3]} intensity={1.8} color="#ffffff" />
            <pointLight position={[-5, -2, 4]} intensity={18} />
            <pointLight position={[5, -3, -2]} intensity={6} color="#C6F135" />
            <CameraRig />
            <ChromeDust lite={lite} />
            <SculptureTrail lite={lite} />
            <ChromeRing lite={lite} wrapRef={wrapRef} />
            <Environment resolution={lite ? 128 : 256}>
              <group rotation={[-Math.PI / 3, 0, 0]}>
                <Lightformer form="circle" intensity={12} position={[0, 5, -9]} scale={2} />
                <Lightformer intensity={9} position={[0, 6, 2]} scale={[6, 0.7, 1]} />
                <Lightformer intensity={5} position={[-5, 1, -1]} scale={[3, 0.8, 1]} />
                <Lightformer intensity={5} position={[5, -1, -1]} scale={[3, 0.8, 1]} />
                <Lightformer color="#ffffff" intensity={3} position={[0, -5, 0]} scale={[4, 1, 1]} />
                <Lightformer color="#C6F135" intensity={2.2} position={[-6, 0, 2]} scale={[0.6, 4, 1]} />
              </group>
            </Environment>
          </Suspense>
        </Canvas>
      </div>
    </StageErrorBoundary>
  );
}
