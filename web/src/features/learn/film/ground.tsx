import { type CSSProperties, memo } from "react";

import type { Acting } from "../../../api/types";
import { Flower } from "../../../batik/flower";
import { dots } from "../../../batik/lines";
import { EyeTooth } from "../../../batik/tumpal";
import { type Camera, layInto, onScreen } from "./camera";
import { Print } from "./print";
import { seemsToHaveGraphicsCard } from "./room";
import { WIDTH } from "./staging";
import { part, smooth } from "./time";
import type { Timeline } from "./timeline";

/** One of the three dye baths. */
interface Dye {
  floor: string;
  /** The pattern on the floor. */
  line: string;
  back: string;
  glow: string;
  text: string;
  shade: string;
  /** Behind the words. */
  words: string;
  /** What the eye and its title are drawn with. */
  sign: string;
}

/** Night for the attacker, brown for every day, and light for the defender. */
export const DYES: Record<Acting, Dye> = {
  red: {
    floor: "#1f120a",
    line: "#3b2412",
    back: "#0b0603",
    glow: "#3a2110",
    text: "#fbf0dd",
    shade: "rgb(0 0 0 / 0.55)",
    words: "#0f0805",
    sign: "#e6a93a",
  },
  neutral: {
    floor: "#54300f",
    line: "#7a4a1d",
    back: "#2c1707",
    glow: "#82501f",
    text: "#fff3df",
    shade: "rgb(20 8 0 / 0.5)",
    words: "#341c09",
    sign: "#e6a93a",
  },
  blue: {
    floor: "#ead4ab",
    line: "#d3b57e",
    back: "#e3c99a",
    glow: "#fffaf0",
    text: "#1b100a",
    shade: "rgb(90 50 15 / 0.34)",
    words: "#f3e4c6",
    sign: "#7a431a",
  },
};

/** Whose dye the cloth has, and how far it has run over the one before it, from 0 to 1. */
export function dyeAt({ chapters }: Timeline, now: number) {
  const index = Math.max(
    0,
    chapters.findLastIndex(({ start }) => now >= start),
  );
  const chapter = chapters[index];
  const side = chapter?.scene.side ?? "neutral";
  const old = chapters[index - 1]?.scene.side ?? side;
  const dye = side === old ? 1 : smooth(part(now, (chapter?.start ?? 0) + 0.1, 1));
  return { index, chapter, side, old, dye, shown: dye > 0.5 ? side : old };
}

const TILE = 92;
const UKEL = "M0 0C7 -1 9 8 2 10C-8 12 -13 0 -5 -8C5 -17 20 -8 19 5";
const PITU = `M0 0h0${dots(6, 8)}`;
const [LENGTH, DEPTH] = [3000, 980];
const TOOTH = 92;
const TEETH = Array.from({ length: Math.ceil(LENGTH / (TOOTH * 1.36)) + 1 }, (_, index) => index);

