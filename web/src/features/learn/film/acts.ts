import type { Cast } from "../../../api/types";
import type { Stand } from "./solid";
import { type Point, plus } from "./space";
import { PIXELS, type Place } from "./staging";
import type { State } from "./state";
import { bounce, bump, part, smooth } from "./time";
import { type Does, ownerOf } from "./timeline";

/** What someone or something looks like now, and how far it is with turning into it. */
export function appearanceOf(cast: Cast, name: string, state: State) {
  const turns = state.all(name, "become");
  const last = turns.at(-1);
  const before = turns.at(-2)?.does ?? cast;
  if (!last) {
    return { ...cast, spin: 0 };
  }
  const p = state.shareOf(last);
  // It turns around once, and shows the other looks when nobody can see its face.
  const now = p < 0.5 ? before : last.does;
  return {
    looks: now.looks,
    name: now.name ?? before.name ?? cast.name,
    spin: smooth(p) * 2 * Math.PI,
  };
}

export interface Held {
  what: string;
  since: number;
}

/** What someone holds, or what belongs to something. */
export function heldBy(name: string, { line, now }: State): Held | null {
  const takes = line.moments.flatMap(({ kind, does, target, start, length }) => {
    if (kind === "hold" && target === name) {
      return [{ what: (does as Does<"hold">).what, since: start }];
    }
    const isKept = kind === "send" && target === name && (does as Does<"send">).keep;
    return isKept ? [{ what: (does as Does<"send">).what, since: start + length * 0.95 }] : [];
  });
  const [last] = takes
    .filter(({ since }) => since <= now)
    .toSorted((one, other) => other.since - one.since);
  return last?.what ? { what: last.what, since: last.since } : null;
}

/** How far something has fallen over: 0 is upright, and 1 lies on the floor. */
function fallenShare(name: string, state: State): number {
  const last = state.last(name, "fall", "rise");
  const share = state.shareOf(last);
  return !last ? 0 : last.kind === "fall" ? 1 - bounce(share) : 1 - smooth(share);
}

/** Things jump a little when they send something, and when something arrives. */
function hopOf(name: string, { line, now }: State): number {
  let hop = 0;
  for (const one of line.moments) {
    if (one.kind === "send" && one.start <= now && now < one.start + one.length + 1) {
      const { from, to, refused } = one.does as Does<"send">;
      const arrives = one.start + (refused ? 1 : one.length * 0.93);
      hop += from === name ? bump(part(now, one.start - 0.05, 0.35)) * 0.14 : 0;
      hop += to === name ? bump(part(now, arrives, 0.38)) * (refused ? 0.05 : 0.2) : 0;
    }
  }
  return hop;
}

/** How a thing stands at this moment: it shakes, jumps, or has fallen over. */
export function standOf(name: string, place: Place, state: State) {
  const { now } = state;
  const down = fallenShare(name, state);
  const hop = hopOf(name, state);
  const shaken = state.last(name, "shake", "ring");
  const shake = shaken ? part(now, shaken.start, shaken.kind === "ring" ? 1.5 : 0.6) : 1;
  const way = place.side > 0 ? 1 : -1;
  const isInTheAir = place.table === 0 && place.at[1] > 0.5;
  const float = isInTheAir ? Math.sin(now * 1.1 + place.at[0]) * 0.07 : 0;
  const stand: Stand = {
    at: plus(place.at, [0, hop + float + Math.sin(down * Math.PI) * 0.1, 0]),
    size: place.size,
    turn: place.turn,
    roll: place.roll + way * down * 1.3 + Math.sin(shake * 34) * 0.09 * (1 - shake),
    tip: place.tip,
    stretch: 1 + hop * 0.3,
  };
  return { stand, down };
}

/** Where something is taken from, and where it is put. `other` is where it comes from or goes. */
export function anchorOf(
  target: string,
  end: "from" | "to",
  set: Map<string, Place>,
  state: State,
  onPage: (place: Place, spot: readonly [number, number], before: number) => Point,
  other: Place | undefined,
): Point {
  const place = set.get(ownerOf(target));
  if (!place) {
    return [0, 2, 0];
  }
  if (place.is === "screen") {
    const spot = state.spots.get(target);
    const middle = [(place.width * PIXELS) / 2, (place.height * PIXELS) / 2] as const;
    return onPage(place, spot ? [spot[0], spot[1]] : middle, 0.3);
  }
  const way = Math.sign((other?.at[0] ?? 0) - place.at[0]) || 1;
  if (place.is === "person") {
    const [aside, high] = end === "from" ? [0.62, 1.25] : [0.36, 0.95];
    return plus(place.at, [way * aside * place.size, high * place.size, 0.9]);
  }
  const looks = state.line.film.cast[ownerOf(target)]?.looks;
  const isGate = looks === "gate" || looks === "door";
  return plus(place.at, [way * (isGate ? 0.1 : 0.3) * place.size, 0.85 * place.size, 0.9]);
}
