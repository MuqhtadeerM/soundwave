"use client";

import { useMemo } from "react";
import { Heart } from "lucide-react";
import { TrackList } from "@/components/music/track-list";
import { DetailHeader } from "@/components/ui/detail-header";
import { EmptyState } from "@/components/ui/empty-state";
import { PlayActions } from "@/components/ui/play-actions";
import { Skeleton } from "@/components/ui/skeleton";
import { getTrackById } from "@/data/tracks";
import { useHydrationStore } from "@/store/hydration-store";
import { useLibraryStore } from "@/store/library-store";
import type { Track } from "@/types/music";

export default function LikedPage() {
  const hydrated = useHydrationStore((s) => s.hydrated);
  const liked = useLibraryStore((s) => s.liked);

  const tracks = useMemo<Track[]>(
    () =>
      liked.flatMap((e) => {
        const t = getTrackById(e.id);
        return t ? [t] : [];
      }),
    [liked],
  );

  if (!hydrated) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-12 w-1/2" />
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  return (
    <>
      <DetailHeader
        label="Playlist"
        title="Liked Songs"
        cover={
          <div className="grid size-full place-items-center rounded-2xl bg-gradient-to-br from-accent to-surface-2 shadow-2xl">
            <Heart className="size-1/3 fill-white text-white" aria-hidden />
          </div>
        }
        meta={`${tracks.length} ${tracks.length === 1 ? "song" : "songs"}`}
        actions={<PlayActions tracks={tracks} />}
      />
      {tracks.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Songs you like will appear here"
          description="Tap the heart on any track to save it to Liked Songs."
        />
      ) : (
        <TrackList tracks={tracks} />
      )}
    </>
  );
}
