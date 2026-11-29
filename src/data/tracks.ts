import type { Track } from "@/types/music";
import { soundHelix } from "@/lib/audio/sources";
import { ALBUMS } from "./albums";
import { ARTISTS } from "./artists";
import { EPISODES } from "./podcasts";

interface TrackSeed {
  title: string;
  albumId: string;
  song: number; // which SoundHelix file; singles reuse files
  duration: number; // approximate
  plays: number; // mock popularity
}

// Order matters: ids are trk-1, trk-2, ... and saved playlists point at them
const SEEDS: readonly TrackSeed[] = [
  {
    title: "Afterglow",
    albumId: "alb-neon-tides",
    song: 1,
    duration: 360,
    plays: 4_800_000,
  },
  {
    title: "Neon Tides",
    albumId: "alb-neon-tides",
    song: 2,
    duration: 340,
    plays: 3_200_000,
  },
  {
    title: "Slow Orbit",
    albumId: "alb-neon-tides",
    song: 3,
    duration: 330,
    plays: 1_100_000,
  },
  {
    title: "Paper Skies",
    albumId: "alb-paper-skies",
    song: 4,
    duration: 300,
    plays: 2_900_000,
  },
  {
    title: "Low Tide Radio",
    albumId: "alb-paper-skies",
    song: 5,
    duration: 320,
    plays: 2_100_000,
  },
  {
    title: "Window Seat",
    albumId: "alb-paper-skies",
    song: 6,
    duration: 310,
    plays: 900_000,
  },
  {
    title: "Quiet Machines",
    albumId: "alb-quiet-machines",
    song: 7,
    duration: 350,
    plays: 1_700_000,
  },
  {
    title: "Static Bloom",
    albumId: "alb-quiet-machines",
    song: 8,
    duration: 340,
    plays: 1_300_000,
  },
  {
    title: "Night Shift",
    albumId: "alb-quiet-machines",
    song: 9,
    duration: 330,
    plays: 2_600_000,
  },
  {
    title: "Harbor Lights",
    albumId: "alb-harbor-lights",
    song: 10,
    duration: 345,
    plays: 3_900_000,
  },
  {
    title: "Salt & Static",
    albumId: "alb-harbor-lights",
    song: 11,
    duration: 320,
    plays: 1_800_000,
  },
  {
    title: "Lantern Season",
    albumId: "alb-harbor-lights",
    song: 12,
    duration: 335,
    plays: 1_000_000,
  },
  {
    title: "Chrome Hearts",
    albumId: "alb-chrome-hearts",
    song: 13,
    duration: 330,
    plays: 2_300_000,
  },
  {
    title: "Midnight Arcade",
    albumId: "alb-chrome-hearts",
    song: 14,
    duration: 350,
    plays: 3_500_000,
  },
  {
    title: "Soft Focus",
    albumId: "alb-soft-focus",
    song: 15,
    duration: 310,
    plays: 1_500_000,
  },
  {
    title: "Sunday Static",
    albumId: "alb-soft-focus",
    song: 16,
    duration: 300,
    plays: 800_000,
  },
  {
    title: "Cassette Summer",
    albumId: "alb-soft-focus",
    song: 17,
    duration: 325,
    plays: 1_200_000,
  },
  {
    title: "Golden Hour Drive",
    albumId: "sgl-golden-hour-drive",
    song: 4,
    duration: 300,
    plays: 2_700_000,
  },
  {
    title: "Rainy Window",
    albumId: "sgl-rainy-window",
    song: 8,
    duration: 340,
    plays: 1_400_000,
  },
  {
    title: "Tidal",
    albumId: "sgl-tidal",
    song: 2,
    duration: 340,
    plays: 4_100_000,
  },
];

export const TRACKS: readonly Track[] = SEEDS.map((seed, i) => {
  const album = ALBUMS.find((a) => a.id === seed.albumId);
  const artist = album
    ? ARTISTS.find((a) => a.id === album.artistId)
    : undefined;
  if (!album || !artist) throw new Error(`Bad seed data for "${seed.title}"`);
  return {
    id: `trk-${i + 1}`,
    title: seed.title,
    artistId: artist.id,
    artistName: artist.name,
    albumId: album.id,
    albumTitle: album.title,
    coverUrl: album.coverUrl,
    src: soundHelix(seed.song),
    duration: seed.duration,
    genre: artist.genre,
  };
});

const PLAYS: ReadonlyMap<string, number> = new Map(
  TRACKS.map((t, i) => [t.id, SEEDS[i]?.plays ?? 0]),
);

export const getPlays = (id: string): number => PLAYS.get(id) ?? 0;

// Must stay below TRACKS. Looks up music tracks and podcast episodes.
const PLAYABLE_BY_ID: ReadonlyMap<string, Track> = new Map(
  [...TRACKS, ...EPISODES].map((t): [string, Track] => [t.id, t]),
);

export const getTrackById = (id: string): Track | undefined =>
  PLAYABLE_BY_ID.get(id);
