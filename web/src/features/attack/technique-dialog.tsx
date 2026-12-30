import type { ReactNode } from "react";

import { messageOf } from "../../api/client";
import type { Matrix, Test } from "../../api/types";
import { Dialog } from "../../ui/dialog";
import { TextLink, WebLink } from "../../ui/link";
import { readable } from "../../ui/moment";
import { Problem } from "../../ui/notice";
import { OutcomeTag } from "../../ui/outcome-tag";
import { useAssessments } from "../assessments/queries";
import { useDetections, useQueries } from "../detections/queries";
import { STAGES } from "../detections/stages";
import { SuggestedLessons } from "../learn/suggested-lessons";
import { type Family, mitreUrl, parentId } from "./matrix";
import { useTechniqueTests } from "./queries";

/** One technique: its goals, how it was tested, and where to read more. */
export function TechniqueDialog({
  family,
  matrix,
  assessment,
  onClose,
}: {
  family: Family;
  matrix: Matrix;
  /** Shows only the tests of this assessment, or of all when it is null. */
  assessment: number | null;
  onClose: () => void;
}) {
  const { technique, children } = family;
  const tactics = matrix.tactics.filter((tactic) => technique.tactics.includes(tactic.id));

  return (
    <Dialog
      title={technique.name}
      onClose={onClose}
      dark={
        <p className="text-ink-soft">
          {technique.id}, used for {tactics.map((tactic) => tactic.name).join(" and ")}
        </p>
      }
    >
      <Tests technique={technique.id} assessment={assessment} />
      <Detections technique={technique.id} />
      {children.length > 0 && (
        <section className="grid gap-2">
          <h3 className="text-lg font-bold">Sub-techniques</h3>
          <ul className="divide-y divide-line border-y border-line">
            {children.map((child) => (
              <li key={child.id} className="flex flex-wrap justify-between gap-x-6 py-2">
                <MitreLink id={child.id}>{child.name}</MitreLink>
                <span className="text-ink-soft">{child.id}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p>
        <MitreLink id={technique.id}>Read about {technique.id} at MITRE</MitreLink>
        <span className="mt-1 block text-sm text-ink-soft">
          Links to MITRE open attack.mitre.org in a new tab.
        </span>
      </p>
    </Dialog>
  );
}

/** How it was tested, and what to learn when nobody noticed that. */
function Tests({ technique, assessment }: { technique: string; assessment: number | null }) {
  const found = useTechniqueTests(technique);
  const assessments = useAssessments();
  const titleOf = (test: Test) =>
    assessments.data?.find(({ id }) => id === test.assessment_id)?.title ?? "";

  if (found.isError) {
    return <Problem>{messageOf(found.error)}</Problem>;
  }
  const tests = found.data?.filter(
    (test) => assessment === null || test.assessment_id === assessment,
  );
  if (tests === undefined) {
    return null;
  }
  return (
    <>
      <section className="grid gap-2">
        <h3 className="text-lg font-bold">Tests</h3>
        {tests.length === 0 ? (
          <p className="text-ink-soft">This was not tested yet.</p>
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {tests.map((test) => (
              <li
                key={test.id}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3"
              >
                <div className="min-w-0">
                  <TextLink to={`/assessments/${test.assessment_id}`}>{titleOf(test)}</TextLink>
                  <p className="text-sm text-ink-soft wrap-anywhere">
                    {test.technique} on {test.asset}, {readable(test.at)}
                  </p>
                </div>
                <OutcomeTag outcome={test.outcome} />
              </li>
            ))}
          </ul>
        )}
      </section>
      {tests.some((test) => test.unnoticed) && (
        <section className="grid gap-2">
          <h3 className="text-lg font-bold">What to learn from it</h3>
          <SuggestedLessons tests={tests} />
        </section>
      )}
    </>
  );
}

/** What helps to notice it: detections first, then queries. */
function Detections({ technique }: { technique: string }) {
  const detections = useDetections();
  const queries = useQueries();
  const fits = (id: string) => parentId(id) === technique;
  const planned = detections.data?.filter((detection) => fits(detection.technique)) ?? [];
  const saved = queries.data?.filter((query) => query.techniques.some(fits)) ?? [];
  if (planned.length + saved.length === 0) {
    return null;
  }
  return (
    <section className="grid gap-2">
      <h3 className="text-lg font-bold">How to notice it</h3>
      <ul className="divide-y divide-line border-y border-line">
        {planned.map((detection) => (
          <li key={detection.id} className="flex flex-wrap justify-between gap-x-6 py-2">
            <TextLink to={`/detections/${detection.id}`}>{detection.name}</TextLink>
            <span className="text-ink-soft">{STAGES[detection.stage].label}</span>
          </li>
        ))}
        {saved.map((query) => (
          <li key={query.id} className="flex flex-wrap justify-between gap-x-6 py-2">
            <TextLink to="/detections/queries">{query.name}</TextLink>
            <span className="text-ink-soft">{query.language} query</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function MitreLink({ id, children }: { id: string; children: ReactNode }) {
  return <WebLink href={mitreUrl(id)}>{children}</WebLink>;
}
