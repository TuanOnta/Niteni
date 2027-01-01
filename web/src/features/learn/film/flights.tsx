import { carried, onPage } from "./actors";
import { anchorOf } from "./acts";
import { type Camera, onScreen } from "./camera";
import { Portrait } from "./canvas";
import { GOLD, INK } from "./colours";
import { type Pen, paint } from "./solid";
import { type Point, plus } from "./space";
import type { Place } from "./staging";
import type { State } from "./state";
import { isThing, madeOf, type Thing } from "./things";
import { clamp, mix, part, settle, smooth } from "./time";
import { type Does, ownerOf } from "./timeline";

const FLYING = 1.1;
const DUST = Array.from({ length: 9 }, (_, step) => step + 1);
const RAYS = Array.from({ length: 10 }, (_, ray) => (ray * Math.PI) / 5);

/** Something on its way from one to the other, at this moment. */
export interface Flight {
  name: string;
  what: string;
  locked: boolean;
  /** Where it is, and how large. Afterwards, only its dust and its rays are left. */
  at: Point;
  size: number;
  isHere: boolean;
  /** Where it is going. */
  to: Point;
  /** The specks of gold dust behind it. */
  dust: Point[];
  /** How far it has turned around the upright axis. */
  spins: number;
  /** How far words lean to the side, in degrees. */
  leans: number;
  opacity: number;
  /** How much of the rays is over, where it has arrived. */
  after: number;
}

/** Everything that goes from one to the other. */
export function flightsOf(set: Map<string, Place>, state: State): Flight[] {
  const { line, now } = state;
  return line.moments.flatMap(({ kind, does, start, length }) => {
    if (kind !== "send" || start > now || now >= start + length + 0.5) {
      return [];
    }
    const send = does as Does<"send">;
    const many = send.times ?? 1;
    const [giver, taker] = [send.from, send.to].map((name) => set.get(ownerOf(name)));
    const from = anchorOf(send.from, "from", set, state, onPage, taker);
    const to = anchorOf(send.to, "to", set, state, onPage, giver);
    return Array.from({ length: many }, (_, number) => number).flatMap((number) => {
      const time = now - start - number * 0.13;
      if (time < 0 || time > FLYING + (send.refused ? 0.75 : 0.5)) {
        return [];
      }
      // Many of them don't fly through each other.
      const aside: Flat =
        many > 1 ? [Math.sin(number * 2.4) * 0.3, Math.cos(number * 1.7) * 0.32] : [0, 0];
      const name = `${start}-${send.from}-${send.to}-${number}`;
      return { name, ...flightAt(send, from, to, aside, many > 1 ? 0.78 : 1, time) };
    });
  });
}

type Flat = readonly [high: number, near: number];

function flightAt(
  { what, locked, refused }: Does<"send">,
  from: Point,
  to: Point,
  aside: Flat,
  large: number,
  time: number,
): Omit<Flight, "name"> {
  const way = (p: number): Point => {
    const high = 0.75 + Math.abs(to[0] - from[0]) * 0.14;
    const arch = 4 * p * (1 - p);
    return [
      mix(from[0], to[0], p),
      mix(from[1], to[1], p) + (high + aside[0]) * arch,
      mix(from[2], to[2], p) + (1.1 + aside[1]) * Math.sin(Math.PI * p),
    ];
  };
  const share = part(time, 0, FLYING);
  const p = smooth(share);
  const shrinks = refused ? 1 : mix(1, 0.35, smooth(part(share, 0.86, 0.14)));

  // What isn't let in jumps back, and falls to the floor.
  const fall = refused ? part(time, FLYING, 0.7) : 0;
  const back = Math.sign(from[0] - to[0]) || 1;
  const fallen: Point = [
    to[0] + back * fall * 1.5,
    Math.max(0.2, to[1] + 1.5 * fall - (to[1] + 1.7) * fall ** 2),
    to[2] + fall * 0.5,
  ];
  const specks = share < 1 ? DUST.filter((step) => p - step * 0.035 > 0.02) : [];
  return {
    what,
    locked,
    to,
    at: fall > 0 ? fallen : way(p),
    size: Math.min(settle(clamp(share * 5)), shrinks) * large,
    isHere: refused ? fall < 1 : share < 1,
    dust: specks.map((step) =>
      plus(way(p - step * 0.035), [
        Math.sin(step * 5 + from[0]) * 0.09,
        Math.cos(step * 7) * 0.09 - step * 0.015,
        0,
      ]),
    ),
    spins: (1 - p) * -1.1 + Math.sin(p * Math.PI * 2) * 0.75 + fall * back * 2,
    leans: Math.sin(p * 6) * 5 + fall * back * 40,
    opacity: 1 - part(fall, 0.8, 0.2),
    after: part(time, FLYING * 0.94, 0.45),
  };
}

