import { Link } from "react-router";

import type { FindingSummary } from "../../api/types";
import { count } from "../../ui/count";
import { readableDay } from "../../ui/moment";
import { SeverityTag } from "../../ui/severity-tag";
import { AttentionNote, StatusTag } from "../../ui/status-tag";

/** One row for each finding. The most serious ones that need work come first. */
export function FindingList({ findings }: { findings: FindingSummary[] }) {
  return (
    <ul className="border-t-2 border-ink">
      {findings.map((finding) => (
        <li
          key={finding.id}
          className="relative grid items-start gap-x-6 gap-y-3 border-b border-line py-4 hover:bg-gold-soft md:grid-cols-[8rem_1fr_13rem] md:pr-4"
        >
          <SeverityTag severity={finding.severity} />
          <div className="grid min-w-0 gap-1">
            <Link
              to={`/findings/${finding.id}`}
              className="text-xl leading-snug font-bold wrap-anywhere after:absolute after:inset-0"
            >
              {finding.title}
            </Link>
            <p className="text-ink-soft wrap-anywhere">{details(finding)}</p>
          </div>
          <div className="grid justify-items-start gap-2">
            <StatusTag status={finding.status} />
            {finding.attention && finding.status !== "retest" && (
              <AttentionNote attention={finding.attention} />
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function details({ asset, assets, owner, due }: FindingSummary): string {
  const where = asset && (assets > 1 ? `${asset} and ${count(assets - 1, "other asset")}` : asset);
  return [where, owner, due && `due ${readableDay(due)}`].filter(Boolean).join(", ");
}
