import type { StateStorage } from "zustand/middleware";

const lastWritten = new Map<string, string>();

/**
 * localStorage that skips writes when nothing changed, and keeps working if storage is full or blocked.
 * zustand's persist writes after EVERY state change, including the playback clock (~4x per second).
 */
export const dedupedStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    if (lastWritten.get(name) === value) return;
    try {
      localStorage.setItem(name, value);
      lastWritten.set(name, value);
    } catch {
      // quota exceeded or storage blocked: keep running in memory
    }
  },
  removeItem: (name) => {
    lastWritten.delete(name);
    try {
      localStorage.removeItem(name);
    } catch {
      // ignore
    }
  },
};
