"use client";

import { useEffect, useRef, useState } from "react";
import { UserRound } from "lucide-react";

/**
 * Layered portrait system, ready for Swapnil's full-body cut-out.
 *
 * Depth stack: back chrome ring arc -> portrait -> front chrome ring arc.
 * Parallax rates differ per layer (ring moves most, portrait less) so the
 * composition feels three-dimensional without WebGL cost.
 *
 * Drop the cut-out at /public/swapnil-cutout.png and it appears in the exact
 * same geometry. A labelled fallback holds
 * the final size. The image is graded monochrome with a silver rim so any
 * photo matches the charcoal + chrome system; a lime arc segment
 * (#C6F135) rides each ring as the single accent.
 */

function ChromeArc({ front = false }: { front?: boolean }) {
  const id = front ? "arcGradFront" : "arcGradBack";
  return (
    <svg viewBox="0 0 400 400" className="arc-spin h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6d727b" />
          <stop offset="28%" stopColor="#f4f5f7" />
          <stop offset="52%" stopColor="#9aa0a9" />
          <stop offset="74%" stopColor="#e8eaee" />
          <stop offset="100%" stopColor="#5c6169" />
        </linearGradient>
      </defs>
      <circle cx="200" cy="200" r="188" fill="none" stroke={`url(#${id})`} strokeWidth={front ? 7 : 5} strokeLinecap="round" opacity={front ? 0.95 : 0.55} />
      <circle cx="200" cy="200" r="188" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.4" strokeDasharray="120 1060" strokeLinecap="round" />
      <circle cx="200" cy="200" r="188" fill="none" stroke="#C6F135" strokeWidth={front ? 7 : 5} strokeDasharray="170 1011" strokeDashoffset="-430" strokeLinecap="round" opacity={front ? 1 : 0.85} />
    </svg>
  );
}

export default function PortraitSlot({
  label,
  sub,
  className = "",
}: {
  label: string;
  sub: string;
  className?: string;
}) {
  const [hasPhoto, setHasPhoto] = useState(false);
  const backRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  // Drag-rotate: grabbing the portrait turns the orbit ring around the
  // subject, with inertia — the ring is a control, not decoration.
  const drag = useRef<{ x: number; turn: number; vel: number } | null>(null);
  const dragTurn = useRef(0);
  const dragVel = useRef(0);

  useEffect(() => {
    // Image may finish loading before hydration attaches onLoad.
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) setHasPhoto(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    const onPointer = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
    };
    const tick = () => {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      // Different rates per layer = depth. Ring arcs travel furthest.
      // Scroll rotates the ring: leaving the hero visibly turns the orbit,
      // so the ring reports chapter progress, not just decoration.
      if (!drag.current && Math.abs(dragVel.current) > 0.02) {
        dragTurn.current += dragVel.current;
        dragVel.current *= 0.94;
      }
      const scrollTurn =
        Math.min(window.scrollY / window.innerHeight, 1) * 46 + dragTurn.current;
      if (backRef.current)
        backRef.current.style.transform = `translate(calc(-50% + ${cx * 26}px), calc(-50% + ${cy * 18}px)) rotate(${-14 + scrollTurn}deg) scaleY(0.42)`;
      if (photoRef.current)
        photoRef.current.style.transform = `translate(${cx * 12}px, ${cy * 8}px) rotateY(${Math.sin((dragTurn.current * Math.PI) / 180) * 7}deg)`;
      if (frontRef.current)
        frontRef.current.style.transform = `translate(calc(-50% + ${cx * -20}px), calc(-50% + ${cy * -14}px)) rotate(${-14 + scrollTurn}deg) scaleY(0.42)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onPointer);
      cancelAnimationFrame(raf);
    };
  }, []);

  const arcBase =
    "pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[175%] rounded-[50%]";

  return (
    <div
      className={`${className.includes("absolute") ? "" : "relative"} ${className} cursor-grab touch-pan-y select-none active:cursor-grabbing`}
      role="img"
      aria-label="Swapnil Thite portrait with orbit ring. Drag to rotate the ring."
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, turn: dragTurn.current, vel: 0 };
        dragVel.current = 0;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const dx = e.clientX - drag.current.x;
        const next = drag.current.turn + dx * 0.55;
        drag.current.vel = next - dragTurn.current;
        dragTurn.current = next;
      }}
      onPointerUp={() => {
        if (drag.current) dragVel.current = drag.current.vel;
        drag.current = null;
      }}
      onPointerCancel={() => { drag.current = null; }}
    >
      {/* Back arc — behind the portrait */}
      <div
        ref={backRef}
        aria-hidden
        className={`${arcBase} [transform:translate(-50%,-50%)_rotate(-14deg)_scaleY(0.42)]`}
      >
        <ChromeArc />
      </div>
      {/* Portrait layer — exact final geometry */}
      <div ref={photoRef} className="relative z-10 h-full w-full will-change-transform">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src="/swapnil-cutout.png"
          alt="Swapnil Thite"
          onLoad={() => setHasPhoto(true)}
          onError={() => setHasPhoto(false)}
          className={`absolute inset-0 h-full w-full object-contain object-bottom [filter:grayscale(0.55)_sepia(0.18)_saturate(0.85)_contrast(1.06)_brightness(1.03)_drop-shadow(0_0_26px_rgba(214,218,226,0.38))] ${
            hasPhoto ? "opacity-100" : "opacity-0"
          }`}
        />
        {!hasPhoto && (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-silver-100/40 bg-[#141613] text-center transition hover:border-[#C6F135]">
            <UserRound className="h-10 w-10 text-[#C6F135]" aria-hidden />
            <p className="whitespace-pre-line px-4 text-[11px] font-semibold tracking-[0.22em] text-silver-300">
              {label}
            </p>
            <p className="px-4 text-xs leading-relaxed text-silver-500">{sub}</p>
          </div>
        )}
      </div>
      {/* Front arc — crosses in front of the portrait's lower body */}
      <div
        ref={frontRef}
        aria-hidden
        className={`${arcBase} z-20 [clip-path:inset(46%_0_0_0)] [transform:translate(-50%,-50%)_rotate(-14deg)_scaleY(0.42)]`}
      >
        <ChromeArc front />
      </div>
    </div>
  );
}
