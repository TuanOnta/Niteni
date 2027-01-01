import type { Acting } from "../../../api/types";
import { appearanceOf } from "./acts";
import { type Camera, onScreen } from "./camera";
import { GOLD, INK, PAPER } from "./colours";
import { widthOf } from "./fit";
import { DYES } from "./ground";
import { plus } from "./space";
import { HEIGHT, type Place, WIDTH, WORDS } from "./staging";
import type { State } from "./state";
import { Layer } from "./strokes";
import { bump, clamp, part, settle, smooth, spring } from "./time";

interface OnStage {
  set: Map<string, Place>;
  state: State;
  camera: Camera;
}

/** What everyone is called, at their feet. Long names have two lines. */
export function Names({ set, state, camera, side }: OnStage & { side: Acting }) {
  const actors = [...set].filter(([, { is }]) => is !== "screen");
  const { text, floor } = DYES[side];
  return actors.map(([name, place]) => {
    const cast = state.line.film.cast[name];
    if (!cast) {
      return null;
    }
    const [x, y, unit] = onScreen(camera, [place.at[0], 0, place.at[2] + 0.92]);
    const others = [...set.values()].filter((other) => other !== place && other.is !== "screen");
    const nearest = Math.min(...others.map(({ at }) => Math.abs(at[0] - place.at[0])), 4);
    const called = appearanceOf(cast, name, state).name;
    const most = Math.max(96, nearest * unit - 10);
    // A long name at the edge moves in, as long as its owner is in the picture.
    const half = Math.min(most, widthOf(called, 21)) / 2 + 8;
    const isIn = x > 30 && x < WIDTH - 30;
    return (
      <div
        key={name}
        style={{
          position: "absolute",
          left: isIn ? clamp(x, half, WIDTH - half) : x,
          top: Math.min(y, WORDS - 34),
          width: "max-content",
          maxWidth: most,
          transform: "translate(-50%, -50%)",
          zIndex: 520,
          fontSize: 21,
          lineHeight: 1.05,
          fontWeight: 800,
          textAlign: "center",
          textWrap: "balance",
          color: text,
          WebkitTextStroke: `7px ${floor}`,
          paintOrder: "stroke",
          opacity: clamp((WIDTH / 2 + 60 - Math.abs(x - WIDTH / 2)) / 60) * clamp(3 - place.at[1]),
        }}
      >
        {called}
      </div>
    );
  });
}

/** What people say. */
export function Bubbles({ set, state, camera }: OnStage) {
  return [...set].map(([name, place]) => {
    const talk = state.last(name, "talk");
    if (!talk) {
      return null;
    }
    const pop =
      spring(part(state.now, talk.start, 0.35)) * (1 - part(state.now, talk.until - 0.2, 0.2));
    const isLeft = place.side <= 0;
    const aside = -(place.side || 0) * place.size * 0.42;
    const [x, y] = onScreen(camera, plus(place.at, [aside, place.size * 1.86, 0]));
    const foot = isLeft ? "34px calc(100% + 20px)" : "calc(100% - 34px) calc(100% + 20px)";
    return (
      <div
        key={name}
        style={{
          position: "absolute",
          left: x,
          top: Math.max(y, 214),
          zIndex: 530,
          transform: `translate(${isLeft ? "-34px" : "calc(-100% + 34px)"}, calc(-100% - 20px)) scale(${pop})`,
          transformOrigin: foot,
        }}
      >
        <div
          style={{
            background: PAPER,
            color: INK,
            border: `4px solid ${INK}`,
            outline: `3px solid ${GOLD}`,
            padding: "12px 24px 14px",
            fontSize: talk.does.text.length > 44 ? 26 : 30,
            fontWeight: 800,
            lineHeight: 1.18,
            width: "max-content",
            maxWidth: 470,
          }}
        >
          {talk.does.text}
        </div>
        <svg
          width="40"
          height="30"
          viewBox="0 0 40 30"
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "calc(100% - 4px)",
            ...(isLeft ? { left: 22 } : { right: 22, transform: "scaleX(-1)" }),
          }}
        >
          <path d="M2 0L8 26L36 0" fill={PAPER} stroke={INK} strokeWidth="4" />
        </svg>
      </div>
    );
  });
}

