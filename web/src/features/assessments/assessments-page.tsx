import { useState } from "react";

import { messageOf } from "../../api/client";
import { Button } from "../../ui/button";
import { EmptyState } from "../../ui/empty-state";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { AssessmentDialog } from "./assessment-dialog";
import { AssessmentList } from "./assessment-list";
import { useAssessments } from "./queries";

export function AssessmentsPage() {
  const assessments = useAssessments();
  const [starting, setStarting] = useState(false);
  const start = (
    <Button look="primary" onClick={() => setStarting(true)}>
      Start an assessment
    </Button>
  );
  const nothingYet = assessments.data?.length === 0;

  return (
    <div className="grid gap-10">
      <PageHead
        name="Assessments"
        title="Assessments"
        lead="Each one is a single question, tested from both sides: what red did, and what blue saw."
      >
        {!nothingYet && start}
      </PageHead>
      {assessments.isError && <Problem>{messageOf(assessments.error)}</Problem>}
      {assessments.isPending && <Loading what="assessments" />}
      {nothingYet && (
        <EmptyState title="No assessments yet" action={start}>
          Think of one thing an attacker could do to you. The flower gets a petal for every stage
          you finish.
        </EmptyState>
      )}
      {assessments.data && assessments.data.length > 0 && (
        <AssessmentList assessments={assessments.data} />
      )}
      {starting && <AssessmentDialog assessment={null} onClose={() => setStarting(false)} />}
    </div>
  );
}
