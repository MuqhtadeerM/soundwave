"use client";

import { useAudioPlayer } from "@/hooks/use-audio-player";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { useMediaSession } from "@/hooks/use-media-session";

/** Mounted once: playback sync, global keyboard shortcuts, and OS media controls. */
export function AudioController(): null {
  useAudioPlayer();
  useKeyboardShortcuts();
  useMediaSession();
  return null;
}
