import { useState } from "react";
import { Link } from "react-router";

import type { Work, WorkKind } from "../../api/types";
import { time } from "../../ui/moment";
import { WorkDialog } from "./work-dialog";

/** The page that has more about it. Your own entries have none. */
const PAGES: Record<Exclude<WorkKind, "own">, (id: string) => string> = {
  assessment: (id) => `/assessments/${id}`,
  finding: (id) => `/findings/${id}`,
  cve: (id) => `/cves/${id}`,
  scan: (id) => `/scans/${id}`,
  follow_up: () => "/follow-ups",
  detection: (id) => `/detections/${id}`,
  lesson: (id) => `/learn/${id}`,
};

/** What was done on one day, in the order in which it happened. */
export function WorkList({ work }: { work: Work[] }) {
  const [open, setOpen] = useState<Work | null>(null);
  return (
    <>
      <ol className="grid gap-3">
        {work.map((one) => (
          <li
            key={`${one.kind} ${one.id} ${one.at} ${one.text}`}
            className="grid grid-cols-[3.25rem_1fr] gap-x-3"
          >
            <span className="text-ink-soft tabular-nums">{time(one.at)}</span>
            {one.kind === "own" ? (
              <button
                type="button"
                onClick={() => setOpen(one)}
                className="text-left font-bold whitespace-pre-line wrap-anywhere hover:underline hover:decoration-gold hover:decoration-2 hover:underline-offset-4"
              >
                {one.text}
                <span className="sr-only"> (edit)</span>
              </button>
            ) : (
              <Link
                to={PAGES[one.kind](one.id)}
                className="line-clamp-3 wrap-anywhere hover:underline hover:decoration-gold hover:decoration-2 hover:underline-offset-4"
              >
                {one.text}
              </Link>
            )}
          </li>
        ))}
      </ol>
      {open && <WorkDialog work={open} onClose={() => setOpen(null)} />}
    </>
  );
}
