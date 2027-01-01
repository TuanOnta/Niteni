import type { Film, Scene } from "../../../api/types";
import type { Camera } from "./camera";
import { isPerson } from "./people";
import { type Point, plus } from "./space";
import { placeOf, sizeOf, type Thing } from "./things";
import { bounce, clamp, mix, part, settle, smooth, spring } from "./time";
import { type Moment, ownerOf, type Timeline } from "./timeline";

/** The size of the picture. It is scaled to whatever room it gets. */
export const [WIDTH, HEIGHT] = [1280, 720];
/** Where the picture ends and the words begin. */
export const WORDS = 604;
/** How many pixels of a screen are one unit in the world. */
export const PIXELS = 100;

/** Where something stands on the stage. */
export interface Place {
  is: "person" | "thing" | "screen";
  at: Point;
  turn: number;
  size: number;
  /** In units. Only screens have them. */
  width: number;
  height: number;
  /** To the reader, or backwards when it is less than 0. A screen that lies down has -90°. */
  tip: number;
  roll: number;
  /** -1 on the left, 1 on the right, 0 in the middle. */
  side: -1 | 0 | 1;
  /** How large the table is that it stands on. */
  table: number;
  /** How far someone has turned to the way out, from 0 to 1. */
  away: number;
}

/** How large people are, for each number of those who stand on the stage without a screen. */
const PEOPLE = [1.72, 1.72, 1.72, 1.66, 1.5, 1.34];
/** How much room is between them. */
const ROOM = [0, 0, 3.1, 1.8, 1.1, 0.62];
/** How wide and high screens are, for each number of them. */
const SCREENS = [
  [6.5, 4.15],
  [6.5, 4.15],
  [5.1, 3.95],
  [4.1, 3.7],
] as const;

/** Who and what stands where in a scene, before anything has happened. */
export function setOf({ cast, screens }: Film, { stage, unaware }: Scene): Map<string, Place> {
  const pages = stage.filter((name) => name in screens).length;
  const others = stage.length - pages;
  const size = pages === 0 ? (PEOPLE[others] ?? 1.3) : pages === 3 || others > 3 ? 1.3 : 1.62;
  const [wide, high] = SCREENS[pages] ?? SCREENS[3];
  const squeeze = pages > 0 && others > 2 ? 0.88 : 1;
  const sizes = stage.map((name) => {
    const screen = screens[name];
    if (screen) {
      return screen.kind === "phone" ? ([2.6, 4.3] as const) : ([wide * squeeze, high] as const);
    }
    const looks = cast[name]?.looks ?? "user";
    return [(looks === "car" ? 2.4 : 2) * (size / 1.62), 0] as const;
  });

  const middles: number[] = [];
  let edge = 0;
  for (const [index, [width, height]] of sizes.entries()) {
    const before = sizes[index - 1];
    if (before) {
      const isScreen = [before[1] > 0, height > 0];
      edge += isScreen[0] && isScreen[1] ? 0.26 : isScreen[0] || isScreen[1] ? 0.6 : 0;
      edge += !isScreen[0] && !isScreen[1] ? (pages > 0 ? 0.3 : (ROOM[others] ?? 0.5)) : 0;
    }
    middles.push(edge + width / 2);
    edge += width;
  }

  const set = new Map<string, Place>();
  for (const [index, name] of stage.entries()) {
    const x = (middles[index] ?? 0) - edge / 2;
    const [width, height] = sizes[index] ?? [2, 0];
    const side = x < -0.6 ? -1 : x > 0.6 ? 1 : 0;
    const still = {
      turn: 0,
      tip: 0,
      roll: 0,
      side,
      table: 0,
      away: 0,
      size,
      width: 0,
      height: 0,
    } as const;
    if (height > 0) {
      const turn = clamp(x * -0.056, -0.24, 0.24);
      const at: Point = [x, 0.12, -0.75 + Math.abs(x) * 0.09];
      set.set(name, { ...still, is: "screen", at, turn, size: 1, width, height });
      continue;
    }
    const looks = cast[name]?.looks ?? "user";
    const z = pages > 0 ? 0.62 : 0.3 + Math.abs(x) * 0.12;
    if (isPerson(looks)) {
      // Someone who notices nothing looks the other way.
      const turn = name === unaware ? (side || 1) * 0.55 : side * -0.5;
      set.set(name, { ...still, is: "person", at: [x, 0, z], turn });
    } else {
      const scale = size / 1.62;
      const on = placeOf(looks as Thing);
      const table = on === "table" ? 0.9 * scale : 0;
      const at: Point = [x, on === "air" ? 1.15 * scale : table, z];
      const turn = side * -0.28;
      set.set(name, {
        ...still,
        is: "thing",
        at,
        turn,
        table,
        size: sizeOf(looks as Thing) * scale,
      });
    }
  }
  return set;
}

