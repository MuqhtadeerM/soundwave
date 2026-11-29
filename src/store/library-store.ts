import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface SavedEntry {
  id: string;
  addedAt: number;
}

export interface HistoryEntry {
  trackId: string;
  playedAt: number;
}

interface LibraryState {
  liked: SavedEntry[]; // newest first
  artists: SavedEntry[];
  albums: SavedEntry[];
  podcasts: SavedEntry[];
  history: HistoryEntry[]; // newest first, capped
}

interface LibraryActions {
  toggleLike: (trackId: string) => boolean; // returns the new state (true = now liked)
  toggleArtist: (artistId: string) => boolean;
  toggleAlbum: (albumId: string) => boolean;
  togglePodcast: (podcastId: string) => boolean;
  recordPlay: (trackId: string) => void;
  clearHistory: () => void;
}

type LibraryStore = LibraryState & LibraryActions;

const HISTORY_LIMIT = 100;

function toggleIn(
  list: readonly SavedEntry[],
  id: string,
): { list: SavedEntry[]; added: boolean } {
  if (list.some((e) => e.id === id))
    return { list: list.filter((e) => e.id !== id), added: false };
  return { list: [{ id, addedAt: Date.now() }, ...list], added: true };
}

function isSavedEntry(v: unknown): v is SavedEntry {
  if (typeof v !== "object" || v === null) return false;
  const r = v as Record<string, unknown>;
  return typeof r.id === "string" && typeof r.addedAt === "number";
}

function isHistoryEntry(v: unknown): v is HistoryEntry {
  if (typeof v !== "object" || v === null) return false;
  const r = v as Record<string, unknown>;
  return typeof r.trackId === "string" && typeof r.playedAt === "number";
}

function clean<T>(raw: unknown, guard: (v: unknown) => v is T): T[] {
  return Array.isArray(raw) ? raw.filter(guard) : [];
}

export const useLibraryStore = create<LibraryStore>()(
  persist(
    (set, get) => ({
      liked: [],
      artists: [],
      albums: [],
      podcasts: [],
      history: [],

      toggleLike: (id) => {
        const { list, added } = toggleIn(get().liked, id);
        set({ liked: list });
        return added;
      },
      toggleArtist: (id) => {
        const { list, added } = toggleIn(get().artists, id);
        set({ artists: list });
        return added;
      },
      toggleAlbum: (id) => {
        const { list, added } = toggleIn(get().albums, id);
        set({ albums: list });
        return added;
      },
      togglePodcast: (id) => {
        const { list, added } = toggleIn(get().podcasts, id);
        set({ podcasts: list });
        return added;
      },

      recordPlay: (trackId) =>
        set((s) => ({
          history: [{ trackId, playedAt: Date.now() }, ...s.history].slice(
            0,
            HISTORY_LIMIT,
          ),
        })),
      clearHistory: () => set({ history: [] }),
    }),
    {
      name: "soundwave-library",
      skipHydration: true,
      partialize: (s) => ({
        liked: s.liked,
        artists: s.artists,
        albums: s.albums,
        podcasts: s.podcasts,
        history: s.history,
      }),
      merge: (persisted, current) => {
        const p = persisted as
          | Partial<Record<keyof LibraryState, unknown>>
          | undefined;
        if (!p) return current;
        return {
          ...current,
          liked: clean(p.liked, isSavedEntry),
          artists: clean(p.artists, isSavedEntry),
          albums: clean(p.albums, isSavedEntry),
          podcasts: clean(p.podcasts, isSavedEntry),
          history: clean(p.history, isHistoryEntry),
        };
      },
    },
  ),
);
