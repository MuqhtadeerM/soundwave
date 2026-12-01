import { describe, expect, it } from "vitest";
import { moveItem } from "./array";
import {
  formatCount,
  formatReleaseDate,
  formatTime,
  formatTotal,
} from "./format";

describe("moveItem", () => {
  it("moves an item without mutating the original", () => {
    const list = [1, 2, 3, 4];
    expect(moveItem(list, 0, 2)).toEqual([2, 3, 1, 4]);
    expect(list).toEqual([1, 2, 3, 4]);
  });

  it("ignores out-of-range moves", () => {
    expect(moveItem([1, 2, 3], 0, 9)).toEqual([1, 2, 3]);
    expect(moveItem([1, 2, 3], -1, 1)).toEqual([1, 2, 3]);
  });
});

describe("formatting", () => {
  it("formats playback time", () => {
    expect(formatTime(65)).toBe("1:05");
    expect(formatTime(-1)).toBe("0:00");
    expect(formatTime(Number.POSITIVE_INFINITY)).toBe("0:00");
  });

  it("formats totals", () => {
    expect(formatTotal(180)).toBe("3 min");
    expect(formatTotal(3600)).toBe("1 hr");
    expect(formatTotal(5400)).toBe("1 hr 30 min");
  });

  it("formats counts and dates", () => {
    expect(formatCount(2_400_000)).toBe("2.4M");
    expect(formatCount(1_000_000)).toBe("1M");
    expect(formatCount(950_000)).toBe("950K");
    expect(formatReleaseDate("2026-11-13")).toBe("November 13, 2026");
    expect(formatReleaseDate("nope")).toBe("nope");
  });
});
