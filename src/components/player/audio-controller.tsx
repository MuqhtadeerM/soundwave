"use client";

import { useAudioPlayer } from "@/hooks/use-audio-player";
import { useDynamicTheme } from "@/hooks/use-dynamic-theme";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { useMediaSession } from "@/hooks/use-media-session";

/** Mounted once: playback sync, shortcuts, OS media controls, and the artwork-driven theme. */
export function AudioController(): null {
  useAudioPlayer();
  useKeyboardShortcuts();
  useMediaSession();
  useDynamicTheme();
  return null;
}
