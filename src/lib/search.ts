import { ALBUMS } from "@/data/albums";
import { ARTISTS } from "@/data/artists";
import { getArtistById } from "@/data/catalog";
import { COLLECTIONS } from "@/data/playlists";
import { EPISODES, PODCASTS } from "@/data/podcasts";
import { TRACKS } from "@/data/tracks";
import type {
  Album,
  Artist,
  Collection,
  Episode,
  Podcast,
  Track,
} from "@/types/music";
import type { Playlist } from "@/types/playlist";

export const normalize = (s: string): string =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

/** True when every word of the query appears somewhere in the text. */
export function matchesQuery(haystack: string, query: string): boolean {
  const tokens = normalize(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const h = normalize(haystack);
  return tokens.every((t) => h.includes(t));
}

/** Filters by `haystack`, then orders: exact title, title prefix, title contains, other fields. */
function rank<T>(
  items: readonly T[],
  query: string,
  title: (item: T) => string,
  haystack: (item: T) => string,
): T[] {
  const q = normalize(query);
  return items
    .filter((item) => matchesQuery(haystack(item), query))
    .map((item, order) => {
      const t = normalize(title(item));
      const score = t === q ? 4 : t.startsWith(q) ? 3 : t.includes(q) ? 2 : 1;
      return { item, score, order };
    })
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map((x) => x.item);
}

export type PlaylistHit =
  | { kind: "user"; playlist: Playlist }
  | { kind: "collection"; collection: Collection };

export interface SearchResults {
  tracks: Track[];
  artists: Artist[];
  albums: Album[];
  playlists: PlaylistHit[];
  podcasts: Podcast[];
  episodes: Episode[];
  total: number;
}

const EMPTY_RESULTS: SearchResults = {
  tracks: [],
  artists: [],
  albums: [],
  playlists: [],
  podcasts: [],
  episodes: [],
  total: 0,
};

export function search(
  query: string,
  userPlaylists: readonly Playlist[],
): SearchResults {
  if (!normalize(query)) return EMPTY_RESULTS;

  const tracks = rank(
    TRACKS,
    query,
    (t) => t.title,
    (t) => `${t.title} ${t.artistName} ${t.albumTitle} ${t.genre}`,
  );
  const artists = rank(
    ARTISTS,
    query,
    (a) => a.name,
    (a) => `${a.name} ${a.genre}`,
  );
  const albums = rank(
    ALBUMS,
    query,
    (a) => a.title,
    (a) => {
      const artist = getArtistById(a.artistId);
      return `${a.title} ${artist?.name ?? ""} ${artist?.genre ?? ""}`;
    },
  );
  const playlists: PlaylistHit[] = [
    ...rank(
      userPlaylists,
      query,
      (p) => p.name,
      (p) => p.name,
    ).map((playlist) => ({
      kind: "user" as const,
      playlist,
    })),
    ...rank(
      COLLECTIONS,
      query,
      (c) => c.title,
      (c) => `${c.title} ${c.description}`,
    ).map((collection) => ({
      kind: "collection" as const,
      collection,
    })),
  ];
  const podcasts = rank(
    PODCASTS,
    query,
    (p) => p.title,
    (p) => `${p.title} ${p.host} ${p.category} ${p.description}`,
  );
  const episodes = rank(
    EPISODES,
    query,
    (e) => e.title,
    (e) => `${e.title} ${e.description} ${e.albumTitle}`,
  );

  return {
    tracks,
    artists,
    albums,
    playlists,
    podcasts,
    episodes,
    total:
      tracks.length +
      artists.length +
      albums.length +
      playlists.length +
      podcasts.length +
      episodes.length,
  };
}

const SUGGESTION_POOL: readonly string[] = [
  ...new Set([
    ...TRACKS.map((t) => t.title),
    ...ARTISTS.map((a) => a.name),
    ...ALBUMS.map((a) => a.title),
    ...PODCASTS.map((p) => p.title),
    ...ARTISTS.map((a) => a.genre),
    ...COLLECTIONS.map((c) => c.title),
  ]),
];

/** Names and titles that contain what you've typed; prefix matches first. */
export function suggest(query: string, limit = 5): string[] {
  const q = normalize(query);
  if (!q) return [];
  return SUGGESTION_POOL.map((label) => ({ label, n: normalize(label) }))
    .filter((x) => x.n.includes(q) && x.n !== q)
    .sort(
      (a, b) =>
        Number(b.n.startsWith(q)) - Number(a.n.startsWith(q)) ||
        a.label.length - b.label.length,
    )
    .slice(0, limit)
    .map((x) => x.label);
}
