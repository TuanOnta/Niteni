import { useEffect, useState } from "react";

import { sendJson } from "../../api/client";
import type { Secrets } from "../../api/types";
import { Button } from "../../ui/button";
import { Alert, Field, TextArea } from "../../ui/field";

/** Long text about someone's systems. Warns when a secret seems to be in it. */
export function NoteField({
  label,
  hint,
  error,
  value,
  onChange,
  placeholder,
  rows,
}: {
  label: string;
  hint?: string;
  error?: string | undefined;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  const found = useSecrets(value);
  return (
    <div className="grid gap-2">
      <Field label={label} hint={hint} error={error}>
        {(props) => (
          <TextArea
            {...props}
            rows={rows ?? 3}
            placeholder={placeholder}
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
        )}
      </Field>
      <div role="status">
        {found.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-2 border-gold bg-gold-soft px-3.5 py-2.5 text-sm font-bold text-ink">
            <p className="flex grow basis-64 items-start gap-2">
              <Alert />
              This looks like it contains {found.join(" and ")}. Write down where it is kept, not
              the secret itself.
            </p>
            <Button look="quiet" onClick={async () => onChange((await ask(value)).masked)}>
              Hide it
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

const ask = (text: string) => sendJson<Secrets>("POST", "/text/secrets", { text });

/** Asks the server shortly after someone stops typing. */
function useSecrets(text: string): string[] {
  const [found, setFound] = useState<string[]>([]);
  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      // Without an answer there is no warning, but nobody is kept from saving.
      const answer = text.trim() ? await ask(text).catch(() => null) : null;
      if (current) {
        setFound(answer?.found ?? []);
      }
    }, 400);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [text]);
  return found;
}
