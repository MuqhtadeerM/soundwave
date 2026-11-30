"use client";

import { useEffect, type RefObject } from "react";
import { ensureAnalyser, resumeAudioContext } from "@/lib/audio/audio-engine";
import { useAudioFxStore } from "@/store/audio-fx-store";
import { usePlayerStore } from "@/store/player-store";

const BAR_COUNT = 48;
const MAX_BIN = 200; // roughly 17 kHz at 44.1 kHz with fftSize 512

const readAccent = (): string =>
  getComputedStyle(document.documentElement)
    .getPropertyValue("--accent")
    .trim() || "#7c5cff";

/** Draws real frequency data from the shared audio element onto a canvas. */
export function useAudioVisualizer(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  active: boolean,
): { available: boolean } {
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const corsBlocked = useAudioFxStore((s) => s.corsBlocked);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!active || !canvas || corsBlocked) return;

    const analyser = ensureAnalyser();
    if (!analyser) return;
    resumeAudioContext();
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const data = new Uint8Array(analyser.frequencyBinCount);
    const levels = new Float32Array(BAR_COUNT);
    let raf = 0;
    let frame = 0;
    let color = readAccent();

    const resize = (): void => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const draw = (): void => {
      analyser.getByteFrequencyData(data);
      const maxBin = Math.min(MAX_BIN, data.length);
      let peak = 0;

      for (let i = 0; i < BAR_COUNT; i += 1) {
        // Log-ish spacing: more bars for bass and mids, where the music is
        const lo = Math.floor(maxBin * Math.pow(i / BAR_COUNT, 1.6));
        const hi = Math.max(
          lo + 1,
          Math.floor(maxBin * Math.pow((i + 1) / BAR_COUNT, 1.6)),
        );
        let sum = 0;
        for (let b = lo; b < hi; b += 1) sum += data[b] ?? 0;
        const target = Math.min(
          1,
          (sum / (hi - lo) / 255) * (1 + (i / BAR_COUNT) * 0.8),
        );
        const level = (levels[i] ?? 0) + (target - (levels[i] ?? 0)) * 0.35; // smoothing
        levels[i] = level;
        peak = Math.max(peak, level);
      }

      if (frame % 60 === 0) color = readAccent(); // follows the theme/accent
      frame += 1;

      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      const gap = Math.max(2, width * 0.006);
      const barWidth = (width - gap * (BAR_COUNT - 1)) / BAR_COUNT;
      for (let i = 0; i < BAR_COUNT; i += 1) {
        const h = Math.max(3, (levels[i] ?? 0) * height);
        ctx.beginPath();
        ctx.roundRect(
          i * (barWidth + gap),
          height - h,
          barWidth,
          h,
          barWidth / 2,
        );
        ctx.fill();
      }

      // Keep animating while playing; after a pause, stop once the bars have settled
      if (isPlaying || peak > 0.01) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [active, canvasRef, corsBlocked, isPlaying]);

  return { available: !corsBlocked };
}
