import type { ReactNode } from "react";

import { GOLD, INK, LIGHT, PAPER, SOGA } from "./colours";
import { bump, clamp, part, settle, smooth } from "./time";

/** A text that is written, sign after sign. */
export function Typed({
  text,
  count,
  isTyping,
}: {
  text: string;
  count: number;
  isTyping: boolean;
}) {
  return (
    <>
      {text.slice(0, count)}
      {isTyping && (
        <span
          style={{
            display: "inline-block",
            width: 3,
            height: "1em",
            background: GOLD,
            outline: `1px solid ${SOGA}`,
            verticalAlign: "-0.12em",
            marginLeft: 2,
          }}
        />
      )}
      {count === 0 && !isTyping && "\u00a0"}
    </>
  );
}

/** Every sign that differs rolls over to the new one, like the numbers of a counter. */
export function Rolled({ from, to, share }: { from: string; to: string; share: number }) {
  if (share >= 1) {
    return to;
  }
  const length = Math.max(from.length, to.length);
  const [old, fresh] = [from.padStart(length), to.padStart(length)];
  return (
    <span style={{ whiteSpace: "pre" }}>
      {Array.from({ length }, (_, index) => {
        const [a, b] = [old[index] ?? " ", fresh[index] ?? " "];
        const p = smooth(clamp(share * 1.7 - (index / length) * 0.7));
        const place = `${index}`;
        return a === b ? (
          <span key={place}>{a}</span>
        ) : (
          <span
            key={place}
            style={{
              display: "inline-block",
              position: "relative",
              overflow: "hidden",
              verticalAlign: "bottom",
            }}
          >
            <span style={{ visibility: "hidden" }}>{p < 0.5 ? a : b}</span>
            {[a, b].map((sign, step) => (
              <span
                key={`${place}-${step === 0 ? "old" : "new"}`}
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  transform: `translateY(${(step - p) * 100}%)`,
                }}
              >
                {sign}
              </span>
            ))}
          </span>
        );
      })}
    </span>
  );
}

/** A line of the pen through what isn't true. */
export function Struck({ share, children }: { share: number; children: ReactNode }) {
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {children}
      {share > 0 && (
        <span
          style={{
            position: "absolute",
            left: -6,
            top: "46%",
            height: 5,
            width: `calc(${smooth(share) * 100}% + ${12 * share}px)`,
            background: SOGA,
            transform: "rotate(-1.5deg)",
            transformOrigin: "left",
          }}
        />
      )}
    </span>
  );
}

/** Some words in a text light up. */
export function Marked({ text, words, share }: { text: string; words: string; share: number }) {
  const from = text.indexOf(words);
  if (from < 0) {
    return text;
  }
  return (
    <>
      {text.slice(0, from)}
      <span
        style={{
          backgroundImage: `linear-gradient(${GOLD}, ${GOLD})`,
          backgroundRepeat: "no-repeat",
          backgroundSize: `${share * 100}% 100%`,
          color: share > 0.5 ? INK : undefined,
          padding: "3px 5px",
          margin: "0 -5px",
        }}
      >
        {words}
      </span>
      {text.slice(from + words.length)}
    </>
  );
}

/** Checked: right or wrong. The signs differ, not only their colours. */
export function Sign({
  isRight,
  share,
  size,
  isOnDark,
}: {
  isRight: boolean;
  share: number;
  size: number;
  isOnDark: boolean;
}) {
  const [back, front] = isOnDark
    ? isRight
      ? [GOLD, INK]
      : [LIGHT, INK]
    : isRight
      ? [SOGA, PAPER]
      : [INK, PAPER];
  const path = isRight ? "M7 17L14 24L26 9" : "M9 9L23 23M23 9L9 23";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      style={{
        position: "absolute",
        right: size * 0.12,
        top: "50%",
        transform: `translateY(-50%) scale(${settle(share)})`,
      }}
    >
      <path d="M0 0H32V32H0Z" fill={back} />
      <path
        d={path}
        pathLength={1}
        fill="none"
        stroke={front}
        strokeWidth="4.5"
        strokeDasharray="1"
        strokeDashoffset={1 - smooth(part(share, 0.25, 0.75))}
      />
    </svg>
  );
}

/** A pointer comes, and clicks. */
export function Cursor({ now }: { now: number }) {
  const come = smooth(part(now, 0, 0.55));
  const ring = part(now, 0.6, 0.45);
  const wide = settle(ring) * 46;
  return (
    <span
      style={{
        position: "absolute",
        left: "50%",
        top: "55%",
        opacity: Math.min(part(now, 0, 0.15), 1 - part(now, 1.15, 0.3)),
        zIndex: 5,
      }}
    >
      {ring > 0 && ring < 1 && (
        <span
          style={{
            position: "absolute",
            left: -wide,
            top: -wide,
            width: wide * 2,
            height: wide * 2,
            border: `5px solid ${GOLD}`,
            borderRadius: "50%",
            opacity: 1 - ring,
          }}
        />
      )}
      <svg
        width="44"
        height="52"
        viewBox="0 0 44 52"
        aria-hidden="true"
        style={{
          position: "absolute",
          left: (1 - come) * 210,
          top: (1 - come) * 150,
          transform: `scale(${1 - bump(part(now, 0.55, 0.25)) * 0.18})`,
          transformOrigin: "0 0",
          filter: "drop-shadow(0 4px 5px rgb(20 12 7 / 0.4))",
        }}
      >
        <path
          d="M3 3V39L12.5 30.5L19 46L27 42.5L20.5 27.5H33Z"
          fill={INK}
          stroke={PAPER}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
