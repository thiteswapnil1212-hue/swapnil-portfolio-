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
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center">
      <div className="h-[62vmin] w-[62vmin] rounded-full border border-white/25" />
    </div>
  );
}

function ChromeRing() {
  const group = useRef<THREE.Group>(null);
  const blob = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const setSceneReady = usePortfolioStore((s) => s.setSceneReady);

  useEffect(() => {
    setSceneReady(true);
  }, [setSceneReady]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = stageState.scrollProgress;
    const g = group.current;
    if (!g) return;
    // Camera journey: hero centre -> drift down/right through scenes -> return at contact.
    const journey = Math.sin(Math.min(p, 1) * Math.PI);
    const targetX = journey * 1.6 + stageState.pointerX * 0.35;
    const targetY = -journey * 0.9 + stageState.pointerY * 0.25;
    const targetScale = 1 - journey * 0.35;
    const damp = 1 - Math.exp(-3.2 * delta);
    g.position.x += (targetX - g.position.x) * damp;
    g.position.y += (targetY - g.position.y) * damp;
    const s = g.scale.x + (targetScale - g.scale.x) * damp;
    g.scale.setScalar(s);
    g.rotation.y += delta * 0.12;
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
      {/* Liquid chrome core */}
      <mesh ref={blob}>
        <icosahedronGeometry args={[0.95, 24]} />
        <meshPhysicalMaterial
          color="#e8eaee"
          metalness={1}
          roughness={0.16}
          envMapIntensity={2.6}
          clearcoat={0.4}
        />
      </mesh>
      {/* Chrome orbit ring — the recurring motif */}
      <mesh ref={ring}>
        <torusGeometry args={[1.85, 0.045, 24, 180]} />
        <meshPhysicalMaterial color="#f2f3f5" metalness={1} roughness={0.1} envMapIntensity={2.8} />
      </mesh>
      <mesh position={[1.85, 0.55, 0.2]}>
        <sphereGeometry args={[0.11, 32, 32]} />
        <meshPhysicalMaterial color="#ffffff" metalness={1} roughness={0.03} envMapIntensity={2} />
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
          onCreated={({ gl }) => { gl.toneMappingExposure = 1.45; }}
        >
          <Suspense fallback={null}>
            <ambientLight intensity={0.35} />
            <directionalLight position={[4, 6, 6]} intensity={2.2} />
            <pointLight position={[-5, -2, 4]} intensity={18} />
            <ChromeRing />
            <Environment resolution={256}>
              <group rotation={[-Math.PI / 3, 0, 0]}>
                <Lightformer form="circle" intensity={9} position={[0, 5, -9]} scale={2} />
                <Lightformer intensity={5} position={[-5, 1, -1]} scale={[3, 0.8, 1]} />
                <Lightformer intensity={5} position={[5, -1, -1]} scale={[3, 0.8, 1]} />
                <Lightformer color="#ffffff" intensity={3} position={[0, -5, 0]} scale={[4, 1, 1]} />
              </group>
            </Environment>
          </Suspense>
        </Canvas>
      </div>
    </StageErrorBoundary>
  );
}
