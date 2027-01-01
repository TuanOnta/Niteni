import { type Body, type Face, isSeenFrom } from "./bodies";
import { type Camera, eyeAt, onScreen } from "./camera";
import { dot, lean, type Point, plus, spin } from "./space";
import { clamp } from "./time";

/** What something is made of: its colour in the light, and in the shade. */
const MATERIALS = {
  skin: ["#f8e3c6", "#8f5a2c"],
  hair: ["#6e4325", "#1c0e06"],
  auburn: ["#b56a2c", "#43200c"],
  ash: ["#dccfbb", "#6d5c49"],
  cream: ["#fff6e6", "#a07a50"],
  gold: ["#f7c661", "#8a5418"],
  copper: ["#dc9a57", "#5c3110"],
  soga: ["#c27a35", "#4d280f"],
  wood: ["#8f5828", "#2e180a"],
  robe: ["#7a5032", "#1d0f07"],
  dark: ["#54351f", "#170c06"],
  night: ["#120904", "#120904"],
  ink: ["#1b100a", "#1b100a"],
  eye: ["#f2b43c", "#f2b43c"],
} as const;
export type Material = keyof typeof MATERIALS;

/** Few shades look like carved wood, and are quick to draw. */
const SHADES = 9;

function palette([lit, shade]: readonly [string, string]): string[] {
  const parts = (colour: string) =>
    [1, 3, 5].map((from) => Number.parseInt(colour.slice(from, from + 2), 16));
  const [dark, light] = [parts(shade), parts(lit)];
  return Array.from({ length: SHADES + 1 }, (_, step) => {
    const share = (step / SHADES) ** 0.9;
    const mixed = dark.map((value, index) =>
      Math.round(value + ((light[index] ?? 0) - value) * share),
    );
    return `rgb(${mixed.join(" ")})`;
  });
}

const PALETTES = Object.fromEntries(
  Object.entries(MATERIALS).map(([name, colours]) => [name, palette(colours)]),
) as Record<Material, string[]>;

/** One body, and what it is made of. */
export interface Piece {
  body: Body;
  of: Material;
  /** What its dark marks are made of. */
  marks?: Material;
  /** Only what lies inside this outline is drawn. It is a mark on a body. */
  inside?: Face;
  /** How far the body is from where it was carved. */
  at?: Point;
}

/** Where something stands, and how it is turned and stretched. Angles are in radians. */
export interface Stand {
  at: Point;
  size: number;
  /** Around the upright axis. */
  turn: number;
  /** To the side, like someone who nods over. */
  roll?: number;
  /** To the reader. */
  tip?: number;
  /** Taller and thinner, or the other way round. */
  stretch?: number;
}

/** A figure on the stage, as it looks at one moment. */
export interface Solid {
  /** In the order in which they are painted. What hides another one has to come later. */
  pieces: readonly Piece[];
  stand: Stand;
  brightness?: number;
  /** How far it goes from the middle to all sides, and how high it is, before it is stretched. */
  reach: readonly [aside: number, high: number];
}

/** A part of the picture, in pixels. */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The part of the picture in which these figures are. */
export function boxOf(solids: readonly Solid[], camera: Camera): Box {
  const corners = solids.flatMap(({ stand, reach: [aside, high] }) =>
    [0, high].flatMap((y) =>
      [-aside, aside].flatMap((x) =>
        [-aside, aside].map((z) => onScreen(camera, outOf(stand, [x, y, z]))),
      ),
    ),
  );
  const [across, down] = [corners.map(([x]) => x), corners.map(([, y]) => y)];
  const [left, top] = [Math.min(...across), Math.min(...down)];
  return { left, top, width: Math.max(...across) - left, height: Math.max(...down) - top };
}

/** What everything is drawn with. */
export type Pen = CanvasRenderingContext2D;

const rolled = ([x, y, z]: Point, angle: number): Point => {
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  return [x * cos - y * sin, x * sin + y * cos, z];
};

/** From the world of a figure into the world of the film. */
export function outOf(
  { at, size, turn, roll = 0, tip = 0, stretch = 1 }: Stand,
  [x, y, z]: Point,
): Point {
  const thin = size / Math.sqrt(stretch);
  const turned = lean(rolled([x * thin, y * size * stretch, z * thin], roll), tip);
  return plus(at, spin(turned, turn));
}

/** From the world of the film into the world of a figure. */
export function into(
  { at, size, turn, roll = 0, tip = 0, stretch = 1 }: Stand,
  point: Point,
): Point {
  const thin = size / Math.sqrt(stretch);
  const [x, y, z] = rolled(lean(spin(plus(point, at, -1), -turn), -tip), -roll);
  return [x / thin, y / (size * stretch), z / thin];
}

/** The lamp hangs on the left, in front of the stage. */
const LAMP: Point = [-0.45, 0.68, 0.58];

const UNMOVED: Point = [0, 0, 0];

/** One figure from where the reader is: where its corners are, what can be seen, how light it is. */
class Sight {
  private readonly camera: Camera;
  private readonly viewer: Point;
  private readonly lamp: Point;
  private readonly brightness: number;
  /** Where its foot is for the reader, and how far one step along each of its axes goes. */
  private readonly foot: Point;
  private readonly aside: Point;
  private readonly up: Point;
  private readonly near: Point;

