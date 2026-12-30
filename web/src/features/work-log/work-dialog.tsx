import { useState } from "react";

import { ApiProblem } from "../../api/client";
import type { Work } from "../../api/types";
import { Field, TextInput } from "../../ui/field";
import { DeleteDialog, FormDialog } from "../../ui/form-dialog";
import { fromField, toField } from "../../ui/moment";
import { NoteField } from "../text/note-field";
import { useDeleteWork, useSaveWork } from "./queries";

/** Changes an entry of your own, or adds one at another moment than now. */
export function WorkDialog({ work, onClose }: { work: Work | null; onClose: () => void }) {
  const [saved] = useState(() => ({
    text: work?.text ?? "",
    at: toField(work ? new Date(work.at) : new Date()),
  }));
  const [input, setInput] = useState(saved);
  const [deleting, setDeleting] = useState(false);
  const save = useSaveWork(work?.id ?? null);
  const remove = useDeleteWork(work?.id ?? "");
  const fields = save.error instanceof ApiProblem ? save.error.fields : {};

  if (deleting) {
    return (
      <DeleteDialog
        title="Delete this entry?"
        busy={remove.isPending}
        error={remove.error}
        onDelete={() => remove.mutate(undefined, { onSuccess: onClose })}
        onClose={() => setDeleting(false)}
      >
        It disappears from your work log.
      </DeleteDialog>
    );
  }
  return (
    <FormDialog
      title={work ? "Edit entry" : "Add to the work log"}
      changed={input.text !== saved.text || input.at !== saved.at}
      submit={work ? "Save changes" : "Add"}
      busy={save.isPending}
      error={save.error}
      onSubmit={() =>
        save.mutate({ text: input.text, at: fromField(input.at) }, { onSuccess: onClose })
      }
      onClose={onClose}
      onDelete={work ? () => setDeleting(true) : undefined}
    >
      <NoteField
        label="What did you do?"
        error={fields.text}
        value={input.text}
        onChange={(text) => setInput({ ...input, text })}
      />
      <Field label="When?" error={fields.at}>
        {(props) => (
          <TextInput
            {...props}
            type="datetime-local"
            value={input.at}
            onChange={(event) => setInput({ ...input, at: event.target.value })}
          />
        )}
      </Field>
    </FormDialog>
  );
}
