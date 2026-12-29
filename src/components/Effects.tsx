"use client";
import { useEffect, useRef } from "react";
import TechLogo from "@/components/TechLogo";

/** Cursor ring follower — fine-pointer + hover devices ONLY.
 *  Removed on touch: never rendered visible until a real mouse move,
 *  hidden/disabled the moment a touch/pen pointer appears, and the
 *  media query is re-checked live (tablet/keyboard hybrids).
 *  Job (group D): the ring now SAYS what the surface does —
 *  [data-cursor="drag"] expands to a 56px ring labelled DRAG,
 *  [data-cursor="view"] expands labelled VIEW (label inside the ring,
 *  native cursor hidden only in that labelled state so the arrow
 *  never sits on the word), plain links/buttons just grow the ring.
 *  A link/button nested INSIDE a drag/view surface keeps its own
 *  grow state; the surface itself (or a label span inside a button)
 *  gets the word. While dragging, DRAG locks + contracts slightly.
 *  QA fix (2026-12-16): the old 32px ring + centre dot + glow + lime
 *  fill, lagging at 0.16 lerp, sat ON TOP of eyebrow/heading text and
 *  visually cut lime labels ("ALL PROJECTS / 10 PROJECTS"). So the
 *  resting ring stays a thin 22px outline only — no dot, no fill, no
 *  glow — tracking tightly (0.38 lerp) so it never trails behind
 *  over text already passed. The labelled state adds only a
 *  translucent dark fill so the word stays readable over imagery;
 *  border width is counter-scaled to hold a true ~1px line at every
 *  size. Reduced motion: no ring at all. */
