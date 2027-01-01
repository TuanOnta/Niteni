import { useState } from "react";
import { useSearchParams } from "react-router";

import { messageOf } from "../../api/client";
import { Checkbox, Field, Select, TextInput } from "../../ui/field";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { useAssessment, useAssessments } from "../assessments/queries";
import { GoalList, type View } from "./goal-list";
import { useCoverage, useMatrix } from "./queries";

export function AttackPage() {
  const [params, setParams] = useSearchParams();
  const chosen = Number(params.get("assessment")) || null;
  const assessments = useAssessments();
  const [search, setSearch] = useState("");
  const [onlyTested, setOnlyTested] = useState(false);
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const view = { search, onlyTested, open, setOpen };

  return (
    <div className="grid gap-10">
      <PageHead
        name="ATT&CK"
        title="MITRE ATT&CK®"
        lead="A shared dictionary of what attackers do. Each row is a goal, and each square is a way to reach it. Every assessment colours its own matrix, and only what it tested."
      />
      <div className="grid gap-6">
        <div className="grid items-end gap-x-8 gap-y-5 md:grid-cols-2 xl:grid-cols-[1fr_1fr_auto]">
          <Field label="Coloured by">
            {(props) => (
              <Select
                {...props}
                value={chosen ?? ""}
                onChange={({ target }) =>
                  setParams(target.value ? { assessment: target.value } : {}, { replace: true })
                }
              >
                <option value="">All assessments together</option>
                {assessments.data?.map(({ id, title }) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Find a technique">
            {(props) => (
              <TextInput
                {...props}
                type="search"
                placeholder="Name or ID, like T1552"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            )}
          </Field>
          <Checkbox checked={onlyTested} onChange={(event) => setOnlyTested(event.target.checked)}>
            Only what was tested
          </Checkbox>
        </div>
        {chosen === null ? (
          <AllAssessments view={view} />
        ) : (
          <OneAssessment key={chosen} id={chosen} view={view} />
        )}
      </div>
      <p className="text-sm text-ink-soft">
        © 2026 The MITRE Corporation. This work is reproduced and distributed with the permission of
        The MITRE Corporation.
      </p>
    </div>
  );
}

function AllAssessments({ view }: { view: View }) {
  const matrix = useMatrix();
  const coverage = useCoverage();
  const error = matrix.error ?? coverage.error;
  if (error) {
    return <Problem>{messageOf(error)}</Problem>;
  }
  return matrix.data && coverage.data ? (
    <GoalList matrix={matrix.data} cells={coverage.data} assessment={null} view={view} />
  ) : (
    <Loading what="the matrix" />
  );
}

/** An old assessment keeps the ATT&CK version that it was started with. */
function OneAssessment({ id, view }: { id: number; view: View }) {
  const assessment = useAssessment(id);
  const matrix = useMatrix(assessment.data?.attack_version);
  const error = assessment.error ?? matrix.error;
  if (error) {
    return <Problem>{messageOf(error)}</Problem>;
  }
  return assessment.data && matrix.data ? (
    <GoalList matrix={matrix.data} cells={assessment.data.coverage} assessment={id} view={view} />
  ) : (
    <Loading what="the matrix" />
  );
}
