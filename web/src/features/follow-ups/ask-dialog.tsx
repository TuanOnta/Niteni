import { useState } from "react";

import { ApiProblem } from "../../api/client";
import type { FollowUp } from "../../api/types";
import { Field, TextInput } from "../../ui/field";
import { FormDialog } from "../../ui/form-dialog";
import { addDays, toDay } from "../../ui/moment";
import { NoteField } from "../text/note-field";
import { useAsk } from "./queries";

/** Writes down that someone was asked again, or that they did it. */
export function AskDialog({
  followUp,
  done,
  onClose,
}: {
  followUp: FollowUp;
  done: boolean;
  onClose: () => void;
}) {
  const [note, setNote] = useState("");
  const [due, setDue] = useState(() => (done ? "" : addDays(toDay(new Date()), 3)));
  const ask = useAsk(followUp.id);
  const fields = ask.error instanceof ApiProblem ? ask.error.fields : {};

  return (
    <FormDialog
      title={done ? "It's done" : `You asked ${followUp.person} again`}
      changed={note !== ""}
      submit={done ? "Close it" : "Save"}
      busy={ask.isPending}
      error={ask.error}
      onSubmit={() => ask.mutate({ note, due }, { onSuccess: onClose })}
      onClose={onClose}
    >
      <p className="text-lg">{followUp.what}</p>
      <NoteField
        label={done ? "What did you get?" : "What did they say?"}
        hint="You can leave this empty."
        rows={2}
        error={fields.note}
        value={note}
        onChange={setNote}
      />
      {!done && (
        <Field label="Ask again on" error={fields.due}>
          {(props) => (
            <TextInput
              {...props}
              type="date"
              required
              value={due}
              onChange={(event) => setDue(event.target.value)}
            />
          )}
        </Field>
      )}
    </FormDialog>
  );
}
