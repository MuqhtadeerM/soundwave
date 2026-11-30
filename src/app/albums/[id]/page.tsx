"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { TrackList } from "@/components/music/track-list";
import { Artwork } from "@/components/ui/artwork";
import { DetailHeader } from "@/components/ui/detail-header";
import { NotFoundState } from "@/components/ui/not-found-state";
import { PlayActions } from "@/components/ui/play-actions";
import { ToggleButton } from "@/components/ui/toggle-button";
import {
  getAlbumById,
  getArtistById,
  totalDuration,
  tracksByAlbum,
} from "@/data/catalog";
import { formatReleaseDate, formatTotal } from "@/lib/utils/format";
import { useLibraryStore } from "@/store/library-store";
import { toast } from "@/store/toast-store";

export default function AlbumPage() {
  const { id } = useParams<{ id: string }>();
  const saved = useLibraryStore((s) => s.albums.some((e) => e.id === id));
  const toggleAlbum = useLibraryStore((s) => s.toggleAlbum);

  const album = getAlbumById(id);
  if (!album)
    return (
      <NotFoundState
        title="Album not found"
        backHref="/"
        backLabel="Back home"
      />
    );

  const artist = getArtistById(album.artistId);
  const tracks = tracksByAlbum(album.id);

  return (
    <>
      <DetailHeader
        label={album.kind === "single" ? "Single" : "Album"}
        title={album.title}
        tintUrl={album.coverUrl}
        cover={
          <Artwork
            src={album.coverUrl}
            alt={`${album.title} cover`}
            className="size-full rounded-2xl shadow-2xl"
          />
        }
        meta={
          <>
            {artist ? (
              <Link
                href={`/artists/${artist.id}`}
                className="font-semibold text-fg hover:underline"
              >
                {artist.name}
              </Link>
            ) : null}
            {" · "}
            {formatReleaseDate(album.releaseDate)}
            {" · "}
            {tracks.length} {tracks.length === 1 ? "song" : "songs"}
            {" · "}
            about {formatTotal(totalDuration(tracks))}
          </>
        }
        actions={
          <>
            <PlayActions tracks={tracks} />
            <ToggleButton
              pressed={saved}
              onClick={() =>
                toast(
                  toggleAlbum(album.id)
                    ? "Album saved to your library"
                    : "Album removed from your library",
                )
              }
              offLabel="Save album"
              onLabel="Saved"
            />
          </>
        }
      />
      <TrackList tracks={tracks} />
    </>
  );
}
