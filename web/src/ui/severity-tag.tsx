import type { Severity } from "../api/types";

/** How serious a finding is. The number is how often the cloth was dipped. */
export const SEVERITIES: Record<Severity, { label: string; dips: number; look: string }> = {
  critical: { label: "Critical", dips: 4, look: "border-dip-4 bg-dip-4 text-on-dip-4" },
  high: { label: "High", dips: 3, look: "border-dip-3 bg-dip-3 text-on-dip-3" },
  medium: { label: "Medium", dips: 2, look: "border-dip-2 bg-dip-2 text-on-dip-2" },
  low: { label: "Low", dips: 1, look: "border-dip-1 bg-dip-1 text-on-dip-1" },
  info: { label: "Info", dips: 0, look: "border-line bg-page text-ink" },
};

/** From the most serious to the least. */
export const SEVERITY_ORDER = [
  "critical",
  "high",
  "medium",
  "low",
  "info",
] as const satisfies Severity[];

/** Severity in words, shade and dots. */
export function SeverityTag({ severity }: { severity: Severity }) {
  const { label, dips, look } = SEVERITIES[severity];
  return (
    <span
      className={`inline-flex items-center gap-2.5 border-2 px-3 py-1 text-sm font-bold whitespace-nowrap ${look}`}
    >
      {label}
      <svg viewBox="0 0 34 8" className="h-2 w-8.5" aria-hidden="true">
        {[0, 1, 2, 3].map((dot) => (
          <circle
            key={dot}
            cx={4 + dot * 8.6}
            cy="4"
            r="3"
            fill={dot < dips ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.2"
          />
        ))}
      </svg>
    </span>
  );
}
