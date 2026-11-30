"use client";

import { useEffect } from "react";
import { selectCurrentTrack, usePlayerStore } from "@/store/player-store";

const supported = (): boolean =>
  typeof navigator !== "undefined" && "mediaSession" in navigator;

export function useMediaSession(): void {
  const track = usePlayerStore(selectCurrentTrack);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const duration = usePlayerStore((s) => s.duration);

  useEffect(() => {
    if (!supported()) return;
    navigator.mediaSession.metadata = track
      ? new MediaMetadata({
          title: track.title,
          artist: track.artistName,
          album: track.albumTitle,
          artwork: [
            { src: track.coverUrl, sizes: "600x600", type: "image/jpeg" },
          ],
        })
      : null;
  }, [track]);

  useEffect(() => {
    if (!supported()) return;
    navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
  }, [isPlaying]);

  useEffect(() => {
    if (!supported() || !track || !(duration > 0)) return;
    try {
      navigator.mediaSession.setPositionState({
        duration,
        position: Math.min(usePlayerStore.getState().currentTime, duration),
        playbackRate: 1,
      });
    } catch {
      // some browsers reject odd values; the widget just won't show a position
    }
  }, [track, duration, isPlaying]);

  useEffect(() => {
    if (!supported()) return;
    const session = navigator.mediaSession;
    const store = usePlayerStore;

    const handlers: Array<[MediaSessionAction, MediaSessionActionHandler]> = [
      [
        "play",
        () => {
          const s = store.getState();
          if (!s.isPlaying) s.togglePlay();
        },
      ],
      [
        "pause",
        () => {
          const s = store.getState();
          if (s.isPlaying) s.togglePlay();
        },
      ],
      ["previoustrack", () => store.getState().previous()],
      ["nexttrack", () => store.getState().next()],
      [
        "seekbackward",
        (d) =>
          store
            .getState()
            .seek(store.getState().currentTime - (d.seekOffset ?? 10)),
      ],
      [
        "seekforward",
        (d) =>
          store
            .getState()
            .seek(store.getState().currentTime + (d.seekOffset ?? 10)),
      ],
      [
        "seekto",
        (d) => {
          if (typeof d.seekTime === "number") store.getState().seek(d.seekTime);
        },
      ],
    ];

    for (const [action, handler] of handlers) {
      try {
        session.setActionHandler(action, handler);
      } catch {
        // action not supported by this browser
      }
    }
    return () => {
      for (const [action] of handlers) {
        try {
          session.setActionHandler(action, null);
        } catch {
          // ignore
        }
      }
    };
  }, []);
}
