"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buildPalette,
  fallbackRgb,
  type Palette,
  type RGB,
} from "@/lib/theme/color";
import { extractDominantColor } from "@/lib/theme/extract";
import { useThemeStore } from "@/store/theme-store";

/** Palette for an artwork URL, or null while it is still being read. Falls back to a per-URL hue. */
export function useArtworkPalette(url: string | null): Palette | null {
  const theme = useThemeStore((s) => s.theme);
  const [result, setResult] = useState<{ url: string; rgb: RGB | null } | null>(
    null,
  );

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    void extractDominantColor(url).then((rgb) => {
      if (!cancelled) setResult({ url, rgb });
    });
    return () => {
      cancelled = true;
    };
  }, [url]);

  return useMemo(() => {
    if (!url || result?.url !== url) return null;
    return buildPalette(result.rgb ?? fallbackRgb(url), theme);
  }, [url, result, theme]);
}
