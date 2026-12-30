import type { StageStatus } from "../api/types";
import { SHOOT, Shoot } from "../batik/shoot";

const SPOKEN = { done: "done", now: "in progress", ahead: "not started" };

/**
 * Where an assessment is, as one row of tumpal: full of leaves when a stage is
 * done, gold while it runs, and only outlined when it is still ahead.
 */
export function StageStrip({
  stages,
  finished,
  selected,
  onSelect,
}: {
  stages: Pick<StageStatus, "name">[];
  finished: number;
  selected: number;
  onSelect: (stage: number) => void;
}) {
  return (
    <ol className="grid grid-cols-4 gap-y-6 sm:grid-cols-8">
      {stages.map(({ name }, index) => {
        const state = index < finished ? "done" : index === finished ? "now" : "ahead";
        const border = { done: "border-done", now: "border-gold", ahead: "border-line" }[state];
        const chosen =
          index === selected
            ? "font-extrabold underline decoration-2 underline-offset-4"
            : "text-ink-soft group-hover:text-ink";
        return (
          <li key={name} className="grid">
            <button
              type="button"
              onClick={() => onSelect(index)}
              aria-current={state === "now" ? "step" : undefined}
              aria-pressed={index === selected}
              className="group grid content-start text-center"
            >
              <svg
                viewBox="-32 -104 64 104"
                className="mx-auto h-22 transition-transform duration-200 ease-out group-hover:-translate-y-1"
                aria-hidden="true"
              >
                {state === "done" && <Shoot shape="fill-done" leaves="fill-on-done" />}
                {state === "now" && <Shoot shape="fill-gold" leaves="fill-on-gold" />}
                {state === "ahead" && (
                  <path d={SHOOT} className="fill-page stroke-edge" strokeWidth="2" />
                )}
              </svg>
              <span className={`border-t-4 px-1 pt-2.5 text-sm leading-tight ${border} ${chosen}`}>
                {name}
                <span className="sr-only">, {SPOKEN[state]}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
