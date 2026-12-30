import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import { messageOf } from "../../api/client";
import type { Assessment, Test } from "../../api/types";
import { Flower } from "../../batik/flower";
import { Button, ButtonLink } from "../../ui/button";
import { DeleteDialog } from "../../ui/form-dialog";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { StageStrip } from "../../ui/stage-strip";
import { FindingDialog } from "../findings/finding-dialog";
import { FindingList } from "../findings/finding-list";
import { AssessmentDialog } from "./assessment-dialog";
import { Checklist } from "./checklist";
import { LessonsToTake } from "./lessons-to-take";
import { useAssessment, useDeleteAssessment } from "./queries";
import { TestDialog } from "./test-dialog";
import { TestList } from "./test-list";
import { TestedTechniques } from "./tested-techniques";

export function AssessmentPage() {
  const assessment = useAssessment(Number(useParams().id));
  if (assessment.isPending) {
    return <Loading what="this assessment" />;
  }
  return assessment.isError ? (
    <Problem>{messageOf(assessment.error)}</Problem>
  ) : (
    <Details key={assessment.data.id} assessment={assessment.data} />
  );
}

type Open = "edit" | "delete" | "finding" | "log" | Test | null;

function Details({ assessment }: { assessment: Assessment }) {
  const { id, title, goal, scope, finished, stages, tests, findings } = assessment;
  const blocked = assessment.tests_blocked;
  const [open, setOpen] = useState<Open>(null);
  // Follows the current stage until someone picks another one.
  const [picked, setPicked] = useState<number | null>(null);
  const selected = picked ?? Math.min(finished, stages.length - 1);
  const stage = stages[selected];

  return (
    <div className="grid gap-16">
      <div className="grid items-center gap-x-12 gap-y-8 md:grid-cols-[1fr_auto]">
        <PageHead name="Assessment" title={title} lead={goal}>
          {!blocked && (
            <Button look="primary" onClick={() => setOpen("log")}>
              Log a test
            </Button>
          )}
          <Button onClick={() => setOpen("edit")}>Edit</Button>
          <ButtonLink to={`/reports?assessment=${id}`}>Report</ButtonLink>
          <Button look="quiet" onClick={() => setOpen("delete")}>
            Delete
          </Button>
        </PageHead>
        <Flower part="heart" filled={finished} className="hidden w-64 md:block xl:w-72" />
      </div>

      <section className="grid gap-8" aria-label="Stages">
        <StageStrip
          stages={stages}
          finished={finished}
          selected={selected}
          onSelect={(index) => setPicked(index === finished ? null : index)}
        />
        <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[3fr_2fr]">
          {stage && <Checklist assessmentId={id} stage={stage} />}
          <div className="grid content-start gap-2 border-t-2 border-ink pt-4 lg:mt-2">
            <h2 className="text-xl font-bold">Scope</h2>
            <p className="whitespace-pre-line wrap-anywhere">
              {scope || (
                <span className="text-ink-soft">
                  Still empty. Write down what may be tested, and what may not.
                </span>
              )}
            </p>
            {!scope && (
              <Button className="mt-2 justify-self-start" onClick={() => setOpen("edit")}>
                Write the scope
              </Button>
            )}
          </div>
        </div>
        {selected === stages.length - 1 && <LessonsToTake tests={tests} />}
      </section>

      <section className="grid gap-6">
        <h2 className="font-title text-4xl">Tests</h2>
        {tests.length > 0 ? (
          <TestList tests={tests} onEdit={setOpen} />
        ) : (
          <p className="text-lg text-ink-soft">
            {blocked
              ? `No test can be logged yet. ${blocked}`
              : "The scope is approved, so the first test can be logged."}
          </p>
        )}
      </section>

      {(tests.length > 0 || findings.length > 0) && (
        <section className="grid gap-6">
          <h2 className="font-title text-4xl">Findings</h2>
          {findings.length > 0 ? (
            <FindingList findings={findings} />
          ) : (
            <p className="text-lg text-ink-soft">
              None yet. A test that nobody noticed is often a good reason to write one.
            </p>
          )}
          <Button className="justify-self-start" onClick={() => setOpen("finding")}>
            Write a finding
          </Button>
        </section>
      )}

      {tests.length > 0 && (
        <section className="grid gap-6">
          <h2 className="font-title text-4xl">Techniques it tested</h2>
          <TestedTechniques assessment={assessment} />
          <ButtonLink to={`/attack?assessment=${id}`} className="justify-self-start">
            Show them in the whole matrix
          </ButtonLink>
        </section>
      )}

      {open === "edit" && (
        <AssessmentDialog assessment={assessment} onClose={() => setOpen(null)} />
      )}
      {open === "delete" && (
        <DeleteAssessment assessment={assessment} onKeep={() => setOpen(null)} />
      )}
      {open === "finding" && (
        <FindingDialog finding={null} start={{ assessment_id: id }} onClose={() => setOpen(null)} />
      )}
      {(open === "log" || (open !== null && typeof open === "object")) && (
        <TestDialog
          assessmentId={id}
          attackVersion={assessment.attack_version}
          test={open === "log" ? null : open}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}

function DeleteAssessment({ assessment, onKeep }: { assessment: Assessment; onKeep: () => void }) {
  const navigate = useNavigate();
  const remove = useDeleteAssessment(assessment.id);
  return (
    <DeleteDialog
      title={`Delete ${assessment.title}?`}
      busy={remove.isPending}
      error={remove.error}
      onDelete={() => remove.mutate(undefined, { onSuccess: () => navigate("/assessments") })}
      onClose={onKeep}
    >
      Its checklist and every test in it are deleted too. Only a backup can bring them back. Its
      findings stay, because the weaknesses are still there.
    </DeleteDialog>
  );
}
