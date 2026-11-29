import { ARTISTS } from "./artists";

export const GENRES: readonly string[] = [
  ...new Set(ARTISTS.map((a) => a.genre)),
];

export interface Mood {
  id: string;
  label: string;
  collectionId: string; // links to a curated playlist
}

export const MOODS: readonly Mood[] = [
  { id: "night-drive", label: "Night Drive", collectionId: "late-night-drive" },
  { id: "focus", label: "Focus", collectionId: "focus-flow" },
  { id: "morning", label: "Morning", collectionId: "sunrise-mix" },
  { id: "dreamy", label: "Dreamy", collectionId: "synth-dreams" },
  { id: "rainy-day", label: "Rainy Day", collectionId: "rainy-day-radio" },
];

export const TRENDING_SEARCHES: readonly string[] = [
  "Tidal",
  "Afterglow",
  "Echo Harbor",
  "Synthwave",
  "Lo-fi",
  "Neon Tides",
];
