import { Fragment, type ReactNode } from "react";

import { type Actor, depthOf, onPage, type Page } from "./actors";
import { board, rectangle } from "./bodies";
import { type Camera, layInto, onScreen } from "./camera";
import { GOLD, INK, LIGHT } from "./colours";
import { Screen, written } from "./screen";
import { shapesOf } from "./solid";
import { lean, type Point, plus, spin } from "./space";
import { HEIGHT, PIXELS, type Place, WIDTH } from "./staging";
import type { State } from "./state";
import { isThing, madeOf } from "./things";
import { clamp, mix, settle, smooth } from "./time";

/** What is on the screens, laid into the picture in perspective. */
export function Pages({
  pages,
  state,
  camera,
}: {
  pages: readonly Page[];
  state: State;
  camera: Camera;
}) {
  return pages.map(({ name, screen, place }) => {
    const [width, height] = [place.width * PIXELS, place.height * PIXELS];
    const way = (point: Point) => spin(lean(point, place.tip), place.turn);
    const [along, down] = [way([1 / PIXELS, 0, 0]), way([0, -1 / PIXELS, 0])];
    const isPhone = screen.kind === "phone";
    return (
      <Fragment key={name}>
        <Frame place={place} isPhone={isPhone} camera={camera} />
        <div
          data-page={name}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width,
            height,
            transformOrigin: "0 0",
            transform: layInto(camera, onPage(place, [0, 0], 0.101), along, down),
            zIndex: depthOf(place),
          }}
        >
          <Screen name={name} page={screen} width={width} height={height} state={state} />
        </div>
        <Edge place={place} isPhone={isPhone} camera={camera} />
      </Fragment>
    );
  });
}

interface FrameProps {
  place: Place;
  isPhone: boolean;
  camera: Camera;
}

/** A drawing over the whole picture. What is nearer lies on top. */
const Over = ({ depth, children }: { depth: number; children: ReactNode }) => (
  <svg
    width={WIDTH}
    height={HEIGHT}
    aria-hidden="true"
    style={{ position: "absolute", left: 0, top: 0, zIndex: depth, overflow: "visible" }}
  >
    {children}
  </svg>
);

/** What everything does to the light on the floor. */
export function Shadows({
  set,
  camera,
  shade,
}: {
  set: Map<string, Place>;
  camera: Camera;
  shade: string;
}) {
  return (
    <Over depth={2}>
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
    </Over>
  );
}

/** The wood around a screen. */
function Frame({ place, isPhone, camera }: FrameProps) {
  const { at, turn, roll, tip, width, height } = place;
  const frame = isPhone ? 0.15 : 0.1;
  const body = board(rectangle(width + frame * 2, height + frame * 2, [0, -frame]), 0.2);
  const shapes = shapesOf(
    body,
    isPhone ? "dark" : "wood",
    { at, size: 1, turn, roll, tip },
    camera,
  );
  return (
    <Over depth={depthOf(place)}>
      {shapes.map(({ name, points, colour }) => (
        <polygon key={name} points={points} fill={colour} stroke={colour} strokeWidth="0.9" />
      ))}
    </Over>
  );
}

/** A page is laid into the picture without smoothing. This line covers its edge. */
function Edge({ place, isPhone, camera }: FrameProps) {
  const [width, height] = [place.width * PIXELS, place.height * PIXELS];
  const corners = (
    [
      [0, 0],
      [width, 0],
      [width, height],
      [0, height],
    ] as const
  ).map((corner) => onScreen(camera, onPage(place, corner, 0.102)));
  return (
    <Over depth={depthOf(place)}>
      <polygon
        points={corners.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}
        fill="none"
        stroke={isPhone ? "#2e180a" : "#6b3f1c"}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
    </Over>
  );
}

/** Words that someone holds, and numbers that run above someone. */
export function Plates({
  actors,
  set,
  state,
  camera,
}: {
  actors: readonly Actor[];
  set: Map<string, Place>;
  state: State;
  camera: Camera;
}) {
  const held = actors.flatMap(({ name, depth, plate }) => {
    if (!plate) {
      return [];
    }
    const [x, y] = onScreen(camera, plate.at);
    return (
      <Plate key={name} x={x} y={y} depth={depth + 1} scale={plate.scale}>
        {plate.words}
      </Plate>
    );
  });
  return (
    <>
      {held}
      {actors.map(({ name }) => {
        const place = set.get(name);
        return place && <Counter key={name} {...{ name, place, state, camera }} />;
      })}
    </>
  );
}

/** A few words on a small plate. Its lower edge is at this height. */
function Plate({
  x,
  y,
  depth,
  scale,
  isDark = false,
  children,
}: {
  x: number;
  y: number;
  depth: number;
  scale: number;
  isDark?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        zIndex: depth,
        transform: `translate(${x}px, ${y}px) translate(-50%, -100%) scale(${scale})`,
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
  state,
  camera,
}: {
  name: string;
  place: Place;
  state: State;
  camera: Camera;
}) {
  const count = state.last(name, "count");
  if (!count) {
    return null;
  }
  const looks = state.line.film.cast[name]?.looks ?? "";
  const high = isThing(looks) ? madeOf(looks).figure.height + 0.12 : 1.98;
  const share = state.shareOf(count);
  const { text, from, to } = count.does;
  const [x, y] = onScreen(camera, plus(place.at, [0, high * place.size + 0.1, 0]));
  return (
    <Plate x={x} y={y} depth={540} scale={settle(clamp(share * 6))} isDark>
      {text} {written(mix(from, to, smooth(share)))}
    </Plate>
  );
}
