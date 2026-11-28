import type { Track } from "@/types/music";
import { TrackRow } from "./track-row";

export function TrackList({ tracks }: { tracks: readonly Track[] }) {
  return (
    <ol className="flex flex-col">
      {tracks.map((track, i) => (
        <li key={track.id}>
          <TrackRow track={track} index={i} context={tracks} draggable />
        </li>
      ))}
    </ol>
  );
}
