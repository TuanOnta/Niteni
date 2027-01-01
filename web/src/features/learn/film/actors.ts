import type { Screen } from "../../../api/types";
import { appearanceOf, type Held, heldBy, standOf } from "./acts";
import { type Camera, eyeAt } from "./camera";
import { actOf } from "./gestures";
import { isPerson, type Person, person, REACH } from "./people";
import { into, outOf, type Solid, type Stand } from "./solid";
import { lean, type Point, plus, spin } from "./space";
import { PIXELS, type Place } from "./staging";
import type { State } from "./state";
import { isThing, madeOf, piecesOf, type Thing, table } from "./things";
import { clamp, mix, part, smooth, spring } from "./time";
import { ownerOf } from "./timeline";

/** What is nearer hides what is further away, and so lies on top. */
export const depthOf = ({ at }: Place) => Math.round(at[2] * 40) + 200;

/** A spot on a screen, in the world. `before` is how far in front of it. */
export function onPage(place: Place, [u, v]: readonly [number, number], before = 0): Point {
  const local: Point = [u / PIXELS - place.width / 2, place.height - v / PIXELS, before];
  return plus(place.at, spin(lean(local, place.tip), place.turn));
}

/** Words that someone holds, on a small plate. */
export interface Plate {
  words: string;
  at: Point;
  scale: number;
}

/** Someone or something on the stage, as it looks at this moment. */
export interface Actor {
  name: string;
  depth: number;
  solids: Solid[];
  /** What it holds lies over everyone who stands as near as this actor. */
  held?: Solid;
  plate?: Plate;
}

/** What someone holds, or what hangs over a thing because it belongs to it. */
function holding(held: Held | null, stand: Stand, camera: Camera): Pick<Actor, "held" | "plate"> {
  if (!held || stand.size < 0.02) {
    return {};
  }
  const { what } = held;
  return isThing(what)
    ? { held: carried(what, stand, camera) }
    : { plate: { words: what, at: stand.at, scale: clamp(stand.size * 2) } };
}

/** Something that is carried, all in gold. */
export const carried = (thing: Thing, stand: Stand, camera: Camera): Solid => ({
  pieces: piecesOf(thing, into(stand, eyeAt(camera)), { isCarried: true }),
  stand,
  reach: reachOf(thing),
});

/** How much room a thing takes. With an open door or lid, that is more. */
export function reachOf(thing: Thing, open = 0): Solid["reach"] {
  const { width, height } = madeOf(thing, open).figure;
  return [width, height];
}

/** Some things have a part that never stands still. */
const phaseOf = (thing: Thing, now: number) =>
  thing === "gear" ? (now * 0.5) % 1 : thing === "clock" ? (now * 0.06) % 1 : undefined;

interface OnStage {
  name: string;
  place: Place;
  set: Map<string, Place>;
  state: State;
  camera: Camera;
  /** How far it has turned around while it became something else. */
  turned: number;
}

/** What is held grows out of nothing. */
const grown = (held: Held | null, now: number) => spring(part(now, held?.since ?? 0, 0.4));

function someone(looks: Person, { name, place, set, state, camera, turned }: OnStage): Actor {
  const { pose, stand: still, held, outer } = actOf(name, place, state, set);
  const stand: Stand = { ...still, turn: still.turn + turned };
  const [x, y, z] = pose[outer];
  const hand = outOf(stand, [outer === "right" ? x : -x, y, z]);
  const grip: Stand = {
    at: plus(hand, [0, 0.08, 0.12]),
    size: place.size * 0.3 * grown(held, state.now),
    turn: place.side * -0.3,
  };
  return {
    name,
    depth: depthOf(place),
    solids: [{ pieces: person(looks, pose, stand.turn), stand, reach: REACH }],
    ...holding(held, grip, camera),
  };
}

function something(looks: Thing, { name, place, state, camera, turned }: OnStage): Actor {
  const { now } = state;
  const { stand: still, down } = standOf(name, place, state);
  const stand: Stand = { ...still, turn: still.turn + turned };
  const open = (down === 0 && phaseOf(looks, now)) || smooth(state.doorway(name));
  const foot: Stand = { at: [place.at[0], 0, place.at[2]], size: place.table, turn: place.turn };
  const itself: Solid = {
    pieces: piecesOf(looks, into(stand, eyeAt(camera)), { open }),
    stand,
    brightness: mix(1, 0.5, down),
    reach: reachOf(looks, open),
  };
  // What belongs to a thing lies beside it, when the thing has fallen over.
  const float = 0.16 + Math.sin(now * 1.7) * 0.04;
  const top = madeOf(looks).figure.height + float / place.size;
  const [x, y, z] = outOf(stand, [0, top, 0.1]);
  const held = heldBy(name, state);
  const above: Stand = {
    at: [x, Math.max(0.1, y - down * 0.3), z],
    size: 0.5 * grown(held, now),
    turn: Math.sin(now * 0.9) * 0.5,
  };
  return {
    name,
    depth: depthOf(place),
    solids: [...(place.table > 0 ? [table(foot)] : []), itself],
    ...holding(held, above, camera),
  };
}

/** Everyone and everything on the stage, except for the screens. */
export function actorsOf(set: Map<string, Place>, state: State, camera: Camera): Actor[] {
  return [...set].flatMap(([name, place]) => {
    const cast = state.line.film.cast[name];
    if (place.is === "screen" || !cast) {
      return [];
    }
    const { looks, spin: turned } = appearanceOf(cast, name, state);
    const stage = { name, place, set, state, camera, turned };
    return isPerson(looks) ? someone(looks, stage) : something(looks, stage);
  });
}

/** A screen on the stage. It shakes when something hits it. */
export interface Page {
  name: string;
  screen: Screen;
  place: Place;
}

export function pagesOf(set: Map<string, Place>, state: State): Page[] {
  const { now, line } = state;
  return [...set].flatMap(([name, place]) => {
    const screen = line.film.screens[name];
    if (!screen) {
      return [];
    }
    const hit = state.last(name, "shake", "stamp");
    const shake = hit ? part(now, hit.start + (hit.kind === "stamp" ? 0.16 : 0), 0.55) : 1;
    const landed = line.moments.findLast(
      (one) => one.kind === "send" && ownerOf(one.target) === name && one.start + 1 <= now,
    );
    const nudge = landed ? part(now, landed.start + 1, 0.5) : 1;
    const roll = Math.sin(shake * 26) * 0.012 * (1 - shake);
    const tip = place.tip - Math.sin(nudge * 9) * 0.035 * (1 - nudge);
    return [{ name, screen, place: { ...place, roll, tip } }];
  });
}
