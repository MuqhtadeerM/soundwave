export interface Artist {
  id: string;
  name: string;
  genre: string;
  imageUrl: string;
  bio: string;
  monthlyListeners: number;
  related: string[]; // artist ids
}

export type ReleaseKind = "album" | "single";

export interface Album {
  id: string;
  title: string;
  artistId: string;
  kind: ReleaseKind;
  releaseDate: string; // YYYY-MM-DD
  coverUrl: string;
}

export interface Track {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  albumId: string;
  albumTitle: string;
  coverUrl: string;
  src: string;
  duration: number; // seconds, approximate; the player shows audio.duration once loaded
  genre: string;
  kind?: "track" | "episode"; // missing on older saved data means "track"
}

/** Episodes are Tracks, so the player, queue and playlists handle them with no special cases. */
export interface Episode extends Track {
  kind: "episode";
  podcastId: string;
  description: string;
  publishedAt: string; // YYYY-MM-DD
}

export interface Podcast {
  id: string;
  title: string;
  host: string;
  description: string;
  category: string;
  coverUrl: string;
  listeners: number;
}

export interface Collection {
  id: string;
  title: string;
  description: string;
  coverUrl: string;
  trackIds: string[];
}
