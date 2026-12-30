import type { AssetState, Exploitation, Urgency } from "../../api/types";

/** How quickly someone should act. Gold means that someone has to. */
export const URGENCIES: Record<Urgency, { label: string; look: string }> = {
  now: { label: "Act now", look: "border-on-gold bg-gold text-on-gold" },
  soon: { label: "Act soon", look: "border-gold bg-gold-soft text-ink" },
  later: { label: "Later", look: "border-edge bg-pane text-ink" },
  unknown: { label: "No assets yet", look: "border-dashed border-ink bg-page text-ink" },
  nothing: { label: "Nothing to do", look: "border-soga bg-done text-on-done" },
};

export function UrgencyTag({ urgency }: { urgency: Urgency }) {
  const { label, look } = URGENCIES[urgency];
  return (
    <span
      className={`inline-flex items-center gap-2 border-2 px-2.5 py-1 text-sm font-bold whitespace-nowrap ${look}`}
    >
      {urgency === "now" && <Bang />}
      {label}
    </span>
  );
}

function Bang() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0" aria-hidden="true">
      <path d="M8 1.5V10M8 12.5V14.5" stroke="currentColor" strokeWidth="2.6" />
    </svg>
  );
}

/** Whether an asset has a vulnerability, in words, with its own sign. */
export const STATES: Record<AssetState, { label: string; sign: string; look: string }> = {
  unchecked: {
    label: "Not checked",
    sign: "M3.5 8H12.5",
    look: "border-dashed border-ink bg-page text-ink",
  },
  affected: {
    label: "Affected",
    sign: "M3 3L13 13M13 3L3 13",
    look: "border-on-gold bg-gold text-on-gold",
  },
  fixed: { label: "Fixed", sign: "M2 8.5L6.5 13L14 3.5", look: "border-soga bg-done text-on-done" },
  unaffected: {
    label: "Not affected",
    sign: "M2 8.5L6.5 13L14 3.5",
    look: "border-soga bg-page text-soga",
  },
};

export function StateTag({ state }: { state: AssetState }) {
  const { label, sign, look } = STATES[state];
  return (
    <span
      className={`inline-flex items-center gap-2 border-2 px-2.5 py-1 text-sm font-bold whitespace-nowrap ${look}`}
    >
      <svg viewBox="0 0 16 16" className="size-4 shrink-0" aria-hidden="true">
        <path d={sign} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
      </svg>
      {label}
    </span>
  );
}

/** What is known about attacks, in words. */
export const EXPLOITATION: Record<Exploitation, string> = {
  unknown: "Not known",
  no_sign: "No sign of attacks",
  proof: "It is public how it works",
  active: "Attackers use it",
};
