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
 * photo matches the black + chrome system.
 */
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
      if (backRef.current)
        backRef.current.style.transform = `translate(calc(-50% + ${cx * 26}px), calc(-50% + ${cy * 18}px)) rotate(-14deg) scaleY(0.42)`;
      if (photoRef.current)
        photoRef.current.style.transform = `translate(${cx * 12}px, ${cy * 8}px)`;
      if (frontRef.current)
        frontRef.current.style.transform = `translate(calc(-50% + ${cx * -20}px), calc(-50% + ${cy * -14}px)) rotate(-14deg) scaleY(0.42)`;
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
    "pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[150%] rounded-[50%]";

  return (
    <div className={`relative ${className}`}>
      {/* Back arc — behind the portrait */}
      <div
        ref={backRef}
        aria-hidden
        className={`${arcBase} border border-silver-100/30 [transform:translate(-50%,-50%)_rotate(-14deg)_scaleY(0.42)]`}
      />
      {/* Portrait layer — exact final geometry */}
      <div ref={photoRef} className="relative z-10 h-full w-full will-change-transform">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src="/swapnil-cutout.png"
          alt="Swapnil Thite"
          onLoad={() => setHasPhoto(true)}
          onError={() => setHasPhoto(false)}
          className={`absolute inset-0 h-full w-full object-contain object-bottom [filter:grayscale(1)_contrast(1.08)_brightness(1.02)_drop-shadow(0_0_22px_rgba(232,234,238,0.35))] ${
            hasPhoto ? "opacity-100" : "opacity-0"
          }`}
        />
        {!hasPhoto && (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-silver-100/40 bg-panel text-center">
            <UserRound className="h-10 w-10 text-silver-500" aria-hidden />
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
        className={`${arcBase} z-20 border-b-2 border-silver-100/70 [transform:translate(-50%,-50%)_rotate(-14deg)_scaleY(0.42)]`}
        style={{ borderTopColor: "transparent", borderLeftColor: "transparent", borderRightColor: "transparent" }}
      />
    </div>
  );
}
