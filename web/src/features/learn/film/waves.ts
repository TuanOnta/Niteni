import { type Camera, onScreen } from "./camera";
import type { Pen } from "./solid";
import { type Point, plus } from "./space";
import type { Place } from "./staging";
import type { State } from "./state";
import { bump } from "./time";

/** Where small waves begin, to which side they go, and how large they are. */
interface Wave {
  x: number;
  y: number;
  way: -1 | 1;
  large: number;
}

/** Waves come from a phone while somebody speaks, and from everything that rings. */
export function wavesOf({
  set,
  state,
  camera,
}: {
  set: Map<string, Place>;
  state: State;
  camera: Camera;
}): Wave[] {
  const speaks = state
    .talks()
    .some(({ start, length, target }) => set.has(target) && state.now < start + length);
  return [...set].flatMap(([name, { is, at, size, side, width, height }]) => {
    const from = (moved: Point, way: -1 | 1, large: number): Wave => {
      const [x, y] = onScreen(camera, plus(at, moved));
      return { x, y, way, large };
    };
    if (is === "person" && speaks && state.last(name, "pose")?.does.as === "call") {
      const way = side > 0 ? 1 : -1;
      return [from([way * size * 0.52, size * 1.56, 0.2], way, 1)];
    }
    if (!state.last(name, "ring")) {
      return [];
    }
    const [aside, high] = is === "screen" ? [width / 2, height * 0.7] : [size * 0.62, size * 1.1];
    return [from([-aside, high, 0.2], -1, 1.5), from([aside, high, 0.2], 1, 1.5)];
  });
}

/** Three arcs run out of each place, one after the other. */
export function paintWaves(pen: Pen, waves: readonly Wave[], now: number, colour: string): void {
  pen.save();
  pen.strokeStyle = colour;
  pen.lineCap = "round";
  for (const { x, y, way, large } of waves) {
    const middle = way > 0 ? 0 : Math.PI;
    for (const number of [0, 1, 2]) {
      const p = (now * 1.5 + number / 3) % 1;
      pen.beginPath();
      pen.arc(x, y, (16 + p * 40) * large, middle - Math.PI / 3, middle + Math.PI / 3);
      pen.lineWidth = (6 * (1 - p) + 1) * large;
      pen.globalAlpha = bump(p);
      pen.stroke();
    }
  }
  pen.restore();
}
