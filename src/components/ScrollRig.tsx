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
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      stageState.scrollProgress = max > 0 ? window.scrollY / max : 0;
      const bar = document.getElementById("scroll-progress");
      if (bar) bar.style.transform = `scaleX(${stageState.scrollProgress})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 44 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 86%" },
        },
      );
    });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return null;
}
