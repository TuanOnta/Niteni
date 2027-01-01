import { useState } from "react";

import type { FindingInput, Test } from "../../api/types";
import { Button } from "../../ui/button";
import { count } from "../../ui/count";
import { Dialog } from "../../ui/dialog";
import { TextLink } from "../../ui/link";
import { readable } from "../../ui/moment";
import { TestCard } from "../../ui/test-card";
import { fullName } from "../attack/matrix";
import { useMatrix } from "../attack/queries";
import { DetectionDialog } from "../detections/detection-dialog";
import { EvidenceSection } from "../evidence/evidence-section";
import { FindingDialog } from "../findings/finding-dialog";
import { BestLessons } from "../learn/suggested-lessons";

/** The tests of one assessment, newest first. */
export function TestList({ tests, onEdit }: { tests: Test[]; onEdit: (test: Test) => void }) {
  const matrix = useMatrix();
  const [open, setOpen] = useState<{ what: "proof" | "finding" | "detection"; id: number } | null>(
    null,
  );
  // Looked up again each time, so that new files show up while the window is open.
  const test = tests.find(({ id }) => id === open?.id);

  return (
    <>
      <ul className="grid gap-5">
        {tests.map((test) => (
          <li key={test.id}>
            <TestCard
              activity={test.activity}
              outcome={test.outcome}
              seen={test.seen}
              details={
                <>
                  <p>
                    {matrix.data ? fullName(matrix.data, test.technique) : ""} ({test.technique})
                  </p>
                  <p>
                    On {test.asset}, {readable(test.at)}
                  </p>
                </>
              }
              action={
                <div className="grid gap-3">
                  {test.findings.map(({ id, name }) => (
                    <p key={id}>
                      Finding: <TextLink to={`/findings/${id}`}>{name}</TextLink>
                    </p>
                  ))}
                  {test.unnoticed && <BestLessons technique={test.technique} />}
                  <div className="flex flex-wrap items-center gap-x-6">
                    <Button look="quiet" onClick={() => onEdit(test)}>
                      {test.outcome === "unchecked" ? "Say what blue saw" : "Edit"}
                    </Button>
                    <Button look="quiet" onClick={() => setOpen({ what: "proof", id: test.id })}>
                      {test.evidence.length > 0 ? count(test.evidence.length, "file") : "Add proof"}
                    </Button>
                    {test.outcome !== "prevented" && test.findings.length === 0 && (
                      <Button
                        look="quiet"
                        onClick={() => setOpen({ what: "finding", id: test.id })}
                      >
                        Write a finding
                      </Button>
                    )}
                    {test.unnoticed && (
                      <Button
                        look="quiet"
                        onClick={() => setOpen({ what: "detection", id: test.id })}
                      >
                        Plan a detection
                      </Button>
                    )}
                  </div>
                </div>
              }
            />
          </li>
        ))}
      </ul>
      {open?.what === "proof" && test && (
        <Dialog title="Proof of this test" onClose={() => setOpen(null)}>
          <EvidenceSection of={{ test: test.id }} files={test.evidence} />
        </Dialog>
      )}
      {open?.what === "detection" && test && (
        <DetectionDialog
          detection={null}
          start={{
            technique: test.technique,
            look_for: [test.activity, test.seen].filter(Boolean).join("\n\n"),
            test_id: test.id,
          }}
          onClose={() => setOpen(null)}
        />
      )}
      {open?.what === "finding" && test && (
        <FindingDialog finding={null} start={startFrom(test)} onClose={() => setOpen(null)} />
      )}
    </>
  );
}

/** What a test already says about the finding that is made from it. */
function startFrom(test: Test): Partial<FindingInput> {
  return {
    assets: [test.asset],
    technique: test.technique,
    proof: [test.activity, test.seen].filter(Boolean).join("\n\n"),
    assessment_id: test.assessment_id,
    test_id: test.id,
  };
}
