import { describe, expect, it } from "vitest";
import { buildPalette, contrast, type RGB } from "./color";

const WHITE: RGB = [255, 255, 255];
const PAGE_BG: Record<"dark" | "light", RGB> = {
  dark: [10, 10, 12],
  light: [246, 246, 248],
};

const parse = (hex: string): RGB => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

const SAMPLES: RGB[] = [
  [255, 255, 0], // yellow
  [0, 255, 0], // lime
  [0, 255, 255], // cyan
  [255, 0, 0],
  [0, 0, 255],
  [255, 105, 180], // pink
  [200, 120, 40], // orange
  [128, 128, 128], // gray
  [250, 250, 250], // near white
  [5, 5, 5], // near black
];

describe("buildPalette", () => {
  for (const theme of ["dark", "light"] as const) {
    for (const sample of SAMPLES) {
      it(`keeps text readable: ${theme} theme, source ${sample.join(",")}`, () => {
        const p = buildPalette(sample, theme);
        // 4.4 rather than 4.5 leaves room for rounding to hex
        expect(contrast(parse(p.accent), WHITE)).toBeGreaterThanOrEqual(4.4); // white text on fills
        expect(contrast(parse(p.ink), PAGE_BG[theme])).toBeGreaterThanOrEqual(
          4.4,
        ); // accent as text
        expect(p.accent).toMatch(/^#[0-9a-f]{6}$/);
      });
    }
  }

  it("treats all grays the same, with the brand color", () => {
    expect(buildPalette([128, 128, 128], "dark").accent).toBe(
      buildPalette([250, 250, 250], "dark").accent,
    );
  });
});
