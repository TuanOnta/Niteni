import { Fragment, useRef } from "react";

import { actorsOf, pagesOf } from "./actors";
import { Figures, Painted } from "./canvas";
import { flightsOf, Messages, paintFlight } from "./flights";
import { DYES, dyeAt } from "./ground";
import { useSpots } from "./spots";
import { cameraAt, type Sight, standing, WIDTH, WORDS } from "./staging";
import { Pages, Plates, Shadows } from "./standing";
import { State } from "./state";
import { part } from "./time";
import type { Timeline } from "./timeline";
import { paintWaves, wavesOf } from "./waves";
import { Bubbles, Heading, Names, Words } from "./words";

/** Everyone and everything on the stage at one moment, and what is said. */
export function Stage({
  line,
  sights,
  now,
  density,
  words,
}: {
  line: Timeline;
  /** Where the camera looks, and when. */
  sights: readonly Sight[];
  now: number;
  /** How many dots of the screen one pixel of the film has. */
  density: number;
  /** Whether what is said is a part of the picture. */
  words: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const set = standing(line, now);
  const state = new State(line, now, useSpots(root, line, now, set));
  const camera = cameraAt(sights, now);
  const { index, chapter, side, shown } = dyeAt(line, now);
  if (!chapter) {
    return null;
  }
  const seen = part(now, chapter.seen, 0.5) * (1 - part(now, chapter.end - 0.1, 0.3));
  const stage = { set, state, camera };
  const actors = actorsOf(set, state, camera);
  const flights = flightsOf(set, state);
  const waves = wavesOf(stage);
  return (
    <div ref={root} style={{ position: "absolute", inset: 0, zIndex: 2 }}>
      <Shadows set={set} camera={camera} shade={DYES[shown].shade} />
      <Pages pages={pagesOf(set, state)} state={state} camera={camera} />
      {actors.map(({ name, depth, solids, held }) => (
        <Fragment key={name}>
          <Figures solids={solids} depth={depth} camera={camera} density={density} />
          {held && <Figures solids={[held]} depth={depth + 1} camera={camera} density={density} />}
        </Fragment>
      ))}
      {(flights.length > 0 || waves.length > 0) && (
        <Painted
          box={{ left: 0, top: 0, width: WIDTH, height: WORDS }}
          depth={500}
          density={density}
          draw={(pen) => {
            for (const flight of flights) {
              paintFlight(pen, flight, camera);
            }
            paintWaves(pen, waves, now, DYES[shown].sign);
          }}
        />
      )}
      <Plates {...stage} actors={actors} />
      <Messages flights={flights} camera={camera} />
      <Names {...stage} side={shown} />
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
    </div>
  );
}
