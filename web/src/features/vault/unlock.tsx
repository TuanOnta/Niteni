import { type FormEvent, useState } from "react";

import { messageOf } from "../../api/client";
import { Button } from "../../ui/button";
import { Field, PassphraseInput } from "../../ui/field";
import { Door } from "./door";
import { useUnlockVault } from "./queries";

/** Asks for the passphrase. */
export function Unlock() {
  const unlock = useUnlockVault();
  const [passphrase, setPassphrase] = useState("");
  const [checked, setChecked] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    setChecked(true);
    if (passphrase) {
      unlock.mutate({ passphrase });
    }
  }

  const missing = checked && !passphrase ? "Enter your passphrase." : undefined;

  return (
    <Door
      title="Welcome back"
      lead="Your data is locked. The passphrase opens it."
      turned={passphrase.length}
    >
      <form onSubmit={submit} className="grid gap-5" noValidate>
        <Field
          label="Passphrase"
          error={missing ?? (unlock.isError ? messageOf(unlock.error) : undefined)}
        >
          {(props) => (
            <PassphraseInput
              {...props}
              autoComplete="current-password"
              autoFocus
              value={passphrase}
              onChange={(event) => setPassphrase(event.target.value)}
            />
          )}
        </Field>
        <Button type="submit" look="primary" busy={unlock.isPending} className="justify-self-start">
          {unlock.isPending ? "Unlocking" : "Unlock"}
        </Button>
      </form>
    </Door>
  );
}
