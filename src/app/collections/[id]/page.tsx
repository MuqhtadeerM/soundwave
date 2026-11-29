"use client";

import { useParams, useRouter } from "next/navigation";
import { TrackList } from "@/components/music/track-list";
import { Artwork } from "@/components/ui/artwork";
import { DetailHeader } from "@/components/ui/detail-header";
import { NotFoundState } from "@/components/ui/not-found-state";
import { PlayActions } from "@/components/ui/play-actions";
import {
  collectionTracks,
  getCollectionById,
  totalDuration,
} from "@/data/catalog";
import { formatTotal } from "@/lib/utils/format";
import { usePlaylistStore } from "@/store/playlist-store";
import { toast } from "@/store/toast-store";

export default function CollectionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const createPlaylist = usePlaylistStore((s) => s.createPlaylist);
  const addTrack = usePlaylistStore((s) => s.addTrack);

  const collection = getCollectionById(id);
  if (!collection)
    return (
      <NotFoundState
        title="Playlist not found"
        backHref="/"
        backLabel="Back home"
      />
    );

  const tracks = collectionTracks(collection);

  const saveCopy = (): void => {
    const playlistId = createPlaylist(collection.title);
    for (const t of tracks) addTrack(playlistId, t.id);
    toast(`Saved “${collection.title}” to your playlists`);
    router.push(`/playlists/${playlistId}`);
  };

  return (
    <>
      <DetailHeader
        label="Playlist"
        title={collection.title}
        cover={
          <Artwork
            src={collection.coverUrl}
            alt=""
            className="size-full rounded-2xl shadow-2xl"
          />
        }
        meta={`${collection.description} · ${tracks.length} songs · about ${formatTotal(totalDuration(tracks))}`}
        actions={
          <>
            <PlayActions tracks={tracks} />
            <button
              type="button"
              onClick={saveCopy}
              className="rounded-full border border-border px-5 py-3 text-sm font-semibold transition-colors hover:bg-surface-2"
            >
              Save as my playlist
            </button>
          </>
        }
      />
      <TrackList tracks={tracks} />
    </>
  );
}
