import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AudienceMode = "recruiter" | "client";

interface PortfolioState {
  mode: AudienceMode;
  setMode: (mode: AudienceMode) => void;
  sceneReady: boolean;
  setSceneReady: (ready: boolean) => void;
}

/** Deep link: ?mode=recruiter | ?mode=client. Read synchronously at store
 *  creation (client only) so the first client render already has the right
 *  mode — no effect-after-paint swap. Invalid values are ignored. */
function modeFromUrl(): AudienceMode | null {
  if (typeof window === "undefined") return null;
  const m = new URLSearchParams(window.location.search).get("mode");
  return m === "recruiter" || m === "client" ? m : null;
}

const urlMode = modeFromUrl();

/** Genuinely shared state only. Fresh visitors land in CLIENT mode (the
 *  paying audience; pricing + WhatsApp first). A returning visitor's
 *  persisted choice is respected, and a ?mode= deep link overrides both.
 *  Per-frame values live in refs.
 *
 *  Storage key bumped to `-v2` (version 2) for the client-first launch:
 *  a mode saved under the old `swapnil-portfolio-mode` key is simply
 *  never read again, so anyone previously saved as "recruiter" resets
 *  ONCE to the client default. From then on the toggle (and any ?mode=
 *  deep link, via the microtask below) persists under the v2 key and is
 *  respected on later visits exactly as before. */
export const usePortfolioStore = create<PortfolioState>()(
  persist(
    (set) => ({
      mode: urlMode ?? "client",
      setMode: (mode) => set({ mode }),
      sceneReady: false,
      setSceneReady: (sceneReady) => set({ sceneReady }),
    }),
    {
      name: "swapnil-portfolio-mode-v2",
      version: 2,
      partialize: (s) => ({ mode: s.mode }) as PortfolioState,
      // Persist rehydration would otherwise overwrite the URL choice with
      // the stored one. URL wins; stored value only counts if valid.
      merge: (persisted, current) => {
        const stored = (persisted as Partial<PortfolioState> | undefined)?.mode;
        return {
          ...current,
          mode: urlMode ?? (stored === "recruiter" || stored === "client" ? stored : current.mode),
        };
      },
    },
  ),
);

// Make a deep-link choice sticky: re-applying it after creation triggers
// the persist write, so a later visit without the param keeps that mode.
// (Microtask, not onRehydrateStorage — the store const is still in its TDZ
// while persist hydrates synchronously during create().)
if (urlMode) {
  queueMicrotask(() => usePortfolioStore.setState({ mode: urlMode }));
}

/** Mutable scroll/pointer shared with the 3D stage without React re-renders. */
export const stageState = {
  scrollProgress: 0,
  pointerX: 0,
  pointerY: 0,
};
