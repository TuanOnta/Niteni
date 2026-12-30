import { useState } from "react";

import { ApiProblem } from "../../api/client";
import type { WriteUp, WriteUpInput } from "../../api/types";
import { DeleteDialog, FormDialog } from "../../ui/form-dialog";
import { Texts, TitleAndSeverity } from "./finding-dialog";
import { useDeleteWriteUp, useSaveWriteUp } from "./queries";

const EMPTY: WriteUpInput = {
  title: "",
  severity: "medium",
  technique: "",
  problem: "",
  impact: "",
  fix: "",
  sources: "",
};

/** The texts of a write-up, ready to be changed. */
export function inputOf(writeUp: WriteUp): WriteUpInput {
  const { title, severity, technique, problem, impact, fix, sources } = writeUp;
  return {
    title,
    severity,
    technique,
    problem: problem.source,
    impact: impact.source,
    fix: fix.source,
    sources: sources.source,
  };
}

/** Adds a write-up, or changes your own one that is given. */
export function WriteUpDialog({
  writeUp,
  start,
  onClose,
}: {
  writeUp: WriteUp | null;
  start?: WriteUpInput;
  onClose: () => void;
}) {
  const [saved] = useState(() => (writeUp ? inputOf(writeUp) : (start ?? EMPTY)));
  const [input, setInput] = useState(saved);
  const [deleting, setDeleting] = useState(false);
  const save = useSaveWriteUp(writeUp?.key ?? null);
  const remove = useDeleteWriteUp(writeUp?.key ?? "");

  const set = (change: Partial<WriteUpInput>) => setInput({ ...input, ...change });
  const fields = save.error instanceof ApiProblem ? save.error.fields : {};

  if (deleting) {
    return (
      <DeleteDialog
        title="Delete this write-up?"
        busy={remove.isPending}
        error={remove.error}
        onDelete={() => remove.mutate(undefined, { onSuccess: onClose })}
        onClose={() => setDeleting(false)}
      >
        Findings that were made from it stay as they are.
      </DeleteDialog>
    );
  }
  return (
    <FormDialog
      title={writeUp ? "Edit write-up" : "Add a write-up"}
      changed={JSON.stringify(input) !== JSON.stringify(saved)}
      submit={writeUp ? "Save changes" : "Add to the library"}
      busy={save.isPending}
      error={save.error}
      onSubmit={() => save.mutate(input, { onSuccess: onClose })}
      onClose={onClose}
      onDelete={writeUp ? () => setDeleting(true) : undefined}
    >
      <p className="text-ink-soft">Leave names, hosts and dates out, so that it fits everywhere.</p>
      <TitleAndSeverity input={input} fields={fields} onChange={set} />
      <Texts input={input} fields={fields} onChange={set} />
    </FormDialog>
  );
}
