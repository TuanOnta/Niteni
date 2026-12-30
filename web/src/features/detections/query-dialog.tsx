import { useState } from "react";

import { ApiProblem } from "../../api/client";
import type { Query, QueryInput } from "../../api/types";
import { Button } from "../../ui/button";
import { Field, TextArea, TextInput } from "../../ui/field";
import { DeleteDialog, FormDialog } from "../../ui/form-dialog";
import { fullName } from "../attack/matrix";
import { useMatrix } from "../attack/queries";
import { TechniquePicker } from "../attack/technique-picker";
import { NoteField } from "../text/note-field";
import { useDeleteQuery, useSaveQuery } from "./queries";

/** Only suggestions. Any other name works too. */
const LANGUAGES = [
  "EQL",
  "ES|QL",
  "FQL",
  "KQL",
  "Lucene",
  "osquery",
  "PowerShell",
  "Sigma",
  "SPL",
  "SQL",
  "Suricata",
  "XQL",
  "YARA",
  "YARA-L",
];

const EMPTY: QueryInput = { name: "", language: "", text: "", note: "", techniques: [] };

export function QueryDialog({ query, onClose }: { query: Query | null; onClose: () => void }) {
  const matrix = useMatrix();
  const [saved] = useState<QueryInput>(() =>
    query
      ? {
          name: query.name,
          language: query.language,
          text: query.text,
          note: query.note.source,
          techniques: query.techniques,
        }
      : EMPTY,
  );
  const [input, setInput] = useState(saved);
  const [deleting, setDeleting] = useState(false);
  const save = useSaveQuery(query?.id ?? null);
  const remove = useDeleteQuery(query?.id ?? 0);
  const set = (change: Partial<QueryInput>) => setInput({ ...input, ...change });
  const fields = save.error instanceof ApiProblem ? save.error.fields : {};

  if (deleting) {
    return (
      <DeleteDialog
        title="Delete this query?"
        busy={remove.isPending}
        error={remove.error}
        onDelete={() => remove.mutate(undefined, { onSuccess: onClose })}
        onClose={() => setDeleting(false)}
      >
        Detections that use it stay, but without a query.
      </DeleteDialog>
    );
  }
  return (
    <FormDialog
      title={query ? "Edit query" : "Add a query"}
      changed={JSON.stringify(input) !== JSON.stringify(saved)}
      submit={query ? "Save changes" : "Add to the library"}
      busy={save.isPending}
      error={save.error}
      onSubmit={() => save.mutate(input, { onSuccess: onClose })}
      onClose={onClose}
      onDelete={query ? () => setDeleting(true) : undefined}
    >
      <div className="grid gap-5 sm:grid-cols-[1fr_11rem]">
        <Field label="Name" error={fields.name}>
          {(props) => (
            <TextInput
              {...props}
              placeholder="Many wrong passwords from one address"
              value={input.name}
              onChange={(event) => set({ name: event.target.value })}
            />
          )}
        </Field>
        <Field label="Language" error={fields.language}>
          {(props) => (
            <>
              <TextInput
                {...props}
                list="query-languages"
                placeholder="KQL"
                value={input.language}
                onChange={(event) => set({ language: event.target.value })}
              />
              <datalist id="query-languages">
                {LANGUAGES.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </>
          )}
        </Field>
      </div>
      <Field label="Query" error={fields.text}>
        {(props) => (
          <TextArea
            {...props}
            rows={8}
            className="font-mono text-[0.9375rem]"
            value={input.text}
            onChange={(event) => set({ text: event.target.value })}
          />
        )}
      </Field>
      <NoteField
        label="What it finds, and what to do with the answer"
        error={fields.note}
        value={input.note}
        onChange={(note) => set({ note })}
      />
      {matrix.data && (
        <div className="grid gap-2.5">
          <TechniquePicker
            // A new one after each choice, so that the search starts empty.
            key={input.techniques.length}
            label="ATT&CK techniques it helps to find"
            matrix={matrix.data}
            value=""
            error={fields.techniques}
            onChoose={(technique) =>
              technique &&
              !input.techniques.includes(technique.id) &&
              set({ techniques: [...input.techniques, technique.id] })
            }
          />
          <ul className="flex flex-wrap gap-2" aria-label="Chosen techniques">
            {input.techniques.map((id) => (
              <li
                key={id}
                className="flex items-center gap-x-4 border-2 border-edge py-0.5 pr-2 pl-3"
              >
                <span className="font-bold">{fullName(matrix.data, id)}</span>
                <Button
                  look="quiet"
                  onClick={() =>
                    set({ techniques: input.techniques.filter((other) => other !== id) })
                  }
                >
                  Remove<span className="sr-only"> {id}</span>
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </FormDialog>
  );
}
