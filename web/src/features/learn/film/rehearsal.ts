import { useEffect, useState } from "react";

import { inTurn } from "./print";
import { hasGraphicsCard } from "./room";
import type { Timeline } from "./timeline";

/** Everything that was rehearsed since the app was opened, in this film or in another one. */
const rehearsed = new Set<string>();

/** Near the beginning of something, in the middle, and near its end. */
const PARTS = [0.25, 0.5, 0.8];

/** Everything that happens in a film: people walk in, a new dye runs over the cloth, and so on. */
function eventsOf({ chapters, moments }: Timeline) {
  const changes = chapters.map(({ start, scene: { side } }, index) => {
    const isDyed = index > 0 && chapters[index - 1]?.scene.side !== side;
    return { kind: isDyed ? "dye" : "walk", start, length: 1 };
  });
  return [...changes, ...moments];
}

/** Long enough for the browser to draw what is there. */
const twoPictures = () =>
  new Promise<void>((done) => {
    requestAnimationFrame(() => requestAnimationFrame(() => done()));
  });

/**
 * Plays a little of each kind of action while nobody has started the film yet, and gives back
 * which moment is played. All of it is too faint to be seen. When a graphics card meets a kind
 * of drawing for the first time, it has to prepare for it. That can take a fifth of a second,
 * and would otherwise happen just when the first people walk in.
 */
export function useRehearsal(line: Timeline, isWaiting: boolean): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!isWaiting) {
      return;
    }
    let isWanted = true;
    const play = async (kind: string, times: readonly number[]) => {
      for (const time of times) {
        if (!isWanted || !hasGraphicsCard()) {
          rehearsed.delete(kind);
          return;
        }
        setNow(time);
        await twoPictures();
      }
    };
    for (const { kind, start, length } of eventsOf(line)) {
      if (!rehearsed.has(kind)) {
        rehearsed.add(kind);
        inTurn(() =>
          play(
            kind,
            PARTS.map((share) => start + length * share),
          ),
        );
      }
    }
    inTurn(async () => setNow(null));
    return () => {
      isWanted = false;
      setNow(null);
    };
  }, [line, isWaiting]);
  return now;
}
