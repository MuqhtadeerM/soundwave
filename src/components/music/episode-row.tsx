"use client";

import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { formatReleaseDate, formatTotal } from "@/lib/utils/format";
import { usePlayerStore } from "@/store/player-store";
import type { Episode, Track } from "@/types/music";
import { LikeButton } from "./like-button";
import { TrackMenu } from "./track-menu";

interface EpisodeRowProps {
  episode: Episode;
  context: readonly Track[];
  index: number;
}

export function EpisodeRow({ episode, context, index }: EpisodeRowProps) {
  const currentId = usePlayerStore(
    (s) => s.queue[s.currentIndex]?.track.id ?? null,
  );
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playQueue = usePlayerStore((s) => s.playQueue);
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  const active = episode.id === currentId;
  const playingNow = active && isPlaying;

  return (
    <div className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-surface-2">
      <button
        type="button"
        onClick={() => (active ? togglePlay() : playQueue(context, index))}
        aria-label={`${playingNow ? "Pause" : "Play"} episode ${episode.title}`}
        className="mt-0.5 grid size-11 shrink-0 place-items-center rounded-full bg-accent text-white transition-transform hover:scale-105 active:scale-95"
      >
        {playingNow ? (
          <Pause className="size-5 fill-current" aria-hidden />
        ) : (
          <Play className="size-5 translate-x-px fill-current" aria-hidden />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <p className={cn("font-semibold", active && "text-accent")}>
          {episode.title}
        </p>
        <p className="text-xs text-muted">
          {formatReleaseDate(episode.publishedAt)} ·{" "}
          {formatTotal(episode.duration)}
        </p>
        <p className="mt-1 line-clamp-2 text-sm text-muted">
          {episode.description}
        </p>
      </div>
      <div className="flex shrink-0 items-center">
        <LikeButton track={episode} />
        <TrackMenu track={episode} />
      </div>
    </div>
  );
}
