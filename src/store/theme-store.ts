import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Theme = "dark" | "light";

interface ThemeState {
  theme: Theme;
  dynamicColors: boolean; // accent follows the current artwork
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  toggleDynamicColors: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: "dark",
      dynamicColors: true,
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set({ theme: get().theme === "dark" ? "light" : "dark" }),
      toggleDynamicColors: () => set({ dynamicColors: !get().dynamicColors }),
    }),
    { name: "soundwave-theme", skipHydration: true },
  ),
);
