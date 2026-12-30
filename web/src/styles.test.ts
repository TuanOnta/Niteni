import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles.css", "utf8");

/** The two values of a colour: light theme first, dark theme second. */
function colour(name: string): [light: string, dark: string] {
  const value = css.match(new RegExp(`\\n  --${name}: ([^;]+);`))?.[1];
  const [light, dark] = value?.match(/#[0-9a-f]{6}/g) ?? [];
  if (light === undefined) {
    throw new Error(`--${name} is not in styles.css`);
  }
  return [light, dark ?? light];
}

/** How bright a colour looks, as WCAG defines it. */
function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => {
    const part = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(one: string, other: string): number {
  const [dark = 0, light = 0] = [luminance(one), luminance(other)].sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

const TEXT = [
  ["ink", "page"],
  ["ink", "pane"],
  ["ink", "gold-soft"],
  ["ink-soft", "page"],
  ["ink-soft", "pane"],
  ["soga", "page"],
  ["on-done", "done"],
  ["on-gold", "gold"],
  ["on-dip-1", "dip-1"],
  ["on-dip-2", "dip-2"],
  ["on-dip-3", "dip-3"],
  ["on-dip-4", "dip-4"],
] as const;

describe.each([
  ["light", 0],
  ["dark", 1],
] as const)("the %s theme", (_, theme) => {
  it.each(TEXT)("shows %s on %s clearly enough to read", (text, ground) => {
    expect(contrast(colour(text)[theme], colour(ground)[theme])).toBeGreaterThanOrEqual(4.5);
  });

  it("shows where fields and finished stages are", () => {
    for (const edge of ["edge", "done"]) {
      expect(contrast(colour(edge)[theme], colour("page")[theme])).toBeGreaterThanOrEqual(3);
    }
  });

  it("keeps the dark cloth readable", () => {
    // Everything on the cloth uses the dark theme's colours, whatever the theme is.
    const cloth = colour("cloth")[theme];
    for (const text of ["ink", "ink-soft", "gold", "soga"]) {
      expect(contrast(colour(text)[1], cloth), text).toBeGreaterThanOrEqual(4.5);
    }
  });
});
