import type { ReactNode } from "react";

import type { Cell } from "../../api/types";
import { count } from "../../ui/count";
import { OUTCOMES, OutcomeSign } from "../../ui/outcome-tag";

/** The end of a pennant. The shape stretches with it, and the gold line stays thin. */
const TIPS = {
  down: {
    box: "0 0 200 32",
    size: "h-8 w-full",
    shape: "M0 0H200L100 32Z",
    line: "M0 -7L100 24L200 -7",
  },
  right: {
    box: "0 0 32 200",
    size: "w-5",
    shape: "M0 0L32 100L0 200Z",
    line: "M-7 0L24 100L-7 200",
  },
};

/** A tactic is a pennant. It hangs down above its techniques, or points at them. */
export function Pennant({
  name,
  count: number,
  point = "down",
}: {
  name: string;
  count: ReactNode;
  point?: keyof typeof TIPS;
}) {
  const tip = TIPS[point];
  return (
    <span className={`flex w-full ${point === "down" ? "flex-col" : ""}`}>
      <span className="cloth flex min-h-11 min-w-0 grow items-center justify-between gap-x-4 px-4 py-2 text-lg leading-tight font-bold">
        {name}
        <span className="shrink-0 text-base text-gold">{number}</span>
      </span>
      <span className={`relative shrink-0 ${tip.size}`}>
        <svg
          viewBox={tip.box}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
          aria-hidden="true"
        >
          <path d={tip.shape} className="fill-cloth" />
          <path
            d={tip.line}
            className="fill-none stroke-gold"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </span>
    </span>
  );
}

/** One technique. It takes the look of its result once it has been tested. */
export function TechniqueCell({
  name,
  details,
  cell,
  onOpen,
}: {
  name: string;
  details: ReactNode;
  cell: Cell | undefined;
  onOpen: () => void;
}) {
  const look = cell
    ? `${OUTCOMES[cell.outcome].look} hover:border-ink`
    : "border-line hover:border-ink hover:bg-gold-soft";
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`grid w-full content-start gap-1 border-2 px-3.5 py-2.5 text-left leading-snug -outline-offset-2 ${look}`}
    >
      <span className="font-bold">{name}</span>
      <span className="text-sm">{details}</span>
      {cell && (
        <span className="flex items-center gap-2 text-sm font-bold">
          <OutcomeSign outcome={cell.outcome} />
          {OUTCOMES[cell.outcome].label}, {count(cell.tests, "test")}
        </span>
      )}
    </button>
  );
}
