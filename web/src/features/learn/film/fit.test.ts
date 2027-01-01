import { describe, expect, it } from "vitest";

import type { Screen } from "../../../api/types";
import { scaleFor, widthOf } from "./fit";
import { line, type Shows } from "./sample-film";

const screen = (...lines: Shows[]): Screen => ({
  kind: "board",
  title: "A list",
  locked: false,
  lines: lines.map((shows) => line(null, shows)),
});
const scaleOf = (...lines: Shows[]) => scaleFor(screen(...lines), 650, 415);

describe("letters on a screen", () => {
  it("are as wide as they are", () => {
    expect(widthOf("iii", 20)).toBeLessThan(widthOf("mmm", 20) / 2);
    expect(widthOf("iii", 20, true)).toBe(widthOf("mmm", 20, true));
    expect(widthOf("abc", 40)).toBeCloseTo(widthOf("abc", 20) * 2);
  });

  it("grow when there is room, and never so far that a text breaks", () => {
    expect(scaleOf({ row: ["Rina", "ok"] })).toBeGreaterThan(1.3);
    const nearlyFull = "Our bank has changed. Please pay here today.";
    expect(scaleOf({ text: nearlyFull })).toBeLessThan(1.1);
  });

  it("shrink when a line is long, or when there are many of them", () => {
    const long = "We pay invoice 2041 on 30 March, and the other one a week later";
    expect(scaleOf({ row: ["Rina", long] })).toBeLessThan(0.9);
    const many = Array.from({ length: 9 }, (): Shows => ({ pair: ["Name", "Value"] }));
    expect(scaleOf(...many)).toBeLessThan(0.9);
  });

  it("have a size for what a line becomes later, too", () => {
    const one = screen({ value: ["Seen", "7"] });
    const later = scaleFor(one, 650, 415, () => "4.2 million");
    expect(later).toBeLessThan(scaleFor(one, 650, 415));
  });
});