/** The cloth that everything stands on, seen from above: fine filling, and teeth at its edge. */
const Cloth = memo(function Cloth({ side }: { side: Acting }) {
  const { floor, line, back } = DYES[side];
  const id = `isen-${side}`;
  const teeth = { background: "none", "--cloth": side === "blue" ? "#7a431a" : floor };
  return (
    <svg
      width={LENGTH}
      height={DEPTH}
      viewBox={`0 0 ${LENGTH} ${DEPTH}`}
      aria-hidden="true"
      style={{ display: "block" }}
    >
      <defs>
        <pattern
          id={id}
          width={TILE}
          height={TILE}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <g fill="none" stroke={line} strokeLinecap="round">
            <path d={PITU} transform="translate(23 23)" strokeWidth="4.4" />
            <path d={PITU} transform="translate(69 69)" strokeWidth="4.4" />
            <path d={UKEL} transform="translate(67 23) scale(1.2)" strokeWidth="2.8" />
            <path d={UKEL} transform="translate(25 69) rotate(180) scale(1.2)" strokeWidth="2.8" />
          </g>
        </pattern>
        <linearGradient id={`${id}-far`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={back} />
          <stop offset="0.5" stopColor={back} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={LENGTH} height={DEPTH} fill={floor} />
      <rect width={LENGTH} height={DEPTH - TOOTH - 18} fill={`url(#${id})`} />
      <rect y={DEPTH - TOOTH - 26} width={LENGTH} height="5" fill={line} />
      <rect y={DEPTH - TOOTH - 16} width={LENGTH} height={TOOTH + 16} fill={line} opacity="0.35" />
      {TEETH.map((tooth) => (
        <g
          key={tooth}
          transform={`translate(${tooth * TOOTH * 1.36} ${DEPTH}) scale(${TOOTH / 100})`}
          className={side === "blue" ? undefined : "cloth"}
          style={teeth as CSSProperties}
        >
          <EyeTooth from="cloth" />
        </g>
      ))}
      <rect width={LENGTH} height={DEPTH} fill={`url(#${id}-far)`} />
    </svg>
  );
});

/** The flower at the back is the moon at night, and the sun by day. */
const SKY: Record<Acting, CSSProperties> = {
  red: { "--flower": "#3a210f", "--flower-soft": "#24140a", "--page": "#1a0e07" } as CSSProperties,
  neutral: {
    "--flower": "#8a5522",
    "--flower-soft": "#6d3f17",
    "--page": "#5c3413",
  } as CSSProperties,
  blue: { "--flower": "#eac983", "--flower-soft": "#f3dcac", "--page": "#fbf0d8" } as CSSProperties,
};

const SUN = <Flower className="size-full" />;
const FLOWER = 800;
/** In the largest picture that someone is likely to see, the flower is twice as wide. */
const [FINE, COARSE] = [1.6, 1.25];

/** The light on the cloth is an oval, and so wide and high from its middle. */
const [GLOW, SPOT] = [
  [WIDTH * 0.62, 533],
  [WIDTH * 0.46, 216],
] as const;
/** A graphics card paints light only once, and then moves it. A processor is quicker without. */
const onItsOwn = () => (seemsToHaveGraphicsCard() ? "transform" : "auto");
const glows = (
  [wide, high]: readonly [number, number],
  middle: number,
  y: number,
  colour: string,
) =>
  ({
    position: "absolute",
    left: 0,
    top: 0,
    width: wide * 2,
    height: high * 2,
    transform: `translate(${middle - wide}px, ${y - high}px)`,
    willChange: onItsOwn(),
    background: `radial-gradient(closest-side, ${colour}, transparent)`,
  }) as const;

interface GroundProps {
  side: Acting;
  camera: Camera;
  /** Where its light falls, in pixels. */
  middle: number;
  now: number;
  /** Nobody sees it now. It only waits, with everything painted. */
  isHidden: boolean;
  /** Not even there. Without a graphics card, waiting would cost time, too. */
  isGone: boolean;
  style: CSSProperties;
}

/** The room around the stage. Everything in it is painted once, and then only moved. */
const Ground = memo(
  function Ground({ side, camera, middle, now, isGone, style }: GroundProps) {
    const { back, glow, floor } = DYES[side];
    const [x, y, unit] = onScreen(camera, [0.9, 2.35, -7]);
    const scale = 1 / 100;
    const onFloor = layInto(camera, [-15, 0, 1.85 - DEPTH * scale], [scale, 0, 0], [0, 0, scale]);
    const edge = `color-mix(in srgb, ${side === "blue" ? floor : back} 86%, black)`;
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: back,
          ...style,
          ...(isGone && { display: "none" }),
        }}
      >
        <div style={glows(GLOW, middle, 300, glow)} />
        <Print
          width={FLOWER}
          height={FLOWER}
          density={FINE}
          style={{
            left: FLOWER / -2,
            top: FLOWER / -2,
            transform: `translate(${x}px, ${y}px) scale(${(9.4 * unit) / FLOWER}) rotate(${now * 1.6}deg)`,
            ...SKY[side],
          }}
        >
          {SUN}
        </Print>
        <Print
          width={LENGTH}
          height={DEPTH}
          density={COARSE}
          style={{ transformOrigin: "0 0", transform: onFloor }}
        >
          <Cloth side={side} />
        </Print>
        <div style={glows(SPOT, middle, 560, `color-mix(in srgb, ${glow} 55%, transparent)`)} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            willChange: onItsOwn(),
            background: `radial-gradient(ellipse 78% 92% at 50% 44%, transparent 58%, ${edge} 130%)`,
          }}
        />
      </div>
    );
  },
  // One that nobody sees needn't move with the others.
  (before, after) => before.isHidden && after.isHidden && before.isGone === after.isGone,
);

/**
 * All the grounds of a film. They are there from the start, one behind the other, because a
 * graphics card needs a moment for everything that it shows for the first time. When the dye
 * changes, the new one begins at `from`, and runs over the old one.
 */
export function Grounds({
  sides,
  side,
  old,
  dye,
  from: [x = 0, y = 0],
  camera,
  now,
  isOpen,
}: {
  sides: readonly Acting[];
  side: Acting;
  /** The one before it, and how much of the change is over, from 0 to 1. */
  old: Acting;
  dye: number;
  from: readonly number[];
  camera: Camera;
  now: number;
  /** Before and after the play, the curtain hides the stage. The grounds wait behind it. */
  isOpen: boolean;
}) {
  const [middle] = onScreen(camera, [0, 2, 0]);
  return sides.map((one) => {
    const isNew = one === side;
    const isHidden = !isOpen || (!isNew && (one !== old || dye >= 1));
    return (
      <Ground
        key={one}
        side={one}
        camera={camera}
        middle={middle}
        now={now}
        isHidden={isHidden}
        isGone={isHidden && !seemsToHaveGraphicsCard()}
        style={{
          zIndex: isNew ? 1 : isHidden ? -1 : 0,
          ...(isNew && dye < 1 && { clipPath: `circle(${dye * 1420}px at ${x}px ${y}px)` }),
        }}
      />
    );
  });
}
