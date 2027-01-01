import { useMemo } from "react";

import { onScreen } from "./camera";
import { Closing, Opening } from "./cards";
import { DYES, dyeAt, Grounds } from "./ground";
import { useRehearsal } from "./rehearsal";
import { Stage } from "./stage";
import { cameraAt, HEIGHT, sightsOf, standing, WIDTH, WORDS } from "./staging";
import type { Timeline } from "./timeline";

/**
 * A whole film as it looks at one moment, 1280 pixels wide. The same moment always looks the
 * same, so a film can be stopped, and anyone can go back in it. Without `words`, what is said
 * isn't part of the picture. `density` is how many dots of the screen one of its pixels has.
 * While it `isWaiting` for someone who starts it, there is time for a rehearsal.
 */
export function Film({
  line,
  now,
  topic,
  density,
  words = true,
  isWaiting = false,
}: {
  line: Timeline;
  now: number;
  topic: string;
  density: number;
  words?: boolean;
  isWaiting?: boolean;
}) {
  const sights = useMemo(() => sightsOf(line), [line]);
  const sides = useMemo(() => [...new Set(line.film.scenes.map(({ side }) => side))], [line]);
  const rehearsal = useRehearsal(line, isWaiting);
  const played = rehearsal ?? now;
  const { side, old, dye } = dyeAt(line, played);
  const camera = cameraAt(sights, played);
  // The new dye begins where someone stands, and runs over the whole cloth.
  const actor = [...standing(line, played).values()].find(({ is }) => is !== "screen");
  const from = onScreen(camera, [actor?.at[0] ?? 0, 1, 0]);
  const isOpen = played > line.opening - 1.2 && played < line.closing + 1.1;
  return (
    <div
      style={{
        position: "relative",
        width: WIDTH,
        height: words ? HEIGHT : WORDS,
        overflow: "hidden",
        isolation: "isolate",
        background: DYES[old].back,
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        lineHeight: 1.2,
        userSelect: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          // What lies behind the curtain isn't drawn at all. So a rehearsal is in front of it.
          ...(rehearsal !== null && { opacity: 0.004, zIndex: 950 }),
        }}
      >
        <Grounds {...{ sides, side, old, dye, from, camera, now: played, isOpen }} />
        {isOpen && <Stage {...{ line, sights, density, words }} now={played} />}
      </div>
      <Opening line={line} now={now} topic={topic} />
      <Closing line={line} now={now} />
    </div>
  );
}