  constructor(stand: Stand, camera: Camera, brightness: number) {
    const { turn, roll = 0, tip = 0 } = stand;
    this.camera = camera;
    this.brightness = brightness;
    this.viewer = into(stand, eyeAt(camera));
    this.lamp = rolled(lean(spin(LAMP, -turn), -tip), -roll);
    // All corners of a figure are turned, leaned and stretched in the same way. So that is
    // worked out once, and not for each of a few thousand corners.
    const look = (point: Point) =>
      lean(spin(plus(outOf(stand, point), camera.target, -1), camera.turn), camera.tilt);
    this.foot = look([0, 0, 0]);
    this.aside = plus(look([1, 0, 0]), this.foot, -1);
    this.up = plus(look([0, 1, 0]), this.foot, -1);
    this.near = plus(look([0, 0, 1]), this.foot, -1);
  }

  /** From where the reader looks at a body that was moved. */
  eye(moved: Point): Point {
    return plus(this.viewer, moved, -1);
  }

  shadeOf({ normal }: Face): number {
    return Math.round(clamp((0.5 + dot(normal, this.lamp) / 2) * this.brightness) * SHADES);
  }

  /** Goes to each corner of a face, as it lies in the picture. */
  trace({ corners }: Face, moved: Point, go: (x: number, y: number, isFirst: boolean) => void) {
    const { foot, aside, up, near, camera } = this;
    const [left, top] = camera.at;
    const reach = camera.zoom * camera.distance;
    let isFirst = true;
    for (const corner of corners) {
      const x = corner[0] + moved[0];
      const y = corner[1] + moved[1];
      const z = corner[2] + moved[2];
      const before = foot[2] + aside[2] * x + up[2] * y + near[2] * z;
      const unit = reach / (camera.distance - before);
      go(
        left + (foot[0] + aside[0] * x + up[0] * y + near[0] * z) * unit,
        top - (foot[1] + aside[1] * x + up[1] * y + near[1] * z) * unit,
        isFirst,
      );
      isFirst = false;
    }
  }
}

/** The walls of one body, by their shade. The lists are emptied and filled again for the next. */
const shaded = Array.from({ length: SHADES + 1 }, (): Face[] => []);

/** Paints a figure into the picture. */
export function paint(
  pen: Pen,
  { pieces, stand, brightness = 1 }: Omit<Solid, "reach">,
  camera: Camera,
): void {
  const sight = new Sight(stand, camera, brightness);
  const go = (x: number, y: number, isFirst: boolean) =>
    isFirst ? pen.moveTo(x, y) : pen.lineTo(x, y);
  const outline = (face: Face, moved: Point) => {
    sight.trace(face, moved, go);
    pen.closePath();
  };
  const fill = (faces: readonly Face[], moved: Point, colour: string | undefined) => {
    pen.beginPath();
    for (const face of faces) {
      outline(face, moved);
    }
    // A thin line in the same colour closes the gaps between two faces.
    pen.fillStyle = pen.strokeStyle = colour ?? "";
    pen.fill();
    pen.stroke();
  };

  pen.lineWidth = 0.9;
  pen.lineJoin = "round";
  for (const { body, of, marks = "night", inside, at = UNMOVED } of pieces) {
    const eye = sight.eye(at);
    if (inside && !isSeenFrom(eye, inside)) {
      continue;
    }
    if (inside) {
      pen.save();
      pen.beginPath();
      outline(inside, at);
      pen.clip();
    }
    // The walls of a body hardly cover each other, so all with one shade are one path.
    for (const wall of body.walls) {
      if (isSeenFrom(eye, wall)) {
        shaded[sight.shadeOf(wall)]?.push(wall);
      }
    }
    for (const [shade, walls] of shaded.entries()) {
      if (walls.length > 0) {
        fill(walls, at, PALETTES[of][shade]);
        walls.length = 0;
      }
    }
    for (const faces of [body.ends, body.marks]) {
      for (const face of faces) {
        if (isSeenFrom(eye, face)) {
          fill([face], at, PALETTES[face.isDark ? marks : of][sight.shadeOf(face)]);
        }
      }
    }
    if (inside) {
      pen.restore();
    }
  }
}

/** A side of a body as a shape for the page, and not for a canvas. */
export interface Shape {
  /** Which side it is. That stays the same while the body turns. */
  name: string;
  points: string;
  colour: string;
}

/** The sides of one simple body that can be seen. */
export function shapesOf(body: Body, of: Material, stand: Stand, camera: Camera): Shape[] {
  const sight = new Sight(stand, camera, 1.05);
  const eye = sight.eye(UNMOVED);
  return [...body.walls, ...body.ends].flatMap((face, side) => {
    if (!isSeenFrom(eye, face)) {
      return [];
    }
    const points: string[] = [];
    sight.trace(face, UNMOVED, (x, y) => points.push(`${x.toFixed(1)},${y.toFixed(1)}`));
    const colour = PALETTES[of][sight.shadeOf(face)] ?? "";
    return { name: `side-${side}`, points: points.join(" "), colour };
  });
}
