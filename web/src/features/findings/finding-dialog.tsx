import { useDeferredValue, useState } from "react";
import { useNavigate } from "react-router";

import { ApiProblem } from "../../api/client";
import type { Finding, FindingInput, Severity, WriteUp } from "../../api/types";
import { Button } from "../../ui/button";
import { Field, Select, TextInput } from "../../ui/field";
import { FormDialog } from "../../ui/form-dialog";
import { SEVERITIES, SEVERITY_ORDER, SeverityTag } from "../../ui/severity-tag";
import { AssetsField } from "../assets/assets-field";
import { useMatrix } from "../attack/queries";
import { TechniquePicker } from "../attack/technique-picker";
import { NoteField } from "../text/note-field";
import { useSaveFinding, useWriteUps } from "./queries";

const EMPTY: FindingInput = {
  title: "",
  severity: "medium",
  assets: [],
  technique: "",
  owner: "",
  due: "",
  problem: "",
  impact: "",
  proof: "",
  fix: "",
  sources: "",
  assessment_id: null,
  test_id: null,
};

function inputOf(finding: Finding): FindingInput {
  return {
    title: finding.title,
    severity: finding.severity,
    assets: finding.assets.map((asset) => asset.name),
    technique: finding.technique ?? "",
    owner: finding.owner ?? "",
    due: finding.due ?? "",
    problem: finding.problem.source,
    impact: finding.impact.source,
    proof: finding.proof.source,
    fix: finding.fix.source,
    sources: finding.sources.source,
    assessment_id: finding.assessment?.id ?? null,
    test_id: finding.test_id,
  };
}

