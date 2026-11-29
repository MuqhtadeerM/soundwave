import type { Collection } from "@/types/music";
import { artworkUrl } from "@/lib/utils/artwork";

export const COLLECTIONS: readonly Collection[] = [
  {
    id: "late-night-drive",
    title: "Late Night Drive",
    description: "Neon, bass and an empty highway.",
    coverUrl: artworkUrl("collection-late-night-drive"),
    trackIds: ["trk-1", "trk-13", "trk-14", "trk-7", "trk-18", "trk-9"],
  },
  {
    id: "focus-flow",
    title: "Focus Flow",
    description: "Quiet, steady music for deep work.",
    coverUrl: artworkUrl("collection-focus-flow"),
    trackIds: ["trk-7", "trk-8", "trk-15", "trk-16", "trk-3", "trk-12"],
  },
  {
    id: "sunrise-mix",
    title: "Sunrise Mix",
    description: "Bright openers for slow mornings.",
    coverUrl: artworkUrl("collection-sunrise-mix"),
    trackIds: ["trk-4", "trk-10", "trk-11", "trk-17", "trk-6", "trk-20"],
  },
  {
    id: "synth-dreams",
    title: "Synth Dreams",
    description: "Shimmering synths from the near future.",
    coverUrl: artworkUrl("collection-synth-dreams"),
    trackIds: ["trk-13", "trk-14", "trk-2", "trk-18", "trk-1", "trk-19"],
  },
  {
    id: "rainy-day-radio",
    title: "Rainy Day Radio",
    description: "Soft beats for grey afternoons.",
    coverUrl: artworkUrl("collection-rainy-day-radio"),
    trackIds: ["trk-5", "trk-19", "trk-6", "trk-12", "trk-16", "trk-9"],
  },
];
