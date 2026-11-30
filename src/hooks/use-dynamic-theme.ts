"use client";

import { useEffect } from "react";
import { getTrackById } from "@/data/tracks";
import { useArtworkPalette } from "@/hooks/use-artwork-palette";
import { selectCurrentTrack, usePlayerStore } from "@/store/player-store";
import { useThemeStore } from "@/store/theme-store";

const VARS = ["--accent", "--accent-ink", "--accent-2"] as const;

/** Mount once. Pushes the current artwork's palette into the CSS variables the whole UI reads. */
export function useDynamicTheme(): void {
  const track = usePlayerStore(selectCurrentTrack);
  const dynamicColors = useThemeStore((s) => s.dynamicColors);

  // Prefer the catalog's artwork URL over one saved in an old queue
  const coverUrl = track
    ? (getTrackById(track.id)?.coverUrl ?? track.coverUrl)
    : null;
  const url = dynamicColors ? coverUrl : null;
  const palette = useArtworkPalette(url);

  useEffect(() => {
    const root = document.documentElement;
    if (!url) {
      for (const v of VARS) root.style.removeProperty(v); // back to the default brand color
      return;
    }
    if (!palette) return; // still reading the new artwork: keep the previous colors
    root.style.setProperty("--accent", palette.accent);
    root.style.setProperty("--accent-ink", palette.ink);
    root.style.setProperty("--accent-2", palette.accent2);
  }, [url, palette]);
}
