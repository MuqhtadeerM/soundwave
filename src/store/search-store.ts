import { create } from "zustand";
import { persist } from "zustand/middleware";

const MAX_RECENT = 8;

interface SearchState {
  recent: string[]; // newest first
  addRecent: (term: string) => void;
  removeRecent: (term: string) => void;
  clearRecent: () => void;
}

export const useSearchStore = create<SearchState>()(
  persist(
    (set) => ({
      recent: [],
      addRecent: (term) => {
        const clean = term.trim();
        if (clean.length < 2) return;
        set((s) => ({
          recent: [
            clean,
            ...s.recent.filter((t) => t.toLowerCase() !== clean.toLowerCase()),
          ].slice(0, MAX_RECENT),
        }));
      },
      removeRecent: (term) =>
        set((s) => ({ recent: s.recent.filter((t) => t !== term) })),
      clearRecent: () => set({ recent: [] }),
    }),
    {
      name: "soundwave-search",
      skipHydration: true,
      partialize: (s) => ({ recent: s.recent }),
      merge: (persisted, current) => {
        const raw: unknown = (persisted as { recent?: unknown } | undefined)
          ?.recent;
        const recent = Array.isArray(raw)
          ? raw.filter((t): t is string => typeof t === "string")
          : [];
        return { ...current, recent: recent.slice(0, MAX_RECENT) };
      },
    },
  ),
);