const between = (from: Place, to: Place, p: number): Place => ({
  ...to,
  at: [mix(from.at[0], to.at[0], p), mix(from.at[1], to.at[1], p), mix(from.at[2], to.at[2], p)],
  turn: mix(from.turn, to.turn, p),
  size: mix(from.size, to.size, p),
  width: mix(from.width, to.width, p),
  height: mix(from.height, to.height, p),
  table: mix(from.table, to.table, p),
});

/** Carved people can't walk. They hop from one foot to the other. */
function hopping(place: Place, distance: number, p: number): Place {
  const steps = Math.max(2, Math.round(distance / 1.1));
  const swing = Math.sin(Math.PI * steps * p);
  const at = plus(place.at, [0, Math.abs(swing) * 0.2, 0]);
  return { ...place, at, roll: p < 1 ? swing * 0.075 : 0 };
}

const OUTSIDE = 9.2;
const ABOVE = 7;

/** Comes onto the stage: people hop in, screens stand up, and things drop from above. */
function arriving(place: Place, now: number, start: number): Place | undefined {
  const p = part(now, start, place.is === "person" ? 0.9 : 0.75);
  if (p <= 0) {
    return undefined;
  }
  if (place.is === "screen") {
    return { ...place, tip: (spring(p) - 1) * (Math.PI / 2) };
  }
  if (place.is === "thing") {
    // The table is there first, or the thing would hang in the air.
    const table = place.table * settle(clamp(p * 2.5));
    return { ...place, table, at: plus(place.at, [0, bounce(p) * ABOVE, 0]) };
  }
  const x = mix((place.side || -1) * OUTSIDE, place.at[0], smooth(p));
  return hopping({ ...place, at: [x, 0, place.at[2]] }, 5, p);
}

/** Leaves it in the same way. */
function leaving(place: Place, now: number, start: number, length: number): Place | undefined {
  const p = part(now, start, length);
  if (p >= 1) {
    return undefined;
  }
  if (place.is === "screen") {
    return { ...place, tip: -smooth(p) * (Math.PI / 2) };
  }
  if (place.is === "thing") {
    const table = place.table * (1 - smooth(p));
    return { ...place, table, at: plus(place.at, [0, p * p * ABOVE, 0]) };
  }
  const side = place.side || 1;
  const x = mix(place.at[0], side * OUTSIDE, p ** 1.35);
  const away = clamp(p * 2.5);
  return hopping({ ...place, at: [x, 0, place.at[2]], away }, 5, p);
}

/** Everything that stands on the stage at this moment, and how it got there. */
export function standing(line: Timeline, now: number): Map<string, Place> {
  const { film, chapters, closing, moments } = line;
  const index = Math.max(
    0,
    chapters.findLastIndex(({ start }) => now >= start),
  );
  const chapter = chapters[index];
  const set = new Map<string, Place>();
  if (!chapter || now >= closing + 1) {
    return set;
  }
  const put = (name: string, place: Place | undefined) => place && set.set(name, place);
  const comesOrGoes = (name: string, scene: number, kind: "enter" | "leave") =>
    moments.find((one) => one.kind === kind && one.target === name && one.scene === scene);
  const here = setOf(film, chapter.scene);
  const last = chapters[index - 1];
  const before = last ? setOf(film, last.scene) : new Map<string, Place>();

  for (const [name, place] of before) {
    if (!here.has(name) && !comesOrGoes(name, index - 1, "leave")) {
      put(name, leaving(place, now, chapter.start, 0.45));
    }
  }
  let order = 0;
  for (const [name, place] of here) {
    const enters = comesOrGoes(name, index, "enter");
    const leaves = comesOrGoes(name, index, "leave");
    const old = comesOrGoes(name, index - 1, "leave") ? undefined : before.get(name);
    if (leaves && now >= leaves.start) {
      put(name, leaving(place, now, leaves.start, leaves.length));
    } else if (enters) {
      put(name, arriving(place, now, enters.start));
    } else if (old) {
      const walk = smooth(part(now, chapter.start + 0.1, 0.95));
      const moved = between(old, place, walk);
      const distance = Math.abs(old.at[0] - place.at[0]);
      put(name, place.is === "screen" || distance < 0.3 ? moved : hopping(moved, distance, walk));
    } else {
      const wait = index === 0 ? 0.1 : place.is === "person" ? 0.2 : 0.35;
      put(name, arriving(place, now, chapter.start + wait + order * 0.07));
      order += 1;
    }
  }
  return set;
}

