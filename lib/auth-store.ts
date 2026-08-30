"use client";

import { create } from "zustand";
import {
  persist,
  createJSONStorage,
  type StateStorage,
} from "zustand/middleware";
import type { AdminUser } from "@/types";

function createMemoryStorage(): StateStorage {
  const entries = new Map<string, string>();
  return {
    getItem: (name) => entries.get(name) ?? null,
    setItem: (name, value) => {
      entries.set(name, value);
    },
    removeItem: (name) => {
      entries.delete(name);
    },
  };
}

/**
 * Safari with "Block All Cookies" and several in-app WebViews throw on any
 * localStorage access. When persist can't reach its storage it skips hydration
 * entirely, so `hydrated` would never flip and every guarded route would sit on
 * a spinner with no way in. Memory keeps the admin usable for the current tab —
 * the session just won't survive a reload.
 */
function resolveBrowserStorage(): StateStorage {
  const probeKey = "unap-auth-probe";
  try {
    window.localStorage.setItem(probeKey, probeKey);
    window.localStorage.removeItem(probeKey);
    return window.localStorage;
  } catch {
    return createMemoryStorage();
  }
}

// Server renders have nothing to rehydrate from, and a module-level store is
// shared across requests there, so persistence stays browser-only.
const authStorage =
  typeof window === "undefined"
    ? undefined
    : createJSONStorage(resolveBrowserStorage);

// The admin JWT itself lives only in an httpOnly session cookie managed by
// the BFF routes (see lib/api/session.ts) — this store only ever holds the
// non-sensitive user profile, so reload/rehydrate can't leak or lose a token.
type AuthState = {
  currentUser: AdminUser | null;
  hydrated: boolean;
  setUser: (user: AdminUser | null) => void;
  setHydrated: (v: boolean) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUser: null,
      hydrated: false,

      setUser: (user) => set({ currentUser: user }),

      setHydrated: (v) => set({ hydrated: v }),

      logout: () => set({ currentUser: null }),
    }),
    {
      name: "unap-auth",
      storage: authStorage,
      partialize: (s) => ({ currentUser: s.currentUser }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
