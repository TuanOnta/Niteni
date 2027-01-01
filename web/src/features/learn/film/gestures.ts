import type { Gesture } from "../../../api/types";
import { type Held, heldBy } from "./acts";
import { HANDS, MOODS, type Pose, reach } from "./people";
import type { Stand } from "./solid";
import { type Point, plus } from "./space";
import { type Place, partnerOf } from "./staging";
import type { State } from "./state";
import { bump, clamp, mix, part, smooth } from "./time";
import { type Does, type Kind, type Moment, ownerOf } from "./timeline";

type OnStage = Map<string, Place>;
type Hand = "left" | "right";

/** People raise a hand for these. */
const HANDLED: readonly Kind[] = [
  "type",
  "click",
  "mark",
  "strike",
  "tick",
  "cross",
  "change",
  "stamp",
  "open",
  "close",
  "add",
  "drop",
];
/** And they look at these. */
const LOUD: readonly Kind[] = ["ring", "shake", "fall", "become", "enter", "talk", "count"];

/** As far as people turn to something. */
const TURNED = 0.62;

/** Different people blink at different times. */
const seedOf = (name: string) =>
  [...name].reduce((sum, sign) => (sum * 31 + sign.charCodeAt(0)) % 997, 7) / 997;

/** From 0 to 1 and back to 0: it comes before `start`, and goes after `end`. */
const during = (now: number, start: number, come: number, end: number, go: number) =>
  smooth(part(now, start, come)) * (1 - smooth(part(now, end, go)));

const sideOf = (place: Place, other: Place | undefined): Hand =>
  (other?.at[0] ?? 0) >= place.at[0] ? "right" : "left";

/** Everything that one person has to do with in a scene. */
class Role {
  readonly name: string;
  readonly place: Place;
  readonly state: State;
  readonly set: OnStage;
  readonly scene: number;
  /** Everything in this scene that has begun, or is about to. */
  readonly moments: readonly Moment[];
  private readonly unaware: string | null;

  constructor(name: string, place: Place, state: State, set: OnStage) {
    const { line, now } = state;
    this.name = name;
    this.place = place;
    this.state = state;
    this.set = set;
    this.scene = line.chapters.findLastIndex(({ start }) => now >= start);
    this.unaware = line.chapters[this.scene]?.scene.unaware ?? null;
    this.moments = line.moments.filter(
      ({ scene, start }) => scene === this.scene && start <= now + 0.3,
    );
  }

  /** Whether this person works on a screen: the nearest one who knows about it does. */
  worksOn({ kind, target }: Moment): boolean {
    const screen = this.set.get(ownerOf(target));
    const people = [...this.set].filter(
      ([name, { is }]) => is === "person" && name !== this.unaware,
    );
    const away = ([, { at }]: [string, Place]) => Math.abs(at[0] - (screen?.at[0] ?? 0));
    const [nearest] = people.toSorted((one, other) => away(one) - away(other));
    return HANDLED.includes(kind) && nearest?.[0] === this.name;
  }

  /** What this person looks at while something happens. */
  sees(moment: Moment): Place | undefined {
    if (moment.kind === "talk" && moment.target === this.name) {
      const others = [...this.set].filter(
        ([name, { is }]) => name !== this.name && is !== "screen",
      );
      const away = ({ at }: Place) => Math.abs(at[0] - this.place.at[0]);
      return others.map(([, other]) => other).toSorted((one, two) => away(one) - away(two))[0];
    }
    const isSent = moment.kind === "send";
    const isIgnored = this.name === this.unaware && !isSent;
    const isSeen = isSent || LOUD.includes(moment.kind) || this.worksOn(moment);
    return isSeen && !isIgnored ? partnerOf(moment, this.name, this.set) : undefined;
  }

  /** Everyone turns to what happens, except for those who don't notice it. */
  turn(): number {
    const { place } = this;
    let [before, towards, since] = [place.turn, place.turn, 0];
    for (const moment of this.moments) {
      const other = this.sees(moment);
      const turn = other ? clamp((other.at[0] - place.at[0]) * 0.2, -TURNED, TURNED) : towards;
      if (Math.abs(turn - towards) > 0.02) {
        const begins = moment.start - 0.15;
        before = mix(before, towards, smooth(part(begins, since, 0.4)));
        [towards, since] = [turn, begins];
      }
    }
    return mix(before, towards, smooth(part(this.state.now, since, 0.4)));
  }

