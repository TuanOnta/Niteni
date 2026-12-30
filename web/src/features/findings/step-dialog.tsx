import { useState } from "react";

import { ApiProblem } from "../../api/client";
import type { StepInput, StepKind } from "../../api/types";
import { Field, TextInput } from "../../ui/field";
import { FormDialog } from "../../ui/form-dialog";
import { NoteField } from "../text/note-field";
import { useTakeStep } from "./queries";

/** What each step is called: as a button, as a title, and once it has happened. */
export const STEPS: Record<
  StepKind,
  { action: string; done: string; question: string; hint: string }
> = {
  fix_reported: {
    action: "The fix is in place",
    done: "Fix reported",
    question: "What was changed?",
    hint: "It stays open until a retest shows that it works.",
  },
  retest_passed: {
    action: "The retest passed",
    done: "Retest passed",
    question: "What did you test, and what did you see?",
    hint: "Test it the same way as the first time. This closes the finding.",
  },
  retest_failed: {
    action: "The retest failed",
    done: "Retest failed",
    question: "What did you test, and what did you see?",
    hint: "The finding stays open.",
  },
  risk_accepted: {
    action: "Accept the risk",
    done: "Risk accepted",
    question: "Why is it accepted?",
    hint: "It opens again by itself on the day of the review.",
  },
  reopened: {
    action: "Open it again",
    done: "Opened again",
    question: "Why is it open again?",
    hint: "",
  },
};

export function StepDialog({
  finding,
  kind,
  onClose,
}: {
  finding: number;
  kind: StepKind;
  onClose: () => void;
}) {
  const [input, setInput] = useState<StepInput>({ kind, note: "", person: "", review_on: "" });
  const take = useTakeStep(finding);
  const set = (change: Partial<StepInput>) => setInput({ ...input, ...change });
  const fields = take.error instanceof ApiProblem ? take.error.fields : {};
  const { action, question, hint } = STEPS[kind];

  return (
    <FormDialog
      title={action}
      changed={Boolean(input.note || input.person || input.review_on)}
      submit="Add to the history"
      busy={take.isPending}
      error={take.error}
      onSubmit={() => take.mutate(input, { onSuccess: onClose })}
      onClose={onClose}
    >
      <NoteField
        label={question}
        hint={hint}
        rows={4}
        error={fields.note}
        value={input.note}
        onChange={(note) => set({ note })}
      />
      {kind === "risk_accepted" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Who accepted it?" error={fields.person}>
            {(props) => (
              <TextInput
                {...props}
                placeholder="A person who may decide this"
                value={input.person}
                onChange={(event) => set({ person: event.target.value })}
              />
            )}
          </Field>
          <Field label="Look at it again on" error={fields.review_on}>
            {(props) => (
              <TextInput
                {...props}
                type="date"
                value={input.review_on}
                onChange={(event) => set({ review_on: event.target.value })}
              />
            )}
          </Field>
        </div>
      )}
    </FormDialog>
  );
}