/** Small waves: at a phone while somebody speaks, and around everything that rings. */
export function Waves({ set, state, camera, side }: OnStage & { side: Acting }) {
  const { now } = state;
  const speaks = [...set.keys()].some((name) => {
    const talk = state.last(name, "talk");
    return talk !== undefined && now < talk.start + talk.length;
  });
  const arcs = (name: string, x: number, y: number, way: -1 | 1, large: number) =>
    [0, 1, 2].map((wave) => {
      const p = (now * 1.5 + wave / 3) % 1;
      const r = (16 + p * 40) * large;
      const [dx, dy] = [way * r * 0.5, r * 0.87];
      return (
        <path
          key={`${name}-${way}-${wave}`}
          d={`M${x + dx} ${y - dy}A${r} ${r} 0 0 ${way > 0 ? 1 : 0} ${x + dx} ${y + dy}`}
          fill="none"
          stroke={DYES[side].sign}
          strokeWidth={(6 * (1 - p) + 1) * large}
          opacity={bump(p)}
          strokeLinecap="round"
        />
      );
    });
  return (
    <Layer depth={525}>
      {[...set].map(([name, place]) => {
        const rings = state.last(name, "ring") !== undefined;
        const calls =
          place.is === "person" && speaks && state.last(name, "pose")?.does.as === "call";
        if (calls) {
          const way = place.side > 0 ? 1 : -1;
          const at = plus(place.at, [way * place.size * 0.52, place.size * 1.56, 0.2]);
          const [x, y] = onScreen(camera, at);
          return arcs(name, x, y, way, 1);
        }
        if (!rings) {
          return null;
        }
        const isScreen = place.is === "screen";
        const [aside, high] = isScreen
          ? [place.width / 2, place.height * 0.7]
          : [place.size * 0.62, place.size * 1.1];
        const [left, y] = onScreen(camera, plus(place.at, [-aside, high, 0.2]));
        const [right] = onScreen(camera, plus(place.at, [aside, high, 0.2]));
        return [...arcs(name, left, y, -1, 1.5), ...arcs(name, right, y, 1, 1.5)];
      })}
    </Layer>
  );
}

/** Whose scene it is: its name, and the colours of its sign. */
export const ACTS: Record<Acting, { label: string; back: string; ink: string }> = {
  red: { label: "The attacker", back: "#fbf0dd", ink: INK },
  blue: { label: "The defender", back: GOLD, ink: INK },
  neutral: { label: "Every day", back: INK, ink: "#fbf0dd" },
};

/** The name of the scene, and what time it is. */
export function Heading({ state, index }: { state: State; index: number }) {
  const chapter = state.line.chapters[index];
  if (!chapter) {
    return null;
  }
  const { now } = state;
  const { scene, start, end } = chapter;
  const come = settle(part(now, start + 0.45, 0.55));
  const go = smooth(part(now, end - 0.05, 0.3));
  const { label, back, ink } = ACTS[scene.side];
  const { text, words, sign } = DYES[scene.side];
  const time = state.last("time", "time");
  const row = { position: "absolute", top: 26, height: 54, zIndex: 700, display: "flex" } as const;
  const cell = { display: "grid", placeContent: "center", whiteSpace: "nowrap" } as const;
  const slides = time
    ? settle(state.shareOf(time)) * (1 - smooth(part(now, time.until - 0.3, 0.3)))
    : 0;
  return (
    <>
      <div
        style={{ ...row, left: 0, clipPath: `inset(0 ${(1 - come) * 100}% 0 0)`, opacity: 1 - go }}
      >
        <span
          style={{
            ...cell,
            background: back,
            color: ink,
            fontWeight: 800,
            fontSize: 20,
            padding: "0 18px 0 40px",
          }}
        >
          {label}
        </span>
        <span
          className="font-title"
          style={{
            ...cell,
            fontSize: 35,
            color: text,
            background: words,
            padding: "0 26px 5px 20px",
          }}
        >
          {scene.label}
        </span>
      </div>
      {time && (
        <div style={{ ...row, right: 0, overflow: "hidden" }}>
          <span
            style={{
              ...cell,
              gridAutoFlow: "column",
              alignItems: "center",
              gap: 12,
              background: words,
              color: text,
              padding: "0 34px 0 22px",
              fontSize: 25,
              fontWeight: 800,
              fontVariantNumeric: "tabular-nums",
              transform: `translateX(${(1 - slides) * 101}%)`,
            }}
          >
            <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
              <circle cx="14" cy="14" r="13" fill={sign} />
              <path
                d="M14 6V14L19 18"
                fill="none"
                stroke={words}
                strokeWidth="3.4"
                strokeLinecap="round"
              />
            </svg>
            {time.does}
          </span>
        </div>
      )}
    </>
  );
}

