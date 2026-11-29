import type { Episode, Podcast } from "@/types/music";
import { soundHelix } from "@/lib/audio/sources";
import { artworkUrl } from "@/lib/utils/artwork";

export const PODCASTS: readonly Podcast[] = [
  {
    id: "pod-dev-null",
    title: "Dev Null Daily",
    host: "Ari Calloway",
    category: "Technology",
    description:
      "Short, honest conversations about building software, shipping late, and what we learned from the bugs.",
    coverUrl: artworkUrl("dev-null-daily"),
    listeners: 480_000,
  },
  {
    id: "pod-slow-mornings",
    title: "Slow Mornings",
    host: "Mina Okafor",
    category: "Wellness",
    description:
      "Gentle starts to the day: stretching, journaling prompts, and good tea.",
    coverUrl: artworkUrl("slow-mornings"),
    listeners: 310_000,
  },
  {
    id: "pod-backroom-beats",
    title: "Backroom Beats",
    host: "Theo Brandt",
    category: "Music",
    description:
      "Producers, engineers, and the stories behind the sounds that never made the radio.",
    coverUrl: artworkUrl("backroom-beats"),
    listeners: 620_000,
  },
];

interface EpisodeSeed {
  podcastId: string;
  title: string;
  description: string;
  publishedAt: string;
  duration: number;
  song: number; // PLACEHOLDER audio: swap `src` for real spoken-word files later
}

// Newest first within each podcast
const EPISODE_SEEDS: readonly EpisodeSeed[] = [
  {
    podcastId: "pod-dev-null",
    title: "Why the build is always red",
    description:
      "Flaky tests, cached dependencies, and the one config line nobody remembers adding.",
    publishedAt: "2026-11-20",
    duration: 360,
    song: 1,
  },
  {
    podcastId: "pod-dev-null",
    title: "Ship it Friday?",
    description:
      "A calm look at release days, rollbacks, and when waiting really is the senior move.",
    publishedAt: "2026-11-13",
    duration: 330,
    song: 3,
  },
  {
    podcastId: "pod-dev-null",
    title: "Reading other people's code",
    description:
      "How to get comfortable in a codebase you did not write, one small question at a time.",
    publishedAt: "2026-11-06",
    duration: 345,
    song: 5,
  },
  {
    podcastId: "pod-dev-null",
    title: "The case for boring tech",
    description:
      "Why the most reliable systems are built from the least exciting parts.",
    publishedAt: "2026-10-30",
    duration: 320,
    song: 7,
  },
  {
    podcastId: "pod-slow-mornings",
    title: "A softer alarm",
    description:
      "Small changes to how you wake up that make the whole day feel less rushed.",
    publishedAt: "2026-11-24",
    duration: 300,
    song: 2,
  },
  {
    podcastId: "pod-slow-mornings",
    title: "Three-line journaling",
    description:
      "A tiny writing habit that fits in the time it takes the kettle to boil.",
    publishedAt: "2026-11-17",
    duration: 310,
    song: 4,
  },
  {
    podcastId: "pod-slow-mornings",
    title: "Walking before screens",
    description:
      "What changes when the first ten minutes of your day happen outdoors.",
    publishedAt: "2026-11-10",
    duration: 325,
    song: 6,
  },
  {
    podcastId: "pod-slow-mornings",
    title: "Tea, not another coffee",
    description:
      "A gentle case for swapping one cup, with a few tasting notes.",
    publishedAt: "2026-11-03",
    duration: 295,
    song: 8,
  },
  {
    podcastId: "pod-backroom-beats",
    title: "Sampling and the empty room",
    description:
      "How a recording of nothing at all can become the backbone of a track.",
    publishedAt: "2026-11-22",
    duration: 380,
    song: 9,
  },
  {
    podcastId: "pod-backroom-beats",
    title: "Drum machines are a language",
    description:
      "Why a few boxes from the eighties still shape how songs are written.",
    publishedAt: "2026-11-15",
    duration: 370,
    song: 10,
  },
  {
    podcastId: "pod-backroom-beats",
    title: "Mixing at low volume",
    description:
      "The quiet trick engineers use to find out if a song really holds together.",
    publishedAt: "2026-11-08",
    duration: 355,
    song: 11,
  },
  {
    podcastId: "pod-backroom-beats",
    title: "The tape that saved the album",
    description:
      "A near-disaster in the studio and the lucky backup that rescued it.",
    publishedAt: "2026-11-01",
    duration: 340,
    song: 12,
  },
];

export const EPISODES: readonly Episode[] = EPISODE_SEEDS.map((seed, i) => {
  const podcast = PODCASTS.find((p) => p.id === seed.podcastId);
  if (!podcast) throw new Error(`Bad episode seed "${seed.title}"`);
  return {
    id: `ep-${i + 1}`,
    kind: "episode",
    title: seed.title,
    artistId: `host:${podcast.id}`,
    artistName: podcast.host,
    albumId: podcast.id,
    albumTitle: podcast.title,
    coverUrl: podcast.coverUrl,
    src: soundHelix(seed.song),
    duration: seed.duration,
    genre: podcast.category,
    podcastId: podcast.id,
    description: seed.description,
    publishedAt: seed.publishedAt,
  };
});