export interface Sight {
  time: number;
  target: Point;
  zoom: number;
  turn: number;
}

/** Everything the camera looks at, in order. */
export function sightsOf({ film, chapters, sentences }: Timeline): Sight[] {
  return chapters.flatMap(({ scene, start, seen, end }, index) => {
    const set = setOf(film, scene);
    const places = [...set.values()];
    const pages = places.filter(({ is }) => is === "screen").length;
    const half = Math.max(
      ...places.map(({ at, width, size }) => Math.abs(at[0]) + (width ? width / 2 : size * 0.68)),
    );
    const zoom = Math.min(pages === 0 ? 108 : 94, WIDTH / 2 / (half + 0.3));
    const side = index % 2 === 0 ? 1 : -1;
    const high = pages === 0 ? 2.06 : 2.1;
    const whole: Sight = { time: start, target: [0, high, 0], zoom, turn: side * 0.075 };
    const near = sentences
      .filter((one) => one.scene === index)
      .map(({ start: time, look }, beat): Sight => {
        const place = look ? set.get(ownerOf(look)) : undefined;
        const turn = side * (0.075 - beat * 0.05);
        if (!place) {
          return { ...whole, time: beat === 0 ? start : time, turn };
        }
        const middle = place.height ? place.height / 2 + 0.22 : place.at[1] + place.size * 0.95;
        return {
          time,
          turn: turn * 0.6 + (place.is === "screen" ? place.turn * -0.35 : 0),
          zoom: zoom * 1.17,
          target: [place.at[0] * 0.8, Math.max(1.8, middle), 0],
        };
      });
    const all: Sight = { ...whole, time: seen, turn: side * -0.03, zoom: zoom * 1.02 };
    return seen < end ? [...near, all] : near;
  });
}

/** From where the film is seen at this moment. */
export function cameraAt(sights: readonly Sight[], now: number): Camera {
  const index = Math.max(
    0,
    sights.findLastIndex(({ time }) => now >= time),
  );
  const whole: Sight = { time: 0, target: [0, 2.1, 0], zoom: 94, turn: 0 };
  const to = sights[index] ?? whole;
  const from = sights[index - 1] ?? to;
  const p = smooth(part(now, to.time, 1.25));
  const drift = Math.sin(now * 0.34) * 0.022;
  return {
    target: [mix(from.target[0], to.target[0], p), mix(from.target[1], to.target[1], p), 0],
    zoom: mix(from.zoom, to.zoom, p) * (1 + Math.sin(now * 0.21) * 0.008),
    turn: mix(from.turn, to.turn, p) + drift,
    tilt: 0.2,
    distance: 23,
    at: [WIDTH / 2, 320],
  };
}

/** Where the other side of a moment stands, for everyone who looks there. */
export function partnerOf(
  moment: Moment,
  name: string,
  set: Map<string, Place>,
): Place | undefined {
  if (moment.kind === "send") {
    const { from, to } = moment.does as { from: string; to: string };
    const [giver, taker] = [ownerOf(from), ownerOf(to)];
    return giver === name ? set.get(taker) : taker === name ? set.get(giver) : undefined;
  }
  const key = ownerOf(moment.target);
  return key === name ? undefined : set.get(key);
}
