import { useDeferredValue, useId, useState } from "react";

import type { Matrix, Technique } from "../../api/types";
import { Button } from "../../ui/button";
import { Field, TextInput } from "../../ui/field";
import { fullName, searchTechniques } from "./matrix";

/** The rest shows up when the search gets more precise. */
const SHOWN = 6;

/** Finds one of about 700 techniques by typing a part of its name or its ID. */
export function TechniquePicker({
  matrix,
  value,
  error,
  label = "Technique",
  onChoose,
}: {
  matrix: Matrix;
  value: string;
  error: string | undefined;
  label?: string;
  onChoose: (technique: Technique | null) => void;
}) {
  const [search, setSearch] = useState("");
  const [changing, setChanging] = useState(false);
  const found = searchTechniques(matrix, useDeferredValue(search));
  const labelId = useId();

  if (value) {
    return (
      <div className="grid gap-1.5">
        <p id={labelId} className="font-bold">
          {label}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-2 border-edge px-3.5 py-1.5">
          <p className="min-w-0">
            <span className="font-bold">{fullName(matrix, value)}</span>{" "}
            <span className="text-ink-soft">{value}</span>
          </p>
          <Button
            look="quiet"
            // The button that was pressed is gone, so the focus moves here.
            autoFocus={changing}
            aria-describedby={labelId}
            onClick={() => {
              setChanging(true);
              onChoose(null);
            }}
          >
            Change
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-2">
      <Field label={label} hint="Type a part of its name, or its ID." error={error}>
        {(props) => (
          <TextInput
            {...props}
            type="search"
            autoFocus={changing}
            placeholder="Credentials in files"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              const best = found[0];
              if (event.key === "Enter" && best) {
                event.preventDefault();
                setChanging(true);
                onChoose(best);
              }
            }}
          />
        )}
      </Field>
      <ul className="grid gap-1" aria-label="Matching techniques">
        {found.slice(0, SHOWN).map((technique) => (
          <li key={technique.id}>
            <button
              type="button"
              onClick={() => {
                setChanging(true);
                onChoose(technique);
              }}
              className="flex min-h-11 w-full items-center justify-between gap-6 border-2 border-line px-3.5 py-1.5 text-left hover:border-gold hover:bg-gold hover:text-on-gold"
            >
              <span className="font-bold">{fullName(matrix, technique.id)}</span>
              <span>{technique.id}</span>
            </button>
          </li>
        ))}
      </ul>
      <p role="status" className="text-sm text-ink-soft">
        {search.trim() !== "" &&
          (found.length === 0
            ? "No technique matches."
            : found.length > SHOWN && `${found.length - SHOWN} more. Type a little further.`)}
      </p>
    </div>
  );
}
