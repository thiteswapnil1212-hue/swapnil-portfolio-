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
      className={`group fixed inset-0 z-[60] flex cursor-pointer flex-col items-center justify-center bg-[#0B0C0A] transition-opacity duration-500 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <svg width="180" height="180" viewBox="0 0 120 120" aria-hidden>
        <circle cx="60" cy="60" r="50" fill="none" stroke="#e8eaee" strokeOpacity="0.35" strokeWidth="1.5" className="intro-ring" />
        <circle
          cx="60" cy="60" r="50" fill="none" stroke="#C6F135" strokeWidth="3" strokeLinecap="round"
          className="intro-ring"
          style={{ strokeDasharray: "84 230", transform: "rotate(-90deg)", transformOrigin: "60px 60px" }}
        />
      </svg>
      <span className="display mt-2 text-2xl font-semibold tracking-[0.3em]">SWAPNIL THITE<span aria-hidden className="text-[#C6F135]">.</span></span>
      <span className="link-underline mt-8 pb-1 text-[11px] font-semibold tracking-[0.25em] text-[#C6F135] transition group-hover:text-[#D8FF5C]">SKIP →</span>
    </button>
  );
}
