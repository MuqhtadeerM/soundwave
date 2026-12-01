import type { ReactNode } from "react";
import { ExpandedPlayer } from "@/components/player/expanded-player";
import { PlayerBar } from "@/components/player/player-bar";
import { ShortcutsDialog } from "@/components/player/shortcuts-dialog";
import { QueuePanel } from "@/components/queue/queue-panel";
import { Toaster } from "@/components/ui/toaster";
import { MobileNav } from "./mobile-nav";
import { Sidebar } from "./sidebar";
import { TrackDndProvider } from "./track-dnd-provider";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <TrackDndProvider>
      <div className="flex h-dvh flex-col overflow-hidden">
        <div className="flex min-h-0 flex-1">
          <Sidebar />
          <main
            id="main-content"
            tabIndex={-1}
            className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-6 pt-6 focus:outline-none md:px-8 md:pb-8"
          >
            {children}
          </main>
          <QueuePanel />
        </div>
        <PlayerBar />
        <MobileNav />
      </div>
      <ExpandedPlayer />
      <ShortcutsDialog />
      <Toaster />
    </TrackDndProvider>
  );
}
