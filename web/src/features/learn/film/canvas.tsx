import { useLayoutEffect, useRef } from "react";

import { type Camera, eyeAt } from "./camera";
import { HANDS, isPerson, MOODS, type Person, person } from "./people";
import { type Box, boxOf, into, type Pen, paint, type Solid, type Stand } from "./solid";
import { piecesOf, type Thing } from "./things";

/**
 * A canvas over one part of the picture, which is painted anew each time. People have hundreds
 * of small faces. As parts of the page they would take too long: a fast screen asks for a
 * picture every 6 ms. `density` is how many dots of the screen one pixel of the drawing has.
 */
export function Painted({
  box,
  depth,
  density,
  draw,
}: {
  box: Box;
  depth: number;
  density: number;
  draw: (pen: Pen) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // A dot of the canvas lies exactly on a dot of the screen, or everything would be blurred.
  const [left, top] = [Math.floor(box.left * density), Math.floor(box.top * density)];
  const [width, height] = [Math.round(box.width * density), Math.round(box.height * density)];
  useLayoutEffect(() => {
    const pen = canvas.current?.getContext("2d");
    if (pen) {
      pen.resetTransform();
      pen.clearRect(0, 0, width, height);
      pen.setTransform(density, 0, 0, density, -left, -top);
      draw(pen);
    }
  });
  return (
    <canvas
      ref={canvas}
      width={width}
      height={height}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: width / density,
        height: height / density,
        transform: `translate(${left / density}px, ${top / density}px)`,
        zIndex: depth,
      }}
    />
  );
}

/** So many dots around a figure stay free, because its outline is smooth. */
const EDGE = 4;
/** A canvas that gets another size takes time. So it grows in steps of this many dots. */
const STEP = 64;

/** Figures on a canvas that is hardly larger than they are. */
export function Figures({
  solids,
  depth,
  camera,
  density,
}: {
  solids: readonly Solid[];
  depth: number;
  camera: Camera;
  density: number;
}) {
  const { left, top, width, height } = boxOf(solids, camera);
  const room = (size: number) => (Math.ceil((size * density + EDGE * 2) / STEP) * STEP) / density;
  return (
    <Painted
      box={{
        left: left - EDGE / density,
        top: top - EDGE / density,
        width: room(width),
        height: room(height),
      }}
      depth={depth}
      density={density}
      draw={(pen) => {
        for (const solid of solids) {
          paint(pen, solid, camera);
        }
      }}
    />
  );
}

/** A picture of someone or something, such as a photo on a page. */
export function Portrait({
  looks,
  size,
  isCut = false,
}: {
  looks: Person | Thing;
  size: number;
  /** Cut out, without a ground. */
  isCut?: boolean;
}) {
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
    : piecesOf(looks, into(stand, eyeAt(camera)), { isCarried: isCut });
  return (
    <span
      style={{
        display: "block",
        position: "relative",
        width: size,
        height: size,
        overflow: "hidden",
        ...(!isCut && { background: "#d9b67c" }),
      }}
    >
      <Painted
        box={{ left: 0, top: 0, width: size, height: size }}
        depth={0}
        density={2}
        draw={(pen) => paint(pen, { pieces, stand }, camera)}
      />
    </span>
  );
}
