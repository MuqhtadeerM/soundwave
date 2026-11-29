import { TRACKS, getPlays, getTrackById } from "@/data/tracks";
import { getArtistById } from "@/data/catalog";
import type { HistoryEntry, SavedEntry } from "@/store/library-store";
import type { Track } from "@/types/music";

export interface Signals {
  liked: readonly SavedEntry[];
  followedArtists: readonly SavedEntry[];
  history: readonly HistoryEntry[]; // newest first
}

interface Taste {
  artists: Map<string, number>;
  genres: Map<string, number>;
}

function bump(map: Map<string, number>, key: string, by: number): void {
  map.set(key, (map.get(key) ?? 0) + by);
}

/** Turns likes, follows, and listening history into artist and genre affinity scores. */
function buildTaste({ liked, followedArtists, history }: Signals): Taste {
  const taste: Taste = { artists: new Map(), genres: new Map() };

  for (const entry of liked) {
    const t = getTrackById(entry.id);
    if (!t || t.kind === "episode") continue;
    bump(taste.artists, t.artistId, 3);
    bump(taste.genres, t.genre, 2);
  }
  for (const entry of followedArtists) {
    const a = getArtistById(entry.id);
    if (!a) continue;
    bump(taste.artists, a.id, 4);
    bump(taste.genres, a.genre, 3);
  }
  history.forEach((h, i) => {
    const t = getTrackById(h.trackId);
    if (!t || t.kind === "episode") return;
    const recency = 1 - (i / Math.max(history.length, 1)) * 0.5; // recent plays count more
    bump(taste.artists, t.artistId, recency);
    bump(taste.genres, t.genre, recency);
  });
  return taste;
}

/** Best-matching tracks for this listener. With no signals yet, falls back to popularity. */
export function recommendTracks(signals: Signals, limit: number): Track[] {
  const taste = buildTaste(signals);
  const hasSignals = taste.artists.size > 0;
  const likedIds = new Set(signals.liked.map((e) => e.id));
  const justPlayed = new Set(signals.history.slice(0, 5).map((h) => h.trackId));

  return TRACKS.map((track) => {
    const popularity = getPlays(track.id) / 1_000_000;
    const affinity =
      (taste.artists.get(track.artistId) ?? 0) * 2 +
      (taste.genres.get(track.genre) ?? 0);
    let score = hasSignals ? affinity + popularity * 0.5 : popularity;
    if (likedIds.has(track.id)) score -= 4; // lean toward discovery
    if (justPlayed.has(track.id)) score -= 3;
    return { track, score };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.track);
}

/** Unique tracks, most recently played first. */
export function recentTracks(
  history: readonly HistoryEntry[],
  limit: number,
): Track[] {
  const seen = new Set<string>();
  const out: Track[] = [];
  for (const h of history) {
    if (seen.has(h.trackId)) continue;
    seen.add(h.trackId);
    const t = getTrackById(h.trackId);
    if (t) out.push(t);
    if (out.length >= limit) break;
  }
  return out;
}
