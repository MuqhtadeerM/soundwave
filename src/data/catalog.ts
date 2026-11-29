import type {
  Album,
  Artist,
  Collection,
  Episode,
  Podcast,
  ReleaseKind,
  Track,
} from "@/types/music";
import { ALBUMS } from "./albums";
import { ARTISTS } from "./artists";
import { COLLECTIONS } from "./playlists";
import { EPISODES, PODCASTS } from "./podcasts";
import { TRACKS, getPlays, getTrackById } from "./tracks";

const byId = <T extends { id: string }>(
  items: readonly T[],
): ReadonlyMap<string, T> =>
  new Map(items.map((item) => [item.id, item] as const));

const ARTIST_BY_ID = byId(ARTISTS);
const ALBUM_BY_ID = byId(ALBUMS);
const PODCAST_BY_ID = byId(PODCASTS);
const COLLECTION_BY_ID = byId(COLLECTIONS);

export const getArtistById = (id: string): Artist | undefined =>
  ARTIST_BY_ID.get(id);
export const getAlbumById = (id: string): Album | undefined =>
  ALBUM_BY_ID.get(id);
export const getPodcastById = (id: string): Podcast | undefined =>
  PODCAST_BY_ID.get(id);
export const getCollectionById = (id: string): Collection | undefined =>
  COLLECTION_BY_ID.get(id);

export const tracksByAlbum = (albumId: string): Track[] =>
  TRACKS.filter((t) => t.albumId === albumId);

/** Most popular first. */
export const tracksByArtist = (artistId: string): Track[] =>
  TRACKS.filter((t) => t.artistId === artistId).sort(
    (a, b) => getPlays(b.id) - getPlays(a.id),
  );

/** Newest first. */
export const albumsByArtist = (artistId: string, kind: ReleaseKind): Album[] =>
  ALBUMS.filter((a) => a.artistId === artistId && a.kind === kind).sort(
    (a, b) => b.releaseDate.localeCompare(a.releaseDate),
  );

export const episodesByPodcast = (podcastId: string): Episode[] =>
  EPISODES.filter((e) => e.podcastId === podcastId);

export const collectionTracks = (collection: Collection): Track[] =>
  collection.trackIds.flatMap((id) => {
    const t = getTrackById(id);
    return t ? [t] : [];
  });

export const totalDuration = (tracks: readonly Track[]): number =>
  tracks.reduce((sum, t) => sum + t.duration, 0);

export const trendingTracks = (limit: number): Track[] =>
  [...TRACKS].sort((a, b) => getPlays(b.id) - getPlays(a.id)).slice(0, limit);

export const popularAlbums = (limit: number): Album[] => {
  const score = (albumId: string): number =>
    tracksByAlbum(albumId).reduce((sum, t) => sum + getPlays(t.id), 0);
  return ALBUMS.filter((a) => a.kind === "album")
    .sort((a, b) => score(b.id) - score(a.id))
    .slice(0, limit);
};

export const newReleases = (limit: number): Album[] =>
  [...ALBUMS]
    .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))
    .slice(0, limit);

export const featuredArtists = (limit: number): Artist[] =>
  [...ARTISTS]
    .sort((a, b) => b.monthlyListeners - a.monthlyListeners)
    .slice(0, limit);

export const popularPodcasts = (limit: number): Podcast[] =>
  [...PODCASTS].sort((a, b) => b.listeners - a.listeners).slice(0, limit);
