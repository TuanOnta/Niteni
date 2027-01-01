import { type CSSProperties, memo } from "react";

import type { Acting } from "../../../api/types";
import { Flower } from "../../../batik/flower";
import { dots } from "../../../batik/lines";
import { EyeTooth } from "../../../batik/tumpal";
import { type Camera, layInto, onScreen } from "./camera";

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

const Sky = memo(function Sky() {
  return <Flower className="size-full" />;
});

/** The room around the stage. `middle` is where its light falls, in pixels. */
export function Ground({
  side,
  camera,
  middle,
  now,
}: {
  side: Acting;
  camera: Camera;
  middle: number;
  now: number;
}) {
  const { back, glow, floor } = DYES[side];
  const [x, y, unit] = onScreen(camera, [0.9, 2.35, -7]);
  const scale = 1 / 100;
  const fills: CSSProperties = { position: "absolute", inset: 0 };
  const onFloor = layInto(camera, [-15, 0, 1.85 - DEPTH * scale], [scale, 0, 0], [0, 0, scale]);
  const edge = `color-mix(in srgb, ${side === "blue" ? floor : back} 86%, black)`;
  return (
    <div style={{ ...fills, background: back }}>
      <div
        style={{
          ...fills,
          background: `radial-gradient(ellipse 62% 74% at ${middle}px 300px, ${glow}, transparent)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -400,
          top: -400,
          width: 800,
          height: 800,
          transform: `translate(${x}px, ${y}px) scale(${(9.4 * unit) / 800}) rotate(${now * 1.6}deg)`,
          willChange: "transform",
          ...SKY[side],
        }}
      >
        <Sky />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transformOrigin: "0 0",
          transform: onFloor,
          willChange: "transform",
        }}
      >
        <Cloth side={side} />
      </div>
      <div
        style={{
          ...fills,
          background: `radial-gradient(ellipse 46% 30% at ${middle}px 560px, color-mix(in srgb, ${glow} 55%, transparent), transparent)`,
        }}
      />
      <div
        style={{
          ...fills,
          background: `radial-gradient(ellipse 78% 92% at 50% 44%, transparent 58%, ${edge} 130%)`,
        }}
      />
    </div>
  );
}
