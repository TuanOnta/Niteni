import { useId } from "react";

import { petal, ring } from "./lines";
import { SHOOT, Shoot } from "./shoot";

export type Point = "up" | "down" | "left" | "right";

const TURN: Record<Point, number> = { up: 0, right: 90, down: 180, left: 270 };

/** How wide a tooth is for each motif, when it is 100 long. */
const WIDTH = { eye: 136, shoot: 50, plain: 50 };

const SHAPE = { cloth: "fill-cloth", page: "fill-page", gold: "fill-gold" };

/**
 * Tumpal: the row of teeth at the end of a cloth. It fills its container along the
 * row, and `length` is how far the teeth point, in pixels.
 *
 * `from` is the area it belongs to, so that this area seems to be cut into teeth.
 */
export function Tumpal({
  from,
  point,
  length,
  motif,
  className = "",
}: {
  from: keyof typeof SHAPE;
  point: Point;
  length: number;
  motif: keyof typeof WIDTH;
  className?: string;
}) {
  const id = useId();
  const upright = point === "up" || point === "down";
  const width = (WIDTH[motif] * length) / 100;
  // The foot of a tooth lies on the side that it points away from.
  const foot = {
    up: [width / 2, length],
    down: [width / 2, 0],
    left: [length, width / 2],
    right: [0, width / 2],
  }[point];

  return (
    <svg
      aria-hidden="true"
      className={`block shrink-0 ${className}`}
      width={upright ? "100%" : length}
      height={upright ? length : "100%"}
    >
      <defs>
        <pattern
          id={id}
          patternUnits="userSpaceOnUse"
          width={upright ? width : length}
          height={upright ? length : width}
        >
          <g transform={`translate(${foot}) rotate(${TURN[point]}) scale(${length / 100})`}>
            {motif === "eye" && <EyeTooth from={from} />}
            {motif === "shoot" && (
              <Shoot shape={SHAPE[from]} leaves={from === "gold" ? "fill-on-gold" : "fill-gold"} />
            )}
            {motif === "plain" && <path d={SHOOT} className={SHAPE[from]} />}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

const EYE = ring(1, [petal(9, 54, 10)]);

/**
 * One tooth with an eye in it, because niteni means to observe. It is 136 wide and
 * 100 long, and points up from the middle of its foot.
 */
export function EyeTooth({ from }: { from: keyof typeof SHAPE }) {
  const [line, eye] =
    from === "gold" ? ["stroke-on-gold", "fill-on-gold"] : ["stroke-gold", "fill-gold"];
  return (
    <>
      <path d="M-68 0C-57 -38 -27 -72 0 -100C27 -72 57 -38 68 0Z" className={SHAPE[from]} />
      <path
        d="M-49 0C-41 -30 -20 -56 0 -76C20 -56 41 -30 49 0"
        className={`fill-none ${line}`}
        strokeWidth="4.5"
      />
      <path d={EYE} className={eye} />
    </>
  );
}
