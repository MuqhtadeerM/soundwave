import { create } from "zustand";

interface AudioFxState {
  corsBlocked: boolean; // true when the audio host rejected CORS loading, so no visualizer
  setCorsBlocked: (blocked: boolean) => void;
}

export const useAudioFxStore = create<AudioFxState>()((set) => ({
  corsBlocked: false,
  setCorsBlocked: (corsBlocked) => set({ corsBlocked }),
}));
