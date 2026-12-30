import { useState } from "react";

import { messageOf } from "../../api/client";
import type { Finding, StepKind } from "../../api/types";
import { Eye } from "../../batik/eye";
import { Tumpal } from "../../batik/tumpal";
import { Button } from "../../ui/button";
import { readable, readableDay } from "../../ui/moment";
import { Problem } from "../../ui/notice";
import { useUndoStep } from "./queries";
import { STEPS, StepDialog } from "./step-dialog";

/** Everything that happened to a finding, and what may happen next. */
export function FindingHistory({ finding }: { finding: Finding }) {
  const [taking, setTaking] = useState<StepKind | null>(null);
  const undo = useUndoStep(finding.id);

  return (
    <aside className="relative" aria-label="History">
      <div className="cloth grid gap-7 px-6 pt-6 pb-5">
        <h2 className="font-title text-3xl">History</h2>
        <ol className="grid gap-6">
          <Moment title="Written down" at={finding.created_at} />
          {finding.history.map((step) => (
            <Moment key={step.id} title={STEPS[step.kind].done} at={step.at}>
              {step.person && step.review_on && (
                <p className="font-bold">
                  By {step.person}, until {readableDay(step.review_on)}
                </p>
              )}
              {step.note && <p className="whitespace-pre-line wrap-anywhere">{step.note}</p>}
            </Moment>
          ))}
        </ol>
        <div className="grid justify-items-start gap-3 border-t-2 border-line pt-5">
          <h3 className="text-lg font-bold">What happened next?</h3>
          {finding.next_steps.map((kind, index) => (
            <Button
              key={kind}
              look={index === 0 ? "primary" : "secondary"}
              onClick={() => setTaking(kind)}
              className="w-full"
            >
              {STEPS[kind].action}
            </Button>
          ))}
          {finding.history.length > 0 && (
            <Button look="quiet" busy={undo.isPending} onClick={() => undo.mutate(undefined)}>
              Take the last step back
            </Button>
          )}
          {undo.isError && <Problem>{messageOf(undo.error)}</Problem>}
        </div>
      </div>
      <Tumpal from="cloth" point="down" motif="eye" length={30} />
      {taking && <StepDialog finding={finding.id} kind={taking} onClose={() => setTaking(null)} />}
    </aside>
  );
}

function Moment({
  title,
  at,
  children,
}: {
  title: string;
  at: string;
  children?: React.ReactNode;
}) {
  return (
    <li className="grid grid-cols-[2.25rem_1fr] gap-x-3">
      <Eye className="mt-1 w-9" />
      <div className="grid gap-1">
        <p className="font-bold">
          {title}
          <span className="block text-sm font-normal text-ink-soft">{readable(at)}</span>
        </p>
        {children}
      </div>
    </li>
  );
}
