import { useState } from "react";

import { ApiProblem } from "../../api/client";
import type { Asset, AssetInput, AssetKind, Exposure } from "../../api/types";
import { Field, Select, TextArea, TextInput } from "../../ui/field";
import { FormDialog } from "../../ui/form-dialog";
import { EXPOSURE_LABEL, KIND_LABEL } from "./labels";
import { useSaveAsset } from "./queries";

const EMPTY: AssetInput = { name: "", kind: "host", owner: "", exposure: "unknown", note: "" };

function inputFrom({ name, kind, owner, exposure, note }: Asset): AssetInput {
  return { name, kind, owner: owner ?? "", exposure, note };
}

/** Adds an asset, or changes the one that is given. */
export function AssetDialog({ asset, onClose }: { asset: Asset | null; onClose: () => void }) {
  const [saved] = useState(() => (asset === null ? EMPTY : inputFrom(asset)));
  const [input, setInput] = useState(saved);
  const save = useSaveAsset(asset?.id ?? null);

  const set = (change: Partial<AssetInput>) => setInput({ ...input, ...change });
  const problem = save.error instanceof ApiProblem ? save.error : null;
  const taken = problem?.code === "exists" ? problem.message : undefined;

  return (
    <FormDialog
      title={asset === null ? "Add an asset" : "Edit asset"}
      changed={JSON.stringify(input) !== JSON.stringify(saved)}
      submit={asset === null ? "Add asset" : "Save changes"}
      busy={save.isPending}
      error={save.error}
      onSubmit={() => save.mutate(input, { onSuccess: onClose })}
      onClose={onClose}
    >
      <Field
        label="Name"
        hint="A hostname, a domain or the name of an application."
        error={taken ?? problem?.fields.name}
      >
        {(props) => (
          <TextInput
            {...props}
            value={input.name}
            onChange={(event) => set({ name: event.target.value })}
          />
        )}
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Type">
          {(props) => (
            <Select
              {...props}
              value={input.kind}
              onChange={(event) => set({ kind: event.target.value as AssetKind })}
            >
              <Options labels={KIND_LABEL} />
            </Select>
          )}
        </Field>
        <Field label="Reachable from">
          {(props) => (
            <Select
              {...props}
              value={input.exposure}
              onChange={(event) => set({ exposure: event.target.value as Exposure })}
            >
              <Options labels={EXPOSURE_LABEL} />
            </Select>
          )}
        </Field>
      </div>
      <Field
        label="Owner"
        hint="The person or team who can fix it. Leave it empty if you don't know yet."
        error={problem?.fields.owner}
      >
        {(props) => (
          <TextInput
            {...props}
            value={input.owner}
            onChange={(event) => set({ owner: event.target.value })}
          />
        )}
      </Field>
      <Field
        label="Note"
        hint="Write where a secret is kept, never the secret itself."
        error={problem?.fields.note}
      >
        {(props) => (
          <TextArea
            {...props}
            value={input.note}
            onChange={(event) => set({ note: event.target.value })}
          />
        )}
      </Field>
    </FormDialog>
  );
}

function Options({ labels }: { labels: Record<string, string> }) {
  return Object.entries(labels).map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));
}
