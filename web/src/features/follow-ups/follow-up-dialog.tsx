import { useState } from "react";

import { ApiProblem } from "../../api/client";
import type { FollowUp, FollowUpInput } from "../../api/types";
import { Field, TextInput } from "../../ui/field";
import { DeleteDialog, FormDialog } from "../../ui/form-dialog";
import { addDays, toDay } from "../../ui/moment";
import { NoteField } from "../text/note-field";
import { useDeleteFollowUp, useSaveFollowUp } from "./queries";

function empty(): FollowUpInput {
  return {
    what: "",
    person: "",
    // Most people need a few days.
    due: addDays(toDay(new Date()), 3),
    note: "",
    finding_id: null,
    cve_id: null,
  };
}

function inputOf(followUp: FollowUp): FollowUpInput {
  return {
    what: followUp.what,
    person: followUp.person,
    due: followUp.due,
    note: followUp.note,
    finding_id: followUp.finding?.id ?? null,
    cve_id: followUp.cve?.id ?? null,
  };
}

export function FollowUpDialog({
  followUp,
  start,
  onClose,
}: {
  followUp: FollowUp | null;
  /** What is known already, for example from a finding. */
  start?: Partial<FollowUpInput>;
  onClose: () => void;
}) {
  const [saved] = useState(() => (followUp ? inputOf(followUp) : { ...empty(), ...start }));
  const [input, setInput] = useState(saved);
  const [deleting, setDeleting] = useState(false);
  const save = useSaveFollowUp(followUp?.id ?? null);
  const remove = useDeleteFollowUp(followUp?.id ?? 0);
  const set = (change: Partial<FollowUpInput>) => setInput({ ...input, ...change });
  const fields = save.error instanceof ApiProblem ? save.error.fields : {};

  if (deleting) {
    return (
      <DeleteDialog
        title="Delete this follow-up?"
        busy={remove.isPending}
        error={remove.error}
        onDelete={() => remove.mutate(undefined, { onSuccess: onClose })}
        onClose={() => setDeleting(false)}
      >
        Its history is deleted too. When it is done, press "It's done" instead.
      </DeleteDialog>
    );
  }
  return (
    <FormDialog
      title={followUp ? "Edit follow-up" : "Follow up"}
      changed={JSON.stringify(input) !== JSON.stringify(saved)}
      submit={followUp ? "Save changes" : "Remind me"}
      busy={save.isPending}
      error={save.error}
      onSubmit={() => save.mutate(input, { onSuccess: onClose })}
      onClose={onClose}
      onDelete={followUp ? () => setDeleting(true) : undefined}
    >
      <Field label="What do you wait for?" error={fields.what}>
        {(props) => (
          <TextInput
            {...props}
            placeholder="A new password for the deployment account"
            value={input.what}
            onChange={(event) => set({ what: event.target.value })}
          />
        )}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="From whom?" error={fields.person}>
          {(props) => (
            <TextInput
              {...props}
              placeholder="A person or a team"
              value={input.person}
              onChange={(event) => set({ person: event.target.value })}
            />
          )}
        </Field>
        <Field label="Ask again on" error={fields.due}>
          {(props) => (
            <TextInput
              {...props}
              type="date"
              value={input.due}
              onChange={(event) => set({ due: event.target.value })}
            />
          )}
        </Field>
      </div>
      <NoteField
        label="Note"
        rows={2}
        error={fields.note}
        value={input.note}
        onChange={(note) => set({ note })}
      />
    </FormDialog>
  );
}