/** Something golden in the air. `at` is its middle. */
function paintCarried(
  pen: Pen,
  what: Thing,
  at: Point,
  size: number,
  turn: number,
  camera: Camera,
): void {
  const big = 0.72 * size;
  const high = madeOf(what).figure.height * big;
  const stand = { at: plus(at, [0, -high / 2, 0]), size: big, turn: turn + 0.3 };
  paint(pen, carried(what, stand, camera), camera);
}

export function paintFlight(pen: Pen, flight: Flight, camera: Camera): void {
  const { what, locked, at, size, isHere, to, dust, spins, after } = flight;
  pen.save();
  pen.fillStyle = pen.strokeStyle = GOLD;
  for (const [index, speck] of dust.entries()) {
    const [x, y] = onScreen(camera, speck);
    const step = index + 1;
    const [wide, high] = [5.4 - step * 0.4, 7.6 - step * 0.6];
    pen.globalAlpha = 0.95 - step * 0.09;
    pen.beginPath();
    pen.moveTo(x, y - high);
    pen.lineTo(x + wide, y);
    pen.lineTo(x, y + high);
    pen.lineTo(x - wide, y);
    pen.fill();
  }
  pen.globalAlpha = 1;
  if (after > 0 && after < 1) {
    const [x, y] = onScreen(camera, to);
    const [near, far] = [22 + settle(after) * 44, 34 + settle(after) * 74];
    pen.beginPath();
    for (const angle of RAYS) {
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      pen.moveTo(x + cos * near, y + sin * near);
      pen.lineTo(x + cos * far, y + sin * far);
    }
    pen.lineWidth = 7 * (1 - after);
    pen.lineCap = "round";
    pen.stroke();
  }
  pen.restore();
  if (isHere && isThing(what)) {
    paintCarried(pen, what, at, size, spins, camera);
    if (locked) {
      paintCarried(pen, "lock", plus(at, [0.3, -0.24, 0.3]), size * 0.52, 0, camera);
    }
  }
}

/** Words on their way. */
export function Messages({ flights, camera }: { flights: readonly Flight[]; camera: Camera }) {
  return flights.map(({ name, what, locked, at, size, isHere, leans, opacity }) => {
    if (!isHere || isThing(what)) {
      return null;
    }
    const [x, y, unit] = onScreen(camera, at);
    return (
      <div
        key={name}
        className="font-title"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          zIndex: 501,
          transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${(size * unit) / 92}) rotate(${leans}deg)`,
          background: GOLD,
          color: INK,
          border: `3px solid ${INK}`,
          padding: "8px 20px 11px",
          fontSize: what.length <= 11 ? 42 : what.length <= 20 ? 33 : 26,
          whiteSpace: "nowrap",
          opacity,
        }}
      >
        {what}
        {locked && (
          <span style={{ position: "absolute", left: "50%", top: "50%", margin: "-12px 0 0 2px" }}>
            <Portrait looks="lock" size={74} isCut />
          </span>
        )}
      </div>
    );
  });
}
