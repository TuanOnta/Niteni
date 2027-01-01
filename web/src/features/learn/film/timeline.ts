import type { Action, Film, Line, Scene, Spoken } from "../../../api/types";
import { clamp } from "./time";

type KindsOf<A> = A extends unknown ? keyof A : never;
/** Everything that can happen. */
export type Kind = Exclude<KindsOf<Action>, "with">;
type DoesOf<A, K> = A extends unknown ? (K extends keyof A ? A[K] : never) : never;
/** What belongs to an action of this kind. */
export type Does<K extends Kind> = DoesOf<Action, K>;

/** Something that happens, and when. All times are in seconds. */
export interface Moment<K extends Kind = Kind> {
  kind: K;
  does: Does<K>;
  /** What it happens to. */
  target: string;
  start: number;
  length: number;
  /** When it stops to be seen. Most things stay. */
  until: number;
  scene: number;
}

/** When a scene is played. */
export interface Chapter {
  scene: Scene;
  /** The stage changes from here on. */
  start: number;
  /** The first sentence. */
  play: number;
  /** What can be seen of it. */
  seen: number;
  end: number;
}

export interface Sentence {
  text: string;
  start: number;
  end: number;
  /** What is looked at from nearby. */
  look: string | null;
  scene: number;
  /** Everything that happens in it has happened. */
  done: number;
}

/** Something to hear, and when. */
export interface Cue {
  by: string;
  text: string;
  at: number;
  /** Where it is in the sound file. Without that, it is only shown. */
  line: Spoken | undefined;
}

export interface Timeline {
  film: Film;
  /** The title is shown until then. */
  opening: number;
  chapters: Chapter[];
  sentences: Sentence[];
  moments: Moment[];
  cues: Cue[];
  /** Everything that could be seen, once more. */
  closing: number;
  /** The one sentence to keep. */
  keep: number;
  end: number;
}

const NARRATOR = "narrator";
/** How long the stage needs to change. */
const CHANGE = 1.05;
const SEEN = 2.5;

/** Long enough to read it in peace. */
const readingTime = (text: string) => 0.9 + text.split(" ").length * 0.3;

