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
 * Drop the cut-out at /public/swapnil-cutout.webp (PNG fallback alongside
 * it) and it appears in the exact same geometry. A labelled fallback holds
 * the final size. The image is graded monochrome with a silver rim so any
 * photo matches the charcoal + chrome system; a lime arc segment
 * (#C6F135) rides each ring as the single accent.
 */

/**
 * Proof chips cycled by dragging the hero ring: one chip per 120° of turn.
 * Lines are the projects' real one-liners, shortened — no invented numbers.
 */
const PROOFS = [
  { name: "ANVIX", line: "Adaptive AI assistant that learns each user." },
  { name: "SkillGrid", line: "Placement prep — company-wise DSA, aptitude, mock tests." },
  { name: "Mauli Interior", line: "Family furnishing business in Pune/PCMC — site + operations." },
] as const;
const STEP_DEG = 360 / PROOFS.length;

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
  variant = "below-fold",
}: {
  label: string;
  sub: string;
  className?: string;
  /**
   * Loading priority, declared explicitly by the caller — never inferred
   * from className/sub (the old isHero/isClientHero string matches never
   * fired on the live Experiences heroes, so fetchPriority was dead code).
   * "hero": above the fold — eager, fetchPriority high, preloaded.
   * "below-fold" (default): lazy, fetchPriority low.
   * Loading only: geometry/proof-chip behaviour is unchanged.
   */
  variant?: "hero" | "below-fold";
}) {
  const isPriority = variant === "hero";
  const [hasPhoto, setHasPhoto] = useState(false);
  /* Dashed placeholder is a missing-photo fallback, not a loading state:
     on slow networks it sat in the hero for ~17s (2026-12-26 audit).
     Show it only on error or after 4s with no photo. */
  const [showPlaceholder, setShowPlaceholder] = useState(false);
  useEffect(() => {
    if (hasPhoto) { setShowPlaceholder(false); return; }
    const t = window.setTimeout(() => setShowPlaceholder(true), 4000);
    return () => window.clearTimeout(t);
  }, [hasPhoto]);
  const backRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  // Drag-rotate: grabbing the portrait turns the orbit ring around the
  // subject, with inertia — the ring is a control, not decoration.
  const drag = useRef<{ x: number; turn: number; vel: number } | null>(null);
  const dragTurn = useRef(0);
  const dragVel = useRef(0);
  const hasDragged = useRef(false);
  // Hero instance is the absolutely-positioned one; the reused portrait in
  // later sections keeps the plain ring (no duplicated proof chips).
  const isHero = className.includes("absolute");
  // Client-hero instance (Experiences ClientHero, the only "Your builder"
  // slot): its caller stacks headline -> pitch -> CTAs -> portrait in one
  // centred column, so at 340px wide the slot top lands ~720-760px down
  // and the fold sliced it at the head/neck (desktop 900px tall) or the
  // eyes (mobile 844px) — an accidental crop, "sirf sar". This slot owns
  // the portrait geometry, so the fix lives here, scoped to this instance
  // only; recruiter/contact portraits keep their exact geometry.
  const isClientHero = sub === "Your builder" || className.includes("aspect-[900/1050]");
  const [proof, setProof] = useState(0);
  const proofRef = useRef(0);

  /** Chip follows the ring: nearest 120° step wins. */
  const syncProof = () => {
    const idx =
      ((Math.round(dragTurn.current / STEP_DEG) % PROOFS.length) + PROOFS.length) %
      PROOFS.length;
    if (idx !== proofRef.current) {
      proofRef.current = idx;
      setProof(idx);
    }
  };

  /** Jump/snap the ring to a proof chip (click or arrow keys). */
  const goProof = (idx: number) => {
    hasDragged.current = true;
    dragVel.current = 0;
    // Shortest rotation from the current turn to that chip's step.
    const base = Math.round(dragTurn.current / 360) * 360 + idx * STEP_DEG;
    const candidates = [base - 360, base, base + 360];
    dragTurn.current = candidates.reduce((a, b) =>
      Math.abs(b - dragTurn.current) < Math.abs(a - dragTurn.current) ? b : a,
    );
    syncProof();
    applyTransforms(0, 0);
  };

  /** Layer transforms; cx/cy are eased pointer parallax (-0.5..0.5). */
  const applyTransforms = (cx: number, cy: number) => {
    // Different rates per layer = depth. Ring arcs travel furthest.
    // Scroll rotates the ring: leaving the hero visibly turns the orbit,
    // so the ring reports chapter progress, not just decoration.
    const scrollTurn =
      Math.min(window.scrollY / window.innerHeight, 1) * 46 + dragTurn.current;
    if (backRef.current)
      backRef.current.style.transform = `translate(calc(-50% + ${cx * 22}px), calc(-50% + ${cy * 15}px)) rotate(${-14 + scrollTurn}deg) scaleY(0.42)`;
    if (photoRef.current)
      photoRef.current.style.transform = `translate(${cx * 10}px, ${cy * 7}px) rotateY(${Math.sin((dragTurn.current * Math.PI) / 180) * 7}deg)`;
    if (frontRef.current)
      frontRef.current.style.transform = `translate(calc(-50% + ${cx * -17}px), calc(-50% + ${cy * -12}px)) rotate(${-14 + scrollTurn}deg) scaleY(0.42)`;
  };

  useEffect(() => {
    // Image may finish loading before hydration attaches onLoad.
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) setHasPhoto(true);
    // Reduced motion: no parallax/inertia loop, but a deliberate drag or
    // chip tap still turns the ring instantly via applyTransforms.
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
      if (!drag.current && Math.abs(dragVel.current) > 0.02) {
        dragTurn.current += dragVel.current;
        dragVel.current *= 0.94;
        syncProof();
      } else if (!drag.current && hasDragged.current) {
        // Inertia spent: settle onto the nearest proof chip (snap), so the
        // ring always rests pointing at one named proof, never between two.
        const target = Math.round(dragTurn.current / STEP_DEG) * STEP_DEG;
        if (Math.abs(target - dragTurn.current) > 0.05) {
          dragTurn.current += (target - dragTurn.current) * 0.12;
          syncProof();
        }
      }
      applyTransforms(cx, cy);
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onPointer);
      cancelAnimationFrame(raf);
    };
    // applyTransforms/syncProof only touch refs + setState.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const arcBase =
    "pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[175%] rounded-[50%]";

  return (
    <div
      // select-none + touch-pan-y: horizontal drag turns the ring without
      // selecting page text or trapping vertical scroll on touch.
      className={`${isHero ? "" : "relative"} ${isPriority ? "vt-portrait " : ""}${className} ${
        isClientHero
          ? // Bust, not a peek — but the hair must clear the CTA row.
            // The old -mt-11 pull-up overshot the caller's mt-10 gap
            // (net -4px), and the wrapper's data-parallax lift moves
            // the slot a further ~20-29px up at load, so the hair sat
            // on the buttons. -mt-1 leaves a 36px static gap (~45px
            // to the hair itself, after the img's scale headroom),
            // which the parallax lift spends down to a clear
            // ~16-23px of air under the button row.
            // On short viewports (<=820px tall: laptop, small phones) no
            // bust fits under the CTAs, so push the whole portrait below
            // the fold instead of leaving hair/forehead sliced at it —
            // headline + CTA own that first screen, portrait is the
            // next beat on scroll.
            "-mt-1 [@media(max-height:820px)]:mt-28"
          : ""
      } cursor-grab touch-pan-y select-none [-webkit-touch-callout:none] [-webkit-user-select:none] active:cursor-grabbing`}
      style={{
        touchAction: "pan-y",
        ...(isClientHero
          ? {
              // Smaller than the caller's 340px column (inline style wins
              // over its w-full): 264px desktop / 62vw mobile keeps the
              // whole bust compact enough to read above the fold, centred
              // in the column. Stronger bottom fade than the caller's
              // 95% mask: the waist/arms dissolve into the charcoal
              // stage over the last quarter instead of ending in a hard
              // crop, so wherever the fold lands the figure reads as an
              // intentional editorial bust.
              width: "min(264px, 62vw)",
              marginInline: "auto",
              maskImage: "linear-gradient(to bottom, black 76%, transparent 98%)",
              WebkitMaskImage: "linear-gradient(to bottom, black 76%, transparent 98%)",
            }
          : null),
      }}
      role="group"
      tabIndex={isHero ? 0 : undefined}
      aria-label={
        isHero
          ? `Swapnil Thite portrait with orbit ring. Drag, or use arrow keys, to cycle proof: ${PROOFS[proof].name}.`
          : "Swapnil Thite portrait with orbit ring. Drag to rotate the ring."
      }
      onDragStart={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (!isHero) return;
        if (e.key === "ArrowRight") goProof((proofRef.current + 1) % PROOFS.length);
        if (e.key === "ArrowLeft")
          goProof((proofRef.current + PROOFS.length - 1) % PROOFS.length);
      }}
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, turn: dragTurn.current, vel: 0 };
        dragVel.current = 0;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        const dx = e.clientX - drag.current.x;
        if (Math.abs(dx) > 4) hasDragged.current = true;
        const next = drag.current.turn + dx * 0.55;
        drag.current.vel = next - dragTurn.current;
        dragTurn.current = next;
        syncProof();
        // Reduced-motion has no rAF loop; keep the ring under the finger.
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
          applyTransforms(0, 0);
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
      {isClientHero && (
        /* Stage glow behind the bust's dissolve zone: silver backlight
           pooling at the waist fade, with a lime hairline horizon, so
           the faded crop sits on a lit stage edge instead of floating
           over flat charcoal. Charcoal/chrome/lime only. */
        <div aria-hidden className="pointer-events-none absolute inset-x-[-18%] bottom-[2%] z-0 h-[46%]">
          <div className="absolute inset-0 rounded-[50%] bg-[radial-gradient(ellipse_62%_58%_at_50%_72%,rgba(214,218,226,0.20)_0%,rgba(160,166,176,0.07)_46%,transparent_72%)] blur-xl" />
          <div className="absolute inset-x-[16%] bottom-[24%] h-px bg-[linear-gradient(to_right,transparent,rgba(198,241,53,0.55)_32%,rgba(214,218,226,0.65)_50%,rgba(198,241,53,0.55)_68%,transparent)]" />
        </div>
      )}
      {/* Portrait layer — exact final geometry */}
      <div ref={photoRef} className="relative z-10 h-full w-full will-change-transform">
        {/* WebP first (60KB vs 822KB PNG, alpha preserved exactly);
            PNG stays as the fallback for browsers without WebP.
            Public URL, not the base64 data URI: byte-identical file,
            but cacheable and preloadable, and it keeps ~80KB of base64
            out of the SSR HTML/JS. picture is display:contents so the
            img keeps positioning against this layer exactly as before
            — no geometry change. */}
        {isPriority && (
          /* React hoists + dedupes this into <head>. type lets
             non-WebP browsers skip it and take the PNG fallback. */
          <link
            rel="preload"
            as="image"
            href="/swapnil-cutout-720.webp"
            imageSrcSet="/swapnil-cutout-480.webp 480w, /swapnil-cutout-720.webp 720w, /swapnil-cutout.webp 900w"
            imageSizes="(max-width: 640px) 78vw, 460px"
            type="image/webp"
            fetchPriority="high"
          />
        )}
        <picture className="contents">
          <source srcSet="/swapnil-cutout-480.webp 480w, /swapnil-cutout-720.webp 720w, /swapnil-cutout.webp 900w" sizes="(max-width: 640px) 78vw, 460px" type="image/webp" />
          
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src="/swapnil-cutout.png"
            alt="Swapnil Thite, freelance web developer in Pune"
            width={900}
            height={1224}
            decoding="async"
            loading={isPriority ? "eager" : "lazy"}
            fetchPriority={isPriority ? "high" : "low"}
            draggable={false}
            onLoad={() => setHasPhoto(true)}
            onError={() => { setHasPhoto(false); setShowPlaceholder(true); }}
            className={`absolute inset-0 h-full w-full object-contain object-bottom [filter:grayscale(0.55)_sepia(0.18)_saturate(0.85)_contrast(1.06)_brightness(1.03)_drop-shadow(0_0_26px_rgba(214,218,226,0.38))] ${
              // Client bust: a breath of headroom so the hair never kisses
              // the slot top / CTA pills above it.
              isClientHero ? "origin-bottom scale-[0.97]" : ""
            } ${hasPhoto ? "opacity-100" : "opacity-0"}`}
          />
        </picture>
        {!hasPhoto && showPlaceholder && (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-silver-100/40 bg-[#141613] text-center transition hover:border-[#C6F135]">
            <UserRound className="h-10 w-10 text-[#C6F135]" aria-hidden />
            <p className="whitespace-pre-line px-4 text-[11px] font-semibold tracking-[0.22em] text-silver-300">
              {label}
            </p>
            <p className="px-4 text-xs leading-relaxed text-silver-300">{sub}</p>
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
      {isHero && (
        <div className="absolute inset-x-0 bottom-[16%] z-30 flex flex-col items-center gap-2 px-2 sm:bottom-[13%]">
          {/* Preview of the proof the ring currently points at. Keyed so it
              re-rises on every chip change; .rise is reduced-motion safe. */}
          <p
            key={PROOFS[proof].name}
            aria-live="polite"
            className="rise max-w-[300px] rounded-full border border-[#C6F135]/50 bg-[#0B0C0A]/85 px-4 py-1.5 text-center text-[11px] font-medium leading-snug text-silver-100 backdrop-blur-sm"
          >
            <span className="font-semibold tracking-[0.14em] text-[#C6F135]">
              {PROOFS[proof].name.toUpperCase()}
            </span>{" "}
            — {PROOFS[proof].line}
          </p>
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Featured projects">
            {PROOFS.map((p, i) => (
              <button
                key={p.name}
                type="button"
                role="tab"
                aria-selected={i === proof}
                aria-label={`Show ${p.name}`}
                // Stop the ring drag from starting on a chip tap.
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => goProof(i)}
                className={`min-h-9 rounded-full px-3.5 text-[10px] font-semibold tracking-[0.16em] backdrop-blur-sm transition duration-300 motion-reduce:transition-none ${
                  i === proof
                    ? "bg-[#C6F135] text-[#0B0C0A]"
                    : "border border-silver-100/30 bg-[#0B0C0A]/70 text-silver-300 hover:border-[#C6F135]/70 hover:text-[#C6F135]"
                }`}
              >
                {p.name.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
