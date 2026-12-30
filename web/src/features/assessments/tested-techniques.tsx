import { useState } from "react";

import type { Assessment } from "../../api/types";
import { Pennant, TechniqueCell } from "../attack/cell";
import { buildColumns, cellFinder, type Family, fullName, parentId } from "../attack/matrix";
import { useMatrix } from "../attack/queries";
import { TechniqueDialog } from "../attack/technique-dialog";

/** This assessment's own matrix: only the goals and techniques that it tested. */
export function TestedTechniques({ assessment }: { assessment: Assessment }) {
  const matrix = useMatrix(assessment.attack_version);
  const [open, setOpen] = useState<Family | null>(null);
  if (!matrix.data) {
    return null;
  }

  // Coverage also counts a sub-technique for its parent. Here, only what was
  // really logged is shown.
  const logged = new Set(assessment.tests.map((test) => `${test.technique} ${test.tactic}`));
  const cells = assessment.coverage.filter((cell) =>
    logged.has(`${cell.technique} ${cell.tactic}`),
  );
  const find = cellFinder(cells);
  const families = buildColumns(matrix.data).flatMap((column) => column.families);
  const familyOf = (technique: string) =>
    families.find((family) => family.technique.id === parentId(technique)) ?? null;

  return (
    <div className="flex flex-wrap items-start gap-3">
      {matrix.data.tactics.map((tactic) => {
        const tested = cells.filter((cell) => cell.tactic === tactic.id);
        return (
          tested.length > 0 && (
            <div key={tactic.id} className="grid w-full gap-3 sm:w-56">
              <div>
                <Pennant name={tactic.name} count={tested.length} />
              </div>
              <ul className="grid gap-1.5">
                {tested.map(({ technique }) => (
                  <li key={technique}>
                    <TechniqueCell
                      name={fullName(matrix.data, technique)}
                      details={technique}
                      cell={find(technique, tactic.id)}
                      onOpen={() => setOpen(familyOf(technique))}
                    />
                  </li>
                ))}
              </ul>
            </div>
          )
        );
      })}
      {open && (
        <TechniqueDialog
          family={open}
          matrix={matrix.data}
          assessment={assessment.id}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}
