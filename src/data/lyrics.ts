export interface LyricLine {
  time: number; // seconds
  text: string;
}

const LYRICS: Readonly<Record<string, readonly LyricLine[]>> = {
  "trk-1": [
    { time: 8, text: "Streetlights bloom along the rain" },
    { time: 20, text: "Every window holds a different night" },
    { time: 32, text: "I keep the radio low" },
    { time: 44, text: "So the quiet can come in" },
    { time: 58, text: "Afterglow, afterglow" },
    { time: 72, text: "Carry me till morning light" },
    { time: 88, text: "Footsteps fade on wet concrete" },
    { time: 102, text: "Somewhere a train is leaving slow" },
    { time: 118, text: "We were never in a hurry" },
    { time: 134, text: "Afterglow, don’t let it go" },
  ],
  "trk-2": [
    { time: 10, text: "Blue light rolling up the shore" },
    { time: 24, text: "Counting waves like slow heartbeats" },
    { time: 40, text: "Everything glows a little brighter" },
    { time: 56, text: "When we let the night rewind" },
    { time: 74, text: "Neon tides, carry me" },
    { time: 90, text: "Past the pier and the sleeping town" },
    { time: 108, text: "Salt on the wind, static in the sky" },
    { time: 126, text: "Neon tides, keep me here" },
  ],
  "trk-4": [
    { time: 6, text: "Fold the morning into a plane" },
    { time: 20, text: "Let it drift above the rooftops" },
    { time: 36, text: "Every cloud a blank page" },
    { time: 52, text: "Waiting for something to write" },
    { time: 70, text: "Paper skies, paper skies" },
    { time: 86, text: "We can paint them any color" },
    { time: 104, text: "Tape the corners to the wind" },
    { time: 120, text: "Hold them till the rain comes in" },
  ],
  "trk-10": [
    { time: 12, text: "Boats are sleeping in a row" },
    { time: 26, text: "Lanterns swaying on the dock" },
    { time: 42, text: "I will wait for you to call" },
    { time: 58, text: "Out across the quiet bay" },
    { time: 76, text: "Harbor lights, guide me home" },
    { time: 92, text: "Through the fog and the foghorn song" },
    { time: 110, text: "Every ripple says you’re near" },
    { time: 128, text: "Harbor lights, stay on" },
  ],
  "trk-14": [
    { time: 8, text: "Coins in my pocket, chrome in my eyes" },
    { time: 22, text: "The cabinet hums like a heartbeat" },
    { time: 38, text: "One more round before the lights go out" },
    { time: 54, text: "High score blinking in the dark" },
    { time: 72, text: "Midnight arcade, press start" },
    { time: 88, text: "Pixels falling like confetti" },
    { time: 104, text: "Every level louder than the last" },
    { time: 122, text: "Midnight arcade, don’t stop" },
  ],
  "trk-20": [
    { time: 9, text: "Pull me out and bring me back" },
    { time: 24, text: "Moon is writing in the sand" },
    { time: 40, text: "I was never one for leaving" },
    { time: 56, text: "But the water has a plan" },
    { time: 74, text: "Tidal, tidal" },
    { time: 90, text: "Take the long way round" },
    { time: 108, text: "Let the current do the talking" },
    { time: 124, text: "Tidal, set me down" },
  ],
};

export const getLyrics = (trackId: string): readonly LyricLine[] | undefined =>
  LYRICS[trackId];

/** Index of the last line whose timestamp has passed, or -1 before the first line. */
export function activeLineIndex(
  lines: readonly LyricLine[],
  time: number,
): number {
  let lo = 0;
  let hi = lines.length - 1;
  let answer = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if ((lines[mid]?.time ?? Infinity) <= time) {
      answer = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return answer;
}
