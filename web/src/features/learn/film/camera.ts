import { eyeOf, lean, type Point, plus, see, spin, type View } from "./space";

/** Looks at `target`. The other fields say from where, and how large everything is. */
export interface Camera extends View {
  target: Point;
}

/** Where a point of the world is in the picture, and how many pixels one unit has there. */
export const onScreen = (camera: Camera, point: Point) =>
  see(camera, plus(point, camera.target, -1));

export const eyeAt = (camera: Camera): Point => plus(camera.target, eyeOf(camera));

/**
 * Lays something flat, such as a page, into the picture, in true perspective. `along` and
 * `down` say how far one of its pixels goes in the world.
 */
export function layInto(camera: Camera, corner: Point, along: Point, down: Point): string {
  const turned = (way: Point) => lean(spin(way, camera.turn), camera.tilt);
  const { zoom, distance, at } = camera;
  const column = ([x, y, z]: Point, one: number) => {
    const w = one - z / distance;
    return [at[0] * w + zoom * x, at[1] * w - zoom * y, w] as const;
  };
  const a = column(turned(along), 0);
  const b = column(turned(down), 0);
  const c = column(turned(plus(corner, camera.target, -1)), 1);
  const cells = [a[0], a[1], 0, a[2], b[0], b[1], 0, b[2], 0, 0, 1, 0, c[0], c[1], 0, c[2]];
  return `matrix3d(${cells.map((cell) => cell.toFixed(9)).join(",")})`;
}
