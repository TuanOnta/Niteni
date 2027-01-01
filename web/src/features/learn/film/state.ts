import { part } from "./time";
import { type Kind, type Moment, ownerOf, type Timeline } from "./timeline";

/** Where the middle of every line on a screen is, in pixels from its corner, and its height. */
export type Spots = ReadonlyMap<string, readonly [x: number, y: number, height: number]>;

/** What has happened until now. */
export class State {
  readonly line: Timeline;
  readonly now: number;
  readonly spots: Spots;
  private readonly begun: readonly Moment[];

  constructor(line: Timeline, now: number, spots: Spots = new Map()) {
    this.line = line;
    this.now = now;
    this.spots = spots;
    const isOver = ({ start, until }: Moment) => start > now || now >= until;
    this.begun = line.moments.filter((one) => !isOver(one));
  }

  /** Everything of these kinds that has happened to something, and can still be seen. */
  all<K extends Kind>(target: string, ...kinds: K[]): Moment<K>[] {
    const since = this.freshSince(target);
    const isWanted = ({ kind }: Moment): boolean => kinds.some((wanted) => wanted === kind);
    return this.begun.filter(
      (one) => one.target === target && one.start >= since && isWanted(one),
    ) as Moment<K>[];
  }

  /** The newest of it. */
  last<K extends Kind>(target: string, ...kinds: K[]): Moment<K> | undefined {
    return this.all(target, ...kinds).at(-1);
  }

  /** What people say at this moment, in the order in which they began. */
  talks(): Moment<"talk">[] {
    return this.begun.filter(({ kind }) => kind === "talk") as Moment<"talk">[];
  }

  /**
   * Whether a screen looks the same at another moment. Then it needn't be made again. Some
   * things on it, such as a pointer, are there a little longer than what they do.
   */
  isStill(screen: string, other: State): boolean {
    const [from, to] = [Math.min(this.now, other.now), Math.max(this.now, other.now)];
    const isIn = (time: number) => from <= time && time <= to;
    const happens = ({ start, length, until }: Moment) =>
      (start <= to && from <= start + length + 0.6) || isIn(until);
    return (
      this.line === other.line &&
      !this.line.chapters.some(({ start }) => isIn(start + 0.45)) &&
      !this.line.moments.some((one) => ownerOf(one.target) === screen && happens(one))
    );
  }

  /** How much of a moment is over, from 0 to 1. */
  shareOf(moment: Moment | undefined): number {
    return moment ? part(this.now, moment.start, moment.length) : 0;
  }

  share(target: string, ...kinds: Kind[]): number {
    return this.shareOf(this.last(target, ...kinds));
  }

  /** How far a screen is open: 0 is closed, and 1 is wide open. It stays like that. */
  openness(target: string, before: number): number {
    const last = this.last(target, "open", "close");
    const share = this.shareOf(last);
    return last ? (last.kind === "open" ? share : 1 - share) : before;
  }

  /** How far a door is open. Behind everyone who leaves the stage, it falls shut again. */
  doorway(target: string): number {
    const scene = this.line.chapters.findLastIndex(({ start }) => start <= this.now);
    const isOld = (this.last(target, "open", "close")?.scene ?? scene) < scene;
    const shut = isOld ? part(this.now, (this.line.chapters[scene]?.start ?? 0) + 0.1, 0.6) : 0;
    return this.openness(target, 0) * (1 - shut);
  }

  /** A screen that is fresh in a scene forgets everything that happened to it before. */
  private freshSince(target: string): number {
    const screen = ownerOf(target);
    const chapter = this.line.chapters.findLast(
      ({ scene, start }) => scene.fresh.includes(screen) && start + 0.45 <= this.now,
    );
    return chapter?.start ?? 0;
  }
}
