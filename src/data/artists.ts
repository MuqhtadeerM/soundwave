import type { Artist } from "@/types/music";
import { artworkUrl } from "@/lib/utils/artwork";

export const ARTISTS: readonly Artist[] = [
  {
    id: "art-nova-lane",
    name: "Nova Lane",
    genre: "Electronic",
    imageUrl: artworkUrl("nova-lane"),
    monthlyListeners: 2_400_000,
    bio: "Nova Lane builds glossy, late-night electronic pop from drum machines and vintage synths.",
    related: ["art-velvet-static", "art-echo-harbor", "art-luma-grey"],
  },
  {
    id: "art-kairo-vale",
    name: "Kairo Vale",
    genre: "Chillhop",
    imageUrl: artworkUrl("kairo-vale"),
    monthlyListeners: 1_800_000,
    bio: "Kairo Vale makes dusty, warm beats meant for rainy afternoons and long walks.",
    related: ["art-juno-fields", "art-luma-grey", "art-echo-harbor"],
  },
  {
    id: "art-luma-grey",
    name: "Luma Grey",
    genre: "Ambient",
    imageUrl: artworkUrl("luma-grey"),
    monthlyListeners: 950_000,
    bio: "Luma Grey writes slow, spacious ambient pieces that feel like a quiet room at night.",
    related: ["art-kairo-vale", "art-juno-fields", "art-nova-lane"],
  },
  {
    id: "art-echo-harbor",
    name: "Echo Harbor",
    genre: "Indie Pop",
    imageUrl: artworkUrl("echo-harbor"),
    monthlyListeners: 3_100_000,
    bio: "Echo Harbor pairs bright guitars with sea-salt hooks and a knack for singalong choruses.",
    related: ["art-nova-lane", "art-juno-fields", "art-kairo-vale"],
  },
  {
    id: "art-velvet-static",
    name: "Velvet Static",
    genre: "Synthwave",
    imageUrl: artworkUrl("velvet-static"),
    monthlyListeners: 1_300_000,
    bio: "Velvet Static scores imaginary eighties night drives with pulsing bass and neon arpeggios.",
    related: ["art-nova-lane", "art-echo-harbor"],
  },
  {
    id: "art-juno-fields",
    name: "Juno Fields",
    genre: "Lo-fi",
    imageUrl: artworkUrl("juno-fields"),
    monthlyListeners: 720_000,
    bio: "Juno Fields records bedroom lo-fi on cassette, hiss and all.",
    related: ["art-kairo-vale", "art-luma-grey"],
  },
];
