import { type FormEvent, useState } from "react";

import { ApiProblem, messageOf } from "../../api/client";
import { Button } from "../../ui/button";
import { Field, PassphraseInput } from "../../ui/field";
import { Problem } from "../../ui/notice";
import { Door } from "./door";
import { useCreateVault, useRestoreVault } from "./queries";

/** The first screen anyone sees: choose a passphrase, or bring a backup. */
export function SetUp({ passphraseMin }: { passphraseMin: number }) {
  const [restoring, setRestoring] = useState(false);
  return restoring ? (
    <Restore onBack={() => setRestoring(false)} />
  ) : (
    <Create passphraseMin={passphraseMin} onRestore={() => setRestoring(true)} />
  );
}

function Create({ passphraseMin, onRestore }: { passphraseMin: number; onRestore: () => void }) {
  const create = useCreateVault();
  const [passphrase, setPassphrase] = useState("");
  const [repeated, setRepeated] = useState("");
  const [checked, setChecked] = useState(false);

  const length = [...passphrase].length;
  const tooShort = length < passphraseMin;
  const different = repeated !== passphrase;
  const refused = create.error instanceof ApiProblem ? create.error.fields.passphrase : undefined;

  function submit(event: FormEvent) {
    event.preventDefault();
    setChecked(true);
    if (!tooShort && !different) {
      create.mutate({ passphrase });
    }
  }

  return (
    <Door
      title="Choose a passphrase"
      lead="Everything you write down is encrypted on this computer. Nothing is ever sent anywhere."
      // Every character dyes one petal, until the passphrase is long enough.
      petals={passphraseMin}
      filled={length}
    >
      <form onSubmit={submit} className="grid gap-5" noValidate>
        <Field
          label="Passphrase"
          hint={`At least ${passphraseMin} characters. A few unrelated words are easy to remember and hard to guess.`}
          error={checked && tooShort ? `Use at least ${passphraseMin} characters.` : refused}
        >
          {(props) => (
            <PassphraseInput
              {...props}
              autoComplete="new-password"
              autoFocus
              value={passphrase}
              onChange={(event) => setPassphrase(event.target.value)}
            />
          )}
        </Field>
        <Field
          label="Passphrase again"
          error={
            checked && !tooShort && different ? "This is not the same as the first one." : undefined
          }
        >
          {(props) => (
            <PassphraseInput
              {...props}
              autoComplete="new-password"
              value={repeated}
              onChange={(event) => setRepeated(event.target.value)}
            />
          )}
        </Field>
        <p className="bg-gold px-5 py-4 text-on-gold">
          <strong>Nobody can recover it.</strong> Without the passphrase, the data can't be read by
          anyone, including you. Keep a copy in a password manager.
        </p>
        {create.isError && !refused && <Problem>{messageOf(create.error)}</Problem>}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <Button type="submit" look="primary" busy={create.isPending}>
            {create.isPending ? "Creating" : "Create Niteni"}
          </Button>
          <Button look="quiet" onClick={onRestore}>
            I have a backup
          </Button>
        </div>
      </form>
    </Door>
  );
}

function Restore({ onBack }: { onBack: () => void }) {
  const restore = useRestoreVault();
  const [file, setFile] = useState<File | null>(null);
  const [passphrase, setPassphrase] = useState("");
  const [checked, setChecked] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    setChecked(true);
    if (file && passphrase) {
      restore.mutate({ file, passphrase });
    }
  }

  return (
    <Door
      title="Restore a backup"
      lead="Choose the file, and enter the passphrase it was made with."
    >
      <form onSubmit={submit} className="grid gap-5" noValidate>
        <Field
          label="Backup file"
          hint="The backup itself stays where it is. Niteni works on a copy."
          error={checked && !file ? "Choose the backup file." : undefined}
        >
          {(props) => (
            <input
              {...props}
              type="file"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="min-h-12 w-full border-2 border-edge file:mr-4 file:min-h-11 file:bg-ink file:px-4 file:font-bold file:text-page"
            />
          )}
        </Field>
        <Field
          label="Passphrase"
          error={checked && !passphrase ? "Enter the passphrase of this backup." : undefined}
        >
          {(props) => (
            <PassphraseInput
              {...props}
              autoComplete="current-password"
              value={passphrase}
              onChange={(event) => setPassphrase(event.target.value)}
            />
          )}
        </Field>
        {restore.isError && <Problem>{messageOf(restore.error)}</Problem>}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <Button type="submit" look="primary" busy={restore.isPending}>
            {restore.isPending ? "Restoring" : "Restore"}
          </Button>
          <Button look="quiet" onClick={onBack}>
            Start empty instead
          </Button>
        </div>
      </form>
    </Door>
  );
}
