"use client";

import { useMemo } from "react";
import {
  AlbumCard,
  ArtistCard,
  CollectionCard,
  PodcastCard,
  TrackCard,
} from "@/components/music/cards";
import { Shelf } from "@/components/music/shelf";
import {
  featuredArtists,
  newReleases,
  popularAlbums,
  popularPodcasts,
  trendingTracks,
} from "@/data/catalog";
import { COLLECTIONS } from "@/data/playlists";
import { useGreeting } from "@/hooks/use-greeting";
import { recentTracks, recommendTracks } from "@/lib/recommendations";
import { useHydrationStore } from "@/store/hydration-store";
import { useLibraryStore } from "@/store/library-store";

// Static lists: computed once
const TRENDING = trendingTracks(10);
const POPULAR_ALBUMS = popularAlbums(6);
const FEATURED_ARTISTS = featuredArtists(6);
const PODCASTS_TOP = popularPodcasts(3);
const NEW_RELEASES = newReleases(8);

export default function HomePage() {
  const greeting = useGreeting();
  const hydrated = useHydrationStore((s) => s.hydrated);
  const liked = useLibraryStore((s) => s.liked);
  const followedArtists = useLibraryStore((s) => s.artists);
  const history = useLibraryStore((s) => s.history);

  const recent = useMemo(() => recentTracks(history, 10), [history]);
  const forYou = useMemo(
    () => recommendTracks({ liked, followedArtists, history }, 10),
    [liked, followedArtists, history],
  );

  return (
    <>
      <h1 className="mb-8 text-3xl font-bold tracking-tight md:text-4xl">
        {greeting}
      </h1>

      <Shelf
        title="Recently played"
        loading={!hydrated}
        emptyText="Play something and it will show up here."
      >
        {recent.map((t, i) => (
          <TrackCard key={t.id} track={t} context={recent} index={i} />
        ))}
      </Shelf>

      <Shelf title="Made for you" loading={!hydrated}>
        {forYou.map((t, i) => (
          <TrackCard key={t.id} track={t} context={forYou} index={i} />
        ))}
      </Shelf>

      <Shelf title="Trending tracks">
        {TRENDING.map((t, i) => (
          <TrackCard key={t.id} track={t} context={TRENDING} index={i} />
        ))}
      </Shelf>

      <Shelf title="Popular albums">
        {POPULAR_ALBUMS.map((a) => (
          <AlbumCard key={a.id} album={a} />
        ))}
      </Shelf>

      <Shelf title="Featured artists">
        {FEATURED_ARTISTS.map((a) => (
          <ArtistCard key={a.id} artist={a} />
        ))}
      </Shelf>

      <Shelf title="Recommended playlists">
        {COLLECTIONS.map((c) => (
          <CollectionCard key={c.id} collection={c} />
        ))}
      </Shelf>

      <Shelf title="Popular podcasts">
        {PODCASTS_TOP.map((p) => (
          <PodcastCard key={p.id} podcast={p} />
        ))}
      </Shelf>

      <Shelf title="New releases">
        {NEW_RELEASES.map((a) => (
          <AlbumCard key={a.id} album={a} />
        ))}
      </Shelf>
    </>
  );
}
