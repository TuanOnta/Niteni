import { Fragment, type ReactNode, useId } from "react";

import type { Camera } from "./camera";
import { eyeAt } from "./camera";
import { HANDS, isPerson, MOODS, type Person, person } from "./people";
import { into, paint, type Stand, type Stroke } from "./solid";
import { HEIGHT, WIDTH } from "./staging";
import { piecesOf, type Thing } from "./things";

/** A drawing that lies over the whole picture. What is nearer lies on top. */
export const Layer = ({ depth, children }: { depth: number; children: ReactNode }) => (
  <svg
    width={WIDTH}
    height={HEIGHT}
    aria-hidden="true"
    style={{ position: "absolute", left: 0, top: 0, zIndex: depth, overflow: "visible" }}
  >
    {children}
  </svg>
);

/** Painted strokes, in their order. Some of them are cut to the outline of a face. */
export function Strokes({ strokes }: { strokes: readonly Stroke[] }) {
  const id = useId();
  const groups: { inside: string | undefined; strokes: Stroke[] }[] = [];
  for (const stroke of strokes) {
    const last = groups.at(-1);
    if (last && last.inside === stroke.inside) {
      last.strokes.push(stroke);
    } else {
      groups.push({ inside: stroke.inside, strokes: [stroke] });
    }
  }
  return groups.map(({ inside, strokes: some }, index) => {
    const name = `${id}${index}`;
    const paths = some.map(({ path, fill }, order) => {
      const place = `${name}-${order}`;
      // A thin line in the same colour closes the gaps between two faces.
      return (
        <path
          key={place}
          d={path}
          fill={fill}
          stroke={fill}
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
      );
    });
    return inside ? (
      <Fragment key={name}>
        <clipPath id={name}>
          <path d={inside} />
        </clipPath>
        <g clipPath={`url(#${name})`}>{paths}</g>
      </Fragment>
    ) : (
      <g key={name}>{paths}</g>
    );
  });
}

/** A picture of someone or something, such as a photo on a page. */
export function Portrait({ looks, size }: { looks: Person | Thing; size: number }) {
  const isHead = isPerson(looks);
  const camera: Camera = {
    target: [0, isHead ? 1.22 : 0.86, 0],
    zoom: size / (isHead ? 1.5 : 2.1),
    turn: 0.24,
    tilt: 0.1,
    distance: 12,
    at: [size / 2, size / 2],
  };
  const stand: Stand = { at: [0, 0, 0], size: 1, turn: 0 };
  const pose = {
    left: HANDS.rest,
    right: HANDS.rest,
    blink: 0,
    gaze: 0.2,
    mood: MOODS.calm,
    mouth: 0,
    phone: [0, 1],
  } as const;
  const pieces = isPerson(looks)
    ? person(looks, pose, 0)
    : piecesOf(looks, into(stand, eyeAt(camera)));
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      style={{ background: "#d9b67c", display: "block" }}
    >
      <Strokes strokes={paint(pieces, stand, camera)} />
    </svg>
  );
}
