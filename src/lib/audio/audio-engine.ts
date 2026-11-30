export interface AudioGraph {
  context: AudioContext;
  analyser: AnalyserNode;
}

declare global {
  // eslint-disable-next-line no-var
  var __soundwaveAudio: HTMLAudioElement | undefined;
  // eslint-disable-next-line no-var
  var __soundwaveGraph: AudioGraph | undefined;
}

/** The one shared audio element. Stored on globalThis so dev hot-reload can't create a second one. */
export function getAudio(): HTMLAudioElement {
  if (typeof window === "undefined") {
    throw new Error("getAudio() can only be called in the browser");
  }
  let audio = globalThis.__soundwaveAudio;
  if (!audio) {
    audio = new Audio();
    audio.preload = "metadata";
    globalThis.__soundwaveAudio = audio;
  }
  return audio;
}

/**
 * Builds the Web Audio graph (element -> analyser -> speakers) once.
 * A media element can only be wired into one MediaElementSource, ever, so the graph lives for the
 * whole session and the context is never suspended or closed (that would silence playback).
 * Returns null when analysis isn't safe: a cross-origin source loaded without CORS would go silent.
 */
export function ensureAnalyser(): AnalyserNode | null {
  if (typeof window === "undefined" || typeof AudioContext === "undefined")
    return null;
  const existing = globalThis.__soundwaveGraph;
  if (existing) return existing.analyser;

  const audio = getAudio();
  if (audio.crossOrigin !== "anonymous") return null;

  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 512;
  analyser.smoothingTimeConstant = 0.8;
  const source = context.createMediaElementSource(audio);
  source.connect(analyser);
  analyser.connect(context.destination);
  globalThis.__soundwaveGraph = { context, analyser };
  void context.resume().catch(() => undefined);
  return analyser;
}

export function hasAudioGraph(): boolean {
  return globalThis.__soundwaveGraph !== undefined;
}

/** Browsers start contexts suspended until a user gesture; call this whenever playback starts. */
export function resumeAudioContext(): void {
  const graph = globalThis.__soundwaveGraph;
  if (graph && graph.context.state === "suspended") {
    void graph.context.resume().catch(() => undefined);
  }
}

export type PlayResult = "playing" | "blocked" | "aborted" | "failed";

export async function tryPlay(audio: HTMLAudioElement): Promise<PlayResult> {
  try {
    await audio.play();
    return "playing";
  } catch (err) {
    if (err instanceof DOMException) {
      if (err.name === "AbortError") return "aborted"; // src changed mid-request, normal
      if (err.name === "NotAllowedError") return "blocked"; // autoplay policy
    }
    return "failed";
  }
}
