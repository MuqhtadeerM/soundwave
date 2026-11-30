"use client";

import { useRef } from "react";
import { useAudioVisualizer } from "@/hooks/use-audio-visualizer";
import { cn } from "@/lib/utils/cn";

export function Visualizer({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { available } = useAudioVisualizer(canvasRef, true);

  if (!available) {
    return (
      <p
        role="note"
        className="grid h-full place-items-center px-6 text-center text-sm text-muted"
      >
        The visualizer isn’t available because this audio host doesn’t allow
        analysis. Serve the files from public/audio to enable it.
      </p>
    );
  }
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn("h-full w-full", className)}
    />
  );
}
