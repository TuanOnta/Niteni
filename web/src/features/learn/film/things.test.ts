import { describe, expect, it } from "vitest";

import type { Body } from "./bodies";
import { type Camera, eyeAt } from "./camera";
import { HANDS, MOODS, PEOPLE, type Pose, person } from "./people";
import { into, type Piece, paint, type Stand } from "./solid";
import { dot, type Point } from "./space";
import { madeOf, piecesOf, THINGS } from "./things";

const camera: Camera = {
  target: [0, 2, 0],
  zoom: 94,
  turn: 0.1,
  tilt: 0.2,
  distance: 23,
  at: [640, 320],
};
const AROUND = Array.from({ length: 6 }, (_, step) => (step * Math.PI) / 3 + 0.2);

const standAt = (turn: number): Stand => ({ at: [0, 0, 0], size: 1.4, turn });

/** How much room a body takes. It is negative when its faces look inwards. */
function volume({ walls, ends }: Body): number {
  return [...walls, ...ends].reduce((sum, { corners: [first = [0, 0, 0], ...rest] }) => {
    const parts = rest.slice(1).map(([x, y, z], index) => {
      const [a, b, c] = rest[index] ?? first;
      const across: Point = [b * z - c * y, c * x - a * z, a * y - b * x];
      return dot(first, across) / 6;
    });
    return sum + parts.reduce((one, other) => one + other, 0);
  }, 0);
}

function isDrawnWell(pieces: Piece[], stand: Stand, most: number) {
  const strokes = paint(pieces, stand, camera);
  expect(strokes.length).toBeGreaterThan(1);
  expect(strokes.length).toBeLessThan(most);
  const all = strokes.map(({ path, fill, inside }) => `${path}${fill}${inside ?? ""}`).join("");
  expect(all).not.toMatch(/NaN|Infinity|undefined/);
}

describe.each(THINGS)("a %s", (thing) => {
  const { figure } = madeOf(thing);
  const corners = figure.bodies.flatMap(({ walls }) => walls.flatMap((wall) => wall.corners));

  it("stands on the floor, and is about as large as the others", () => {
    expect(Math.min(...corners.map(([, y]) => y))).toBeGreaterThan(-0.05);
    expect(Math.max(...corners.map(([x, , z]) => Math.hypot(x, z)))).toBeLessThan(1.25);
    expect(figure.height).toBeGreaterThan(0.8);
    expect(figure.height).toBeLessThan(2);
  });

  it("is closed, with its faces to the outside", () => {
    for (const body of [...figure.bodies, ...madeOf(thing, 1).figure.bodies]) {
      expect(volume(body)).toBeGreaterThan(0);
    }
  });

  it("can be drawn from every side, open and closed", () => {
    for (const turn of AROUND) {
      for (const open of [0, 0.5, 1]) {
        const stand = standAt(turn);
        isDrawnWell(piecesOf(thing, into(stand, eyeAt(camera)), { open }), stand, 130);
      }
    }
  });
});

describe.each(PEOPLE)("someone with the looks %s", (looks) => {
  it("can be drawn from every side, with every gesture and in every mood", () => {
    const moods = Object.values(MOODS);
    for (const turn of AROUND) {
      for (const [index, hand] of Object.values(HANDS).entries()) {
        const mood = moods[index % moods.length] ?? MOODS.calm;
        const pose: Pose = {
          left: HANDS.rest,
          right: hand,
          blink: 0,
          gaze: 0.5,
          mood,
          mouth: 0.5,
          phone: [1, 1],
        };
        isDrawnWell(person(looks, pose, turn), standAt(turn), 130);
      }
    }
  });
});
