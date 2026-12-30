import type { ReactNode } from "react";

import type { Cell } from "../../api/types";
import { count } from "../../ui/count";
import { OUTCOMES, OutcomeSign } from "../../ui/outcome-tag";

/** A tactic hangs from the top like a pennant, with its techniques below. */
export function Pennant({ name, count: number }: { name: string; count: number }) {
  return (
    <>
      <h3 className="cloth grid min-h-23 content-start gap-1 px-4 pt-4 text-lg leading-tight font-bold">
        {name}
        <span className="text-base text-gold">{number}</span>
      </h3>
      <svg
        viewBox="0 0 200 32"
        preserveAspectRatio="none"
        className="block h-8 w-full"
        aria-hidden="true"
      >
        <path d="M0 0H200L100 32Z" className="fill-cloth" />
        <path
          d="M0 -7L100 24L200 -7"
          className="fill-none stroke-gold"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </>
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
      className={`grid w-full gap-1 border-2 px-3.5 py-2.5 text-left leading-snug -outline-offset-2 ${look}`}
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
