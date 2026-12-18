import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AudienceMode = "recruiter" | "client";

interface PortfolioState {
  mode: AudienceMode;
  setMode: (mode: AudienceMode) => void;
  sceneReady: boolean;
  setSceneReady: (ready: boolean) => void;
}

/** Deep link: ?mode=recruiter | ?mode=client. Invalid values ignored.
 *  Read ONLY after mount (see hydrateMode) — never during the first
 *  render. */
function modeFromUrl(): AudienceMode | null {
  if (typeof window === "undefined") return null;
  const m = new URLSearchParams(window.location.search).get("mode");
  return m === "recruiter" || m === "client" ? m : null;
}

/** Genuinely shared state only. Fresh visitors land in CLIENT mode (the
 *  paying audience; pricing + WhatsApp first). A returning visitor's
 *  persisted choice is respected, and a ?mode= deep link overrides both.
 *  Per-frame values live in refs.
 *
 *  HYDRATION (Lane A bug): the first render is ALWAYS "client", on the
 *  server and on the client, so SSR HTML and the hydration render match
 *  exactly. Previously the URL/persisted mode was read synchronously at
 *  store creation, so a ?mode=recruiter load (the link actually sent to
 *  recruiters) hydrated recruiter markup over client SSR HTML — React
 *  threw a hydration error and regenerated the whole tree. Now
 *  `skipHydration` defers the persisted read and hydrateMode() applies
 *  URL > persisted > client in an effect right after mount, while the
 *  intro cover is still opaque — no visible swap, no mismatch.
 *
 *  Storage key bumped to `-v2` (version 2) for the client-first launch:
 *  a mode saved under the old `swapnil-portfolio-mode` key is simply
 *  never read again, so anyone previously saved as "recruiter" resets
 *  ONCE to the client default. */
export const usePortfolioStore = create<PortfolioState>()(
  persist(
    (set) => ({
      mode: "client",
      setMode: (mode) => set({ mode }),
      sceneReady: false,
      setSceneReady: (sceneReady) => set({ sceneReady }),
    }),
    {
      name: "swapnil-portfolio-mode-v2",
      version: 2,
      skipHydration: true,
      partialize: (s) => ({ mode: s.mode }) as PortfolioState,
      // URL wins over the stored choice; stored value only counts if
      // valid. Runs inside hydrateMode's rehydrate(), after mount.
      merge: (persisted, current) => {
        const stored = (persisted as Partial<PortfolioState> | undefined)?.mode;
        return {
          ...current,
          mode:
            modeFromUrl() ??
            (stored === "recruiter" || stored === "client" ? stored : current.mode),
        };
      },
    },
  ),
);

let modeHydrated = false;
/** Apply the real mode once, after mount: rehydrate the persisted
 *  choice (merge lets ?mode= override it), then re-apply a deep-link
 *  choice so it is persisted for later visits without the param.
 *  Called from the page effect; safe to call more than once. */
export function hydrateMode() {
  if (modeHydrated || typeof window === "undefined") return;
  modeHydrated = true;
  void usePortfolioStore.persist.rehydrate();
  const urlMode = modeFromUrl();
  if (urlMode) usePortfolioStore.setState({ mode: urlMode });
}

/** Mutable scroll/pointer shared with the 3D stage without React re-renders. */
export const stageState = {
  scrollProgress: 0,
  pointerX: 0,
  pointerY: 0,
};
