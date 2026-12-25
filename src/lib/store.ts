"use client";

import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { useStore } from "zustand";
import { createStore, type StoreApi } from "zustand/vanilla";
import { persist } from "zustand/middleware";

export type AudienceMode = "recruiter" | "client";

interface PortfolioState {
  mode: AudienceMode;
  setMode: (mode: AudienceMode) => void;
  sceneReady: boolean;
  setSceneReady: (ready: boolean) => void;
}

/** Deep link: ?mode=recruiter | ?mode=client. Invalid values ignored.
 *  Read ONLY after mount (see provider effect) — never during the
 *  first render, so root SSR (client) and hydration always match. */
function modeFromUrl(): AudienceMode | null {
  if (typeof window === "undefined") return null;
  const m = new URLSearchParams(window.location.search).get("mode");
  return m === "recruiter" || m === "client" ? m : null;
}

/** /recruiter is a real route (src/app/recruiter/page.tsx). The route
 *  is authoritative: it forces recruiter mode over ?mode= and the
 *  persisted choice, so a shared /recruiter link can never land a
 *  recruiter in the client (pricing) experience. */
function modeFromPathname(pathname: string | null): AudienceMode | null {
  return pathname === "/recruiter" || pathname === "/recruiter/" ? "recruiter" : null;
}

/** Forced mode for this load: /recruiter route wins, then ?mode=. */
function forcedMode(): AudienceMode | null {
  if (typeof window === "undefined") return null;
  return modeFromPathname(window.location.pathname) ?? modeFromUrl();
}

type PortfolioStore = StoreApi<PortfolioState> & {
  persist: {
    rehydrate: () => Promise<void> | void;
  };
};

/**
 * One store instance per request / page load, created by
 * PortfolioProvider with the ROUTE's initial mode.
 *
 * SSR (2026-12-24 fix): the old module-level store always started in
 * client mode, so /recruiter server HTML carried client pricing copy
 * (₹ in the no-JS/crawler text) and only swapped to recruiter after
 * hydration. Now the provider reads usePathname() — available during
 * SSR and identical on hydration — and seeds the store with recruiter
 * mode for /recruiter, client everywhere else. Every consumer (Nav,
 * heroes, ring, sections, chatbot) therefore server-renders the
 * correct audience, and hydration matches exactly.
 *
 * Root "/" still server-renders client (fresh-visitor default); a
 * ?mode= deep link or persisted choice is applied in the provider's
 * layout effect right after mount, while the intro cover is opaque.
 *
 * Storage key `-v2` (version 2) from the client-first launch: a mode
 * saved under the old `swapnil-portfolio-mode` key is never read.
 */
function createPortfolioStore(initialMode: AudienceMode): PortfolioStore {
  return createStore<PortfolioState>()(
    persist(
      (set) => ({
        mode: initialMode,
        setMode: (mode) => set({ mode }),
        sceneReady: false,
        setSceneReady: (sceneReady) => set({ sceneReady }),
      }),
      {
        name: "swapnil-portfolio-mode-v2",
        version: 2,
        skipHydration: true,
        partialize: (s) => ({ mode: s.mode }) as PortfolioState,
        // /recruiter route, then ?mode=, win over the stored choice;
        // stored value only counts if valid. Runs on rehydrate, after
        // mount.
        merge: (persisted, current) => {
          const stored = (persisted as Partial<PortfolioState> | undefined)?.mode;
          return {
            ...current,
            mode:
              forcedMode() ??
              (stored === "recruiter" || stored === "client" ? stored : current.mode),
          };
        },
      },
    ),
  ) as PortfolioStore;
}

const PortfolioStoreContext = createContext<PortfolioStore | null>(null);

/* Layout effect on the client: mode swap lands before first paint
   (no client-hero flash for reduced-motion users, whose intro cover
   is hidden). useEffect on the server avoids the SSR warning. */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [store] = useState(() =>
    createPortfolioStore(modeFromPathname(pathname) ?? "client"),
  );
  const hydrated = useRef(false);

  useIsoLayoutEffect(() => {
    const forced = forcedMode();
    if (!hydrated.current) {
      hydrated.current = true;
      void store.persist.rehydrate();
      if (forced) store.setState({ mode: forced });
      return;
    }
    /* Soft navigation (e.g. "/" -> "/recruiter" without a reload):
       a forced mode for the new route/URL still applies. A manual
       Nav toggle does not change the pathname, so toggling to client
       while on /recruiter sticks until the next load/navigation. */
    if (forced && store.getState().mode !== forced) {
      store.setState({ mode: forced });
    }
  }, [pathname, store]);

  return createElement(PortfolioStoreContext.Provider, { value: store }, children);
}

function usePortfolioStoreApi(): PortfolioStore {
  const store = useContext(PortfolioStoreContext);
  if (!store) throw new Error("usePortfolioStore must be used inside <PortfolioProvider>");
  return store;
}

/** Selector hook, same call shape as the old module-level store. */
export function usePortfolioStore<T>(selector: (s: PortfolioState) => T): T {
  return useStore(usePortfolioStoreApi(), selector);
}

/** Imperative access for render loops (Stage useFrame). */
export function usePortfolioStoreHandle(): PortfolioStore {
  return usePortfolioStoreApi();
}

/** Mutable scroll/pointer shared with the 3D stage without React re-renders. */
export const stageState = {
  scrollProgress: 0,
  pointerX: 0,
  pointerY: 0,
  /** Entry 3D: -1 inactive, 0..1 progress through the entry sequence.
      Intro publishes it, Stage renders the awakening sculpture from it.
      Repeat micro-entry never sets it (no heavy 3D). */
  entryT: -1,
};
