import type { Outcome } from "../api/types";

/** How each result is written and shown. Gold means that someone has to act. */
export const OUTCOMES: Record<Outcome, { label: string; look: string }> = {
  prevented: { label: "Prevented", look: "border-soga bg-done text-on-done" },
  detected: { label: "Detected", look: "border-soga bg-page text-soga" },
  logged: { label: "Logged only", look: "border-edge bg-pane text-ink" },
  unchecked: { label: "Not checked", look: "border-dashed border-ink bg-page text-ink" },
  missed: { label: "Missed", look: "border-on-gold bg-gold text-on-gold" },
};

/** From the best to the worst. */
export const OUTCOME_ORDER = [
  "prevented",
  "detected",
  "logged",
  "unchecked",
  "missed",
] as const satisfies Outcome[];

/** A result in words, with its own sign, so colour is never the only difference. */
export function OutcomeTag({ outcome, count }: { outcome: Outcome; count?: number }) {
  const { label, look } = OUTCOMES[outcome];
  return (
    <span
      className={`inline-flex items-center gap-2 border-2 px-2.5 py-1 text-sm font-bold whitespace-nowrap ${look}`}
    >
      <OutcomeSign outcome={outcome} />
      {count === undefined ? label : `${count} ${label.toLowerCase()}`}
    </span>
  );
}

const SIGNS: Record<Outcome, string> = {
  prevented: "M2 8.5L6.5 13L14 3.5",
  detected: "M1 8C4.5 2.4 11.5 2.4 15 8C11.5 13.6 4.5 13.6 1 8ZM8 8h0.01",
  logged: "M2 4H14M2 8H14M2 12H9",
  unchecked: "M3.5 8H12.5",
  missed: "M3 3L13 13M13 3L3 13",
};

export function OutcomeSign({ outcome }: { outcome: Outcome }) {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0" aria-hidden="true">
      <path
        d={SIGNS[outcome]}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
      />
    </svg>
  );
}
