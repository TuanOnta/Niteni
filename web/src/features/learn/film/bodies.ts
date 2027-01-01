import { dot, lean, type Point, plus, spin } from "./space";

/** A point of an outline: to the right and up. */
export type Flat = readonly [x: number, y: number];

/** One flat side of a body. */
export interface Face {
  /** Anticlockwise, for someone who looks at it. */
  corners: readonly Point[];
  /** Points straight out of the body. */
  normal: Point;
  /** How far the face is from the middle of the figure, along `normal`. */
  offset: number;
  /** Dark, like a screen or the socket of an eye. */
  isDark: boolean;
}

/** One solid thing. Figures are put together from several. */
export interface Body {
  /** All around it. */
  walls: readonly Face[];
  /** The cut sides of a board, or the top and the foot of something from a lathe. */
  ends: readonly Face[];
  /** Painted on the outside. */
  marks: readonly Face[];
  middle: Point;
}

/** A face of `inner`, with all of `inner` behind it and all of `outer` before it. */
interface Parting {
  inner: Body;
  outer: Body;
  face: Face;
}

/** Everything that belongs to one actor. It stands on the ground, around the middle. */
export interface Figure {
  bodies: readonly Body[];
  partings: readonly Parting[];
  height: number;
  /** How far it goes from the middle to any side. */
  width: number;
}

function face(corners: readonly Point[], isDark = false): Face {
  // Newell's method. It also works when two corners are in the same place.
  let normal: Point = [0, 0, 0];
  corners.forEach(([x, y, z], index) => {
    const [a, b, c] = corners[(index + 1) % corners.length] ?? [x, y, z];
    normal = plus(normal, [(y - b) * (z + c), (z - c) * (x + a), (x - a) * (y + b)]);
  });
  normal = plus([0, 0, 0], normal, 1 / (Math.hypot(...normal) || 1));
  return { corners, normal, offset: dot(normal, corners[0] ?? [0, 0, 0]), isDark };
}

/** Whether someone at this point can see the face, as long as nothing stands before it. */
export const isSeenFrom = (point: Point, face: Face): boolean =>
  dot(face.normal, point) > face.offset;

const cornersOf = (faces: readonly Face[]) => faces.flatMap(({ corners }) => corners);

function body(walls: Face[], ends: Face[], marks: readonly Face[] = []): Body {
  const corners = cornersOf([...walls, ...ends]);
  const sum = corners.reduce<Point>((total, corner) => plus(total, corner), [0, 0, 0]);
  return { walls, ends, marks, middle: plus([0, 0, 0], sum, 1 / corners.length) };
}

/** Cut out of a board that stands upright. The outline runs anticlockwise. */
export function board(outline: readonly Flat[], thickness: number, ...marks: Face[]): Body {
  const half = thickness / 2;
  const walls = outline.map(([x, y], index) => {
    const [a, b] = outline[(index + 1) % outline.length] ?? [x, y];
    return face([
      [x, y, half],
      [x, y, -half],
      [a, b, -half],
      [a, b, half],
    ]);
  });
  const back = outline.map(([x, y]): Point => [x, y, -half]).reverse();
  return body(walls, [face(back), face(outline.map(([x, y]) => [x, y, half]))], marks);
}

/** Made on a lathe, like a candlestick. The profile runs upwards, and has no dents. */
export function turned(
  profile: readonly (readonly [radius: number, height: number])[],
  sides = 20,
): Body {
  const rings = profile.map(([radius, height]) =>
    Array.from({ length: sides }, (_, side): Point => {
      const angle = (side * 2 * Math.PI) / sides;
      return [radius * Math.sin(angle), height, radius * Math.cos(angle)];
    }),
  );
  const walls = rings.slice(1).flatMap((high, index) => {
    const low = rings[index] ?? high;
    return low.map((corner, side) => {
      const next = (side + 1) % sides;
      return face([corner, low[next] ?? corner, high[next] ?? corner, high[side] ?? corner]);
    });
  });
  const [foot = [], top = []] = [rings[0], rings.at(-1)];
  return body(walls, [face(foot.toReversed()), face(top)]);
}

/** A ball around the middle. */
export function ball(radius: number, sides = 16): Body {
  const steps = sides / 2;
  const profile = Array.from({ length: steps + 1 }, (_, step) => {
    const angle = (step * Math.PI) / steps;
    return [radius * Math.sin(angle), -radius * Math.cos(angle)] as const;
  });
  return turned(profile, sides);
}

