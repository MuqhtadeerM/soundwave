"use client";

import {
  collectionTracks,
  episodesByPodcast,
  getArtistById,
  tracksByAlbum,
  tracksByArtist,
} from "@/data/catalog";
import { usePlayerStore } from "@/store/player-store";
import type { Album, Artist, Collection, Podcast, Track } from "@/types/music";
import { MediaCard } from "./media-card";

export function TrackCard({
  track,
  context,
  index,
}: {
  track: Track;
  context: readonly Track[];
  index: number;
}) {
  const playQueue = usePlayerStore((s) => s.playQueue);
  return (
    <MediaCard
      title={track.title}
      subtitle={track.artistName}
      imageUrl={track.coverUrl}
      playLabel={`Play ${track.title} by ${track.artistName}`}
      onPlay={() => playQueue(context, index)}
    />
  );
}

export function AlbumCard({ album }: { album: Album }) {
  const playQueue = usePlayerStore((s) => s.playQueue);
  const artist = getArtistById(album.artistId);
  return (
    <MediaCard
      title={album.title}
      subtitle={`${album.releaseDate.slice(0, 4)} · ${artist?.name ?? "Unknown artist"}`}
      imageUrl={album.coverUrl}
      href={`/albums/${album.id}`}
      onPlay={() => playQueue(tracksByAlbum(album.id))}
    />
  );
}

export function ArtistCard({ artist }: { artist: Artist }) {
  const playQueue = usePlayerStore((s) => s.playQueue);
  return (
    <MediaCard
      title={artist.name}
      subtitle="Artist"
      imageUrl={artist.imageUrl}
      href={`/artists/${artist.id}`}
      round
      onPlay={() => playQueue(tracksByArtist(artist.id))}
    />
  );
}

export function PodcastCard({ podcast }: { podcast: Podcast }) {
  const playQueue = usePlayerStore((s) => s.playQueue);
  return (
    <MediaCard
      title={podcast.title}
      subtitle={podcast.host}
      imageUrl={podcast.coverUrl}
      href={`/podcasts/${podcast.id}`}
      playLabel={`Play the latest episode of ${podcast.title}`}
      onPlay={() => playQueue(episodesByPodcast(podcast.id))}
    />
  );
}

export function CollectionCard({ collection }: { collection: Collection }) {
  const playQueue = usePlayerStore((s) => s.playQueue);
  return (
    <MediaCard
      title={collection.title}
      subtitle={collection.description}
      imageUrl={collection.coverUrl}
      href={`/collections/${collection.id}`}
      onPlay={() => playQueue(collectionTracks(collection))}
    />
  );
}
