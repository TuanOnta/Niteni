import { useDeferredValue, useMemo, useState } from "react";
import { useSearchParams } from "react-router";

import { messageOf } from "../../api/client";
import type { Cell, Matrix } from "../../api/types";
import { count } from "../../ui/count";
import { Checkbox, Field, Select, TextInput } from "../../ui/field";
import { Loading, Problem } from "../../ui/notice";
import { OUTCOME_ORDER, OutcomeTag } from "../../ui/outcome-tag";
import { PageHead } from "../../ui/page-head";
import { useAssessment, useAssessments } from "../assessments/queries";
import { Pennant, TechniqueCell } from "./cell";
import { buildColumns, cellFinder, type Family } from "./matrix";
import { useCoverage, useMatrix } from "./queries";
import { TechniqueDialog } from "./technique-dialog";

export function AttackPage() {
  const [params, setParams] = useSearchParams();
  const chosen = Number(params.get("assessment")) || null;
  const choose = (id: string) => setParams(id ? { assessment: id } : {}, { replace: true });

  return (
    <div className="grid gap-10">
      <PageHead
        name="ATT&CK"
        title="MITRE ATT&CK®"
        lead="A shared dictionary of what attackers do. Each column is a goal, and each cell is a way to reach it. Every assessment colours its own matrix, and only the cells it tested."
      />
      {chosen === null ? (
        <AllAssessments onChoose={choose} />
      ) : (
        <OneAssessment key={chosen} id={chosen} onChoose={choose} />
      )}
      <p className="text-sm text-ink-soft">
        © 2026 The MITRE Corporation. This work is reproduced and distributed with the permission of
        The MITRE Corporation.
      </p>
    </div>
  );
}

function AllAssessments({ onChoose }: { onChoose: (id: string) => void }) {
  const matrix = useMatrix();
  const coverage = useCoverage();
  const error = matrix.error ?? coverage.error;
  if (error) {
    return <Problem>{messageOf(error)}</Problem>;
  }
  return matrix.data && coverage.data ? (
    <Browser matrix={matrix.data} cells={coverage.data} assessment={null} onChoose={onChoose} />
  ) : (
    <Loading what="the matrix" />
  );
}

/** An old assessment keeps the ATT&CK version that it was started with. */
function OneAssessment({ id, onChoose }: { id: number; onChoose: (id: string) => void }) {
  const assessment = useAssessment(id);
  const matrix = useMatrix(assessment.data?.attack_version);
  const error = assessment.error ?? matrix.error;
  if (error) {
    return <Problem>{messageOf(error)}</Problem>;
  }
  return assessment.data && matrix.data ? (
    <Browser
      matrix={matrix.data}
      cells={assessment.data.coverage}
      assessment={id}
      onChoose={onChoose}
    />
  ) : (
    <Loading what="the matrix" />
  );
}

function Browser({
  matrix,
  cells,
  assessment,
  onChoose,
}: {
  matrix: Matrix;
  cells: Cell[];
  assessment: number | null;
  onChoose: (id: string) => void;
}) {
  const assessments = useAssessments();
  const [search, setSearch] = useState("");
  const [onlyTested, setOnlyTested] = useState(false);
  const [open, setOpen] = useState<Family | null>(null);

  const wanted = useDeferredValue(search);
  const find = useMemo(() => cellFinder(cells), [cells]);
  const columns = useMemo(
    () =>
      buildColumns(matrix, {
        search: wanted,
        ...(onlyTested && {
          keep: (technique, tactic) => find(technique, tactic) !== undefined,
        }),
      }),
    [matrix, wanted, onlyTested, find],
  );
  const shown = new Set(
    columns.flatMap(({ families }) => families.map(({ technique }) => technique.id)),
  );

  return (
    <div className="grid gap-6">
      <div className="grid items-end gap-x-8 gap-y-5 md:grid-cols-2 xl:grid-cols-[1fr_1fr_auto]">
        <Field label="Coloured by">
          {(props) => (
            <Select
              {...props}
              value={assessment ?? ""}
              onChange={(event) => onChoose(event.target.value)}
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
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <ul className="flex flex-wrap gap-2" aria-label="What the colours mean">
          {OUTCOME_ORDER.map((outcome) => (
            <li key={outcome}>
              <OutcomeTag outcome={outcome} />
            </li>
          ))}
        </ul>
        <p role="status" className="text-ink-soft sm:ml-auto">
          {count(shown.size, "technique")}, version {matrix.version}
        </p>
      </div>
      {columns.length > 0 ? (
        <section
          aria-label="Matrix"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: it scrolls, so the keyboard must reach it.
          tabIndex={0}
          className="max-h-[80dvh] overflow-auto"
        >
          <h2 className="sr-only">Goals and techniques</h2>
          <div className="grid w-max grid-flow-col auto-cols-[min(14rem,72vw)] items-start gap-3">
            {columns.map(({ tactic, families }) => (
              <div key={tactic.id}>
                <div className="sticky top-0 bg-page pb-3">
                  <Pennant name={tactic.name} count={families.length} />
                </div>
                <ul className="grid gap-1.5">
                  {families.map((family) => {
                    const { technique, children } = family;
                    return (
                      <li key={technique.id}>
                        <TechniqueCell
                          name={technique.name}
                          details={`${technique.id}${children.length > 0 ? `, ${children.length} sub` : ""}`}
                          cell={find(technique.id, tactic.id)}
                          onOpen={() => setOpen(family)}
                        />
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <p className="border-y-2 border-ink py-14 text-lg">
          {onlyTested && cells.length === 0
            ? "Nothing was tested yet."
            : "No technique matches this search."}
        </p>
      )}
      {open && (
        <TechniqueDialog
          family={open}
          matrix={matrix}
          assessment={assessment}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}