/** Niteni means to observe. The eye opens when there is something to see. */
export function OpenEye({ open, width, colour }: { open: number; width: number; colour: string }) {
  const high = (4 + open * 32) * 1.25;
  return (
    <svg
      width={width}
      height={width * 0.62}
      viewBox="-60 -37 120 74"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path
        d={`M-58 0C-30 ${-high} 30 ${-high} 58 0C30 ${high} -30 ${high} -58 0Z`}
        fill={colour}
      />
      {open > 0.3 && <circle r={17 * smooth(part(open, 0.3, 0.7))} fill={PAPER} />}
      {open > 0.4 && <circle r={10 * smooth(part(open, 0.4, 0.6))} fill={INK} />}
    </svg>
  );
}

/** What is said, under the picture. At the end of a scene: what can be seen of it. */
export function Words({
  state,
  index,
  side,
  seen,
}: {
  state: State;
  index: number;
  side: Acting;
  seen: number;
}) {
  const { line, now } = state;
  const chapter = line.chapters[index];
  const spoken = line.sentences.findLast(({ start }) => now >= start);
  if (!chapter) {
    return null;
  }
  const { words, text, sign } = DYES[side];
  const isSaid = spoken !== undefined && spoken.scene === index && now < chapter.seen + 0.2;
  const fade = spoken
    ? Math.min(part(now, spoken.start, 0.28), 1 - part(now, spoken.end - 0.16, 0.16))
    : 0;
  const evidence = chapter.scene.evidence ?? "";
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: HEIGHT - WORDS + 20,
          zIndex: 690,
          background: `linear-gradient(transparent, ${words} 20px)`,
        }}
      />
      {isSaid && (
        <p
          style={{
            position: "absolute",
            left: 110,
            right: 110,
            top: WORDS + 2,
            height: 108,
            margin: 0,
            zIndex: 700,
            display: "grid",
            placeContent: "center",
            textAlign: "center",
            textWrap: "balance",
            fontSize: spoken.text.length > 124 ? 28 : 31,
            lineHeight: 1.28,
            fontWeight: 600,
            color: text,
            opacity: fade,
          }}
        >
          {spoken.text}
        </p>
      )}
      {seen > 0 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: WORDS + 2,
            height: 108,
            zIndex: 710,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 26,
            opacity: seen,
            transform: `translateY(${(1 - settle(seen)) * 26}px)`,
          }}
        >
          <OpenEye open={smooth(part(now, chapter.seen + 0.25, 0.4))} width={112} colour={sign} />
          <div>
            <div style={{ fontSize: 21, fontWeight: 700, color: sign }}>What can be seen</div>
            <div
              className="font-title"
              style={{
                fontSize: Math.min(38, 1800 / evidence.length),
                color: text,
                marginTop: 4,
                whiteSpace: "nowrap",
              }}
            >
              {evidence}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
