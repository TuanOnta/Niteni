/**
 * The maths behind the motifs. Every shape points up from the centre of a circle,
 * and `ring` copies it around that circle.
 */

type Point = readonly [x: number, y: number];

/** A curved line: where it starts, then three points for each curve. */
export type Line = readonly Point[];

const short = (value: number) => Number(value.toFixed(1));

function write(line: Line, degrees = 0): string {
  const angle = (degrees * Math.PI) / 180;
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  const points = line.map(([x, y]) => `${short(x * cos - y * sin)} ${short(x * sin + y * cos)}`);
  return `M${points[0]}C${points.slice(1).join(" ")}`;
}

/** Draws the same lines `count` times around the centre. `turn` moves them on by part of a step. */
export function ring(count: number, lines: readonly Line[], turn = 0): string {
  return Array.from({ length: count }, (_, step) =>
    lines.map((line) => write(line, ((step + turn) * 360) / count)).join(""),
  ).join("");
}

/** Cecek: dots around the centre. Give the path a wide stroke with round ends. */
export function dots(count: number, radius: number, turn = 0): string {
  const dot: Point = [0, -radius];
  return ring(count, [[dot, dot, dot, dot]], turn);
}

/** A petal that is pointed at both ends. */
export function petal(from: number, to: number, width: number): Line {
  const at = (part: number) => -from - (to - from) * part;
  return [
    [0, at(0)],
    [width * 1.25, at(0.28)],
    [width * 1.05, at(0.7)],
    [0, at(1)],
    [-width * 1.05, at(0.7)],
    [-width * 1.25, at(0.28)],
    [0, at(0)],
  ];
}

/** A petal that stands on a wide foot, like a fish scale. */
export function scale(from: number, to: number, width: number): Line {
  const at = (part: number) => -from - (to - from) * part;
  return [
    [-width, at(0)],
    [-width * 1.18, at(0.45)],
    [-width * 0.62, at(0.74)],
    [0, at(1)],
    [width * 0.62, at(0.74)],
    [width * 1.18, at(0.45)],
    [width, at(0)],
  ];
}

/** Sawut: the fine lines inside a petal. */
export function veins(from: number, to: number, width: number, pairs: number): Line[] {
  const at = (part: number) => -from - (to - from) * part;
  const middle: Line = [
    [0, at(0.12)],
    [0, at(0.3)],
    [0, at(0.6)],
    [0, at(0.86)],
  ];
  const sides = Array.from({ length: pairs }, (_, index) => {
    const out = (index + 1) / (pairs + 1);
    const x = width * 0.78 * out;
    return [-1, 1].map(
      (side): Line => [
        [side * x * 0.5, at(0.16 + 0.1 * out)],
        [side * x * 0.9, at(0.33)],
        [side * x * 0.95, at(0.56 - 0.12 * out)],
        [side * x * 0.72, at(0.8 - 0.42 * out * out)],
      ],
    );
  });
  return [middle, ...sides.flat()];
}
