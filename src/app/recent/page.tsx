"use client";

import { useMemo } from "react";
import { History } from "lucide-react";
import { AlbumCard } from "@/components/music/cards";
import { Shelf } from "@/components/music/shelf";
import { TrackList } from "@/components/music/track-list";
import { DetailHeader } from "@/components/ui/detail-header";
import { EmptyState } from "@/components/ui/empty-state";
import { PlayActions } from "@/components/ui/play-actions";
import { Skeleton } from "@/components/ui/skeleton";
import { getAlbumById } from "@/data/catalog";
import { recentTracks } from "@/lib/recommendations";
import { useHydrationStore } from "@/store/hydration-store";
import { useLibraryStore } from "@/store/library-store";
import { toast } from "@/store/toast-store";
import type { Album } from "@/types/music";

export default function RecentPage() {
  const hydrated = useHydrationStore((s) => s.hydrated);
  const history = useLibraryStore((s) => s.history);
  const clearHistory = useLibraryStore((s) => s.clearHistory);

  const tracks = useMemo(() => recentTracks(history, 50), [history]);
  const albums = useMemo<Album[]>(() => {
    const seen = new Set<string>();
    const out: Album[] = [];
    for (const t of tracks) {
      if (t.kind === "episode" || seen.has(t.albumId)) continue;
      seen.add(t.albumId);
      const album = getAlbumById(t.albumId);
      if (album) out.push(album);
    }
    return out.slice(0, 10);
  }, [tracks]);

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
        label="History"
        title="Recently Played"
        cover={
          <div className="grid size-full place-items-center rounded-2xl bg-gradient-to-br from-accent/80 to-surface-2 shadow-2xl">
            <History className="size-1/3 text-white" aria-hidden />
          </div>
        }
        meta={`${tracks.length} ${tracks.length === 1 ? "track" : "tracks"}`}
        actions={
          <>
            <PlayActions tracks={tracks} />
            {tracks.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  clearHistory();
                  toast("History cleared");
                }}
                className="rounded-full px-4 py-3 text-sm font-semibold text-muted transition-colors hover:text-fg"
              >
                Clear history
              </button>
            ) : null}
          </>
        }
      />

      {tracks.length === 0 ? (
        <EmptyState
          icon={History}
          title="Nothing played yet"
          description="Tracks and albums you listen to will show up here, newest first."
        />
      ) : (
        <>
          {albums.length > 0 ? (
            <Shelf title="Albums">
              {albums.map((a) => (
                <AlbumCard key={a.id} album={a} />
              ))}
            </Shelf>
          ) : null}
          <h2 className="mb-3 text-xl font-bold tracking-tight md:text-2xl">
            Tracks
          </h2>
          <TrackList tracks={tracks} />
        </>
      )}
    </>
  );
}
