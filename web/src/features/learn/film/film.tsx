import { type RefObject, useLayoutEffect, useMemo, useRef, useState } from "react";
import { onScreen } from "./camera";
import { Closing, Opening } from "./cards";
import { Flights } from "./flights";
import { DYES, Ground } from "./ground";
import { cameraAt, HEIGHT, sightsOf, standing, WIDTH, WORDS } from "./staging";
import { Shadows, Standing } from "./standing";
import { type Spots, State } from "./state";
import { part, smooth } from "./time";
import type { Timeline } from "./timeline";
import { Bubbles, Heading, Names, Waves, Words } from "./words";

/**
 * A whole film as it looks at one moment, 1280 pixels wide. The same moment always looks the
 * same, so a film can be stopped, and anyone can go back in it. Without `words`, what is said
 * isn't part of the picture.
 */
export function Film({
  line,
  now,
  topic,
  words = true,
}: {
  line: Timeline;
  now: number;
  topic: string;
  words?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const spots = useSpots(root, now);
  const sights = useMemo(() => sightsOf(line), [line]);
  const state = new State(line, now, spots);
  const camera = cameraAt(sights, now);
  const index = Math.max(
    0,
    line.chapters.findLastIndex(({ start }) => now >= start),
  );
  const chapter = line.chapters[index];
  if (!chapter) {
    return null;
  }
  const set = standing(line, now);
  const { side } = chapter.scene;
  const old = line.chapters[index - 1]?.scene.side ?? side;
  const dye = side === old ? 1 : smooth(part(now, chapter.start + 0.1, 1));
  // The new dye begins where someone stands, and runs over the whole cloth.
  const actor = [...set.values()].find(({ is }) => is !== "screen");
  const [x, y] = onScreen(camera, [actor?.at[0] ?? 0, 1, 0]);
  const [middle] = onScreen(camera, [0, 2, 0]);
  const shown = dye > 0.5 ? side : old;
  const isOpen = now > line.opening - 1.2 && now < line.closing + 1.1;
  const seen = part(now, chapter.seen, 0.5) * (1 - part(now, chapter.end - 0.1, 0.3));
  const stage = { set, state, camera };
  return (
    <div
      ref={root}
      style={{
        position: "relative",
        width: WIDTH,
        height: words ? HEIGHT : WORDS,
        overflow: "hidden",
        background: DYES[old].back,
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        lineHeight: 1.2,
        userSelect: "none",
      }}
    >
      {isOpen && (
        <>
          {dye < 1 && <Ground side={old} camera={camera} middle={middle} now={now} />}
          <div
            style={{
              position: "absolute",
              inset: 0,
              ...(dye < 1 && { clipPath: `circle(${dye * 1420}px at ${x}px ${y}px)` }),
            }}
          >
            <Ground side={side} camera={camera} middle={middle} now={now} />
          </div>
          <Shadows set={set} camera={camera} shade={DYES[shown].shade} />
          <Standing {...stage} />
          <Flights {...stage} />
          <Names {...stage} side={shown} />
          <Waves {...stage} side={shown} />
          <Bubbles {...stage} />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: side === "blue" ? "rgb(70 38 12 / 0.34)" : "rgb(8 4 2 / 0.5)",
              opacity: seen,
              zIndex: 600,
            }}
          />
          <Heading state={state} index={index} />
          {words && <Words state={state} index={index} side={shown} seen={seen} />}
        </>
      )}
      <Opening state={state} topic={topic} />
      <Closing state={state} />
    </div>
  );
}

/** Where the lines of every screen are. What flies to a line has to know that. */
function useSpots(root: RefObject<HTMLDivElement | null>, now: number): Spots {
  const spots = useRef(new Map<string, readonly [number, number, number]>());
  const [, lookAgain] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: every moment can move a line.
  useLayoutEffect(() => {
    let isNew = false;
    for (const page of root.current?.querySelectorAll<HTMLElement>("[data-page]") ?? []) {
      for (const spot of page.querySelectorAll<HTMLElement>("[data-spot]")) {
        let [x, y] = [spot.offsetWidth / 2, spot.offsetHeight / 2];
        for (let one: HTMLElement | null = spot; one && one !== page; ) {
          x += one.offsetLeft;
          y += one.offsetTop;
          one = one.offsetParent instanceof HTMLElement ? one.offsetParent : null;
        }
        const name = spot.dataset.spot ?? "";
        const known = spots.current.get(name);
        if (!known || Math.hypot(known[0] - x, known[1] - y) > 0.5) {
          spots.current.set(name, [x, y, spot.offsetHeight]);
          isNew = true;
        }
      }
    }
    if (isNew) {
      lookAgain((count) => count + 1);
    }
  }, [now, root]);
  return spots.current;
}
