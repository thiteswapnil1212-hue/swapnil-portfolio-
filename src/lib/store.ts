import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AudienceMode = "recruiter" | "client";

interface PortfolioState {
  mode: AudienceMode;
  setMode: (mode: AudienceMode) => void;
  sceneReady: boolean;
  setSceneReady: (ready: boolean) => void;
}

/** Genuinely shared state only. Mode persists so a returning visitor
 *  lands in the experience they chose. Per-frame values live in refs. */
export const usePortfolioStore = create<PortfolioState>()(
  persist(
    (set) => ({
      mode: "recruiter",
      setMode: (mode) => set({ mode }),
      sceneReady: false,
      setSceneReady: (sceneReady) => set({ sceneReady }),
    }),
    {
      name: "swapnil-portfolio-mode",
      partialize: (s) => ({ mode: s.mode }) as PortfolioState,
    },
  ),
);

/** Mutable scroll/pointer shared with the 3D stage without React re-renders. */
export const stageState = {
  scrollProgress: 0,
  pointerX: 0,
  pointerY: 0,
};
