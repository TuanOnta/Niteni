import { Flower } from "../../../batik/flower";
import { Tumpal } from "../../../batik/tumpal";
import { GOLD } from "./colours";
import { HEIGHT } from "./staging";
import type { State } from "./state";
import { mix, part, settle, smooth } from "./time";
import { OpenEye } from "./words";

const LIGHT = "#fbf0dd";
const WHOLE = { position: "absolute", inset: 0 } as const;

/** How far the cloth has to go until it can't be seen any more, with its teeth. */
const AWAY = HEIGHT + 90;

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

/** A word can come twice, so its place is its name. */
const wordsOf = (text: string) => text.split(" ").map((word, place) => ({ word, place }));

/** A dark cloth with the title. It is drawn up, and the stage lies open. */
export function Opening({ state: { line, now }, topic }: { state: State; topic: string }) {
  const up = smooth(part(now, line.opening - 1, 1.05));
  if (up >= 1) {
    return null;
  }
  const { title } = line.film;
  const grown = settle(part(now, 0, 2.6));
  return (
    <div style={{ ...WHOLE, zIndex: 900, transform: `translateY(${-up * AWAY}px)` }}>
      <div className="cloth" style={{ ...WHOLE, overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            right: -230,
            top: -40,
            width: 800,
            height: 800,
            transform: `rotate(${(1 - grown) * -50}deg)`,
            opacity: part(now, 0, 0.5),
          }}
        >
          <Flower filled={Math.floor(part(now, 0.35, 1.7) * 8.01)} className="size-full" />
        </div>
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
export function Closing({ state: { line, now } }: { state: State }) {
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
    <div style={{ ...WHOLE, zIndex: 910, transform: `translateY(${-(1 - down) * AWAY}px)` }}>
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
