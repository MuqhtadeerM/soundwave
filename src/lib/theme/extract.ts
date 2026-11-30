import { FastAverageColor } from "fast-average-color";
import type { RGB } from "./color";

const cache = new Map<string, RGB | null>();
const inflight = new Map<string, Promise<RGB | null>>();
let extractor: FastAverageColor | null = null;

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous"; // required to read pixels
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Artwork failed to load"));
    img.src = url;
  });
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const id = setTimeout(() => reject(new Error("Timed out")), ms);
    promise.then(
      (v) => {
        clearTimeout(id);
        resolve(v);
      },
      (e: unknown) => {
        clearTimeout(id);
        reject(e instanceof Error ? e : new Error("Failed"));
      },
    );
  });
}

/** Dominant color of an image, or null if it can't be read (no CORS, offline, etc.). Cached. */
export function extractDominantColor(url: string): Promise<RGB | null> {
  if (cache.has(url)) return Promise.resolve(cache.get(url) ?? null);
  const pending = inflight.get(url);
  if (pending) return pending;

  const job = (async (): Promise<RGB | null> => {
    try {
      const img = await withTimeout(loadImage(url), 6000);
      extractor ??= new FastAverageColor();
      const [r, g, b] = extractor.getColor(img, {
        algorithm: "dominant",
      }).value;
      return [r, g, b];
    } catch {
      return null;
    }
  })().then((rgb) => {
    cache.set(url, rgb);
    inflight.delete(url);
    return rgb;
  });

  inflight.set(url, job);
  return job;
}
