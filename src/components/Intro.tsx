"use client";

import { useEffect, useState } from "react";

/** Skippable intro. Content is already in the DOM underneath; this never blocks meaning. */
export default function Intro() {
  const [gone, setGone] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setGone(true);
      return;
    }
    const fade = window.setTimeout(() => setFading(true), 1150);
    const remove = window.setTimeout(() => setGone(true), 1600);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(remove);
    };
  }, []);

  if (gone) return null;
  return (
    <button
      type="button"
      aria-label="Skip intro"
      onClick={() => setGone(true)}
      className={`fixed inset-0 z-[60] flex cursor-pointer flex-col items-center justify-center bg-ink transition-opacity duration-500 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <svg width="180" height="180" viewBox="0 0 120 120" aria-hidden>
        <circle cx="60" cy="60" r="50" fill="none" stroke="#e8eaee" strokeWidth="1.5" className="intro-ring" />
      </svg>
      <span className="display mt-2 text-2xl font-semibold tracking-[0.3em]">SWAPNIL THITE</span>
      <span className="mt-8 text-[11px] font-semibold tracking-[0.25em] text-silver-500">SKIP →</span>
    </button>
  );
}
