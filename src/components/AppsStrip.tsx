"use client";

import { useRef, useState } from "react";
import { Check } from "lucide-react";

/**
 * Screenshot + feature swipe strip for /apps/<slug>. Snap scrolling
 * with progress dots that track the visible panel (job: show there
 * is more to swipe, and where you are). Small client island only —
 * the rest of /apps stays server-rendered and light.
 */
export function AppsStrip({
  image,
  alt,
  features,
}: {
  image: string;
  alt: string;
  features: string[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const panels = 1 + Math.min(features.length, 3);

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) return;
    setActive(Math.round((el.scrollLeft / max) * (panels - 1)));
  };

  const go = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({
      left: panels > 1 ? (max / (panels - 1)) * i : 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  return (
    <div>
      <div
        ref={ref}
        onScroll={onScroll}
        className="-mx-4 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
        aria-label="Screenshots and highlights"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={alt}
          loading="eager"
          className="aspect-[16/10] w-[86%] shrink-0 snap-start rounded-3xl border border-white/10 object-cover object-top sm:w-[70%]"
        />
        {features.slice(0, 3).map((f) => (
          <div
            key={f}
            className="flex aspect-[16/10] w-[62%] shrink-0 snap-start flex-col justify-end rounded-3xl border border-white/10 bg-[#141613] p-4 sm:w-[44%]"
          >
            <Check size={20} aria-hidden className="mb-2 text-[#C6F135]" />
            <p className="text-sm leading-relaxed text-zinc-200">{f}</p>
          </div>
        ))}
      </div>
      <div className="mt-1 flex items-center justify-center gap-1.5" aria-hidden>
        {Array.from({ length: panels }).map((_, i) => (
          <button
            key={i}
            type="button"
            tabIndex={-1}
            onClick={() => go(i)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === active ? "w-6 bg-[#C6F135]" : "w-1.5 bg-white/25"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
