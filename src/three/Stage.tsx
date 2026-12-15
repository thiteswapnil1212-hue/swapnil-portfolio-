"use client";

import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { stageState, usePortfolioStore } from "@/lib/store";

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
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center bg-[#0B0C0A]">
      <div className="h-[62vmin] w-[62vmin] rounded-full border border-white/20 border-t-[#C6F135]/70" />
    </div>
  );
}

function ChromeRing() {
  const group = useRef<THREE.Group>(null);
  const blob = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Group>(null);
  const setSceneReady = usePortfolioStore((s) => s.setSceneReady);

  useEffect(() => {
    setSceneReady(true);
  }, [setSceneReady]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = stageState.scrollProgress;
    const g = group.current;
    if (!g) return;
    // Camera journey: hero centre -> drift through scenes -> return at contact.
    const journey = Math.sin(Math.min(p, 1) * Math.PI);
    // SCULPTURE PARKING — text-heavy zones: shrink to ~0.35 and park far to
    // the side, clear of the centre text column, so copy stays perfectly
    // readable (readability is absolute). Presence is kept in the hero
    // (p < ~0.06), the flagship-ring stretch (~0.22–0.40) and contact
    // (p > ~0.90). Ranges are approximate scrollProgress windows shared by
    // both modes (section heights differ slightly recruiter vs client):
    //   0.08–0.20  services/pricing (client) · project cards (recruiter)
    //   0.42–0.58  toolbox (recruiter) · system map (client)
    //   0.60–0.74  plan (client) · timeline/credentials (recruiter)
    //   0.78–0.88  FAQ/trust (client) · direction (recruiter)
    // Each window feathers in/out over ~0.04 of scroll. Material opacity is
    // left alone (transparent chrome sorts badly) — scale + offset do it.
    const bump = (a: number, b: number) =>
      THREE.MathUtils.smoothstep(p, a - 0.04, a) *
      (1 - THREE.MathUtils.smoothstep(p, b, b + 0.04));
    const park = Math.max(
      bump(0.08, 0.2),
      bump(0.42, 0.58),
      bump(0.6, 0.74),
      bump(0.78, 0.88),
    );
    const closing = THREE.MathUtils.smoothstep(p, 0.9, 1);
    const mobile = state.size.width < 768 ? 0.55 : 1;
    // Park x sits beyond the text column: ~3.4 on desktop (ring radius
    // 2.15 × 0.35 ≈ 0.75, so it spans ~2.65–4.15, at the frame edge),
    // pulled in on narrow screens so a sliver stays visible, never centred.
    const aspect = state.size.width / Math.max(state.size.height, 1);
    const parkX = THREE.MathUtils.clamp(aspect * 2, 1.6, 3.4);
    // Journey swings left<->right between scenes so scroll visibly moves
    // the camera around the sculpture instead of it floating static.
    const swing = Math.sin(Math.min(p, 1) * Math.PI * 3) * 2.4;
    const journeyX = swing + closing * 1.4 + stageState.pointerX * 0.35;
    const targetX = THREE.MathUtils.lerp(journeyX, parkX, park);
    const journeyY =
      -0.32 - journey * 0.95 + Math.sin(Math.min(p, 1) * Math.PI * 4) * 0.18 + stageState.pointerY * 0.25;
    // Parked: lift toward the top corner, out of the reading line.
    const targetY = THREE.MathUtils.lerp(journeyY, 0.85, park);
    const journeyScale = (0.92 - journey * 0.4 - closing * 0.3) * mobile;
    const targetScale = THREE.MathUtils.lerp(journeyScale, 0.35 * mobile, park);
    const damp = 1 - Math.exp(-3.2 * delta);
    g.position.x += (targetX - g.position.x) * damp;
    g.position.y += (targetY - g.position.y) * damp;
    const s = g.scale.x + (targetScale - g.scale.x) * damp;
    g.scale.setScalar(s);
    if (closing > 0.85) {
      // Contact loop: rotation settles to a full turn — loop closed signal.
      const full = Math.round(g.rotation.y / (Math.PI * 2)) * Math.PI * 2;
      g.rotation.y += (full - g.rotation.y) * damp;
    } else {
      // Parked sculpture idles slowly — present, never competing with text.
      g.rotation.y += delta * (0.12 + journey * 0.45) * (1 - park * 0.7);
      g.rotation.x = Math.sin(Math.min(p, 1) * Math.PI * 2) * 0.22;
    }
    if (ring.current) {
      ring.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.4) * 0.08;
      ring.current.rotation.z = t * 0.05;
    }
    if (blob.current) {
      const morph = 1 + Math.sin(t * 0.9) * 0.06;
      blob.current.scale.set(morph, 2 - morph, morph);
      blob.current.rotation.y = -t * 0.18;
      blob.current.rotation.x = Math.sin(t * 0.5) * 0.25;
    }
  });

  return (
    <group ref={group}>
      {/* Liquid chrome sculpture: twisted ribbon knot + small core.
          Reads as liquid metal, not a dark ball — thin forms catch rim light. */}
      <mesh ref={blob}>
        <torusKnotGeometry args={[0.72, 0.21, 220, 36]} />
        <meshPhysicalMaterial
          color="#f2f3f5"
          metalness={1}
          roughness={0.07}
          envMapIntensity={3.4}
          clearcoat={0.5}
        />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.34, 24]} />
        <meshPhysicalMaterial color="#e8eaee" metalness={1} roughness={0.05} envMapIntensity={3.6} />
      </mesh>
      {/* Chrome orbit ring — the recurring motif, with one short
          electric-lime emissive arc segment as the accent. */}
      <group ref={ring}>
        <mesh>
          <torusGeometry args={[1.85, 0.075, 28, 180]} />
          <meshPhysicalMaterial color="#f2f3f5" metalness={1} roughness={0.1} envMapIntensity={3.4} />
        </mesh>
        <mesh rotation={[0, 0, 0.55]}>
          <torusGeometry args={[1.85, 0.08, 28, 48, 0.85]} />
          <meshPhysicalMaterial
            color="#C6F135"
            emissive="#C6F135"
            emissiveIntensity={0.55}
            metalness={0.35}
            roughness={0.3}
            envMapIntensity={1.6}
          />
        </mesh>
      </group>
      <mesh rotation={[Math.PI / 1.7, 0.5, 0]}>
        <torusGeometry args={[2.15, 0.016, 16, 180]} />
        <meshPhysicalMaterial color="#c9cbd1" metalness={1} roughness={0.12} envMapIntensity={2.6} />
      </mesh>
      <mesh position={[1.85, 0.55, 0.2]}>
        <sphereGeometry args={[0.11, 32, 32]} />
        <meshPhysicalMaterial color="#D8FF5C" emissive="#C6F135" emissiveIntensity={0.35} metalness={0.6} roughness={0.08} envMapIntensity={2} />
      </mesh>
      <mesh position={[-1.6, -0.9, -0.3]}>
        <sphereGeometry args={[0.07, 32, 32]} />
        <meshPhysicalMaterial color="#dfe2e7" metalness={1} roughness={0.1} envMapIntensity={2.8} />
      </mesh>
    </group>
  );
}

