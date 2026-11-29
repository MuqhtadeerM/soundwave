import { create } from "zustand";
import { persist } from "zustand/middleware";

export type LibraryView = "grid" | "list";
export type LibrarySort = "recent" | "alpha";

interface UiState {
  sidebarCollapsed: boolean;
  mobileDrawerOpen: boolean;
  queueOpen: boolean;
  libraryView: LibraryView;
  librarySort: LibrarySort;
  toggleSidebar: () => void;
  setMobileDrawer: (open: boolean) => void;
  toggleQueue: () => void;
  setQueueOpen: (open: boolean) => void;
  setLibraryView: (view: LibraryView) => void;
  setLibrarySort: (sort: LibrarySort) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      sidebarCollapsed: false,
      mobileDrawerOpen: false,
      queueOpen: false,
      libraryView: "grid",
      librarySort: "recent",
      toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),
      setMobileDrawer: (mobileDrawerOpen) => set({ mobileDrawerOpen }),
      toggleQueue: () => set({ queueOpen: !get().queueOpen }),
      setQueueOpen: (queueOpen) => set({ queueOpen }),
      setLibraryView: (libraryView) => set({ libraryView }),
      setLibrarySort: (librarySort) => set({ librarySort }),
    }),
    {
      name: "soundwave-ui",
      skipHydration: true,
      partialize: (s) => ({
        sidebarCollapsed: s.sidebarCollapsed,
        libraryView: s.libraryView,
        librarySort: s.librarySort,
      }),
    },
  ),
);
