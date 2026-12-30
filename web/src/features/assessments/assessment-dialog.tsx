import { useState } from "react";
import { useNavigate } from "react-router";

import { ApiProblem } from "../../api/client";
import type { Assessment, AssessmentInput } from "../../api/types";
import { Field, TextArea, TextInput } from "../../ui/field";
import { FormDialog } from "../../ui/form-dialog";
import { useSaveAssessment } from "./queries";

const EMPTY: AssessmentInput = { title: "", goal: "", scope: "" };

/** Starts an assessment and opens it, or changes the one that is given. */
export function AssessmentDialog({
  assessment,
  onClose,
}: {
  assessment: Assessment | null;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const [saved] = useState<AssessmentInput>(() => {
    const { title, goal, scope } = assessment ?? EMPTY;
    return { title, goal, scope };
  });
  const [input, setInput] = useState(saved);
  const save = useSaveAssessment(assessment?.id ?? null);

  const set = (change: Partial<AssessmentInput>) => setInput({ ...input, ...change });
  const fields = save.error instanceof ApiProblem ? save.error.fields : {};

  function submit() {
    save.mutate(input, {
      onSuccess: ({ id }) => (assessment === null ? navigate(`/assessments/${id}`) : onClose()),
    });
  }

  return (
    <FormDialog
      title={assessment === null ? "Start an assessment" : "Edit assessment"}
      changed={JSON.stringify(input) !== JSON.stringify(saved)}
      submit={assessment === null ? "Start" : "Save changes"}
      busy={save.isPending}
      error={save.error}
      onSubmit={submit}
      onClose={onClose}
    >
      <Field label="Name" error={fields.title}>
        {(props) => (
          <TextInput
            {...props}
            placeholder="Passwords in deployment files"
            value={input.title}
            onChange={(event) => set({ title: event.target.value })}
          />
        )}
      </Field>
      <Field
        label="What do you want to find out?"
        hint="One question that a test can answer. You can add it later."
        error={fields.goal}
      >
        {(props) => (
          <TextInput
            {...props}
            placeholder="Can a normal account read deployment passwords?"
            value={input.goal}
            onChange={(event) => set({ goal: event.target.value })}
          />
        )}
      </Field>
      <Field
        label="Scope"
        hint="What may be tested, and what may not. No test can be logged before the scope is approved."
        error={fields.scope}
      >
        {(props) => (
          <TextArea
            {...props}
            rows={4}
            value={input.scope}
            onChange={(event) => set({ scope: event.target.value })}
          />
        )}
      </Field>
    </FormDialog>
  );
}
