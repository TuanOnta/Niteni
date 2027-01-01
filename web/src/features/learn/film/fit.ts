import type { Line, Screen } from "../../../api/types";
import { textOf } from "./timeline";

/** How wide each letter of our font is, in hundredths of its size. It starts at the space. */
const LETTERS =
  "18 37 50 92 65 105 79 31 38 38 54 66 36 60 38 51 71 40 60 61 65 62 60 56 63 60 38 40 66 66 66 58 93 71 69 77 74 60 59 81 73 28 39 68 54 89 74 88 65 88 66 65 54 72 70 102 66 66 57 42 51 42 66 66 38 58 67 61 67 61 41 65 59 25 25 58 25 92 59 65 67 67 37 51 41 59 57 88 56 59 48 40 40 40 66"
    .split(" ")
    .map(Number);
const MONO = 60;

/** How wide a text is, when one letter is this high. */
export function widthOf(text: string, size: number, isCode = false): number {
  const letters = Array.from(text, (sign) =>
    isCode ? MONO : (LETTERS[(sign.codePointAt(0) ?? 32) - 32] ?? 66),
  );
  return (letters.reduce((sum, width) => sum + width, 0) * size) / 100;
}

/** How large everything on a screen is, when nothing has to shrink or to grow. */
export const SIZES = {
  title: 34,
  text: 25,
  small: 20,
  row: 24,
  code: 22,
  value: 112,
  sign: 40,
  gap: 11,
};

/** The room around the lines: on both sides, and above and below them. */
export function roomOf({ kind }: Screen, width: number, height: number) {
  const [head, side, foot] =
    kind === "paper" ? [104, 40, 24] : kind === "phone" ? [44, 16, 34] : [54, 24, 36];
  return { head, side, width: width - side * 2, height: height - head - foot };
}

/** How wide each column of a table is. Rows with the same number of parts share their columns. */
export type Columns = ReadonlyMap<number, readonly number[]>;

export function columnsOf(
  lines: readonly Line[],
  scale: number,
  longest: (line: Line) => string = textOf,
): Columns {
  const columns = new Map<number, number[]>();
  for (const line of lines) {
    if ("row" in line) {
      const parts = [...line.row.slice(0, -1), longest(line)];
      const widths = columns.get(parts.length) ?? parts.map(() => 0);
      const wider = parts.map((text, index) =>
        Math.max(widths[index] ?? 0, widthOf(text, SIZES.row * scale)),
      );
      columns.set(parts.length, wider);
    }
  }
  return columns;
}

/** What a line needs in a scale: its width, its height, and how many lines its text becomes. */
function needs(line: Line, longest: string, room: number, scale: number, columns: Columns) {
  const at = (size: number) => size * scale;
  const width = (text: string, size: number, isCode = false) => widthOf(text, at(size), isCode);
  // Texts go on in the next line. All others have to fit into one.
  const folded = (size: number, wide: number, more: number) => {
    const rows = Math.max(1, Math.ceil((width(longest, size) * 1.03) / wide));
    // A long word, such as an address, can't be broken.
    const words = longest.split(" ").map((word) => width(word, size));
    return { width: Math.max(...words), height: rows * at(size) * 1.24 + at(more), rows };
  };
  const whole = (wide: number, high: number) => ({ width: wide, height: at(high), rows: 1 });
  if ("title" in line) {
    return folded(SIZES.title, room, 0);
  }
  if ("text" in line) {
    return folded(SIZES.text, room, 4);
  }
  if ("small" in line) {
    return folded(SIZES.small, room, 2);
  }
  if ("said" in line) {
    return folded(23, room * 0.84 - at(36), 46);
  }
  if ("row" in line) {
    const widths = columns.get(line.row.length) ?? [];
    return whole(
      widths.reduce((sum, wide) => sum + wide + at(14), at(14)),
      44,
    );
  }
  if ("field" in line) {
    return whole(width(longest, SIZES.row) + at(36), 77);
  }
  if ("pair" in line) {
    return whole(width(line.pair[0], 21) + width(longest, SIZES.row) + at(44), 46);
  }
  if ("button" in line) {
    return whole(width(line.button, SIZES.row) + at(60), 56);
  }
  if ("value" in line) {
    // Titles are a little bolder, and so a little wider, than everything else.
    return whole(width(longest, SIZES.value) * 1.05 + at(40), 146);
  }
  if ("code" in line) {
    return whole(width(longest, SIZES.code, true) + at(24), 36);
  }
  if ("folder" in line) {
    return whole(width(line.folder[0], 21) + width(longest, 21) + at(84), 46);
  }
  if ("bar" in line) {
    return whole(width(line.bar[0], 21) + width(`${longest} %`, 21) + at(16), 52);
  }
  if ("cells" in line) {
    const cells = longest.split(" ");
    const widest = Math.max(...cells.map((cell) => width(cell, 22)), at(18));
    return whole(cells.length * (widest + at(18)), 48);
  }
  return "graph" in line ? whole(0, 128) : whole(width(line.picture[1], 21), 190);
}

/** With few lines, the letters grow. That helps everyone who watches in a small window. */
const LARGEST = 1.42;
const SMALLEST = 0.5;

/**
 * How large everything on a screen can be and still fit. `longest` knows the longest text
 * that a line will ever show, because a screen doesn't change its size while it is read.
 */
export function scaleFor(
  screen: Screen,
  width: number,
  height: number,
  longest: (line: Line) => string = textOf,
  hasSign: (line: Line) => boolean = () => false,
): number {
  const room = roomOf(screen, width, height);
  const wantedAt = (scale: number) => {
    const columns = columnsOf(screen.lines, scale, longest);
    return screen.lines.map((line) => {
      const wide = room.width - (hasSign(line) ? SIZES.sign * scale : 0);
      return { wide, ...needs(line, longest(line), wide, scale, columns) };
    });
  };
  const usual = wantedAt(1);
  for (let scale = LARGEST; scale > SMALLEST; scale -= 0.03) {
    const wanted = wantedAt(scale);
    const high = wanted.reduce((sum, line) => sum + line.height, 0);
    const gaps = Math.max(0, screen.lines.length - 1) * SIZES.gap * scale;
    // Letters only grow as long as no text has to be broken for it.
    const isWhole =
      scale <= 1 || wanted.every(({ rows }, index) => rows <= (usual[index]?.rows ?? 1));
    if (isWhole && high + gaps <= room.height && wanted.every((line) => line.width <= line.wide)) {
      return scale;
    }
  }
  return SMALLEST;
}