export function CursorRing() {
  const ref = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (hover: hover)");
    if (!mq.matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // 56px base box; scales give 22px rest / ~37px interactive / 56px labelled.
    const REST = 22 / 56, GROW = 37 / 56, LABELLED = 1, DRAGGING = 0.92;
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0, scale = REST, ts = REST;
    /* Premium lane: trailing silver ring — a second, slower hairline
       that lags the lime ring and carries the only glow (a whisper of
       lime shadow at 10% alpha). It hides in the labelled DRAG/VIEW
       state so the word stays clean, and never exists on touch. */
    let tx2 = -100, ty2 = -100, tScale = 0.68;
    let enabled = true, pressed = false, label = "";
    const setLabel = (next: string) => {
      if (next === label) return;
      label = next;
      if (labelRef.current) {
        if (next) labelRef.current.textContent = next;
        labelRef.current.style.opacity = next ? "1" : "0";
      }
      if (ref.current) ref.current.style.backgroundColor = next ? "rgba(11,12,10,0.68)" : "transparent";
      document.body.classList.toggle("fx-cursor-labelled", Boolean(next));
    };
    const hide = () => {
      if (ref.current) ref.current.style.opacity = "0";
      if (trailRef.current) trailRef.current.style.opacity = "0";
      setLabel("");
    };
    /* Group A: a word label is allowed ONLY on its real surface —
       DRAG only inside the project ring (#work [data-cursor="drag"]),
       VIEW only on a project card. Any other [data-cursor] (or a stale
       label left over the skills list / marquee after the page scrolled
       under a stationary cursor) gets no word. */
    const evaluate = (t: HTMLElement | null) => {
      const surface = t?.closest<HTMLElement>("[data-cursor]") ?? null;
      const interactive = t?.closest<HTMLElement>("a,button,[role=tab]") ?? null;
      const onRing = Boolean(surface?.dataset.cursor === "drag" && surface.closest("#work"));
      const onCard = Boolean(surface?.dataset.cursor === "view" && surface.closest("[data-project-card], #cards, #work"));
      const word = onRing ? "DRAG" : onCard ? "VIEW" : "";
      // Nested link/button inside the surface wins its own affordance.
      const nested = Boolean(surface && interactive && interactive !== surface && surface.contains(interactive));
      setLabel(nested ? "" : word);
      ts = label ? LABELLED : interactive ? GROW : REST;
    };
    const move = (e: PointerEvent) => {
      if (!enabled || e.pointerType !== "mouse" || !mq.matches) { hide(); return; }
      x = e.clientX; y = e.clientY;
      if (!(pressed && label)) evaluate(e.target instanceof HTMLElement ? e.target : null);
      if (ref.current) ref.current.style.opacity = "0.9";
      if (trailRef.current) trailRef.current.style.opacity = label ? "0" : "0.55";
    };
    /* Scrolling moves content under a stationary cursor with no
       pointermove — that is how DRAG used to linger over the skills
       list. Re-evaluate against whatever is under the cursor now
       (unless mid-drag, where the label stays locked). */
    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf || (pressed && label) || x < 0) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        if (pressed && label) return;
        const el = document.elementFromPoint(x, y);
        evaluate(el instanceof HTMLElement ? el : null);
      });
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") { enabled = false; hide(); return; }
      pressed = true;
      if (label === "DRAG") ts = DRAGGING;
    };
    const onUp = () => { pressed = false; if (label) ts = LABELLED; };
    const onMq = () => { enabled = mq.matches; if (!enabled) hide(); };
    const tick = () => {
      cx += (x - cx) * 0.38; cy += (y - cy) * 0.38; scale += (ts - scale) * 0.22;
      tx2 += (x - tx2) * 0.16; ty2 += (y - ty2) * 0.16;
      const tTarget = label ? 0.68 : ts === GROW ? 0.88 : 0.68;
      tScale += (tTarget - tScale) * 0.14;
      if (ref.current) {
        ref.current.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%) scale(${scale})`;
        ref.current.style.borderWidth = `${(1 / scale).toFixed(2)}px`;
      }
      if (trailRef.current) {
        trailRef.current.style.transform = `translate(${tx2}px,${ty2}px) translate(-50%,-50%) scale(${tScale})`;
        trailRef.current.style.borderWidth = `${(1 / tScale).toFixed(2)}px`;
        if (label) trailRef.current.style.opacity = "0";
      }
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("touchstart", hide, { passive: true });
    window.addEventListener("blur", hide);
    document.documentElement.addEventListener("pointerleave", hide);
    mq.addEventListener?.("change", onMq);
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(scrollRaf);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("touchstart", hide);
      window.removeEventListener("blur", hide);
      document.documentElement.removeEventListener("pointerleave", hide);
      mq.removeEventListener?.("change", onMq);
      document.body.classList.remove("fx-cursor-labelled");
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <>
      {/* Native arrow hidden ONLY while the ring carries a word. */}
      <style>{`body.fx-cursor-labelled,body.fx-cursor-labelled *{cursor:none!important}`}</style>
      <div
        ref={trailRef}
        aria-hidden
        style={{ opacity: 0, transition: "opacity .25s ease", boxShadow: "0 0 18px rgba(198,241,53,0.10)" }}
        className="pointer-events-none fixed left-0 top-0 z-[69] hidden h-14 w-14 rounded-full border border-[rgba(220,222,228,0.30)] [@media(pointer:fine)_and_(hover:hover)]:block"
      />
      <div
        ref={ref}
        aria-hidden
        style={{ opacity: 0, transition: "opacity .2s ease, background-color .25s ease" }}
        className="pointer-events-none fixed left-0 top-0 z-[70] hidden h-14 w-14 items-center justify-center rounded-full border border-[#C6F135]/70 [@media(pointer:fine)_and_(hover:hover)]:flex"
      >
        <span
          ref={labelRef}
          style={{ opacity: 0, transition: "opacity .18s ease", marginRight: "-0.18em" }}
          className="text-[9px] font-bold tracking-[0.18em] text-[#C6F135]"
        />
      </div>
    </>
  );
}

/** Magnetic pull on primary CTAs — job: draws the click, confirms target.
 *  Light by design (group D): the button leans toward the cursor but
 *  the translate magnitude is hard-clamped to 6px, rAF-lerped so it
 *  glides instead of snapping, and it springs back to exactly 0 on
 *  leave/blur before the inline transform is removed. Delegated, so
 *  [data-magnetic] elements mounted later (mode switch
 *  recruiter<->client) are covered with no re-scan. Fine-pointer +
 *  hover + mouse only; reduced motion (checked live) disables it.
 *  While active, the element's CSS transition is narrowed to colour/
 *  shadow properties so a Tailwind `transition` class cannot double-
 *  smooth (and lag) the transform; the original inline value is
 *  restored on release. */
export function Magnetic() {
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (hover: hover)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!mq.matches || reduced.matches) return;
    const MAX = 7; // px, magnitude clamp (subtle lean, never a jump)
    let current: HTMLElement | null = null;
    let prevTransition = "";
    let cx = 0, cy = 0, tx = 0, ty = 0, vx = 0, vy = 0, raf = 0, lastT = 0;
    const release = (el: HTMLElement) => {
      el.style.transition = prevTransition;
      el.style.transform = "";
    };
    const tick = (now: number) => {
      raf = 0;
      if (!current) return;
      /* Spring (stiffness 170, damping 19 = slight overshoot on
         release), integrated with real dt so 60Hz and 120Hz feel
         identical. Overshoot is capped by the MAX clamp on target. */
      const dt = Math.min((now - (lastT || now)) / 1000, 0.032) || 1 / 60;
      lastT = now;
      vx += ((tx - cx) * 170 - vx * 19) * dt;
      vy += ((ty - cy) * 170 - vy * 19) * dt;
      cx += vx * dt; cy += vy * dt;
      if (tx === 0 && ty === 0 && Math.abs(cx) < 0.05 && Math.abs(cy) < 0.05 && Math.abs(vx) < 2 && Math.abs(vy) < 2) {
        release(current); current = null; cx = 0; cy = 0; vx = 0; vy = 0; lastT = 0;
        return;
      }
      current.style.transform = `translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px)`;
      raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const reset = () => { tx = 0; ty = 0; kick(); };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !mq.matches || reduced.matches) { reset(); return; }
      const t = e.target instanceof HTMLElement ? e.target.closest<HTMLElement>("[data-magnetic]") : null;
      if (!t) { reset(); return; }
      if (current !== t) {
        if (current) release(current); // hand off: old CTA returns via its own CSS transition
        current = t; cx = 0; cy = 0; vx = 0; vy = 0; lastT = 0;
        prevTransition = t.style.transition;
        t.style.transition =
          "background-color .2s ease, color .2s ease, border-color .2s ease, box-shadow .2s ease, opacity .2s ease";
      }
      const r = t.getBoundingClientRect();
      // Centre of the UNtranslated box (rect already includes cx/cy).
      let dx = (e.clientX - (r.left + r.width / 2 - cx)) * 0.14;
      let dy = (e.clientY - (r.top + r.height / 2 - cy)) * 0.22;
      const len = Math.hypot(dx, dy);
      if (len > MAX) { dx = (dx / len) * MAX; dy = (dy / len) * MAX; }
      tx = dx; ty = dy;
      kick();
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("blur", reset);
    document.documentElement.addEventListener("pointerleave", reset);
    mq.addEventListener?.("change", reset);
    reduced.addEventListener?.("change", reset);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", reset);
      document.documentElement.removeEventListener("pointerleave", reset);
      mq.removeEventListener?.("change", reset);
      reduced.removeEventListener?.("change", reset);
      cancelAnimationFrame(raf);
      if (current) release(current);
    };
  }, []);
  return null;
}

/** Scroll progress bar — fixed top, all sizes (desktop included),
 *  electric-lime scaleX fill. Independent of the Nav's #scroll-progress.
 *  Job: always-visible "how far through the proof am I" cue. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (ref.current) ref.current.style.transform = `scaleX(${p})`;
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]">
      <div ref={ref} className="scroll-progress-bar h-full w-full" style={{ transform: "scaleX(0)", background: "linear-gradient(90deg, #C6F135, #D8FF5C)", boxShadow: "0 0 12px rgba(198,241,53,0.45)" }} />
    </div>
  );
}

/* Group F motion CSS, injected by TextFx (globals.css is another lane).
   Contract: words are NEVER masked/hidden (no overflow mask, no
   opacity-0 pending state, no lime block over heading words), numbers
   and eyebrows are never transiently wrong (scramble/count-up removed),
   and every animation below is still under reduced motion. */
const FX_CSS = `
.fx-word{display:inline-block}
/* Premium lane heading/pitch entry: 720ms word-rise — the same
   rhythm token as ScrollRig section reveals (55ms stagger, 330ms
   cap), transform/opacity only, readable by 55%. */
