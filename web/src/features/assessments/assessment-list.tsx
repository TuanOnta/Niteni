import { Link } from "react-router";

import type { AssessmentSummary } from "../../api/types";
import { Flower } from "../../batik/flower";
import { OutcomeTag } from "../../ui/outcome-tag";

/** One row for each assessment. Its flower has a petal for every finished stage. */
export function AssessmentList({ assessments }: { assessments: AssessmentSummary[] }) {
  return (
    <ul className="border-t-2 border-ink">
      {assessments.map(({ id, title, goal, finished, stage, outcomes }) => (
        <li
          key={id}
          className="relative grid grid-cols-[4.5rem_1fr] items-center gap-x-6 gap-y-4 border-b border-line py-5 hover:bg-gold-soft sm:grid-cols-[7rem_1fr_auto] sm:pr-4"
        >
          <Flower part="heart" filled={finished} />
          <div className="grid min-w-0 gap-1">
            <Link
              to={`/assessments/${id}`}
              className="text-xl leading-snug font-bold wrap-anywhere after:absolute after:inset-0 sm:text-2xl"
            >
              {title}
            </Link>
            {goal && <p className="text-ink-soft wrap-anywhere">{goal}</p>}
            <p className="font-bold">
              {stage === null ? "Finished" : `Now: ${stage}, ${finished} of 8 stages done`}
            </p>
          </div>
          {(outcomes.missed > 0 || outcomes.unchecked > 0) && (
            <ul className="col-start-2 flex flex-wrap gap-2 sm:col-start-3 sm:grid sm:justify-items-end">
              {outcomes.missed > 0 && (
                <li>
                  <OutcomeTag outcome="missed" count={outcomes.missed} />
                </li>
              )}
              {outcomes.unchecked > 0 && (
                <li>
                  <OutcomeTag outcome="unchecked" count={outcomes.unchecked} />
                </li>
              )}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}
