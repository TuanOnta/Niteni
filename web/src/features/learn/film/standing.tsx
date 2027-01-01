import type { ReactNode } from "react";

import { appearanceOf, heldBy, standOf } from "./acts";
import { board, rectangle } from "./bodies";
import { type Camera, eyeAt, layInto, onScreen } from "./camera";
import { GOLD, INK, LIGHT } from "./colours";
import { actOf } from "./gestures";
import { isPerson, person } from "./people";
import { Screen, written } from "./screen";
import { into, outOf, type Piece, paint, type Stand } from "./solid";
import { lean, type Point, plus, spin } from "./space";
import { PIXELS, type Place } from "./staging";
import type { State } from "./state";
import { Layer, Strokes } from "./strokes";
import { isThing, madeOf, piecesOf, type Thing, table } from "./things";
import { clamp, mix, part, settle, smooth, spring } from "./time";
import { ownerOf } from "./timeline";

interface OnStage {
  name: string;
  place: Place;
  state: State;
  set: Map<string, Place>;
  camera: Camera;
}

/** What is nearer hides what is further away, and so lies on top. */
export const depthOf = ({ at }: Place) => Math.round(at[2] * 40) + 200;

/** A spot on a screen, in the world. `before` is how far in front of it. */
export function onPage(place: Place, [u, v]: readonly [number, number], before = 0): Point {
  const local: Point = [u / PIXELS - place.width / 2, place.height - v / PIXELS, before];
  return plus(place.at, spin(lean(local, place.tip), place.turn));
}

/** Everyone and everything on the stage. */
export function Standing({ set, state, camera }: Omit<OnStage, "name" | "place">) {
  const { cast } = state.line.film;
  return [...set].map(([name, place]) => {
    const props = { name, place, state, set, camera };
    if (place.is === "screen") {
      return <Page key={name} {...props} />;
    }
    const looks = appearanceOf(cast[name] ?? { name, looks: "user" }, name, state);
    return isPerson(looks.looks) ? (
      <Someone key={name} {...props} />
    ) : (
      <Something key={name} {...props} />
    );
  });
}

const FRAME = 0.1;

function Page({ name, place, state, camera }: OnStage) {
  const { now, line } = state;
  const page = line.film.screens[name];
  if (!page) {
    return null;
  }
  const hit = state.last(name, "shake", "stamp");
  const shake = hit ? part(now, hit.start + (hit.kind === "stamp" ? 0.16 : 0), 0.55) : 1;
  const landed = line.moments.findLast(
    (one) => one.kind === "send" && ownerOf(one.target) === name && one.start + 1 <= now,
  );
  const nudge = landed ? part(now, landed.start + 1, 0.5) : 1;
  const moved: Place = {
    ...place,
    roll: Math.sin(shake * 26) * 0.012 * (1 - shake),
    tip: place.tip - Math.sin(nudge * 9) * 0.035 * (1 - nudge),
  };
  const isPhone = page.kind === "phone";
  const frame = isPhone ? FRAME * 1.5 : FRAME;
  const box = board(rectangle(place.width + frame * 2, place.height + frame * 2, [0, -frame]), 0.2);
  const stand: Stand = {
    at: moved.at,
    size: 1,
    turn: moved.turn,
    roll: moved.roll,
    tip: moved.tip,
  };
  const strokes = paint([{ body: box, of: isPhone ? "dark" : "wood" }], stand, camera, 1.05);
  const scale = 1 / PIXELS;
  const way = (point: Point) => spin(lean(point, moved.tip), moved.turn);
  const [width, height] = [place.width * PIXELS, place.height * PIXELS];
  const corners = (
    [
      [0, 0],
      [width, 0],
      [width, height],
      [0, height],
    ] as const
  ).map((corner) => {
    const [x, y] = onScreen(camera, onPage(moved, corner, 0.102));
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  const depth = depthOf(place);
  return (
    <>
      <Layer depth={depth}>
        <Strokes strokes={strokes} />
      </Layer>
      <div
        data-page={name}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width,
          height,
          transformOrigin: "0 0",
          transform: layInto(
            camera,
            onPage(moved, [0, 0], 0.101),
            way([scale, 0, 0]),
            way([0, -scale, 0]),
          ),
          zIndex: depth,
        }}
      >
        <Screen name={name} page={page} width={width} height={height} state={state} />
      </div>
      <Layer depth={depth}>
        {/* The edge of a page is laid into the picture without smoothing. This line covers it. */}
        <path
          d={`M${corners.join("L")}Z`}
          fill="none"
          stroke={isPhone ? "#2e180a" : "#6b3f1c"}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      </Layer>
    </>
  );
}

function Someone({ name, place, state, set, camera }: OnStage) {
  const cast = state.line.film.cast[name];
  if (!cast) {
    return null;
  }
  const { looks, spin: turned } = appearanceOf(cast, name, state);
  const { pose, stand, held, outer } = actOf(name, place, state, set);
  const now: Stand = { ...stand, turn: stand.turn + turned };
  const depth = depthOf(place);
  const reached = pose[outer];
  const hand = outOf(now, [reached[0] * (outer === "right" ? 1 : -1), reached[1], reached[2]]);
  return (
    <>
      <Layer depth={depth}>
        {isPerson(looks) && <Strokes strokes={paint(person(looks, pose, now.turn), now, camera)} />}
      </Layer>
      {held && (
        <Held
          what={held.what}
          at={plus(hand, [0, 0.08, 0.12])}
          size={place.size * 0.3 * spring(part(state.now, held.since, 0.4))}
          turn={place.side * -0.3}
          depth={depth + 1}
          camera={camera}
        />
      )}
      <Counter name={name} place={place} high={1.98} state={state} camera={camera} />
    </>
  );
}

