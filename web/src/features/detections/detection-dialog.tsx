import { useState } from "react";
import { useNavigate } from "react-router";

import { ApiProblem } from "../../api/client";
import type { Detection, DetectionInput } from "../../api/types";
import { Field, Select, TextInput } from "../../ui/field";
import { FormDialog } from "../../ui/form-dialog";
import { useMatrix } from "../attack/queries";
import { TechniquePicker } from "../attack/technique-picker";
import { NoteField } from "../text/note-field";
import { useQueries, useSaveDetection } from "./queries";

const EMPTY: DetectionInput = {
  name: "",
  technique: "",
  look_for: "",
  needs: "",
  query_id: null,
  test_id: null,
};

function inputOf(detection: Detection): DetectionInput {
  return {
    name: detection.name,
    technique: detection.technique,
    look_for: detection.look_for.source,
    needs: detection.needs.source,
    query_id: detection.query?.id ?? null,
    test_id: detection.test_id,
  };
}

/** Plans a detection and opens it, or changes the one that is given. */
export function DetectionDialog({
  detection,
  start,
  onClose,
}: {
  detection: Detection | null;
  /** What is known already, for example from a missed test. */
  start?: Partial<DetectionInput>;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const matrix = useMatrix();
  const queries = useQueries();
  const [saved] = useState(() => (detection ? inputOf(detection) : { ...EMPTY, ...start }));
  const [input, setInput] = useState(saved);
  const save = useSaveDetection(detection?.id ?? null);
  const set = (change: Partial<DetectionInput>) => setInput({ ...input, ...change });
  const fields = save.error instanceof ApiProblem ? save.error.fields : {};

  return (
    <FormDialog
      title={detection ? "Edit detection" : "Plan a detection"}
      changed={JSON.stringify(input) !== JSON.stringify(saved)}
      submit={detection ? "Save changes" : "Put it on the backlog"}
      busy={save.isPending}
      error={save.error}
      onSubmit={() =>
        save.mutate(input, {
          onSuccess: ({ id }) => (detection ? onClose() : navigate(`/detections/${id}`)),
        })
      }
      onClose={onClose}
    >
      <Field label="What should it notice?" error={fields.name}>
        {(props) => (
          <TextInput
            {...props}
            placeholder="Someone searches many files for passwords"
            value={input.name}
            onChange={(event) => set({ name: event.target.value })}
          />
        )}
      </Field>
      {matrix.data && (
        <TechniquePicker
          matrix={matrix.data}
          value={input.technique}
          error={fields.technique}
          onChoose={(technique) => set({ technique: technique?.id ?? "" })}
        />
      )}
      <NoteField
        label="What to look for"
        hint="Also say how to tell it from ordinary work."
        rows={4}
        error={fields.look_for}
        value={input.look_for}
        onChange={(look_for) => set({ look_for })}
      />
      <NoteField
        label="Which logs it needs"
        rows={2}
        error={fields.needs}
        value={input.needs}
        onChange={(needs) => set({ needs })}
      />
      <Field label="Query from your library">
        {(props) => (
          <Select
            {...props}
            value={input.query_id ?? ""}
            onChange={(event) => set({ query_id: Number(event.target.value) || null })}
          >
            <option value="">None yet</option>
            {queries.data?.map((query) => (
              <option key={query.id} value={query.id}>
                {query.name} ({query.language})
              </option>
            ))}
          </Select>
        )}
      </Field>
    </FormDialog>
  );
}