/** Something painted on the front, this far before the middle. */
export function mark(outline: readonly Flat[], depth: number, isDark = true): Face {
  return face(
    outline.map(([x, y]) => [x, y, depth]),
    isDark,
  );
}

/** A hole that goes all the way through a board. */
export function hole(outline: readonly Flat[], thickness: number): Face[] {
  const back = outline.map(([x, y]): Point => [x, y, -thickness / 2]).reverse();
  return [mark(outline, thickness / 2), face(back, true)];
}

/** Something painted around the front of a ball. */
export function markBall(outline: readonly Flat[], radius: number): Face {
  return face(
    outline.map(([x, y]) => [x, y, Math.sqrt(Math.max(0, radius ** 2 - x ** 2 - y ** 2))]),
    true,
  );
}

export function paint(body: Body, ...marks: Face[]): Body {
  return { ...body, marks: [...body.marks, ...marks] };
}

/** Puts a body somewhere else, and leans or spins it before that. */
export function put(on: Body, to: Point, { leaning = 0, spinning = 0 } = {}): Body {
  const move = (faces: readonly Face[]) =>
    faces.map(({ corners, isDark }) =>
      face(
        corners.map((corner) => plus(spin(lean(corner, leaning), spinning), to)),
        isDark,
      ),
    );
  return body(move(on.walls), move(on.ends), move(on.marks));
}

/** Bodies that touch may overlap by this much. */
const TOUCH = 1e-6;

function partingOf(inner: Body, outer: Body): Parting | undefined {
  const faces = [...inner.walls, ...inner.ends];
  const [mine, others] = [cornersOf(faces), cornersOf([...outer.walls, ...outer.ends])];
  const face = faces.find(
    ({ normal, offset }) =>
      others.every((corner) => dot(normal, corner) > offset - TOUCH) &&
      mine.every((corner) => dot(normal, corner) < offset + TOUCH),
  );
  return face && { inner, outer, face };
}

export function figure(...bodies: Body[]): Figure {
  const partings = bodies.flatMap((one, index) =>
    bodies
      .slice(index + 1)
      .flatMap((other) => partingOf(one, other) ?? partingOf(other, one) ?? []),
  );
  const corners = bodies.flatMap(({ walls }) => cornersOf(walls));
  const height = Math.max(...corners.map(([, y]) => y));
  return {
    bodies,
    partings,
    height,
    width: Math.max(...corners.map(([x, , z]) => Math.hypot(x, z))),
  };
}

/** The bodies in the order in which they are painted: what hides another one comes later. */
export function inOrder({ bodies, partings }: Figure, eye: Point): Body[] {
  const hidden = new Map(bodies.map((body) => [body, new Set<Body>()]));
  for (const { inner, outer, face } of partings) {
    const [near, far] = isSeenFrom(eye, face) ? [outer, inner] : [inner, outer];
    hidden.get(near)?.add(far);
  }
  const away = ({ middle }: Body) => Math.hypot(...plus(eye, middle, -1));
  const left = bodies.toSorted((one, other) => away(other) - away(one));
  const order: Body[] = [];
  while (left.length > 0) {
    const next = left.findIndex((body) => !left.some((other) => hidden.get(body)?.has(other)));
    order.push(...left.splice(Math.max(0, next), 1));
  }
  return order;
}

export function rectangle(width: number, height: number, [x, y]: Flat = [0, 0]): Flat[] {
  const [left, right] = [x - width / 2, x + width / 2];
  return [
    [left, y],
    [right, y],
    [right, y + height],
    [left, y + height],
  ];
}

/** Part of a circle, anticlockwise. The angles are in degrees, and 0 is on the right. */
export function arc([x, y]: Flat, radius: number, from: number, to: number, steps = 12): Flat[] {
  return Array.from({ length: steps + 1 }, (_, step) => {
    const angle = ((from + ((to - from) * step) / steps) * Math.PI) / 180;
    return [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
  });
}

export function circle(middle: Flat, radius: number, steps = 18): Flat[] {
  return arc(middle, radius, 0, 360, steps).slice(1);
}

/** A curve from one point to another, pulled towards the two in between. Without its end. */
export function curve(from: Flat, one: Flat, two: Flat, to: Flat, steps = 6): Flat[] {
  return Array.from({ length: steps }, (_, step) => {
    const t = step / steps;
    const at = (axis: 0 | 1) =>
      (1 - t) ** 3 * from[axis] +
      3 * (1 - t) ** 2 * t * one[axis] +
      3 * (1 - t) * t ** 2 * two[axis] +
      t ** 3 * to[axis];
    return [at(0), at(1)];
  });
}
