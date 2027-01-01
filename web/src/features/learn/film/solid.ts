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

export interface Stroke {
  path: string;
  fill: string;
  /** Strokes with the same outline are drawn inside of it. */
  inside?: string;
}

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

const write = (corners: readonly (readonly number[])[]) =>
  `M${corners.map(([x = 0, y = 0]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;

/** Paints the pieces in their order. What hides another one has to come later. */
export function paint(
  pieces: readonly Piece[],
  stand: Stand,
  camera: Camera,
  brightness = 1,
): Stroke[] {
  const eye = into(stand, eyeAt(camera));
  const { turn, roll = 0, tip = 0 } = stand;
  const lamp = rolled(lean(spin(LAMP, -turn), -tip), -roll);
  const outline = (face: Face) =>
    write(face.corners.map((corner) => onScreen(camera, outOf(stand, corner))));
  const strokes: Stroke[] = [];
  for (const { body, of, marks = "night", inside } of pieces) {
    if (inside && !isSeenFrom(eye, inside)) {
      continue;
    }
    const clip = inside && { inside: outline(inside) };
    const colour = (face: Face) => {
      const light = (0.5 + dot(face.normal, lamp) / 2) * brightness;
      return PALETTES[face.isDark ? marks : of][Math.round(clamp(light) * SHADES)] ?? "";
    };
    // The walls of a body hardly cover each other, so all with one shade are one path.
    const shades = new Map<string, string>();
    for (const wall of body.walls) {
      if (isSeenFrom(eye, wall)) {
        shades.set(colour(wall), (shades.get(colour(wall)) ?? "") + outline(wall));
      }
    }
    strokes.push(...Array.from(shades, ([fill, path]) => ({ path, fill, ...clip })));
    for (const face of [...body.ends, ...body.marks]) {
      if (isSeenFrom(eye, face)) {
        strokes.push({ path: outline(face), fill: colour(face), ...clip });
      }
    }
  }
  return strokes;
}
