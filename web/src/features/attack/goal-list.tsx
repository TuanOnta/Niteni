import { useDeferredValue, useId, useMemo, useState } from "react";

import type { Cell, Matrix } from "../../api/types";
import { Button } from "../../ui/button";
import { count } from "../../ui/count";
import { OUTCOME_ORDER, OUTCOMES, OutcomeSign, OutcomeTag } from "../../ui/outcome-tag";
import { Pennant, TechniqueCell } from "./cell";
import { buildGoals, cellFinder, type Family, type FindCell, type Goal } from "./matrix";
import { TechniqueDialog } from "./technique-dialog";

/** What someone chose to see. It stays when they choose another assessment. */
export interface View {
  search: string;
  onlyTested: boolean;
  /** The IDs of the goals that show all their techniques. */
  open: ReadonlySet<string>;
  setOpen: (goals: ReadonlySet<string>) => void;
}

/**
 * The matrix, lying on its side. Each goal is a row and not a column, so all of them fit
 * on every screen, and nothing scrolls but the page.
 */
export function GoalList({
  matrix,
  cells,
  assessment,
  view: { search, onlyTested, open, setOpen },
}: {
  matrix: Matrix;
  cells: Cell[];
  assessment: number | null;
  view: View;
}) {
  const [family, setFamily] = useState<Family | null>(null);
  const wanted = useDeferredValue(search);
  const find = useMemo(() => cellFinder(cells), [cells]);
  const goals = useMemo(
    () =>
      buildGoals(matrix, {
        search: wanted,
        ...(onlyTested && {
          keep: (technique, tactic) => find(technique, tactic) !== undefined,
        }),
      }),
    [matrix, wanted, onlyTested, find],
  );
  // Counted without the search, because "1 of 1" would hide the rest of the goal.
  const progress = useMemo(
    () =>
      new Map(
        buildGoals(matrix).map(({ tactic, families }) => [
          tactic.id,
          `${families.filter(({ technique }) => find(technique.id, tactic.id)).length} of ${families.length}`,
        ]),
      ),
    [matrix, find],
  );
  const shown = new Set(
    goals.flatMap(({ families }) => families.map(({ technique }) => technique.id)),
  );
  // Whoever searches wants to see what was found, and not where it might be.
  const isSearch = onlyTested || wanted.trim() !== "";
  const allOpen = goals.every(({ tactic }) => open.has(tactic.id));

  function toggle(goal: string) {
    const next = new Set(open);
    if (!next.delete(goal)) {
      next.add(goal);
    }
    setOpen(next);
  }

  return (
    <div className="grid gap-6">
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
        {!isSearch && (
          <Button
            look="quiet"
            onClick={() => setOpen(new Set(allOpen ? [] : goals.map(({ tactic }) => tactic.id)))}
          >
            {allOpen ? "Close all goals" : "Open all goals"}
          </Button>
        )}
      </div>
      {goals.length > 0 ? (
        <section aria-label="Matrix" className="@container">
          <h2 className="sr-only">Goals and techniques</h2>
          <ol className="divide-y divide-line border-y border-line">
            {goals.map((goal) => (
              <GoalRow
                key={goal.tactic.id}
                goal={goal}
                progress={progress.get(goal.tactic.id)}
                find={find}
                isOpen={isSearch || open.has(goal.tactic.id)}
                onToggle={isSearch ? null : () => toggle(goal.tactic.id)}
                onChoose={setFamily}
              />
            ))}
          </ol>
        </section>
      ) : (
        <p className="border-y-2 border-ink py-14 text-lg">
          {onlyTested && cells.length === 0
            ? "Nothing was tested yet."
            : "No technique matches this search."}
        </p>
      )}
      {family && (
        <TechniqueDialog
          family={family}
          matrix={matrix}
          assessment={assessment}
          onClose={() => setFamily(null)}
        />
      )}
    </div>
  );
}

/** One goal. Its pennant points at a summary, or hangs down once its techniques are open. */
function GoalRow({
  goal: { tactic, families },
  progress,
  find,
  isOpen,
  onToggle,
  onChoose,
}: {
  goal: Goal;
  /** How many of its techniques were tested, such as "2 of 18". */
  progress: string | undefined;
  find: FindCell;
  isOpen: boolean;
  /** Null when the row can't be closed. */
  onToggle: (() => void) | null;
  onChoose: (family: Family) => void;
}) {
  const id = useId();
  const pennant = (
    <Pennant
      name={tactic.name}
      count={
        <>
          {progress}
          <span className="sr-only"> tested</span>
        </>
      }
      point={isOpen ? "down" : "right"}
    />
  );
  return (
    <li className="grid items-start gap-x-6 gap-y-3 py-2 @3xl:grid-cols-[20rem_minmax(0,1fr)]">
      <h3 className={isOpen ? "sticky top-0 z-1 bg-page pt-2" : ""}>
        {onToggle ? (
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={id}
            onClick={onToggle}
            className="block w-full text-left"
          >
            {pennant}
          </button>
        ) : (
          pennant
        )}
      </h3>
      <div id={id}>
        {isOpen ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))] gap-1.5 py-2">
            {families.map((family) => {
              const { technique, children } = family;
              return (
                <li key={technique.id} className="grid">
                  <TechniqueCell
                    name={technique.name}
                    details={`${technique.id}${children.length > 0 ? `, ${children.length} sub` : ""}`}
                    cell={find(technique.id, tactic.id)}
                    onOpen={() => onChoose(family)}
                  />
                </li>
              );
            })}
          </ul>
        ) : (
          <Summary tactic={tactic.id} families={families} find={find} onChoose={onChoose} />
        )}
      </div>
    </li>
  );
}

/** What was tested, by name and the worst first. Every other technique is an empty square. */
function Summary({
  tactic,
  families,
  find,
  onChoose,
}: {
  tactic: string;
  families: Family[];
  find: FindCell;
  onChoose: (family: Family) => void;
}) {
  const tested = families
    .flatMap((family) => {
      const cell = find(family.technique.id, tactic);
      return cell ? [{ family, cell }] : [];
    })
    .sort((a, b) => OUTCOME_ORDER.indexOf(b.cell.outcome) - OUTCOME_ORDER.indexOf(a.cell.outcome));
  const untested = families.filter(({ technique }) => !find(technique.id, tactic));
  return (
    <div className="flex flex-wrap items-center gap-2 pb-1 @3xl:min-h-11 @3xl:pb-0">
      {tested.map(({ family, cell }) => (
        <button
          key={family.technique.id}
          type="button"
          onClick={() => onChoose(family)}
          className={`inline-flex min-h-8 items-center gap-2 border-2 px-2.5 py-0.5 text-left text-sm leading-tight font-bold hover:border-ink ${OUTCOMES[cell.outcome].look}`}
        >
          <OutcomeSign outcome={cell.outcome} />
          <span>
            {family.technique.name}
            <span className="sr-only">
              {" "}
              ({OUTCOMES[cell.outcome].label.toLowerCase()}, {count(cell.tests, "test")})
            </span>
          </span>
        </button>
      ))}
      <span className="flex flex-wrap gap-1.5" aria-hidden="true">
        {untested.map(({ technique }) => (
          <span
            key={technique.id}
            title={technique.name}
            className="size-2.5 border-2 border-edge"
          />
        ))}
      </span>
    </div>
  );
}
