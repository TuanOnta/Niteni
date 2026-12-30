import { useId } from "react";

import { dots } from "./lines";

/** Ukel: a small curl. */
const UKEL = "M0 0C7 -1 9 8 2 10C-8 12 -13 0 -5 -8C5 -17 20 -8 19 5";

/** Cecek pitu: seven dots, six of them around the first. */
const PITU = `M0 0h0${dots(6, 8)}`;

const TILE = 76;

/**
 * Isen: the fine filling between the large motifs, made of curls and groups of
 * seven dots. It fills its container.
 */
export function Ground({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <svg aria-hidden="true" className={`block size-full ${className}`}>
      <defs>
        <pattern
          id={id}
          width={TILE}
          height={TILE}
          patternUnits="userSpaceOnUse"
          patternTransform="scale(0.62) rotate(45)"
        >
          <g className="fill-none" strokeLinecap="round">
            <path d={PITU} transform="translate(19 19)" className="stroke-flower" strokeWidth="4" />
            <path d={PITU} transform="translate(57 57)" className="stroke-flower" strokeWidth="4" />
            <path
              d={UKEL}
              transform="translate(55 19)"
              className="stroke-flower-soft"
              strokeWidth="2.6"
            />
            <path
              d={UKEL}
              transform="translate(21 57) rotate(180)"
              className="stroke-flower-soft"
              strokeWidth="2.6"
            />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} filter="url(#hand-drawn)" />
    </svg>
  );
}