.fx-words-in .fx-word{animation:fx-word-in .72s cubic-bezier(.22,1,.36,1) backwards;animation-delay:var(--fx-word-delay,0ms)}
@keyframes fx-word-in{from{opacity:0;transform:translateY(.65em) rotate(2deg)}55%{opacity:1}to{opacity:1;transform:none}}
h2 .accent-word{background:transparent!important;padding-inline:0!important}
/* Defect 2 fix: Direction sits on a charcoal stage (#141613), so the
   old near-black "focus." was invisible. Lime accent word, with a
   thin lime underline tick instead of the old inset block. */
#direction h2 .accent-word{color:#C6F135!important;box-shadow:inset 0 -.09em 0 rgba(198,241,53,.55)}
/* Anim 7 — Direction rows scroll-activate: the row nearest the
   reading line lights its lime rail (through the number disc), the
   disc itself turns lime, and a chevron nudges in at the right. */
.fx-dir-row{position:relative;padding-right:2.75rem}
.fx-dir-rail{position:absolute;left:21px;top:0;bottom:0;width:2px;border-radius:2px;background:linear-gradient(180deg,rgba(198,241,53,0),#C6F135 22%,#C6F135 78%,rgba(198,241,53,0));box-shadow:0 0 12px rgba(198,241,53,.55);transform:scaleY(0);transform-origin:center;transition:transform .65s cubic-bezier(.22,1,.36,1);pointer-events:none}
.fx-dir-row.fx-dir-active .fx-dir-rail{transform:scaleY(1)}
.fx-dir-disc{position:relative;z-index:1}
.fx-dir-row.fx-dir-active .fx-dir-disc{background:radial-gradient(circle at 30% 22%,rgba(255,255,255,.85) 0%,rgba(255,255,255,0) 46%),linear-gradient(145deg,#D8FF5C 0%,#C6F135 55%,#9BC92A 100%)!important;border-color:#C6F135!important;box-shadow:0 0 0 2px rgba(198,241,53,.75),0 0 26px rgba(198,241,53,.5),inset 0 1px 6px rgba(255,255,255,.55)!important;transform:scale(1.09)}
.fx-dir-row h3{transition:color .5s ease}
.fx-dir-row.fx-dir-active h3{color:#D8FF5C}
.fx-dir-chevron{position:absolute;right:0;top:50%;display:flex;height:30px;width:30px;align-items:center;justify-content:center;border-radius:999px;border:1px solid rgba(198,241,53,.7);color:#C6F135;font-size:18px;line-height:1;opacity:0;transform:translate(-8px,-50%);transition:opacity .45s ease,transform .55s cubic-bezier(.22,1,.36,1);pointer-events:none}
.fx-dir-row.fx-dir-active .fx-dir-chevron{opacity:1;transform:translate(0,-50%);animation:fx-dir-nudge .7s cubic-bezier(.22,1,.36,1) .15s}
@keyframes fx-dir-nudge{0%{transform:translate(0,-50%)}40%{transform:translate(5px,-50%)}100%{transform:translate(0,-50%)}}
/* Anim 9a — Backend return lane: when the AI MODELS node lights, a
   pulse travels back right-to-left under the flow and the RECEIVED
   chip at the UI end lights on arrival. Decorative duplicate of the
   detail caption for sighted users; aria-hidden in markup. */
.fx-return-lane{position:relative;display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:18px;min-height:28px}
.fx-return-track{position:absolute;left:8px;right:8px;top:50%;height:1px;background:linear-gradient(90deg,rgba(198,241,53,.65),rgba(198,241,53,.18));pointer-events:none}
.fx-return-chip{position:relative;z-index:1;display:inline-flex;align-items:center;gap:6px;border-radius:999px;border:1px solid rgba(198,241,53,.35);background:#0B0C0A;padding:4px 10px;font-size:8px;font-weight:700;letter-spacing:.18em;color:#8f938a;transition:color .35s ease,border-color .35s ease,box-shadow .35s ease;white-space:nowrap}
.fx-return-lane.fx-return-received .fx-return-chip{color:#0B0C0A;border-color:#C6F135;background:#C6F135;box-shadow:0 0 20px rgba(198,241,53,.55)}
.fx-return-from{position:relative;z-index:1;border-radius:999px;border:1px solid rgba(232,234,238,.18);background:#0B0C0A;padding:4px 10px;font-size:8px;font-weight:700;letter-spacing:.18em;color:#a9acb3;white-space:nowrap}
.fx-return-pulse{position:absolute;top:calc(50% - 4px);left:calc(100% - 16px);z-index:1;height:8px;width:8px;border-radius:999px;background:#C6F135;box-shadow:0 0 14px rgba(198,241,53,.95);opacity:0;pointer-events:none}
.fx-return-lane.fx-return-run .fx-return-pulse{animation:fx-return-travel 1.35s cubic-bezier(.45,0,.25,1) forwards}
@keyframes fx-return-travel{0%{left:calc(100% - 16px);opacity:0}12%{opacity:1}82%{opacity:1}100%{left:10px;opacity:0}}
.fx-cred{position:relative;transition:transform .35s cubic-bezier(.22,1,.36,1),box-shadow .35s ease,background-color .35s ease}
@media (hover:hover) and (pointer:fine){.fx-cred:hover{transform:translateY(-6px);box-shadow:0 22px 48px rgba(0,0,0,.55),0 0 0 1px rgba(198,241,53,.45);z-index:2}}
.fx-cred:focus-within{transform:translateY(-6px);box-shadow:0 22px 48px rgba(0,0,0,.55),0 0 0 1px rgba(198,241,53,.45);z-index:2}
[data-copy-id]{position:relative;cursor:pointer;border-radius:6px}
/* Anim 9b — credential ID reveal: the ID text itself is readable
   from the first frame (never masked); on card entry a lime rule
   draws under it and the COPY pill rises in, column-staggered. */
[data-copy-id]::after{content:"";position:absolute;left:0;bottom:-3px;height:2px;width:100%;background:linear-gradient(90deg,#C6F135,rgba(198,241,53,.12));transform:scaleX(0);transform-origin:left;transition:transform .9s cubic-bezier(.22,1,.36,1);transition-delay:var(--fx-cred-delay,0ms);pointer-events:none}
#credentials article[data-credential-seen] [data-copy-id]::after{transform:scaleX(1)}
[data-copy-id]:hover,[data-copy-id]:focus-visible{color:#D8FF5C;outline:1px solid rgba(198,241,53,.55);outline-offset:4px}
.fx-copy-feedback{display:inline-block;margin-left:.6em;padding:.15em .55em;border:1px solid rgba(198,241,53,.5);border-radius:999px;font-family:inherit;font-size:9px;font-weight:700;letter-spacing:.18em;color:#C6F135;vertical-align:middle;white-space:nowrap;opacity:0;transform:translateY(4px);transition:opacity .45s ease,transform .45s cubic-bezier(.22,1,.36,1);transition-delay:calc(var(--fx-cred-delay,0ms) + 350ms)}
#credentials article[data-credential-seen] .fx-copy-feedback{opacity:1;transform:none}
[data-copy-id]:focus-visible .fx-copy-feedback{opacity:1;transform:none;transition-delay:0ms}
.fx-contact-shine{position:relative;overflow:hidden;isolation:isolate}
.fx-contact-shine::after{content:"";position:absolute;inset:-40% -20%;z-index:1;pointer-events:none;background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.55) 50%,transparent 62%);transform:translateX(-130%) skewX(-12deg)}
.fx-contact-shine:hover::after,.fx-contact-shine:focus-visible::after,.fx-contact-shine.fx-shine-once::after{animation:fx-shine .9s cubic-bezier(.22,1,.36,1)}
@keyframes fx-shine{to{transform:translateX(130%) skewX(-12deg)}}
.fx-loop-ring{position:absolute;inset:-5% -9%;z-index:30;pointer-events:none;opacity:0}
.fx-loop-ring svg{width:100%;height:100%;overflow:visible;transform:rotate(-90deg)}
.fx-loop-ring circle{fill:none;stroke:#C6F135;stroke-width:1.1;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100;filter:drop-shadow(0 0 6px rgba(198,241,53,.55))}
.fx-loop-ring.fx-loop-closed{animation:fx-loop-fade 1.6s ease forwards}
.fx-loop-ring.fx-loop-closed circle{animation:fx-loop-draw 1.5s cubic-bezier(.22,1,.36,1) forwards}
@keyframes fx-loop-draw{to{stroke-dashoffset:0}}
@keyframes fx-loop-fade{0%{opacity:0}18%{opacity:1}100%{opacity:.38}}
.marquee:focus-within .marquee-track{animation-play-state:paused}
.fx-marquee-link{border-radius:999px;transition:color .25s ease}
.fx-marquee-link:hover,.fx-marquee-link:focus-visible{color:#D8FF5C;outline:1px solid rgba(198,241,53,.6);outline-offset:5px}
.fx-card-flash{box-shadow:0 0 0 2px #C6F135,0 0 46px rgba(198,241,53,.45)!important}
@media (prefers-reduced-motion:reduce){
.fx-words-in .fx-word{animation:none}
.fx-dir-rail,.fx-dir-chevron,.fx-dir-row h3{transition:none}
.fx-dir-row.fx-dir-active .fx-dir-chevron{animation:none}
[data-copy-id]::after,.fx-copy-feedback{transition:none}
.fx-return-pulse{display:none}
.fx-return-chip{color:#0B0C0A;border-color:#C6F135;background:#C6F135}
.fx-cred,.fx-cred:hover,.fx-cred:focus-within{transition:none;transform:none}
.fx-contact-shine:hover::after,.fx-contact-shine:focus-visible::after,.fx-contact-shine.fx-shine-once::after{animation:none}
.fx-loop-ring{opacity:.35;animation:none}
.fx-loop-ring circle{stroke-dashoffset:0;animation:none}
}
`;

/** TextFx — Group F:
 *  1. Heading words: gentle rise-in on view, NO mask, never hidden or
 *     unreadable (min opacity .55, fully visible before JS runs).
 *  2. Scramble + count-up REMOVED: [data-scramble]/[data-countup]
 *     elements are pinned to their exact final text, so no eyebrow is
 *     ever garbled and no stat/price ever shows a wrong transient value.
 *  3. Credentials (#credentials, Sections.tsx): hover/focus lift +
 *     ID reveal (lime rule + COPY pill, ID always readable) +
 *     click/Enter-to-copy credential ID with "Copied" feedback.
 *  4. Contact (#contact): portrait ring draws closed once on entry
 *     (loop-close feel) + WhatsApp/email shine sweep on entry/hover.
 *  5. Direction (#direction): row nearest the reading line lights
 *     its lime rail/disc/chevron as the reader scrolls (anim 7);
 *     heading accent word is lime on the charcoal stage (defect 2).
 *  6. Backend (#backend-evidence): return pulse travels AI MODELS
 *     back to the UI end and lights RECEIVED (anim 9).
 *  7. Parallax: [data-parallax] drift (unchanged job).
 *  MutationObserver re-scans so mode switches are covered. */
export function TextFx() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finalText = (el: HTMLElement, attr: string) => {
      const v = el.getAttribute(attr);
      return (v && v !== "true" ? v : el.textContent || "").trim();
    };
    const settleFinal = () => {
      document.querySelectorAll<HTMLElement>("[data-scramble]").forEach((el) => {
        el.textContent = finalText(el, "data-scramble");
        el.removeAttribute("data-scramble");
        el.classList.remove("scramble", "is-scrambling");
      });
      document.querySelectorAll<HTMLElement>("[data-countup]").forEach((el) => {
        el.textContent = finalText(el, "data-countup");
        el.removeAttribute("data-countup");
      });
    };
    settleFinal();

    /* ---- Credential click-to-copy (delegated, survives remounts) ---- */
    const copyTimers = new Map<HTMLElement, number>();
    const doCopy = async (el: HTMLElement) => {
      const id = el.dataset.copyId;
      if (!id) return;
      const feedback = el.querySelector<HTMLElement>(".fx-copy-feedback");
      let ok = false;
      try { await navigator.clipboard.writeText(id); ok = true; } catch { ok = false; }
      if (feedback) feedback.textContent = ok ? "COPIED ✓" : "COPY FAILED";
      el.setAttribute("aria-label", ok ? `Credential ID ${id} copied` : `Copy credential ID ${id}`);
      window.clearTimeout(copyTimers.get(el));
      copyTimers.set(el, window.setTimeout(() => {
        if (feedback) feedback.textContent = "COPY";
        el.setAttribute("aria-label", `Copy credential ID ${id}`);
      }, 2000));
    };
    const onCopyClick = (e: MouseEvent) => {
      const el = e.target instanceof HTMLElement ? e.target.closest<HTMLElement>("[data-copy-id]") : null;
      if (el) void doCopy(el);
    };
    const onCopyKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const el = e.target instanceof HTMLElement ? e.target.closest<HTMLElement>("[data-copy-id]") : null;
      if (el) { e.preventDefault(); void doCopy(el); }
    };
    document.addEventListener("click", onCopyClick);
    document.addEventListener("keydown", onCopyKey);

    const enhanceCredentialsAndContact = () => {
      document.querySelectorAll<HTMLElement>("#credentials article").forEach((card, cardIndex) => {
        card.classList.add("fx-cred");
        /* Column stagger matching the card's own verification sweep,
           so the ID rule + COPY pill reveal travels with it. */
        card.style.setProperty("--fx-cred-delay", `${(cardIndex % 3) * 160}ms`);
        card.querySelectorAll<HTMLElement>("p").forEach((p) => {
          if (p.dataset.copyReady) return;
          const m = (p.textContent || "").trim().match(/^ID\s+(\S+)$/);
          if (!m) return;
          p.dataset.copyReady = "1";
          p.dataset.copyId = m[1];
          p.tabIndex = 0;
          p.setAttribute("role", "button");
          p.setAttribute("aria-label", `Copy credential ID ${m[1]}`);
          p.title = "Click to copy credential ID";
          const feedback = document.createElement("span");
          feedback.className = "fx-copy-feedback";
          feedback.setAttribute("aria-live", "polite");
          feedback.textContent = "COPY";
          p.appendChild(feedback);
        });
      });
      document.querySelectorAll<HTMLElement>('#contact a[href^="https://wa.me"], #contact a[href^="mailto:"]')
        .forEach((a) => a.classList.add("fx-contact-shine"));
      /* Lane D: target the portrait wrap explicitly. The old
         '#contact [role="img"]' matched the enquiry progress ring in
         the form, so the loop ellipse stretched over its wide parent
         and sliced HAVE A PROJECT?/form/footer as a giant lime U. */
      const wrap = document.querySelector<HTMLElement>("#contact [data-contact-loop-ring]");
      if (wrap && !wrap.querySelector(".fx-loop-ring")) {
        const ring = document.createElement("span");
        ring.className = "fx-loop-ring";
        ring.setAttribute("aria-hidden", "true");
        ring.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><circle cx="50" cy="50" r="48" pathLength="100"/></svg>';
        wrap.appendChild(ring);
      }
    };

    /* ---- Anim 7: Direction rows scroll-activate ----
       Injects the lime rail + chevron into each row and tags the
       number disc; the row nearest the reading line (52% viewport
       height) carries .fx-dir-active, one at a time, handing over
       as the reader scrolls. State change only — under reduced
       motion the CSS above removes the transitions/nudge. */
    const enhanceDirection = () => {
      document.querySelectorAll<HTMLElement>("#direction article").forEach((row) => {
        if (row.dataset.fxDirReady) return;
        row.dataset.fxDirReady = "1";
        row.classList.add("fx-dir-row");
        row.querySelector<HTMLElement>("p > span")?.classList.add("fx-dir-disc");
        const rail = document.createElement("span");
        rail.className = "fx-dir-rail";
        rail.setAttribute("aria-hidden", "true");
        const chevron = document.createElement("span");
        chevron.className = "fx-dir-chevron";
        chevron.setAttribute("aria-hidden", "true");
        chevron.textContent = "›";
        row.append(rail, chevron);
      });
    };
    let dirRaf = 0;
    const updateDirection = () => {
      dirRaf = 0;
      const rows = Array.from(document.querySelectorAll<HTMLElement>("#direction article.fx-dir-row"));
      if (!rows.length) return;
      const vh = window.innerHeight;
      const line = vh * 0.52;
      let best: HTMLElement | null = null;
      let bestDist = Infinity;
      rows.forEach((row) => {
        const r = row.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const dist = Math.abs(r.top + r.height / 2 - line);
        if (dist < bestDist) { bestDist = dist; best = row; }
      });
      /* Only while a row is actually near the reading line — far
         above/below the section nothing stays lit. */
      const active = bestDist <= vh * 0.55 ? best : null;
      rows.forEach((row) => row.classList.toggle("fx-dir-active", row === active));
    };
    const queueDirection = () => { if (!dirRaf) dirRaf = requestAnimationFrame(updateDirection); };

    /* ---- Anim 9a: Backend return pulse -> RECEIVED ----
       The flow's last packet is "RESPONSE ↩" to the UI, but nothing
       travelled back. A return lane under the nodes carries a pulse
       from AI MODELS (right) back to the UI end (left) each time the
       AI node lights (auto-cycle, hover or pin — transition into lit
       only, so a pinned node fires once), and the RECEIVED chip
       lights when the pulse lands. Reduced motion: static lane,
       chip already lit, no pulse (CSS above). */
    let backendObserver: MutationObserver | null = null;
    let backendObserved: HTMLElement | null = null;
    let backendWasLit = false;
    let returnTimers: number[] = [];
    const checkBackendReturn = () => {
      const lane = document.querySelector<HTMLElement>("#backend-evidence .fx-return-lane");
      if (!lane) { backendWasLit = false; return; }
      const lit = Boolean(
        document.querySelector('#backend-evidence [data-backend-node="AI MODELS"][data-backend-lit]'),
      );
      if (lit && !backendWasLit && !reduced) {
        returnTimers.forEach((t) => window.clearTimeout(t));
        lane.classList.remove("fx-return-run", "fx-return-received");
        /* Restart the travel animation even if the class was just on. */
        void lane.offsetWidth;
        lane.classList.add("fx-return-run");
        returnTimers = [
          window.setTimeout(() => lane.classList.add("fx-return-received"), 1180),
          window.setTimeout(() => lane.classList.remove("fx-return-run"), 1450),
        ];
      }
      if (!lit) lane.classList.remove("fx-return-received");
      backendWasLit = lit;
    };
    const enhanceBackend = () => {
      const flow = document.querySelector<HTMLElement>("#backend-evidence [data-backend-flow]");
      if (!flow) return;
      if (!flow.querySelector(".fx-return-lane")) {
        const lane = document.createElement("div");
        lane.className = "fx-return-lane";
        lane.setAttribute("aria-hidden", "true");
        lane.innerHTML =
          '<span class="fx-return-track"></span>' +
          '<span class="fx-return-chip">✓ RECEIVED · UI</span>' +
          '<span class="fx-return-from">RESPONSE ↩ · AI MODELS</span>' +
          '<span class="fx-return-pulse"></span>';
        const detail = flow.querySelector("[data-backend-detail]");
        if (detail) flow.insertBefore(lane, detail);
        else flow.appendChild(lane);
      }
      if (backendObserved !== flow) {
        backendObserver?.disconnect();
        backendObserved = flow;
        backendWasLit = false;
        backendObserver = new MutationObserver(checkBackendReturn);
        backendObserver.observe(flow, {
          attributes: true,
          subtree: true,
          attributeFilter: ["data-backend-lit", "data-backend-detail"],
        });
      }
      checkBackendReturn();
    };

    /* ---- Contact entry: ring closes + shine sweeps once ---- */
    let contactIO: IntersectionObserver | null = null;
    const watchContact = () => {
      const contact = document.getElementById("contact");
      if (!contact || contact.dataset.fxWatched) return;
      contact.dataset.fxWatched = "1";
      if (reduced || !("IntersectionObserver" in window)) {
        contact.querySelector(".fx-loop-ring")?.classList.add("fx-loop-closed");
        return;
      }
      contactIO = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          contactIO?.unobserve(en.target);
          en.target.querySelector(".fx-loop-ring")?.classList.add("fx-loop-closed");
          en.target.querySelectorAll<HTMLElement>(".fx-contact-shine").forEach((a, i) => {
            window.setTimeout(() => {
              a.classList.add("fx-shine-once");
              window.setTimeout(() => a.classList.remove("fx-shine-once"), 1000);
            }, i * 160);
          });
        });
      }, { threshold: 0.25 });
      contactIO.observe(contact);
    };

    /* ---- Heading words: rise without masking/hiding ---- */
    const splitWords = (el: HTMLElement) => {
      let i = 0;
      Array.from(el.childNodes).forEach((node) => {
        if (node.nodeType !== Node.TEXT_NODE) return;
        const text = node.textContent ?? "";
        if (!text.trim()) return;
        const frag = document.createDocumentFragment();
        text.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const word = document.createElement("span");
          word.className = "fx-word";
          word.style.setProperty("--fx-word-delay", `${Math.min(i * 55, 330)}ms`);
          word.textContent = part;
          frag.appendChild(word);
          i += 1;
        });
        node.replaceWith(frag);
      });
      return i;
    };
    /* Same 82%vh trigger line as ScrollRig reveal v2. */
    const wordIO = !reduced && "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => entries.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.classList.add("fx-words-in");
          wordIO?.unobserve(en.target);
        }), { threshold: 0, rootMargin: "0px 0px -18% 0px" })
      : null;

    /* ---- Parallax ---- */
    let parallaxEls: HTMLElement[] = [];
    let parallaxRaf = 0;
    const parallaxOffset = new WeakMap<HTMLElement, number>();
    const applyParallax = () => {
      parallaxRaf = 0;
      const vh = window.innerHeight;
      parallaxEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -120 || r.top > vh + 120) return;
        const speed = Math.max(-0.3, Math.min(0.3, parseFloat(el.getAttribute("data-parallax") || "") || 0.08));
        const center = r.top + r.height / 2 - (parallaxOffset.get(el) ?? 0);
        const offset = Math.max(-64, Math.min(64, (vh / 2 - center) * speed));
        parallaxOffset.set(el, offset);
        el.style.transform = `translateY(${offset.toFixed(1)}px)`;
      });
    };
    const queueParallax = () => { if (!parallaxRaf) parallaxRaf = requestAnimationFrame(applyParallax); };

    const scan = () => {
      settleFinal();
      enhanceCredentialsAndContact();
      enhanceDirection();
      enhanceBackend();
      queueDirection();
      watchContact();
      if (wordIO) {
        document.querySelectorAll<HTMLElement>("main h2, [data-words]").forEach((el) => {
          if (el.dataset.fxWordsDone) return;
          el.dataset.fxWordsDone = "1";
          /* Lane G single entry: a heading inside (or carrying)
             [data-reveal] already gets the 0.7s reveal — word-rise on
             top was the second of three stacked entrances. Pitch
             [data-words] outside reveals keep the word-rise. */
          if (el.closest("[data-reveal]")) return;
          if (splitWords(el) === 0) return;
          // Already past/on screen: leave fully readable, no replay.
          if (el.getBoundingClientRect().bottom < 0) return;
          wordIO.observe(el);
        });
      }
      parallaxEls = reduced ? [] : Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
      queueParallax();
    };
    scan();
    const mo = new MutationObserver((mutations) => {
      const added = mutations.some((mu) =>
        Array.from(mu.addedNodes).some((n) => n.nodeType === Node.ELEMENT_NODE));
      if (added) scan();
    });
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", queueParallax, { passive: true });
    window.addEventListener("resize", queueParallax, { passive: true });
    window.addEventListener("scroll", queueDirection, { passive: true });
    window.addEventListener("resize", queueDirection, { passive: true });
    return () => {
      mo.disconnect();
      backendObserver?.disconnect();
      returnTimers.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(dirRaf);
      window.removeEventListener("scroll", queueDirection);
      window.removeEventListener("resize", queueDirection);
      wordIO?.disconnect();
      contactIO?.disconnect();
      document.removeEventListener("click", onCopyClick);
      document.removeEventListener("keydown", onCopyKey);
      copyTimers.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(parallaxRaf);
      window.removeEventListener("scroll", queueParallax);
      window.removeEventListener("resize", queueParallax);
      parallaxEls.forEach((el) => { el.style.transform = ""; });
    };
  }, []);
  return <style>{FX_CSS}</style>;
}

const STACK: { label: string; logo: string; project?: string; projectName?: string }[] = [
  { label: "NEXT.JS", logo: "Next.js", project: "anvix", projectName: "ANVIX" },
  { label: "REACT", logo: "React", project: "skillgrid", projectName: "SkillGrid" },
  { label: "TYPESCRIPT", logo: "TypeScript", project: "skillgrid", projectName: "SkillGrid" },
  { label: "THREE.JS", logo: "Three.js" },
  { label: "GSAP", logo: "GSAP" },
  { label: "SUPABASE", logo: "Supabase", project: "anvix", projectName: "ANVIX" },
  { label: "POSTGRESQL", logo: "PostgreSQL", project: "anvix", projectName: "ANVIX" },
  { label: "PYTHON", logo: "Python", project: "visionswipe", projectName: "VisionSwipe AI" },
  { label: "TAILWIND", logo: "Tailwind CSS" },
  { label: "FIGMA", logo: "Figma" },
  { label: "VERCEL", logo: "Vercel", project: "anvix", projectName: "ANVIX" },
  { label: "GITHUB", logo: "GitHub", project: "skillgrid", projectName: "SkillGrid" },
  { label: "MEDIAPIPE", logo: "MediaPipe", project: "visionswipe", projectName: "VisionSwipe AI" },
];

/** Stack marquee — every logo is a real link: skills with a named
 *  project scroll to + flash that project card; the rest go to the
 *  projects section. Duplicate loop copy is aria-hidden / untabbable.
 *  Pauses on hover and keyboard focus; static under reduced motion. */
export function StackMarquee() {
  const goToProject = (e: React.MouseEvent, project?: string) => {
    if (!project) return; // plain #cards anchor
    const card = document.querySelector<HTMLElement>(`[data-project-card="${project}"]`);
    if (!card) return;
    e.preventDefault();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    card.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    card.classList.add("fx-card-flash");
    window.setTimeout(() => card.classList.remove("fx-card-flash"), 1800);
    window.setTimeout(() => card.focus({ preventScroll: true }), reduced ? 0 : 650);
  };
  const row = [...STACK, ...STACK];
  return (
    <div className="marquee relative overflow-hidden border-y hairline py-4" aria-label="Tech stack — select a skill to see the project">
      <div className="marquee-track flex w-max items-center gap-10 pr-10">
        {row.map((s, i) => {
          const dup = i >= STACK.length;
          return (
            <span key={i} aria-hidden={dup || undefined} className="flex items-center gap-10 whitespace-nowrap text-xs font-semibold tracking-[0.3em] text-silver-500">
              <a
                href="#cards"
                tabIndex={dup ? -1 : undefined}
                aria-label={s.projectName ? `${s.label} — see ${s.projectName} project` : `${s.label} — see all projects`}
                onClick={(e) => goToProject(e, s.project)}
                className="fx-marquee-link flex min-h-11 items-center gap-2.5 px-1"
              >
                <TechLogo name={s.logo} className="h-4 w-4 opacity-80" />{s.label}
              </a>
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#C6F135]/80" />
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** OBVIOUS 3D tilt for every [data-tilt3d] card — ALL 10 project cards
 *  (both modes) + pricing cards. Delegated listeners, so cards mounted
 *  later (mode switch, filter change) are covered automatically.
 *  Desktop: strong pointer tilt (rotateX/Y up to ~13-14deg) with spring
 *  follow/return, lime-tinted chrome shine tracking the pointer
 *  (--shine-tint: rgba(198,241,53,0.18) for the card shine gradient),
 *  dynamic shadow cast opposite the tilt, silver+lime border glow.
 *  Inner layers carry translateZ
 *  in markup, so screenshot/title/buttons visibly float at different
 *  depths. Mobile (coarse pointer): cards tilt on scroll as they pass
 *  viewport centre + press-depth on tap; tap-to-detail untouched.
 *  Reduced motion: fully disabled. */
export function TiltCards() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    type St = { rx: number; ry: number; trx: number; try_: number; sc: number; tsc: number; raf: number; vrx: number; vry: number; lastT: number };
    const states = new Map<HTMLElement, St>();
    const state = (el: HTMLElement): St => {
      let st = states.get(el);
      if (!st) { st = { rx: 0, ry: 0, trx: 0, try_: 0, sc: 1, tsc: 1, raf: 0, vrx: 0, vry: 0, lastT: 0 }; states.set(el, st); }
      return st;
    };
    const apply = (el: HTMLElement, st: St) => {
      const mag = Math.min(1, (Math.abs(st.rx) + Math.abs(st.ry)) / 22);
      el.style.transform =
        `perspective(750px) rotateX(${st.rx.toFixed(2)}deg) rotateY(${st.ry.toFixed(2)}deg) ` +
        `translateY(${(-9 * mag).toFixed(1)}px) scale(${st.sc.toFixed(3)})`;
      el.style.boxShadow =
        `${(-st.ry * 2.4).toFixed(1)}px ${(26 + Math.abs(st.rx) * 2.2).toFixed(1)}px 64px rgba(0,0,0,0.68), ` +
        `0 0 0 1px rgba(232,234,238,${(0.10 + mag * 0.3).toFixed(2)}), ` +
        `0 0 0 2px rgba(198,241,53,${(0.08 + mag * 0.42).toFixed(2)}), ` +
        `0 0 ${(36 * mag).toFixed(0)}px rgba(198,241,53,${(0.20 * mag).toFixed(2)})`;
      el.style.setProperty("--shine-opacity", mag.toFixed(2));
      el.style.setProperty("--shine-tint", "rgba(198,241,53,0.18)");
    };
    const kick = (el: HTMLElement) => {
      const st = state(el);
      if (st.raf) return;
      const step = (now: number) => {
        /* Spring tilt (stiffness 120, damping 17): follows the
           pointer with weight, settles with a whisper of overshoot,
           frame-rate independent. Scale stays a quick lerp. */
        const dt = Math.min((now - (st.lastT || now)) / 1000, 0.032) || 1 / 60;
        st.lastT = now;
        st.vrx += ((st.trx - st.rx) * 120 - st.vrx * 17) * dt;
        st.vry += ((st.try_ - st.ry) * 120 - st.vry * 17) * dt;
        st.rx += st.vrx * dt;
        st.ry += st.vry * dt;
        st.sc += (st.tsc - st.sc) * Math.min(1, dt * 14);
        apply(el, st);
        const settled =
          Math.abs(st.trx - st.rx) < 0.02 && Math.abs(st.try_ - st.ry) < 0.02 && Math.abs(st.tsc - st.sc) < 0.001 &&
          Math.abs(st.vrx) < 0.6 && Math.abs(st.vry) < 0.6;
        if (settled) {
          st.rx = st.trx; st.ry = st.try_; st.sc = st.tsc; st.vrx = 0; st.vry = 0; st.lastT = 0; apply(el, st); st.raf = 0;
          if (st.trx === 0 && st.try_ === 0 && st.tsc === 1) {
            el.style.transform = ""; el.style.boxShadow = ""; el.style.removeProperty("--shine-opacity"); el.style.removeProperty("--shine-tint");
          }
          return;
        }
        st.raf = requestAnimationFrame(step);
      };
      st.raf = requestAnimationFrame(step);
    };
    const cardOf = (t: EventTarget | null) =>
      t instanceof HTMLElement ? t.closest<HTMLElement>("[data-tilt3d]") : null;

    let hovered: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      if (!fine || e.pointerType !== "mouse") return;
      const el = cardOf(e.target);
      if (hovered && hovered !== el) { const st = state(hovered); st.trx = 0; st.try_ = 0; kick(hovered); }
      hovered = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      const st = state(el);
      st.trx = -y * 22; // up to ±11deg (calmer = premium)
      st.try_ = x * 24; // up to ±12deg
      el.style.setProperty("--shine-x", `${((x + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty("--shine-y", `${((y + 0.5) * 100).toFixed(1)}%`);
      kick(el);
    };
    const onOut = (e: PointerEvent) => {
      const el = cardOf(e.target);
      if (!el) return;
      if (e.relatedTarget instanceof Node && el.contains(e.relatedTarget)) return;
      const st = state(el); st.trx = 0; st.try_ = 0; kick(el);
      if (hovered === el) hovered = null;
    };
    // Tap press depth (touch): card sinks, then springs back. Click still fires.
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      const el = cardOf(e.target);
      if (!el) return;
      state(el).tsc = 0.962; kick(el);
    };
    const onUp = () => {
      states.forEach((st, el) => { if (st.tsc !== 1) { st.tsc = 1; kick(el); } });
    };
    // Mobile scroll tilt: card leans as it travels through the viewport.
    let scrollRaf = 0;
    const onScroll = () => {
      if (fine || scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        const vh = window.innerHeight;
        document.querySelectorAll<HTMLElement>("[data-tilt3d]").forEach((el, i) => {
          const r = el.getBoundingClientRect();
          if (r.bottom < -80 || r.top > vh + 80) return;
          const dist = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2)));
          const st = state(el);
          st.trx = dist * 11;
          st.try_ = (i % 2 === 0 ? -1 : 1) * (1 - Math.abs(dist)) * 4;
          el.style.setProperty("--shine-x", `${50 - dist * 30}%`);
          el.style.setProperty("--shine-y", `${50 + dist * 35}%`);
          kick(el);
        });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerout", onOut, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerout", onOut);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      states.forEach((st, el) => {
        cancelAnimationFrame(st.raf);
        el.style.transform = ""; el.style.boxShadow = "";
        el.style.removeProperty("--shine-opacity"); el.style.removeProperty("--shine-tint");
      });
    };
  }, []);
  return null;
}
