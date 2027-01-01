import { describe, expect, it } from "vitest";
import { reachOf } from "./actors";
import type { Body } from "./bodies";
import { type Camera, eyeAt } from "./camera";
import { HANDS, MOODS, PEOPLE, type Pose, person, REACH, reach } from "./people";
import { boxOf, into, type Pen, paint, type Solid, type Stand } from "./solid";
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

/** Writes down what is painted with it: how many shapes, in which colours, and every corner. */
class Notes {
  shapes = 0;
  open = 0;
  points: [number, number][] = [];
  colours = new Set<string>();
  fillStyle = "";
  strokeStyle = "";
  beginPath() {}
  closePath() {}
  stroke() {}
  clip() {}
  save() {
    this.open += 1;
  }
  restore() {
    this.open -= 1;
  }
  moveTo(x: number, y: number) {
    this.points.push([x, y]);
  }
  lineTo(x: number, y: number) {
    this.points.push([x, y]);
  }
  fill() {
    this.shapes += 1;
    this.colours.add(this.fillStyle);
  }
}

function isDrawnWell(solid: Solid, most: number) {
  const notes = new Notes();
  paint(notes as unknown as Pen, solid, camera);
  expect(notes.shapes).toBeGreaterThan(1);
  expect(notes.shapes).toBeLessThan(most);
  // Everyone has a canvas that is just large enough. Nothing may be cut off at its edge.
  const { left, top, width, height } = boxOf([solid], camera);
  const isIn = ([x, y]: readonly [number, number]) =>
    x > left - 1 && x < left + width + 1 && y > top - 1 && y < top + height + 1;
  expect(notes.points.filter((point) => !isIn(point))).toEqual([]);
  expect([...notes.colours].filter((colour) => !colour.startsWith("rgb("))).toEqual([]);
  expect(notes.open).toBe(0);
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
        const pieces = piecesOf(thing, into(stand, eyeAt(camera)), { open });
        isDrawnWell({ pieces, stand, reach: reachOf(thing, open) }, 130);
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
        isDrawnWell({ pieces: person(looks, pose, turn), stand: standAt(turn), reach: REACH }, 130);
      }
    }
  });

  it("is never cut off, while a hand goes from one gesture to another", () => {
    const hands = Object.values(HANDS);
    for (const [index, from] of hands.entries()) {
      for (const share of [0.3, 0.5, 0.7]) {
        const right = reach(from, hands[(index + 1) % hands.length] ?? from, share);
        const pose: Pose = {
          left: right,
          right,
          blink: 0,
          gaze: 0,
          mood: MOODS.calm,
          mouth: 0,
          phone: [1, -1],
        };
        const stand = { ...standAt(index), roll: 0.08, stretch: 1.1 };
        isDrawnWell({ pieces: person(looks, pose, index), stand, reach: REACH }, 130);
      }
    }
  });
});
