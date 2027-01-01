import { useDeferredValue, useId, useState } from "react";

import { Field, TextInput } from "../../ui/field";
import { usePlaces } from "./queries";

/** Where something was tested. Names that were used before are suggested. */
export function PlaceField({
  value,
  error,
  onChange,
}: {
  value: string;
  error: string | undefined;
  onChange: (place: string) => void;
}) {
  const known = usePlaces(useDeferredValue(value));
  const listId = useId();
  return (
    <Field
      label="Where?"
      hint="A host, a website or an application. A retest needs the same name."
      error={error}
    >
      {(props) => (
        <>
          <TextInput
            {...props}
            list={listId}
            placeholder="build01.example.test"
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
          <Suggestions id={listId} names={known.data} />
        </>
      )}
    </Field>
  );
}

function Suggestions({ id, names }: { id: string; names: string[] | undefined }) {
  return (
    <datalist id={id}>
      {names?.map((name) => (
        <option key={name} value={name} />
      ))}
    </datalist>
  );
}

/** Any number of places. A pasted list becomes one place for each line. */
export function PlacesField({
  value,
  error,
  onChange,
}: {
  value: string[];
  error: string | undefined;
  onChange: (places: string[]) => void;
}) {
  const [typed, setTyped] = useState("");
  const known = usePlaces(useDeferredValue(typed));
  const listId = useId();

  function add(text: string) {
    const chosen = new Set(value.map((name) => name.toLowerCase()));
    const names = text
      .split(/[\n,;]+/)
      .map((name) => name.trim())
      .filter((name) => {
        const isNew = name !== "" && !chosen.has(name.toLowerCase());
        chosen.add(name.toLowerCase());
        return isNew;
      });
    if (names.length > 0) {
      onChange([...value, ...names]);
    }
    setTyped("");
  }

  return (
    <div className="grid gap-2.5">
      <Field
        label="Where?"
        hint="Hosts, websites or applications. Press Enter after each one."
        error={error}
      >
        {(props) => (
          <>
            <TextInput
              {...props}
              list={listId}
              placeholder="web01.example.test"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  add(typed);
                }
              }}
              onPaste={(event) => {
                const text = event.clipboardData.getData("text");
                if (/[\n,;]/.test(text.trim())) {
                  event.preventDefault();
                  add(text);
                }
              }}
              // Nobody loses a name because they forgot to press Enter.
              onBlur={() => add(typed)}
            />
            <Suggestions id={listId} names={typed.trim() ? known.data : undefined} />
          </>
        )}
      </Field>
      {value.length > 0 && (
        <ul className="flex max-h-52 flex-wrap gap-2 overflow-y-auto" aria-label="Chosen places">
          {value.map((name) => (
            <li key={name} className="flex max-w-full items-center border-2 border-edge">
              <span className="min-w-0 py-1 pl-3 font-bold wrap-anywhere">{name}</span>
              <button
                type="button"
                aria-label={`Remove ${name}`}
                onClick={() => onChange(value.filter((other) => other !== name))}
                className="grid size-10 shrink-0 place-items-center hover:bg-ink hover:text-page"
              >
                <svg viewBox="0 0 16 16" className="size-3" aria-hidden="true">
                  <path d="M2 2L14 14M14 2L2 14" stroke="currentColor" strokeWidth="2.5" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
