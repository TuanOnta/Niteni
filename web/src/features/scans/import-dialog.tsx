import { useState } from "react";
import { useNavigate } from "react-router";

import { ApiProblem } from "../../api/client";
import { Checkbox, Field, FileInput } from "../../ui/field";
import { FormDialog } from "../../ui/form-dialog";
import { readableSize } from "../../ui/size";
import { useImportScan } from "./queries";

export function ImportDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [addAssets, setAddAssets] = useState(true);
  const [missing, setMissing] = useState(false);
  const load = useImportScan();
  const problem =
    load.error instanceof ApiProblem
      ? load.error.fields.file
      : missing
        ? "Choose a file."
        : undefined;

  function submit() {
    if (!file) {
      setMissing(true);
      return;
    }
    load.mutate(
      { file, addAssets },
      { onSuccess: ({ summary }) => navigate(`/scans/${summary.id}`) },
    );
  }

  return (
    <FormDialog
      title="Import a scan"
      changed={false}
      submit="Import"
      busy={load.isPending}
      error={load.error}
      onSubmit={submit}
      onClose={onClose}
    >
      <Field
        label="Result file from nmap"
        hint={
          <>
            The XML file that nmap writes with <code>-oX result.xml</code>. The original is kept,
            and a broken file changes nothing.
          </>
        }
        error={problem}
      >
        {(props) => (
          <FileInput
            {...props}
            accept=".xml,text/xml,application/xml"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              setMissing(false);
              load.reset();
            }}
          />
        )}
      </Field>
      {file && <p className="text-ink-soft">{readableSize(file.size)}</p>}
      <Checkbox checked={addAssets} onChange={(event) => setAddAssets(event.target.checked)}>
        <span className="grid">
          Add hosts that are new to my assets
          <span className="text-sm font-normal text-ink-soft">
            They start without an owner, so you see what is missing.
          </span>
        </span>
      </Checkbox>
    </FormDialog>
  );
}
