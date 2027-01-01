/**
 * The maths behind films: where a point lies in the picture, and which side of a thing
 * someone sees. A flat canvas is enough to draw that. It needs no graphics card, which virtual
 * machines often lack.
 */

/** Where something is: to the right, up, and towards the reader. */
export type Point = readonly [x: number, y: number, z: number];

/** Goes from the first point in the direction of the second one, `times` as far. */
export function plus([a, b, c]: Point, [x, y, z]: Point, times = 1): Point {
  return [a + x * times, b + y * times, c + z * times];
}

/** How much two directions agree. Every face of every figure asks that for each picture. */
export const dot = (one: Point, other: Point): number =>
  one[0] * other[0] + one[1] * other[1] + one[2] * other[2];

/** Turns a point around the axis that stands in the middle, anticlockwise from above. */
export function spin([x, y, z]: Point, angle: number): Point {
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  return [x * cos + z * sin, y, z * cos - x * sin];
}

/** Leans a point towards the reader, around the line from left to right. */
export function lean([x, y, z]: Point, angle: number): Point {
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  return [x, y * cos - z * sin, z * cos + y * sin];
}

/** How the reader looks at the middle of the stage. Angles are in radians. */
export interface View {
  /** How far the stage is turned, like a turntable. */
  turn: number;
  /** How far the reader looks down on it. */
  tilt: number;
  /** From the reader to the middle. */
  distance: number;
  /** Where the middle is on the screen, in pixels: to the right and down. */
  at: readonly [x: number, y: number];
  /** How many pixels one unit has there. What is further away is smaller. */
  zoom: number;
}

/** Where a point is on the screen, and how large one unit is there. */
export function see(view: View, point: Point): [x: number, y: number, unit: number] {
  const [x, y, near] = lean(spin(point, view.turn), view.tilt);
  const unit = (view.zoom * view.distance) / (view.distance - near);
  return [view.at[0] + x * unit, view.at[1] - y * unit, unit];
}

/** Where the reader is. */
export function eyeOf({ turn, tilt, distance }: View): Point {
  return spin(lean([0, 0, distance], -tilt), -turn);
}
