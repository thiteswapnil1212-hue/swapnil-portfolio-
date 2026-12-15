"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { stageState } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** One scroll authority: GSAP ticker drives Lenis; ScrollTrigger reads Lenis. */
export default function ScrollRig() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  useGSAP(() => {
    const bar = document.getElementById("scroll-progress");
    if (bar) {
      bar.style.background = "linear-gradient(90deg, #C6F135, #D8FF5C)";
      bar.style.boxShadow = "0 0 12px rgba(198,241,53,0.45)";
    }
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      stageState.scrollProgress = max > 0 ? window.scrollY / max : 0;
      if (bar) bar.style.transform = `scaleX(${stageState.scrollProgress})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Reduced motion: no reveal animation — content is visible by
    // default in markup, so simply never hide it.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      // Stagger siblings sharing a parent so groups cascade visibly.
      const siblingIndex = new Map<HTMLElement, number>();
      const perParent = new Map<Element, number>();
      reveals.forEach((el) => {
        const parent = el.parentElement ?? document.body;
        const i = perParent.get(parent) ?? 0;
        siblingIndex.set(el, i);
        perParent.set(parent, i + 1);
      });
      reveals.forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 64, scale: 0.985, filter: "blur(8px)" },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            filter: "blur(0px)",
            duration: 1.15,
            delay: Math.min((siblingIndex.get(el) ?? 0) * 0.09, 0.36),
            ease: "power4.out",
            clearProps: "filter,scale",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          },
        );
      });
    }
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return null;
}
