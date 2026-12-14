import { create } from "zustand";

export type AudienceMode = "recruiter" | "client";

interface PortfolioState {
  mode: AudienceMode;
  setMode: (mode: AudienceMode) => void;
  sceneReady: boolean;
  setSceneReady: (ready: boolean) => void;
}

/** Genuinely shared state only. Per-frame values (scroll, pointer) live in refs. */
export const usePortfolioStore = create<PortfolioState>((set) => ({
  mode: "recruiter",
  setMode: (mode) => set({ mode }),
  sceneReady: false,
  setSceneReady: (sceneReady) => set({ sceneReady }),
}));

/** Mutable scroll/pointer shared with the 3D stage without React re-renders. */
export const stageState = {
  scrollProgress: 0,
  pointerX: 0,
  pointerY: 0,
};