/** Some things have a part that never stands still. */
const phaseOf = (thing: Thing, now: number) =>
  thing === "gear" ? (now * 0.5) % 1 : thing === "clock" ? (now * 0.06) % 1 : undefined;

function Something({ name, place, state, camera }: OnStage) {
  const cast = state.line.film.cast[name];
  if (!cast) {
    return null;
  }
  const { looks, spin: turned } = appearanceOf(cast, name, state);
  if (isPerson(looks)) {
    return null;
  }
  const { stand: still, down } = standOf(name, place, state);
  const stand: Stand = { ...still, turn: still.turn + turned };
  const open = (down === 0 && phaseOf(looks, state.now)) || smooth(state.doorway(name));
  const held = heldBy(name, state);
  const bright = mix(1, 0.5, down);
  const pieces = piecesOf(looks, into(stand, eyeAt(camera)), { open });
  const depth = depthOf(place);
  const { height } = madeOf(looks).figure;
  const float = 0.16 + Math.sin(state.now * 1.7) * 0.04;
  // What belongs to a thing lies beside it, when the thing has fallen over.
  const [x, y, z] = outOf(stand, [0, height + float / place.size, 0.1]);
  return (
    <>
      <Layer depth={depth}>
        {place.table > 0 && (
          <Strokes
            strokes={paint(
              table(),
              { at: [place.at[0], 0, place.at[2]], size: place.table, turn: place.turn },
              camera,
            )}
          />
        )}
        <Strokes strokes={paint(pieces, stand, camera, bright)} />
      </Layer>
      {held && (
        <Held
          what={held.what}
          at={[x, Math.max(0.1, y - down * 0.3), z]}
          size={0.5 * spring(part(state.now, held.since, 0.4))}
          turn={Math.sin(state.now * 0.9) * 0.5}
          depth={depth + 1}
          camera={camera}
        />
      )}
      <Counter name={name} place={place} high={height + 0.12} state={state} camera={camera} />
    </>
  );
}

/** What someone holds, or what hangs over a thing because it belongs to it. */
function Held({
  what,
  at,
  size,
  turn,
  depth,
  camera,
}: {
  what: string;
  at: Point;
  size: number;
  turn: number;
  depth: number;
  camera: Camera;
}) {
  if (size < 0.02) {
    return null;
  }
  if (isThing(what)) {
    const stand: Stand = { at, size, turn };
    const pieces = piecesOf(what, into(stand, eyeAt(camera)), { isCarried: true });
    return (
      <Layer depth={depth}>
        <Strokes strokes={paint(pieces, stand, camera)} />
      </Layer>
    );
  }
  const [x, y] = onScreen(camera, at);
  return (
    <Plate x={x} y={y} depth={depth} scale={clamp(size * 2)}>
      {what}
    </Plate>
  );
}

/** A few words on a small plate. Its lower edge is at this height. */
export function Plate({
  x,
  y,
  depth,
  scale = 1,
  isDark = false,
  children,
}: {
  x: number;
  y: number;
  depth: number;
  scale?: number;
  isDark?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: depth,
        transform: `translate(-50%, -100%) scale(${scale})`,
        transformOrigin: "50% 100%",
        background: isDark ? INK : GOLD,
        color: isDark ? LIGHT : INK,
        border: `3px solid ${isDark ? GOLD : INK}`,
        padding: "3px 13px 5px",
        fontSize: 22,
        fontWeight: 800,
        whiteSpace: "nowrap",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {children}
    </div>
  );
}

/** A number that runs, above someone or something. */
function Counter({
  name,
  place,
  high,
  state,
  camera,
}: {
  name: string;
  place: Place;
  high: number;
  state: State;
  camera: Camera;
}) {
  const count = state.last(name, "count");
  if (!count) {
    return null;
  }
  const share = state.shareOf(count);
  const { text, from, to } = count.does;
  const [x, y] = onScreen(camera, plus(place.at, [0, high * place.size + 0.1, 0]));
  return (
    <Plate x={x} y={y} depth={540} scale={settle(clamp(share * 6))} isDark>
      {text} {written(mix(from, to, smooth(share)))}
    </Plate>
  );
}

/** What everything does to the light on the floor. */
export function Shadows({
  set,
  camera,
  shade,
}: Pick<OnStage, "set" | "camera"> & { shade: string }) {
  return (
    <Layer depth={2}>
      <defs>
        <radialGradient id="film-shade">
          <stop offset="0.25" stopColor={shade} />
          <stop offset="1" stopColor={shade} stopOpacity="0" />
        </radialGradient>
      </defs>
      {[...set].map(([name, place]) => {
        const [x, y, unit] = onScreen(camera, [place.at[0] + 0.12, 0, place.at[2] - 0.05]);
        const isScreen = place.is === "screen";
        const lift = clamp((place.at[1] - place.table) * 0.45);
        const wide = isScreen ? place.width * 0.6 : place.size * 0.82;
        const isUp = isScreen ? clamp(1 + place.tip / (Math.PI / 2)) : 1;
        return (
          <ellipse
            key={name}
            cx={x}
            cy={y}
            rx={wide * unit}
            ry={(isScreen ? 0.42 : place.size * 0.36) * unit}
            fill="url(#film-shade)"
            opacity={(1 - lift) * isUp}
          />
        );
      })}
    </Layer>
  );
}

/** Pieces of something that is carried, all in gold. */
export const carried = (thing: Thing, stand: Stand, camera: Camera): Piece[] =>
  piecesOf(thing, into(stand, eyeAt(camera)), { isCarried: true });