  /** Where both hands are, and how much of a phone is at the ear. `inner` points to the others. */
  hands(inner: Hand, outer: Hand, held: Held | null) {
    const { name, state } = this;
    const { now } = state;
    const at: Record<Hand, Point> = { left: HANDS.rest, right: HANDS.rest };
    const move = (hand: Hand, to: Point, share: number) => {
      at[hand] = reach(at[hand], to, share);
    };
    move(outer, HANDS.carry, held ? smooth(part(now, held.since, 0.35)) : 0);

    // A gesture lasts until the scene ends. Only a phone stays at the ear.
    const begins = state.line.chapters[this.scene]?.start ?? 0;
    const poses = state.all(name, "pose").slice(-2);
    const isAtTheHead = (gesture: Gesture) => gesture === "call" || gesture === "chin";
    let phone = 0;
    for (const [step, { does, start, scene }] of poses.entries()) {
      const gesture = does.as;
      const next = poses[step + 1]?.start ?? Number.POSITIVE_INFINITY;
      const isOld = scene < this.scene && gesture !== "call";
      const share =
        during(now, start, 0.5, next, 0.5) * (isOld ? 1 - smooth(part(now, begins, 0.4)) : 1);
      move(isAtTheHead(gesture) ? outer : inner, HANDS[gesture], share);
      phone = gesture === "call" ? Math.max(phone, share) : phone;
    }

    for (const moment of this.moments) {
      const { kind, does, start, length, target } = moment;
      const end = start + length;
      if (kind === "send") {
        const { from, to, times } = does as Does<"send">;
        const hand = sideOf(this.place, partnerOf(moment, name, this.set));
        // After the last one of many, the arm comes down.
        const last = start + ((times ?? 1) - 1) * 0.13;
        if (from === name) {
          move(hand, HANDS.up, during(now, start - 0.3, 0.3, last, 0.22));
          move(hand, HANDS.point, during(now, last, 0.22, last + 0.5, 0.5));
        } else if (to === name) {
          move(hand, HANDS.give, bump(part(now, start + 0.5, 1.2)));
        }
      } else if (this.worksOn(moment)) {
        const hand = sideOf(this.place, this.set.get(ownerOf(target)));
        move(hand, HANDS.point, during(now, start - 0.25, 0.3, end + 0.15, 0.4));
      } else if (kind === "talk" && target === name) {
        const waves = bump(part(now, start, Math.min(1.8, length)));
        move(inner, HANDS.give, waves * (0.75 + 0.25 * Math.sin(now * 9)));
      }
    }
    return { ...at, phone };
  }

  /** How far someone jumps, when they throw, catch or begin to speak. */
  hop(): number {
    const { name, state } = this;
    return this.moments.reduce((hop, { kind, does, start, length, target }) => {
      if (kind === "talk" && target === name) {
        return hop + bump(part(state.now, start, 0.35)) * 0.18;
      }
      if (kind !== "send") {
        return hop;
      }
      const { from, to } = does as Does<"send">;
      const throws = from === name ? bump(part(state.now, start - 0.1, 0.4)) * 0.16 : 0;
      const catches = to === name ? bump(part(state.now, start + length * 0.92, 0.4)) * 0.2 : 0;
      return hop + (from === name ? throws : catches);
    }, 0);
  }

  /** How far the mouth is open. It moves as long as someone speaks. */
  mouth(): number {
    const { now } = this.state;
    const speaks = this.moments.some(
      ({ kind, target, start, length }) =>
        kind === "talk" && target === this.name && now > start + 0.1 && now < start + length - 0.15,
    );
    return speaks ? Math.abs(Math.sin(now * 11)) * (0.6 + 0.4 * Math.sin(now * 5)) : 0;
  }

  /** What the face shows, between the last two moods. */
  mood(): Pose["mood"] {
    const feels = this.state.all(this.name, "feel").slice(-2);
    const last = feels.at(-1);
    const before = feels.length === 2 ? feels[0] : undefined;
    const share = last ? smooth(part(this.state.now, last.start, 0.3)) : 0;
    const [from, to] = [MOODS[before?.does.as ?? "calm"], MOODS[last?.does.as ?? "calm"]];
    return [mix(from[0], to[0], share), mix(from[1], to[1], share), mix(from[2], to[2], share)];
  }
}

/** How someone stands at this moment, and what their hands and their face do. */
export function actOf(name: string, place: Place, state: State, set: OnStage) {
  const { now } = state;
  const role = new Role(name, place, state, set);
  const seed = seedOf(name);
  const turned = role.turn();
  const isRight = place.side < 0 || (place.side === 0 && turned >= 0);
  const [inner, outer]: [Hand, Hand] = isRight ? ["right", "left"] : ["left", "right"];
  const held = heldBy(name, state);
  const { left, right, phone } = role.hands(inner, outer, held);
  const hop = role.hop();

  // An attacker looks around more than others.
  const nervous = state.line.film.cast[name]?.looks === "hood" ? 0.5 : 0.25;
  const pose: Pose = {
    left,
    right,
    blink: bump(part((now + seed * 3.4) % (3.1 + seed), 0, 0.16)),
    gaze: clamp(turned * 1.4, -0.75, 0.75) + Math.sin(now * (1.1 + seed) + seed * 9) * nervous,
    mood: role.mood(),
    mouth: role.mouth(),
    phone: [phone, outer === "right" ? 1 : -1],
  };
  const shaken = state.last(name, "shake");
  const shake = shaken ? part(now, shaken.start, 0.6) : 0;
  const breath = 1 + Math.sin(now * 1.9 + seed * 8) * 0.008;
  const stand: Stand = {
    at: plus(place.at, [Math.sin(shake * 30) * 0.05 * (1 - shake), hop, 0]),
    size: place.size,
    turn: mix(turned, (place.side || 1) * 1.2, place.away),
    roll: place.roll + Math.sin(now * 1.3 + seed * 5) * 0.012,
    tip: place.tip,
    stretch: breath * (1 + hop * 0.25),
  };
  return { pose, stand, held, outer };
}
