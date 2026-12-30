import { useDeferredValue, useId, useState } from "react";

import { Field, TextInput } from "../../ui/field";
import { useAssets } from "./queries";

/**
 * Any number of assets by their names. Known names are suggested, and a new name
 * becomes a new asset. A pasted list becomes one asset for each line.
 */
export function AssetsField({
  label,
  value,
  error,
  onChange,
}: {
  label: string;
  value: string[];
  error: string | undefined;
  onChange: (assets: string[]) => void;
}) {
  const [typed, setTyped] = useState("");
  const known = useAssets({ search: useDeferredValue(typed), needsOwner: false });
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
        label={label}
        hint="Press Enter after each one. A new name is added to your assets."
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
            <datalist id={listId}>
              {typed.trim() &&
                known.data
                  ?.slice(0, 20)
                  .map((asset) => <option key={asset.id} value={asset.name} />)}
            </datalist>
          </>
        )}
      </Field>
      {value.length > 0 && (
        <ul className="flex max-h-52 flex-wrap gap-2 overflow-y-auto" aria-label="Chosen assets">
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
