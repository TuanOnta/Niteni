import { petal, ring } from "./lines";

/** Pairs of leaves, from the foot to the tip: how high they start, and their length. */
const LEAVES = [
  [12, 21],
  [28, 17.5],
  [42, 14],
  [54, 10.5],
  [64, 7],
] as const;

const LEAF = ring(1, [petal(1.5, 20, 4.4)]);

/**
 * Pucuk rebung: a bamboo shoot, the shape inside every tumpal and in the mark.
 *
 * It is 50 wide and 100 high, and points up from the middle of its foot.
 */
export function Shoot({ shape, leaves }: { shape: string; leaves: string }) {
  return (
    <>
      <path d={SHOOT} className={shape} />
      <g className={leaves}>
        {LEAVES.map(([y, length]) =>
          [-1, 1].map((side) => (
            <path
              key={side * y}
              d={LEAF}
              transform={`translate(0 ${-y}) rotate(${side * 52}) scale(${length / 20})`}
            />
          )),
        )}
        <circle cy="-5.5" r="3.6" />
        <path d="M-0.8 -8L0 -90L0.8 -8Z" />
      </g>
    </>
  );
}

/** The outline alone, for places where the leaves would be too small to see. */
export const SHOOT = "M-25 0C-22 -38 -11 -70 0 -100C11 -70 22 -38 25 0Z";
