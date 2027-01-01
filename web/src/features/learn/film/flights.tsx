import { Fragment } from "react";

import { anchorOf } from "./acts";
import { type Camera, onScreen } from "./camera";
import { GOLD, INK } from "./colours";
import { paint, type Stand } from "./solid";
import { type Point, plus } from "./space";
import type { Place } from "./staging";
import { carried, onPage } from "./standing";
import type { State } from "./state";
import { Layer, Strokes } from "./strokes";
import { isThing, madeOf } from "./things";
import { clamp, mix, part, settle, smooth } from "./time";
import { type Does, ownerOf } from "./timeline";

interface FlightsProps {
  set: Map<string, Place>;
  state: State;
  camera: Camera;
}

const FLYING = 1.1;
const DUST = Array.from({ length: 9 }, (_, step) => step + 1);
const RAYS = Array.from({ length: 10 }, (_, ray) => (ray * Math.PI) / 5);

/** Everything that goes from one to the other, with a little gold dust behind it. */
export function Flights({ set, state, camera }: FlightsProps) {
  const { line, now } = state;
  return line.moments
    .filter(
      ({ kind, start, length }) => kind === "send" && start <= now && now < start + length + 0.5,
    )
    .map(({ does, start }) => {
      const send = does as Does<"send">;
      const many = send.times ?? 1;
      const [giver, taker] = [send.from, send.to].map((name) => set.get(ownerOf(name)));
      const a = anchorOf(send.from, "from", set, state, onPage, taker);
      const b = anchorOf(send.to, "to", set, state, onPage, giver);
      const name = `${start}-${send.from}-${send.to}`;
      return (
        <Fragment key={name}>
          {Array.from({ length: many }, (_, number) => number).map((number) => {
            const begins = start + number * 0.13;
            if (now < begins || now > begins + FLYING + (send.refused ? 0.75 : 0.5)) {
              return null;
            }
            return (
              <Flight
                key={`${name}-${number}`}
                send={send}
                from={a}
                to={b}
                // Many of them don't fly through each other.
                aside={
                  many > 1 ? [Math.sin(number * 2.4) * 0.3, Math.cos(number * 1.7) * 0.32] : [0, 0]
                }
                size={many > 1 ? 0.78 : 1}
                time={now - begins}
                camera={camera}
              />
            );
          })}
        </Fragment>
      );
    });
}

function Flight({
  send: { what, locked, refused },
  from,
  to,
  aside,
  size: large,
  time,
  camera,
}: {
  send: Does<"send">;
  from: Point;
  to: Point;
  aside: readonly [number, number];
  size: number;
  time: number;
  camera: Camera;
}) {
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
  const size = Math.min(settle(clamp(share * 5)), shrinks) * large;
  const after = part(time, FLYING * 0.94, 0.45);

  // What isn't let in jumps back, and falls to the floor.
  const fall = refused ? part(time, FLYING, 0.7) : 0;
  const back = Math.sign(from[0] - to[0]) || 1;
  const at: Point =
    fall > 0
      ? [
          to[0] + back * fall * 1.5,
          Math.max(0.2, to[1] + 1.5 * fall - (to[1] + 1.7) * fall ** 2),
          to[2] + fall * 0.5,
        ]
      : way(p);
  const isHere = refused ? fall < 1 : share < 1;
  const spins = (1 - p) * -1.1 + Math.sin(p * Math.PI * 2) * 0.75 + fall * back * 2;
  const [x, y, unit] = onScreen(camera, at);
  const [ex, ey] = onScreen(camera, to);
  const fontSize = what.length <= 11 ? 42 : what.length <= 20 ? 33 : 26;
  return (
    <>
      <Layer depth={500}>
        {share < 1 &&
          DUST.filter((step) => p - step * 0.035 > 0.02).map((step) => {
            const spot = plus(way(p - step * 0.035), [
              Math.sin(step * 5 + from[0]) * 0.09,
              Math.cos(step * 7) * 0.09 - step * 0.015,
              0,
            ]);
            const [dx, dy] = onScreen(camera, spot);
            const wide = 5.4 - step * 0.4;
            const high = 7.6 - step * 0.6;
            return (
              <path
                key={step}
                d={`M${dx} ${dy - high}l${wide} ${high}l${-wide} ${high}l${-wide} ${-high}Z`}
                fill={GOLD}
                opacity={0.95 - step * 0.09}
              />
            );
          })}
        {after > 0 && after < 1 && (
          <g
            transform={`translate(${ex} ${ey})`}
            stroke={GOLD}
            strokeWidth={7 * (1 - after)}
            strokeLinecap="round"
          >
            {RAYS.map((angle) => {
              const [near, far] = [22 + settle(after) * 44, 34 + settle(after) * 74];
              const ray = [near, far].map(
                (way) => `${Math.cos(angle) * way} ${Math.sin(angle) * way}`,
              );
              return <path key={angle} d={`M${ray.join("L")}`} />;
            })}
          </g>
        )}
        {isHere && isThing(what) && (
          <Carried what={what} at={at} size={size} spins={spins} camera={camera} />
        )}
      </Layer>
      {isHere && !isThing(what) && (
        <div
          className="font-title"
          style={{
            position: "absolute",
            left: x,
            top: y,
            zIndex: 501,
            transform: `translate(-50%, -50%) scale(${(size * unit) / 92}) rotate(${Math.sin(p * 6) * 5 + fall * back * 40}deg)`,
            background: GOLD,
            color: INK,
            border: `3px solid ${INK}`,
            padding: "8px 20px 11px",
            fontSize,
            whiteSpace: "nowrap",
            opacity: 1 - part(fall, 0.8, 0.2),
          }}
        >
          {what}
        </div>
      )}
      {isHere && locked && (
        <Layer depth={502}>
          <Carried
            what="lock"
            at={plus(at, [0.3, -0.24, 0.3])}
            size={size * 0.52}
            spins={0}
            camera={camera}
          />
        </Layer>
      )}
    </>
  );
}

function Carried({
  what,
  at,
  size,
  spins,
  camera,
}: {
  what: Parameters<typeof madeOf>[0];
  at: Point;
  size: number;
  spins: number;
  camera: Camera;
}) {
  const big = 0.72 * size;
  const high = madeOf(what).figure.height * big;
  const stand: Stand = { at: plus(at, [0, -high / 2, 0]), size: big, turn: spins + 0.3 };
  return <Strokes strokes={paint(carried(what, stand, camera), stand, camera)} />;
}
