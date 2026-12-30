import { useId, useState } from "react";

import { ApiProblem, messageOf } from "../../api/client";
import type { Matrix, Outcome, Test, TestInput } from "../../api/types";
import { Dialog } from "../../ui/dialog";
import { Field, Select, TextInput } from "../../ui/field";
import { DeleteDialog, FormDialog } from "../../ui/form-dialog";
import { fromField, toField } from "../../ui/moment";
import { Loading, Problem } from "../../ui/notice";
import { OUTCOME_ORDER, OutcomeTag } from "../../ui/outcome-tag";
import { useAssets } from "../assets/queries";
import { useMatrix } from "../attack/queries";
import { TechniquePicker } from "../attack/technique-picker";
import { NoteField } from "../text/note-field";
import { useDeleteTest, useSaveTest } from "./queries";

/** Logs a test, or changes the one that is given. */
export function TestDialog(props: {
  assessmentId: number;
  attackVersion: string;
  test: Test | null;
  onClose: () => void;
}) {
  const matrix = useMatrix(props.attackVersion);
  if (matrix.data) {
    return <TestForm {...props} matrix={matrix.data} />;
  }
  return (
    <Dialog title="Test" onClose={props.onClose}>
      {matrix.isError ? <Problem>{messageOf(matrix.error)}</Problem> : <Loading what="ATT&CK" />}
    </Dialog>
  );
}

/** The form's own version of a test: the time is what the clock on the wall shows. */
function startWith(test: Test | null): TestInput {
  if (test === null) {
    return {
      technique: "",
      tactic: "",
      asset: "",
      activity: "",
      outcome: "unchecked",
      seen: "",
      at: toField(new Date()),
    };
  }
  const { technique, tactic, asset, activity, outcome, seen, at } = test;
  return { technique, tactic, asset, activity, outcome, seen, at: toField(new Date(at)) };
}

function TestForm({
  assessmentId,
  test,
  matrix,
  onClose,
}: {
  assessmentId: number;
  test: Test | null;
  matrix: Matrix;
  onClose: () => void;
}) {
  const [saved] = useState(() => startWith(test));
  const [input, setInput] = useState(saved);
  const [deleting, setDeleting] = useState(false);
  const save = useSaveTest(assessmentId, test?.id ?? null);

  const set = (change: Partial<TestInput>) => setInput({ ...input, ...change });
  const fields = save.error instanceof ApiProblem ? save.error.fields : {};
  const technique = matrix.techniques.find(({ id }) => id === input.technique);
  const tactics = matrix.tactics.filter(({ id }) => technique?.tactics.includes(id));

  if (deleting && test !== null) {
    return <DeleteTest test={test} onClose={onClose} onKeep={() => setDeleting(false)} />;
  }

  const redDid = (
    <fieldset className="grid gap-5">
      <legend className="mb-3 text-lg font-bold text-gold">Red did</legend>
      <NoteField
        label="What was done?"
        placeholder="Searched deployment files for a planted test password."
        error={fields.activity}
        value={input.activity}
        onChange={(activity) => set({ activity })}
      />
      <TechniquePicker
        matrix={matrix}
        value={input.technique}
        error={fields.technique}
        onChoose={(chosen) =>
          set({
            technique: chosen?.id ?? "",
            // Most techniques have one goal, so there is nothing to choose.
            tactic: chosen?.tactics.length === 1 ? (chosen.tactics[0] ?? "") : "",
          })
        }
      />
      {tactics.length > 1 && (
        <Field label="What was the goal?" error={fields.tactic}>
          {(props) => (
            <Select
              {...props}
              value={input.tactic}
              onChange={(event) => set({ tactic: event.target.value })}
            >
              <option value="">Choose one</option>
              {tactics.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </Select>
          )}
        </Field>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <AssetField value={input.asset} error={fields.asset} onChange={(asset) => set({ asset })} />
        <Field label="When?" error={fields.at}>
          {(props) => (
            <TextInput
              {...props}
              type="datetime-local"
              value={input.at}
              onChange={(event) => set({ at: event.target.value })}
            />
          )}
        </Field>
      </div>
    </fieldset>
  );

  return (
    <FormDialog
      title={test === null ? "Log a test" : "Edit test"}
      dark={redDid}
      changed={JSON.stringify(input) !== JSON.stringify(saved)}
      submit={test === null ? "Log test" : "Save changes"}
      busy={save.isPending}
      error={save.error}
      onSubmit={() => save.mutate({ ...input, at: fromField(input.at) }, { onSuccess: onClose })}
      onClose={onClose}
      onDelete={test === null ? undefined : () => setDeleting(true)}
    >
      <OutcomeField value={input.outcome} onChange={(outcome) => set({ outcome })} />
      <NoteField
        label="What was seen, and where?"
        placeholder="No alert. The file server log shows the read at 15:15."
        error={fields.seen}
        value={input.seen}
        onChange={(seen) => set({ seen })}
      />
    </FormDialog>
  );
}

/** Suggests known assets while typing. Any other name becomes a new asset. */
function AssetField({
  value,
  error,
  onChange,
}: {
  value: string;
  error: string | undefined;
  onChange: (asset: string) => void;
}) {
  const known = useAssets({ search: value, needsOwner: false });
  const listId = useId();
  return (
    <Field label="On which asset?" hint="A new name is added to your assets." error={error}>
      {(props) => (
        <>
          <TextInput
            {...props}
            list={listId}
            placeholder="build01.example.test"
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
          <datalist id={listId}>
            {known.data?.slice(0, 20).map((asset) => (
              <option key={asset.id} value={asset.name} />
            ))}
          </datalist>
        </>
      )}
    </Field>
  );
}

function OutcomeField({
  value,
  onChange,
}: {
  value: Outcome;
  onChange: (outcome: Outcome) => void;
}) {
  const name = useId();
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-3 text-lg font-bold text-soga">Blue saw</legend>
      <div className="flex flex-wrap gap-x-5 gap-y-1">
        {OUTCOME_ORDER.map((outcome) => (
          <label key={outcome} className="flex min-h-11 cursor-pointer items-center gap-2.5">
            <input
              type="radio"
              name={name}
              checked={value === outcome}
              onChange={() => onChange(outcome)}
              className="size-5 shrink-0 appearance-none rounded-full border-2 border-edge bg-page checked:border-6 checked:border-ink"
            />
            <OutcomeTag outcome={outcome} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function DeleteTest({
  test,
  onClose,
  onKeep,
}: {
  test: Test;
  onClose: () => void;
  onKeep: () => void;
}) {
  const remove = useDeleteTest(test.id);
  return (
    <DeleteDialog
      title="Delete this test?"
      busy={remove.isPending}
      error={remove.error}
      onDelete={() => remove.mutate(undefined, { onSuccess: onClose })}
      onClose={onKeep}
    >
      It disappears from the log and from the matrix. Only a backup can bring it back.
    </DeleteDialog>
  );
}