export default function Stage() {
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(true);
  const [staticMode, setStaticMode] = useState(false);
  const [dpr, setDpr] = useState(1.5);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let webgl = true;
    try {
      const c = document.createElement("canvas");
      webgl = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webgl = false;
    }
    if (reduced || saveData || !webgl) {
      setStaticMode(true);
      return;
    }
    setDpr(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.75));
    // Lazy: mount after first paint so canvas never blocks content/SEO.
    const id = window.requestIdleCallback
      ? window.requestIdleCallback(() => setMounted(true))
      : window.setTimeout(() => setMounted(true), 60);
    const onVis = () => setActive(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    const onPointer = (e: PointerEvent) => {
      stageState.pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      stageState.pointerY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onPointer);
      if (window.cancelIdleCallback && typeof id === "number") window.cancelIdleCallback(id);
    };
  }, []);

  if (staticMode) return <PosterFallback />;
  if (!mounted) return <PosterFallback />;

  return (
    <StageErrorBoundary>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        <Canvas
          dpr={dpr}
          frameloop={active ? "always" : "never"}
          camera={{ position: [0, 0, 6.4], fov: 42 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => { gl.toneMappingExposure = 1.6; }}
        >
          <Suspense fallback={null}>
            <fog attach="fog" args={["#0B0C0A", 8, 16]} />
            <ambientLight intensity={0.35} />
            <directionalLight position={[4, 6, 6]} intensity={2.2} />
            {/* Subtle electric-lime rim from behind-left; chrome stays silver. */}
            <directionalLight position={[-6, 3, -4]} intensity={1.1} color="#C6F135" />
            <pointLight position={[-5, -2, 4]} intensity={18} />
            <pointLight position={[5, -3, -2]} intensity={6} color="#C6F135" />
            <ChromeRing />
            <Environment resolution={256}>
              <group rotation={[-Math.PI / 3, 0, 0]}>
                <Lightformer form="circle" intensity={12} position={[0, 5, -9]} scale={2} />
                <Lightformer intensity={7} position={[0, 6, 2]} scale={[6, 0.7, 1]} />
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
