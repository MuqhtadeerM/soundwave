"use client";

import { useParams } from "next/navigation";
import { AlbumCard, ArtistCard } from "@/components/music/cards";
import { Shelf } from "@/components/music/shelf";
import { TrackList } from "@/components/music/track-list";
import { Artwork } from "@/components/ui/artwork";
import { NotFoundState } from "@/components/ui/not-found-state";
import { PlayActions } from "@/components/ui/play-actions";
import { ToggleButton } from "@/components/ui/toggle-button";
import { albumsByArtist, getArtistById, tracksByArtist } from "@/data/catalog";
import { formatCount } from "@/lib/utils/format";
import { useLibraryStore } from "@/store/library-store";
import { toast } from "@/store/toast-store";
import type { Artist } from "@/types/music";

export default function ArtistPage() {
  const { id } = useParams<{ id: string }>();
  const following = useLibraryStore((s) => s.artists.some((e) => e.id === id));
  const toggleArtist = useLibraryStore((s) => s.toggleArtist);

  const artist = getArtistById(id);
  if (!artist)
    return (
      <NotFoundState
        title="Artist not found"
        backHref="/"
        backLabel="Back home"
      />
    );

  const allTracks = tracksByArtist(artist.id);
  const popular = allTracks.slice(0, 5);
  const albums = albumsByArtist(artist.id, "album");
  const singles = albumsByArtist(artist.id, "single");
  const related = artist.related.flatMap((rid) => {
    const a = getArtistById(rid);
    return a ? [a] : [];
  }) satisfies Artist[];

  return (
    <>
      <section className="relative mb-6 overflow-hidden rounded-3xl">
        <Artwork
          src={artist.imageUrl}
          alt=""
          className="absolute inset-0 size-full scale-125 opacity-50 blur-2xl"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
        <div className="relative flex flex-col items-center gap-5 px-6 pb-8 pt-14 md:flex-row md:items-end md:pt-20">
          <Artwork
            src={artist.imageUrl}
            alt={artist.name}
            className="size-40 shrink-0 rounded-full shadow-2xl md:size-52"
          />
          <div className="min-w-0 text-center md:text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Artist
            </p>
            <h1 className="mt-1 text-4xl font-bold tracking-tight md:text-6xl">
              {artist.name}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {formatCount(artist.monthlyListeners)} monthly listeners ·{" "}
              {artist.genre}
            </p>
          </div>
        </div>
      </section>

      <div className="mb-8 flex flex-wrap items-center justify-center gap-3 md:justify-start">
        <PlayActions tracks={allTracks} showShuffle={false} />
        <ToggleButton
          pressed={following}
          onClick={() =>
            toast(
              toggleArtist(artist.id)
                ? `Following ${artist.name}`
                : `Unfollowed ${artist.name}`,
            )
          }
          offLabel="Follow"
          onLabel="Following"
        />
      </div>

      <section aria-label="Popular tracks" className="mb-10">
        <h2 className="mb-3 text-xl font-bold tracking-tight md:text-2xl">
          Popular
        </h2>
        <TrackList tracks={popular} />
      </section>

      {albums.length > 0 ? (
        <Shelf title="Albums">
          {albums.map((a) => (
            <AlbumCard key={a.id} album={a} />
          ))}
        </Shelf>
      ) : null}

      {singles.length > 0 ? (
        <Shelf title="Singles">
          {singles.map((a) => (
            <AlbumCard key={a.id} album={a} />
          ))}
        </Shelf>
      ) : null}

      {related.length > 0 ? (
        <Shelf title="Fans also like">
          {related.map((a) => (
            <ArtistCard key={a.id} artist={a} />
          ))}
        </Shelf>
      ) : null}

      <section aria-label="About" className="mb-6 max-w-2xl">
        <h2 className="mb-2 text-xl font-bold tracking-tight md:text-2xl">
          About
        </h2>
        <p className="text-muted">{artist.bio}</p>
      </section>
    </>
  );
}