/** Spoken words need an end, or the voice stays up. */
const sentence = (text: string) => (/[.?!"]$/.test(text) ? text : `${text}.`);

/** It is asked once. After that, the eye is enough. `Film::lines` in Rust says the same. */
export const QUESTION = "What can be seen? ";
const seenText = (evidence: string, scene: number) =>
  `${scene === 0 ? QUESTION : ""}${sentence(evidence)}`;

export const kindOf = (action: Action) => Object.keys(action)[0] as Kind | "with";

const LENGTHS: Record<Exclude<Kind, "wait">, number> = {
  send: 1.1,
  hold: 0.5,
  open: 0.9,
  close: 0.7,
  type: 0.35,
  click: 0.95,
  add: 0.45,
  drop: 0.85,
  mark: 0.5,
  strike: 0.45,
  tick: 0.4,
  cross: 0.4,
  change: 0.9,
  stamp: 0.45,
  count: 2.2,
  read: 2.2,
  shake: 0.5,
  ring: 1.2,
  pose: 0.45,
  feel: 0.3,
  talk: 0.2,
  enter: 0.95,
  leave: 0.9,
  become: 0.8,
  fall: 0.8,
  rise: 0.7,
  time: 0.5,
};

/** These are seen until the sentence ends. */
const SHORT: readonly Kind[] = ["talk", "read", "ring"];
/** And these until the scene ends. */
const PASSING: readonly Kind[] = ["time", "count"];

export function lineOf(film: Film, target: string): Line | undefined {
  const [screen = "", id] = target.split(".");
  return film.screens[screen]?.lines.find((line) => line.id === id);
}

/** The part of a line that is typed, and that changes. */
export function textOf(line: Line): string {
  const [shown] = Object.entries(line).flatMap(([kind, value]) =>
    kind === "id" || kind === "later" ? [] : [value as string | readonly (string | number)[]],
  );
  const last = typeof shown === "string" ? shown : shown?.at(-1);
  return typeof last === "string" ? last : "";
}

/** How many steps it takes to write a line. */
const stepsOf = (line: Line | undefined): number =>
  !line
    ? 0
    : "graph" in line
      ? line.graph.length * 3
      : "cells" in line
        ? line.cells.split(" ").length * 2.4
        : textOf(line).length;

/** To whom a target belongs: a line to its screen, and everything else to itself. */
export const ownerOf = (target: string) => target.split(".")[0] ?? "";

/** What an action happens to. */
function targetOf(does: unknown): string {
  if (typeof does === "string") {
    return does;
  }
  const { at, on, who, to } = Object(does);
  return String(at ?? on ?? who ?? to ?? "");
}

/** An action of a beat, and how long it takes. */
interface Step {
  kind: Kind;
  does: unknown;
  /** It begins together with the one before it. */
  isTogether: boolean;
  length: number;
}

/** Finds the spoken lines of a film, and says how long everything takes. */
class Lengths {
  private readonly film: Film;

  constructor(film: Film) {
    this.film = film;
  }

  voiceOf(by: string, text: string): Spoken | undefined {
    return this.film.voice.find((line) => line.by === by && line.text === text);
  }

  /** How long someone speaks. Without a voice, it is the time that reading takes. */
  spoken(by: string, text: string, pause = 0.5): number {
    const line = this.voiceOf(by, text);
    return line ? (line.to - line.from) / 1000 + pause : readingTime(text);
  }

  step(action: Action): Step {
    const isTogether = "with" in action;
    let alone = action;
    while ("with" in alone) {
      alone = alone.with;
    }
    const kind = kindOf(alone) as Kind;
    return { kind, does: Object.values(alone)[0], isTogether, length: this.action(alone, kind) };
  }

  private action(action: Action, kind: Kind): number {
    if ("wait" in action) {
      return action.wait / 1000;
    }
    if ("talk" in action) {
      return LENGTHS.talk + this.spoken(action.talk.who, action.talk.text, 0.15);
    }
    if ("type" in action) {
      return LENGTHS.type + stepsOf(lineOf(this.film, action.type)) * 0.034;
    }
    if ("send" in action) {
      const { times, refused } = action.send;
      return LENGTHS.send + ((times ?? 1) - 1) * 0.13 + (refused ? 0.75 : 0);
    }
    return LENGTHS[kind as Exclude<Kind, "wait">];
  }
}

/**
 * How much time lies between the steps of a beat. What happens is spread over the sentence of
 * the narrator, so that words and pictures go together.
 */
function pauseBetween(steps: readonly Step[], voice: number): number {
  // People only speak after the narrator. So that, and what follows, doesn't count.
  const talk = steps.findIndex(({ kind }) => kind === "talk");
  const during = steps
    .slice(0, talk < 0 ? undefined : talk)
    .filter(({ isTogether }) => !isTogether);
  const busy = during.reduce((sum, { length }) => sum + length, 0);
  return clamp((voice - 1.1 - busy) / Math.max(1, during.length), 0, 0.9);
}

/** Puts the steps of a beat one after the other. Gives back when the last one is over. */
function perform(steps: readonly Step[], from: number, voice: number, scene: number) {
  const pause = pauseBetween(steps, voice);
  const moments: Moment[] = [];
  let next = from + 0.25;
  let last = next;
  for (const { kind, does, isTogether, length } of steps) {
    const isTalk = kind === "talk";
    const free = isTalk ? from + voice - 0.2 : from;
    last = Math.max(isTogether ? last : next, free);
    next = Math.max(next, last + length * (isTalk ? 1 : 0.92) + (isTogether ? 0 : pause));
    if (kind !== "wait") {
      const target = kind === "time" ? "time" : targetOf(does);
      const until = Number.POSITIVE_INFINITY;
      moments.push({ kind, does, target, start: last, length, until, scene } as Moment);
    }
  }
  return { moments, end: next - pause };
}

/** Says when everything happens. */
export function plan(film: Film): Timeline {
  const lengths = new Lengths(film);
  const cues: Cue[] = [];
  const moments: Moment[] = [];
  const sentences: Sentence[] = [];
  const chapters: Chapter[] = [];
  const cue = (at: number, text: string, by = NARRATOR) =>
    cues.push({ by, text, at, line: lengths.voiceOf(by, text) });

  const opening = Math.max(3.5, lengths.spoken(NARRATOR, film.title) + 1.1);
  cue(0.55, film.title);
  let now = opening;
  for (const [index, scene] of film.scenes.entries()) {
    const start = now;
    const play = start + CHANGE;
    now = play;
    for (const { say, look, do: actions } of scene.beats) {
      const from = now;
      const voice = say ? lengths.spoken(NARRATOR, say) : 0;
      const steps = actions.map((action) => lengths.step(action));
      const { moments: begun, end } = perform(steps, from, voice, index);
      now = Math.max(from + voice, end + 0.4);
      if (say) {
        cue(from + 0.1, say);
      }
      for (const moment of begun) {
        if (moment.kind === "talk") {
          const { who, text } = moment.does as Does<"talk">;
          cue(moment.start + 0.12, text, who);
        }
        if (SHORT.includes(moment.kind)) {
          moment.until = now;
        }
      }
      moments.push(...begun);
      const done = Math.max(...begun.map((one) => one.start + one.length), from + 0.5);
      sentences.push({ text: say ?? "", start: from, end: now, look, scene: index, done });
    }
    const seen = now;
    if (scene.evidence) {
      const text = seenText(scene.evidence, index);
      cue(seen + 0.3, text);
      now += Math.max(SEEN, lengths.spoken(NARRATOR, text) + 0.35);
    } else {
      now += 0.4;
    }
    for (const moment of moments) {
      if (PASSING.includes(moment.kind) && moment.scene === index) {
        moment.until = now;
      }
    }
    chapters.push({ scene, start, play, seen: scene.evidence ? seen : now, end: now });
  }

  const closing = now;
  const keep = closing + 1.35 + film.scenes.filter(({ evidence }) => evidence).length * 0.28;
  if (film.remember) {
    cue(keep + 0.2, film.remember);
  }
  const last = film.remember ? Math.max(4.2, lengths.spoken(NARRATOR, film.remember) + 1.4) : 3;
  return { film, opening, chapters, sentences, moments, cues, closing, keep, end: keep + last };
}

/** For people who want less movement: one still picture for each sentence. */
export function stillAt(line: Timeline, now: number): number {
  const chapter = line.chapters.findLast(({ start }) => now >= start);
  if (!chapter) {
    return line.opening - 1.1;
  }
  if (now >= line.closing) {
    return now >= line.keep ? line.end : line.keep - 0.05;
  }
  if (now >= chapter.seen) {
    return Math.max(chapter.seen, chapter.end - 0.2);
  }
  const index = line.chapters.indexOf(chapter);
  const mine = line.sentences.filter(({ scene }) => scene === index);
  const spoken = mine.findLast(({ start }) => now >= start) ?? mine[0];
  return spoken ? Math.max(spoken.start, Math.min(spoken.done + 0.2, spoken.end - 0.2)) : now;
}
