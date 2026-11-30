"use client";

import { useEffect, useRef } from "react";
import { activeLineIndex, getLyrics } from "@/data/lyrics";
import { cn } from "@/lib/utils/cn";
import { selectCurrentTrack, usePlayerStore } from "@/store/player-store";

export function LyricsPanel({ className }: { className?: string }) {
  const track = usePlayerStore(selectCurrentTrack);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const seek = usePlayerStore((s) => s.seek);

  const containerRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const manualScrollUntil = useRef(0);

  const lines = track ? getLyrics(track.id) : undefined;
  const active = lines ? activeLineIndex(lines, currentTime) : -1;

  // Keep the active line centered, unless the user is scrolling around themselves
  useEffect(() => {
    const container = containerRef.current;
    const line = lineRefs.current[active];
    if (!container || !line || Date.now() < manualScrollUntil.current) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    container.scrollTo({
      top: line.offsetTop - container.clientHeight / 2 + line.clientHeight / 2,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [active]);

  if (!lines) {
    return (
      <div
        className={cn(
          "grid place-items-center text-center text-muted",
          className,
        )}
      >
        <p>No lyrics available for this track yet.</p>
      </div>
    );
  }

  const pauseAutoScroll = (): void => {
    manualScrollUntil.current = Date.now() + 4000;
  };

  return (
    <div
      ref={containerRef}
      onWheel={pauseAutoScroll}
      onTouchMove={pauseAutoScroll}
      className={cn("relative overflow-y-auto", className)}
    >
      <ul className="space-y-4 py-[25%] pr-2">
        {lines.map((line, i) => (
          <li key={`${line.time}-${i}`}>
            <button
              ref={(el) => {
                lineRefs.current[i] = el;
              }}
              type="button"
              onClick={() => seek(line.time)}
              aria-current={i === active ? "true" : undefined}
              className={cn(
                "w-full text-left text-2xl font-bold leading-snug transition-colors md:text-3xl",
                i === active
                  ? "text-fg"
                  : i < active
                    ? "text-muted/60 hover:text-fg"
                    : "text-muted hover:text-fg",
              )}
            >
              {line.text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
