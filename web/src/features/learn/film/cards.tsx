import type { CSSProperties } from "react";

import { Flower } from "../../../batik/flower";
import { Tumpal } from "../../../batik/tumpal";
import { GOLD } from "./colours";
import { Print } from "./print";
import { HEIGHT } from "./staging";
import { mix, part, settle, smooth } from "./time";
import type { Timeline } from "./timeline";
import { OpenEye } from "./words";

const LIGHT = "#fbf0dd";
const WHOLE = { position: "absolute", inset: 0 } as const;

/** How far the cloth has to go until it can't be seen any more, with its teeth. */
const AWAY = HEIGHT + 90;

/** While a card moves, it is one piece. So nothing on it has to be painted again. */
const cardAt = (away: number): CSSProperties => ({
  ...WHOLE,
  transform: `translateY(${-away * AWAY}px)`,
  ...(away > 0 && { willChange: "transform" }),
  ...(away >= 1 && { display: "none" }),
});

/** The teeth along the lower edge of the cloth. */
const Edge = () => (
  <Tumpal
    from="cloth"
    point="down"
    motif="eye"
    length={74}
    className="absolute top-full left-0 w-full"
  />
);

const PETALS = 8;
const OUTLINED = <Flower filled={0} className="size-full" />;
const DYED = <Flower className="size-full" />;

/** The part of a flower in which so many petals lie, clockwise from the top. */
function petalsOf(count: number): string {
  // The corners lie outside of the flower, in the gap before each petal.
  const corners = Array.from({ length: count + 1 }, (_, petal) => {
    const angle = ((petal - 0.5) * 2 * Math.PI) / PETALS;
    return `${50 + Math.sin(angle) * 80}% ${50 - Math.cos(angle) * 80}%`;
  });
  return count >= PETALS ? "none" : `polygon(50% 50%, ${corners.join(", ")})`;
}

/** The flower of the title. It turns, and gets its dye, one petal after the other. */
function TitleFlower({ now }: { now: number }) {
  const grown = settle(part(now, 0, 2.6));
  const dyed = Math.floor(part(now, 0.35, 1.7) * 8.01);
  const size = { width: 800, height: 800, density: 1.6 };
  return (
    <div
      style={{
        position: "absolute",
        right: -230,
        top: -40,
        width: 800,
        height: 800,
        transform: `rotate(${(1 - grown) * -50}deg)`,
        willChange: "transform",
        opacity: part(now, 0, 0.5),
      }}
    >
      <Print {...size}>{OUTLINED}</Print>
      <Print {...size} style={{ clipPath: petalsOf(dyed) }}>
        {DYED}
      </Print>
    </div>
  );
}

/** A word can come twice, so its place is its name. */
const wordsOf = (text: string) => text.split(" ").map((word, place) => ({ word, place }));

/**
 * A dark cloth with the title. It is drawn up, and the stage lies open. Its flower stays, for
 * those who watch the film again.
 */
export function Opening({ line, now, topic }: { line: Timeline; now: number; topic: string }) {
  const up = smooth(part(now, line.opening - 1, 1.05));
  const { title } = line.film;
  return (
    <div style={{ ...cardAt(up), zIndex: 900 }}>
      <div className="cloth" style={{ ...WHOLE, overflow: "hidden" }}>
        <TitleFlower now={now} />
        <div
          style={{
            ...WHOLE,
            background: "linear-gradient(90deg, var(--page) 46%, transparent 74%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 84,
            top: 0,
            bottom: 0,
            width: 660,
            display: "grid",
            alignContent: "center",
            gap: 26,
          }}
        >
          <div style={{ fontSize: 26, fontWeight: 700, color: GOLD, opacity: part(now, 0.3, 0.5) }}>
            {topic}
          </div>
          <div
            className="font-title"
            style={{ fontSize: title.length > 40 ? 66 : 78, color: LIGHT }}
          >
            {wordsOf(title).map(({ word, place }) => {
              const p = settle(part(now, 0.45 + place * 0.13, 0.55));
              return (
                <span
                  key={place}
                  style={{
                    display: "inline-block",
                    opacity: p,
                    transform: `translateY(${(1 - p) * 34}px)`,
                    marginRight: "0.24em",
                  }}
                >
                  {word}
                </span>
              );
            })}
          </div>
        </div>
      </div>
      <Edge />
    </div>
  );
}

/** The cloth comes down again, with everything that could be seen, and one sentence to keep. */
export function Closing({ line, now }: { line: Timeline; now: number }) {
  const down = smooth(part(now, line.closing, 1));
  if (down <= 0) {
    return null;
  }
  const { film, keep } = line;
  const first = line.closing + 1.05;
  const traces = film.scenes.flatMap(({ evidence, label }) =>
    evidence ? [{ evidence, label }] : [],
  );
  const words = wordsOf(film.remember ?? "");
  const spoken = line.end - 2 - keep;
  const isLong = words.length > 16;
  return (
    <div style={{ ...cardAt(1 - down), zIndex: 910 }}>
      <div className="cloth" style={WHOLE}>
        <div style={{ position: "absolute", left: 84, top: 64, width: film.remember ? 616 : 1100 }}>
          <div className="font-title" style={{ fontSize: 42, color: GOLD }}>
            What could be seen
          </div>
          <ul
            style={{
              margin: "26px 0 0",
              padding: 0,
              listStyle: "none",
              display: "grid",
              gap: traces.length > 6 ? 9 : 15,
            }}
          >
            {traces.map(({ evidence, label }, index) => {
              const open = smooth(part(now, first + index * 0.28, 0.4));
              return (
                <li
                  key={label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 20,
                    opacity: open,
                    fontSize: 27,
                    lineHeight: 1.2,
                    fontWeight: 600,
                    color: LIGHT,
                  }}
                >
                  <OpenEye open={open} width={58} colour={GOLD} />
                  {evidence}
                </li>
              );
            })}
          </ul>
        </div>
        {film.remember && (
          <div
            style={{
              position: "absolute",
              left: 752,
              right: 56,
              top: 64,
              bottom: 64,
              display: "grid",
              alignContent: "center",
              borderLeft: `5px solid ${GOLD}`,
              paddingLeft: 42,
              opacity: part(now, keep, 0.5),
              transform: `translateX(${(1 - settle(part(now, keep, 0.7))) * 40}px)`,
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 700, color: "#c9b193" }}>Remember</div>
            <div
              className="font-title"
              style={{ fontSize: isLong ? 41 : 48, lineHeight: 1.12, color: LIGHT, marginTop: 16 }}
            >
              {words.map(({ word, place }) => (
                // Every word lights up when it is said.
                <span
                  key={place}
                  style={{
                    opacity: mix(
                      0.28,
                      1,
                      part(now, keep + 0.2 + (place / words.length) * spoken, 0.25),
                    ),
                  }}
                >
                  {word}{" "}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      <Edge />
    </div>
  );
}
