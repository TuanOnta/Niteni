import { dots, petal, ring, scale, veins } from "./lines";

/** One petal for each stage of an assessment. */
const PETALS = 8;

const LINE = "fill-none stroke-flower";
const OUTLINED = "fill-page stroke-flower";

interface Layer {
  d: string;
  look: string;
  width?: number;
}

/** From the outside in: what lies on top comes last. */
const OUTER: Layer[] = [
  { d: ring(32, [scale(404, 500, 33)]), look: OUTLINED },
  { d: ring(32, [scale(412, 484, 22)]), look: "fill-flower-soft" },
  { d: ring(32, [petal(418, 470, 7)]), look: "fill-flower" },
  { d: ring(32, [petal(440, 496, 9)], 0.5), look: "fill-flower" },
  { d: circle(404), look: OUTLINED },
  { d: circle(396), look: LINE },
  { d: ring(64, [scale(366, 390, 13)]), look: "fill-flower" },
  { d: circle(366), look: "fill-flower-soft stroke-flower" },
  { d: dots(64, 354, 0.5), look: LINE, width: 7 },
  { d: circle(342), look: OUTLINED },
  { d: ring(16, [petal(214, 338, 34)], 0.5), look: "fill-flower-soft stroke-flower" },
  { d: ring(16, veins(222, 322, 30, 3), 0.5), look: LINE },
  { d: ring(16, [scale(204, 330, 30)]), look: OUTLINED },
  { d: ring(16, [scale(212, 312, 20)]), look: "fill-flower" },
  { d: ring(16, [petal(222, 296, 9)]), look: "fill-page" },
];

const INNER: Layer[] = [
  { d: circle(212), look: OUTLINED },
  { d: circle(204), look: "fill-flower" },
  { d: dots(48, 195), look: "fill-none stroke-page", width: 6.5 },
  { d: circle(186), look: "fill-page" },
];

const EYE: Layer[] = [
  { d: circle(50), look: OUTLINED },
  { d: dots(24, 42), look: LINE, width: 5 },
  { d: circle(33), look: "fill-flower" },
  { d: circle(22), look: "fill-page" },
  { d: circle(13), look: "fill-flower" },
  { d: circle(5), look: "fill-page" },
];

function circle(radius: number): string {
  return `M0 ${-radius}A${radius} ${radius} 0 1 1 -0.1 ${-radius}Z`;
}

/**
 * Niteni's flower: eight petals around an eye that watches.
 *
 * The petals can show progress. A batik maker first draws the outline and dyes it
 * later, so a petal that is not `filled` yet is only outlined.
 *
 * `part="heart"` leaves the outer rings away, for places under 300 pixels.
 */
export function Flower({
  petals = PETALS,
  filled = petals,
  part = "whole",
  className,
}: {
  petals?: number | undefined;
  filled?: number | undefined;
  part?: "whole" | "heart";
  className?: string;
}) {
  const size = part === "whole" ? 506 : 218;
  const width = Math.min(50, 400 / petals);
  return (
    <svg
      viewBox={`${-size} ${-size} ${size * 2} ${size * 2}`}
      className={className}
      aria-hidden="true"
    >
      <g filter="url(#hand-drawn)" strokeWidth="2.6" strokeLinecap="round">
        {part === "whole" && <Layers layers={OUTER} />}
        <Layers layers={INNER} />
        <path
          d={ring(petals, [petal(60, 184, width * 0.8)], 0.5)}
          className="fill-flower-soft stroke-flower"
        />
        {Array.from({ length: petals }, (_, index) => {
          const angle = (index * 360) / petals;
          const dyed = index < filled;
          return (
            <g key={angle} transform={`rotate(${angle})`}>
              <path
                d={ring(1, [petal(44, 180, width)])}
                className={dyed ? "fill-flower stroke-page" : OUTLINED}
                strokeWidth={dyed ? 5 : 2.6}
              />
              <path
                d={ring(1, veins(60, 168, width * 0.88, petals > 10 ? 2 : 4))}
                className={dyed ? "fill-none stroke-page" : LINE}
              />
            </g>
          );
        })}
        <Layers layers={EYE} />
      </g>
    </svg>
  );
}

function Layers({ layers }: { layers: Layer[] }) {
  return layers.map(({ d, look, width }) => (
    <path key={d} d={d} className={look} strokeWidth={width} />
  ));
}
