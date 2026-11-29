"use client";

import { Play, Shuffle } from "lucide-react";
import { usePlayerStore } from "@/store/player-store";
import type { Track } from "@/types/music";

interface PlayActionsProps {
  tracks: readonly Track[];
  showShuffle?: boolean;
}

export function PlayActions({ tracks, showShuffle = true }: PlayActionsProps) {
  const playQueue = usePlayerStore((s) => s.playQueue);
  const playShuffled = usePlayerStore((s) => s.playShuffled);
  const empty = tracks.length === 0;

  return (
    <>
      <button
        type="button"
        onClick={() => playQueue(tracks, 0)}
        disabled={empty}
        className="flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-white transition-transform hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100"
      >
        <Play className="size-5 fill-current" aria-hidden />
        Play
      </button>
      {showShuffle ? (
        <button
          type="button"
          onClick={() => playShuffled(tracks)}
          disabled={empty}
          className="flex items-center gap-2 rounded-full border border-border px-5 py-3 font-semibold transition-colors hover:bg-surface-2 disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <Shuffle className="size-5" aria-hidden />
          Shuffle
        </button>
      ) : null}
    </>
  );
}