/** Writes a finding down and opens it, or changes the one that is given. */
export function FindingDialog({
  finding,
  start,
  onClose,
}: {
  finding: Finding | null;
  /** What is known already, for example from a missed test. */
  start?: Partial<FindingInput>;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const [saved] = useState(() => (finding ? inputOf(finding) : { ...EMPTY, ...start }));
  const [input, setInput] = useState(saved);
  const save = useSaveFinding(finding?.id ?? null);

  const set = (change: Partial<FindingInput>) => setInput({ ...input, ...change });
  const fields = save.error instanceof ApiProblem ? save.error.fields : {};

  function submit() {
    save.mutate(input, {
      onSuccess: ({ id }) => (finding === null ? navigate(`/findings/${id}`) : onClose()),
    });
  }

  return (
    <FormDialog
      title={finding === null ? "Write a finding" : "Edit finding"}
      dark={finding === null && <WriteUpPicker onChoose={(chosen) => set(textsOf(chosen))} />}
      changed={JSON.stringify(input) !== JSON.stringify(saved)}
      submit={finding === null ? "Save finding" : "Save changes"}
      busy={save.isPending}
      error={save.error}
      onSubmit={submit}
      onClose={onClose}
    >
      <TitleAndSeverity input={input} fields={fields} onChange={set} />
      <AssetsField
        label="On which assets?"
        value={input.assets}
        error={fields.assets}
        onChange={(assets) => set({ assets })}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Who fixes it?" error={fields.owner}>
          {(props) => (
            <TextInput
              {...props}
              placeholder="A person or a team"
              value={input.owner}
              onChange={(event) => set({ owner: event.target.value })}
            />
          )}
        </Field>
        <Field label="Due" error={fields.due}>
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
      <Texts input={input} fields={fields} onChange={set}>
        <NoteField
          label="How to see it"
          hint="What you did, what came back, and where the proof is. Add pictures after saving."
          rows={4}
          error={fields.proof}
          value={input.proof}
          onChange={(proof) => set({ proof })}
        />
      </Texts>
    </FormDialog>
  );
}

/** The part of a write-up that goes into a finding. */
function textsOf(writeUp: WriteUp): Partial<FindingInput> {
  return {
    title: writeUp.title,
    severity: writeUp.severity,
    technique: writeUp.technique,
    problem: writeUp.problem.source,
    impact: writeUp.impact.source,
    fix: writeUp.fix.source,
    sources: writeUp.sources.source,
  };
}

interface TextFields {
  title: string;
  severity: Severity;
  technique: string;
  problem: string;
  impact: string;
  fix: string;
  sources: string;
}

/** What findings and write-ups have in common. */
export function TitleAndSeverity<T extends TextFields>({
  input,
  fields,
  onChange,
}: {
  input: T;
  fields: Readonly<Record<string, string>>;
  onChange: (change: Partial<TextFields>) => void;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-[1fr_11rem]">
      <Field label="What is wrong, in one line?" error={fields.title}>
        {(props) => (
          <TextInput
            {...props}
            placeholder="Password in a deployment file"
            value={input.title}
            onChange={(event) => onChange({ title: event.target.value })}
          />
        )}
      </Field>
      <Field label="Severity">
        {(props) => (
          <Select
            {...props}
            value={input.severity}
            onChange={(event) => onChange({ severity: event.target.value as Severity })}
          >
            {SEVERITY_ORDER.map((name) => (
              <option key={name} value={name}>
                {SEVERITIES[name].label}
              </option>
            ))}
          </Select>
        )}
      </Field>
    </div>
  );
}

export function Texts<T extends TextFields>({
  input,
  fields,
  onChange,
  children,
}: {
  input: T;
  fields: Readonly<Record<string, string>>;
  onChange: (change: Partial<TextFields>) => void;
  /** Shown between what is wrong and how to fix it. */
  children?: React.ReactNode;
}) {
  const matrix = useMatrix();
  return (
    <>
      <NoteField
        label="What is wrong"
        hint="You can use Markdown here and below: lists, **bold**, `code`."
        rows={4}
        error={fields.problem}
        value={input.problem}
        onChange={(problem) => onChange({ problem })}
      />
      <NoteField
        label="What can happen"
        error={fields.impact}
        value={input.impact}
        onChange={(impact) => onChange({ impact })}
      />
      {children}
      <NoteField
        label="How to fix it"
        rows={4}
        error={fields.fix}
        value={input.fix}
        onChange={(fix) => onChange({ fix })}
      />
      {matrix.data && (
        <TechniquePicker
          label="ATT&CK technique, if one fits"
          matrix={matrix.data}
          value={input.technique}
          error={fields.technique}
          onChoose={(technique) => onChange({ technique: technique?.id ?? "" })}
        />
      )}
      <NoteField
        label="Where to read more"
        hint="One address for each line."
        rows={2}
        error={fields.sources}
        value={input.sources}
        onChange={(sources) => onChange({ sources })}
      />
    </>
  );
}

/** Fills the form with a write-up. */
function WriteUpPicker({ onChoose }: { onChoose: (writeUp: WriteUp) => void }) {
  const writeUps = useWriteUps();
  const [search, setSearch] = useState("");
  const [chosen, setChosen] = useState<WriteUp | null>(null);
  const wanted = useDeferredValue(search).trim().toLowerCase();
  const found = wanted
    ? writeUps.data?.filter((writeUp) => writeUp.title.toLowerCase().includes(wanted))
    : [];

  if (chosen) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <p>
          Started from <strong>{chosen.title}</strong>
        </p>
        <Button look="quiet" onClick={() => setChosen(null)}>
          Choose another
        </Button>
      </div>
    );
  }
  return (
    <div className="grid gap-2">
      <Field label="Start from a write-up" hint="Or write your own below.">
        {(props) => (
          <TextInput
            {...props}
            type="search"
            placeholder="TLS, default password, SMB"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
          />
        )}
      </Field>
      <ul className="grid gap-1" aria-label="Matching write-ups">
        {found?.slice(0, 6).map((writeUp) => (
          <li key={writeUp.key}>
            <button
              type="button"
              onClick={() => {
                setChosen(writeUp);
                onChoose(writeUp);
              }}
              className="flex min-h-12 w-full items-center justify-between gap-6 border-2 border-line px-3.5 py-1.5 text-left font-bold hover:border-gold"
            >
              {writeUp.title}
              <SeverityTag severity={writeUp.severity} />
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className="text-sm text-ink-soft">
        {wanted && found?.length === 0 && "No write-up matches."}
      </p>
    </div>
  );
}
