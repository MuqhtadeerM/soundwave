import { beforeEach, describe, expect, it } from "vitest";
import { TRACKS } from "@/data/tracks";
import { selectCurrentTrack, usePlayerStore } from "./player-store";

const [t1, t2, t3, t4] = TRACKS;
const tracks = [t1, t2, t3, t4];
const state = () => usePlayerStore.getState();
const current = () => selectCurrentTrack(state());

beforeEach(() => {
  usePlayerStore.setState(usePlayerStore.getInitialState(), true);
});

describe("player queue", () => {
  it("playQueue starts at the chosen index with unique entries", () => {
    state().playQueue(tracks, 2);
    expect(state().currentIndex).toBe(2);
    expect(state().isPlaying).toBe(true);
    expect(new Set(state().queue.map((i) => i.uid)).size).toBe(4);
  });

  it("addToQueue on an empty queue loads the track paused", () => {
    state().addToQueue(t1);
    expect(current()?.id).toBe(t1.id);
    expect(state().isPlaying).toBe(false);
  });

  it("the same track can be queued twice", () => {
    state().addToQueue(t1);
    state().addToQueue(t1);
    expect(state().queue).toHaveLength(2);
    expect(state().queue[0].uid).not.toBe(state().queue[1].uid);
  });

  it("playNext inserts right after the current track", () => {
    state().playQueue(tracks, 0);
    state().playNext(t4);
    expect(state().queue.map((i) => i.track.id)).toEqual([
      t1.id,
      t4.id,
      t2.id,
      t3.id,
      t4.id,
    ]);
  });

  it("removing an earlier track keeps the same track playing", () => {
    state().playQueue(tracks, 1);
    state().removeFromQueue(state().queue[0].uid);
    expect(state().currentIndex).toBe(0);
    expect(current()?.id).toBe(t2.id);
  });

  it("removing the current track moves to the next and keeps playing", () => {
    state().playQueue(tracks, 1);
    state().removeFromQueue(state().queue[1].uid);
    expect(current()?.id).toBe(t3.id);
    expect(state().isPlaying).toBe(true);
  });

  it("removing the last track while it plays stops on the previous one", () => {
    state().playQueue(tracks, 3);
    state().removeFromQueue(state().queue[3].uid);
    expect(current()?.id).toBe(t3.id);
    expect(state().isPlaying).toBe(false);
  });

  it("removing the only track empties the player", () => {
    state().playQueue([t1], 0);
    state().removeFromQueue(state().queue[0].uid);
    expect(state().queue).toHaveLength(0);
    expect(state().currentIndex).toBe(-1);
    expect(state().status).toBe("idle");
  });

  it("reordering follows the playing track", () => {
    state().playQueue(tracks, 0);
    state().moveQueueItem(0, 2);
    expect(state().currentIndex).toBe(2);
    expect(current()?.id).toBe(t1.id);
  });

  it("clearQueue keeps only the current track", () => {
    state().playQueue(tracks, 2);
    state().clearQueue();
    expect(state().queue).toHaveLength(1);
    expect(current()?.id).toBe(t3.id);
  });
});
