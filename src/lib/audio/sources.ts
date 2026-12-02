// SoundHelix publishes these as free example files. Read their terms before shipping anything public.
// Served from /public/audio so they are same-origin: no CORS problems, and the visualizer works.
export const soundHelix = (n: number): string =>
  `/audio/SoundHelix-Song-${n}.mp3`;
