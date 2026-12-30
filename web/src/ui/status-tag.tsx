import type { Attention, FindingStatus } from "../api/types";
import { Alert } from "./field";

/** Where a finding is, in words, with its own sign. */
export const STATUSES: Record<FindingStatus, { label: string; sign: string; look: string }> = {
  open: {
    label: "Open",
    sign: "M8 2.5A5.5 5.5 0 1 1 7.9 2.5Z",
    look: "border-ink bg-page text-ink",
  },
  retest: {
    label: "Ready for a retest",
    sign: "M13 5.5A5.6 5.6 0 1 0 13.6 9.5M13.6 2V6H9.6",
    look: "border-on-gold bg-gold text-on-gold",
  },
  accepted: {
    label: "Risk accepted",
    sign: "M5 3V13M11 3V13",
    look: "border-edge border-dashed bg-pane text-ink",
  },
  closed: {
    label: "Closed",
    sign: "M2 8.5L6.5 13L14 3.5",
    look: "border-soga bg-done text-on-done",
  },
};

export function StatusTag({ status }: { status: FindingStatus }) {
  const { label, sign, look } = STATUSES[status];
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

/** Why something needs someone. The sign says that it can't wait. */
export function AttentionNote({ attention }: { attention: Attention }) {
  return (
    <span className="inline-flex items-start gap-2 text-sm font-bold">
      {attention.urgent && <Alert />}
      {attention.text}
    </span>
  );
}
