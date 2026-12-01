import { hueFromString } from "@/lib/utils/color";

export type RGB = readonly [number, number, number];

export interface Palette {
  accent: string; // fills (buttons, chips); always readable under white text
  ink: string; // accent used as text/icons; readable on the page background
  accent2: string; // companion hue for gradients
}

const clamp = (n: number, min: number, max: number): number =>
  Math.min(Math.max(n, min), max);
const toHex = (n: number): string =>
  Math.round(clamp(n, 0, 255))
    .toString(16)
    .padStart(2, "0");
export const rgbToHex = ([r, g, b]: RGB): string =>
  `#${toHex(r)}${toHex(g)}${toHex(b)}`;

/** h: 0-360, s and l: 0-1 */
export function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === rn) h = ((gn - bn) / d) % 6;
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return [h, s, l];
}

export function hslToRgb(
  h: number,
  s: number,
  l: number,
): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hp < 1) {
    r1 = c;
    g1 = x;
  } else if (hp < 2) {
    r1 = x;
    g1 = c;
  } else if (hp < 3) {
    g1 = c;
    b1 = x;
  } else if (hp < 4) {
    g1 = x;
    b1 = c;
  } else if (hp < 5) {
    r1 = x;
    b1 = c;
  } else {
    r1 = c;
    b1 = x;
  }
  const m = l - c / 2;
  return [(r1 + m) * 255, (g1 + m) * 255, (b1 + m) * 255];
}

function channel(v: number): number {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

const luminance = ([r, g, b]: RGB): number =>
  0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);

/** WCAG contrast ratio, 1 to 21. */
export function contrast(a: RGB, b: RGB): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const WHITE: RGB = [255, 255, 255];
const DARK_BG: RGB = [10, 10, 12];
const LIGHT_BG: RGB = [246, 246, 248];
const BRAND_HUE = 252;

/** Stand-in color when artwork can't be read: a stable hue per seed. */
export const fallbackRgb = (seed: string): RGB =>
  hslToRgb(hueFromString(seed), 0.65, 0.5);

/** Turns an artwork color into a safe, good-looking accent for the current theme. */
export function buildPalette(source: RGB, theme: "dark" | "light"): Palette {
  const [srcH, srcS] = rgbToHsl(source);
  const achromatic = srcS < 0.12; // gray artwork: keep the brand color instead of a random hue
  const h = achromatic ? BRAND_HUE : srcH;
  const s = achromatic ? 0.7 : clamp(srcS, 0.5, 0.85);

  // Fill: darken until white text on it is readable
  let l = 0.55;
  let accent = hslToRgb(h, s, l);
  while (l > 0.15 && contrast(accent, WHITE) < 4.5) {
    l -= 0.02;
    accent = hslToRgb(h, s, l);
  }

  // Ink: shift until the accent is readable as text on the page background
  const bg = theme === "dark" ? DARK_BG : LIGHT_BG;
  let li = l;
  let ink = accent;
  if (theme === "dark") {
    while (li < 0.82 && contrast(ink, bg) < 4.5) {
      li += 0.02;
      ink = hslToRgb(h, s, li);
    }
  } else {
    while (li > 0.2 && contrast(ink, bg) < 4.5) {
      li -= 0.02;
      ink = hslToRgb(h, s, li);
    }
  }

  return {
    accent: rgbToHex(accent),
    ink: rgbToHex(ink),
    accent2: rgbToHex(hslToRgb((h + 35) % 360, s, l)),
  };
}
