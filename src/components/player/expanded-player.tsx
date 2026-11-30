"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Captions,
  ChevronDown,
  Keyboard,
  ListMusic,
  Palette,
} from "lucide-react";
import { LyricsPanel } from "@/components/lyrics/lyrics-panel";
import { LikeButton } from "@/components/music/like-button";
import { Artwork } from "@/components/ui/artwork";
import { IconButton } from "@/components/ui/icon-button";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { selectCurrentTrack, usePlayerStore } from "@/store/player-store";
import { useThemeStore } from "@/store/theme-store";
import { useUiStore } from "@/store/ui-store";
import type { Track } from "@/types/music";
import { PlaybackControls } from "./playback-controls";
import { SeekBar } from "./seek-bar";
import { Visualizer } from "./visualizer";
import { VolumeControl } from "./volume-control";

function ExpandedDialog({ track }: { track: Track }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();

  const lyricsOpen = useUiStore((s) => s.lyricsOpen);
  const toggleLyrics = useUiStore((s) => s.toggleLyrics);
  const setExpanded = useUiStore((s) => s.setPlayerExpanded);
  const setQueueOpen = useUiStore((s) => s.setQueueOpen);
  const setShortcutsOpen = useUiStore((s) => s.setShortcutsOpen);
  const dynamicColors = useThemeStore((s) => s.dynamicColors);
  const toggleDynamicColors = useThemeStore((s) => s.toggleDynamicColors);

  useFocusTrap(ref);

  // Focus in on open, Escape closes, focus goes back to where it was on close
  useEffect(() => {
    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    closeRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]"))
        setExpanded(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previous?.focus();
    };
  }, [setExpanded]);

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Now playing"
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { type: "tween", duration: 0.3, ease: "easeOut" }
      }
      style={{
        backgroundImage:
          "linear-gradient(to bottom, color-mix(in srgb, var(--accent) 38%, var(--bg)), var(--bg) 70%)",
      }}
      className="fixed inset-0 z-[55] flex flex-col overflow-y-auto bg-bg"
    >
      <header className="flex items-center justify-between px-4 pb-2 pt-4 md:px-8">
        <button
          ref={closeRef}
          type="button"
          onClick={() => setExpanded(false)}
          aria-label="Minimize player"
          className="grid size-10 place-items-center rounded-full text-muted transition-colors hover:text-fg"
        >
          <ChevronDown className="size-6" aria-hidden />
        </button>
        <p className="text-sm font-semibold uppercase tracking-wider text-muted">
          Now playing
        </p>
        <div className="flex items-center gap-1">
          <IconButton
            label="Dynamic colors"
            active={dynamicColors}
            aria-pressed={dynamicColors}
            onClick={toggleDynamicColors}
          >
            <Palette className="size-5" aria-hidden />
          </IconButton>
          <IconButton
            label="Lyrics"
            active={lyricsOpen}
            aria-pressed={lyricsOpen}
            onClick={toggleLyrics}
          >
            <Captions className="size-5" aria-hidden />
          </IconButton>
          <IconButton
            label="Queue"
            onClick={() => {
              setExpanded(false);
              setQueueOpen(true);
            }}
          >
            <ListMusic className="size-5" aria-hidden />
          </IconButton>
          <IconButton
            label="Keyboard shortcuts"
            onClick={() => setShortcutsOpen(true)}
          >
            <Keyboard className="size-5" aria-hidden />
          </IconButton>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-8 px-6 pb-10 pt-4 lg:grid-cols-2 lg:items-center lg:gap-16">
        <section
          aria-label="Controls"
          className="mx-auto flex w-full max-w-md flex-col gap-6"
        >
          <Artwork
            src={track.coverUrl}
            alt={`${track.albumTitle} cover`}
            className="aspect-square w-full rounded-3xl shadow-2xl"
          />
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-2xl font-bold">{track.title}</h2>
              <p className="truncate text-muted">{track.artistName}</p>
            </div>
            <LikeButton track={track} />
          </div>
          <SeekBar />
          <div className="flex justify-center">
            <PlaybackControls showExtras />
          </div>
          <div className="flex justify-center">
            <VolumeControl />
          </div>
        </section>

        <section
          aria-label={lyricsOpen ? "Lyrics" : "Audio visualizer"}
          className="h-72 lg:h-[28rem]"
        >
          {lyricsOpen ? (
            <LyricsPanel className="h-full" />
          ) : (
            <div className="h-full rounded-3xl bg-surface/40 p-4">
              <Visualizer />
            </div>
          )}
        </section>
      </div>
    </motion.div>
  );
}

export function ExpandedPlayer() {
  const expanded = useUiStore((s) => s.playerExpanded);
  const setExpanded = useUiStore((s) => s.setPlayerExpanded);
  const track = usePlayerStore(selectCurrentTrack);

  // If the queue empties while expanded, close, so it doesn't pop open on the next play
  useEffect(() => {
    if (expanded && !track) setExpanded(false);
  }, [expanded, track, setExpanded]);

  return (
    <AnimatePresence>
      {expanded && track ? (
        <ExpandedDialog key="expanded" track={track} />
      ) : null}
    </AnimatePresence>
  );
}
