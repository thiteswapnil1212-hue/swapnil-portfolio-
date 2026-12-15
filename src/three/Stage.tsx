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
  // Static poster (reduced-motion / no WebGL): ambient rings peeking from
  // opposite corners, behind content — bg motif without motion.
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0B0C0A]">
      <div className="absolute -right-[14vmin] -top-[14vmin] h-[40vmin] w-[40vmin] rounded-full border border-white/15 border-t-[#C6F135]/60 opacity-60" />
      <div className="absolute -bottom-[18vmin] -left-[18vmin] h-[46vmin] w-[46vmin] rounded-full border border-white/10 border-b-[#C6F135]/40 opacity-50" />
    </div>
  );
}

function ChromeRing() {
  const group = useRef<THREE.Group>(null);
  const blob = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Group>(null);
  const placed = useRef(false);
  const hidden = useRef(false);
  const presenceCache = useRef({ at: 0, presence: 1 });
  const setSceneReady = usePortfolioStore((s) => s.setSceneReady);

  useEffect(() => {
    setSceneReady(true);
  }, [setSceneReady]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const g = group.current;
    if (!g) return;
    // AMBIENT BACKGROUND JOURNEY (user asked for bg 3D back): hero = full
    // presence centre-stage. After hero the sculpture does NOT vanish — it
    // shrinks, pushes back in z (fog dims it), and travels along the
    // viewport EDGES, alternating sides with scroll progress, peeking from
    // corners behind content (canvas z-0, main z-10, pointer-events none).
    // It never crosses the centre text column in ambient mode: |x| stays
    // >= 72% of half-width, scale <= 0.5, so only an arc of ring/knot shows
    // at the edge. Presence measured from real hero element.
    const now = performance.now();
    if (now - presenceCache.current.at > 100) {
      presenceCache.current.at = now;
      const hero = document.getElementById("hero");
      if (hero) {
        const ratio = hero.getBoundingClientRect().bottom / Math.max(window.innerHeight, 1);
        presenceCache.current.presence = THREE.MathUtils.smoothstep(ratio, 0.62, 0.92);
      } else {
        // No hero in DOM (shouldn't happen): fall back to scroll position.
        presenceCache.current.presence =
          1 - THREE.MathUtils.smoothstep(stageState.scrollProgress, 0.03, 0.08);
      }
    }
    const presence = presenceCache.current.presence;
    const isMobile = state.size.width < 768;
    const mobile = isMobile ? 0.55 : 1;
    const halfW = state.viewport.width / 2;
    // Ambient edge journey: side alternates smoothly with scroll; the
    // sculpture hugs the edge (|x| ~82% half-width, mostly off-frame arc
    // peeking in), drifts vertically, sits deep (z=-2.4, fog-dimmed).
    const sp = stageState.scrollProgress;
    // Prominent scroll journey (user loved this): sculpture visibly travels
    // side-to-side as you scroll, bobbing vertically, clearly present at
    // the edge — but |x| >= 76% half-width keeps centre text/cards clear.
    const side = Math.sin(sp * Math.PI * 7);
    const ambientX = side * halfW * (isMobile ? 0.78 : 0.8);
    const ambientY = Math.cos(sp * Math.PI * 7) * 1.25;
    const heroX = stageState.pointerX * 0.35;
    const heroY = -0.32 + stageState.pointerY * 0.25;
    const targetX = THREE.MathUtils.lerp(ambientX, heroX, presence);
    const targetY = THREE.MathUtils.lerp(ambientY, heroY, presence);
    const targetZ = THREE.MathUtils.lerp(-1.7, 0, presence);
    const targetScale = THREE.MathUtils.lerp(isMobile ? 0.78 : 0.62, 0.92, presence) * mobile;
    if (!placed.current) {
      // First frame: snap to the correct spot — a mid-scroll load or
      // anchor jump must not flash the sculpture over cards while damping.
      placed.current = true;
      g.position.set(targetX, targetY, targetZ);
      g.scale.setScalar(targetScale);
      hidden.current = false;
    } else {
      const damp = 1 - Math.exp(-4.2 * delta);
      g.position.x += (targetX - g.position.x) * damp;
      g.position.y += (targetY - g.position.y) * damp;
      g.position.z += (targetZ - g.position.z) * damp;
      const s = g.scale.x + (targetScale - g.scale.x) * damp;
      g.scale.setScalar(s);
    }
    g.visible = true; // ambient background: always present, edge-hugging
    // Scroll-driven rotation: scrolling visibly spins the sculpture (the
    // loved effect), plus idle spin livelier in the hero.
    const sp2 = stageState.scrollProgress;
    g.rotation.y = sp2 * Math.PI * 6 + t * (0.1 + presence * 0.2);
    g.rotation.x = Math.sin(sp2 * Math.PI * 7) * 0.35 + Math.sin(t * 0.3) * 0.06;
    if (ring.current) {
      ring.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.4 + sp2 * 9) * 0.22;
      ring.current.rotation.z = t * 0.05 + sp2 * Math.PI * 4;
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

function CameraRig() {
  // Camera glides with scroll: slight lateral sway opposite the sculpture
  // and a gentle dolly, so scrolling feels like travelling past it.
  useFrame((state, delta) => {
    const sp = stageState.scrollProgress;
    const tx = -Math.sin(sp * Math.PI * 7) * 0.45 + stageState.pointerX * 0.18;
    const ty = Math.cos(sp * Math.PI * 7) * 0.28 + stageState.pointerY * 0.12;
    const tz = 6.4 - Math.sin(sp * Math.PI) * 0.55;
    const d = 1 - Math.exp(-3.2 * delta);
    state.camera.position.x += (tx - state.camera.position.x) * d;
    state.camera.position.y += (ty - state.camera.position.y) * d;
    state.camera.position.z += (tz - state.camera.position.z) * d;
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

function AmbientParticles() {
  const ref = useRef<THREE.Points>(null);
  const geo = useRef<THREE.BufferGeometry>(null);
  useEffect(() => {
    const N = 260;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = -3.5 - Math.random() * 3;
    }
    geo.current?.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  }, []);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.z += delta * 0.008;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.18
      + stageState.scrollProgress * 1.2;
    ref.current.position.x = stageState.pointerX * 0.22;
  });
  return (
    <points ref={ref}>
      <bufferGeometry ref={geo} />
      <pointsMaterial color="#C6F135" size={0.035} transparent opacity={0.45} sizeAttenuation depthWrite={false} />
    </points>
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
            <CameraRig />
            <AmbientParticles />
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
