import { type ReactNode, useEffect, useRef, useState } from "react";

import { messageOf } from "../api/client";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { Problem } from "./notice";

/** A dialog with a form in it. It never throws away changes without asking. */
export function FormDialog({
  title,
  dark,
  changed,
  submit,
  busy,
  error,
  onSubmit,
  onClose,
  onDelete,
  children,
}: {
  title: string;
  /** Fields that belong on the dark cloth. */
  dark?: ReactNode;
  /** True when something was typed that isn't saved yet. */
  changed: boolean;
  /** What the button does, for example "Save changes". */
  submit: string;
  busy: boolean;
  error: Error | null;
  onSubmit: () => void;
  onClose: () => void;
  /** Offers to delete what is being edited. */
  onDelete?: (() => void) | undefined;
  children: ReactNode;
}) {
  const [asking, setAsking] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (error) {
      form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    }
  }, [error]);

  return (
    <Dialog
      title={title}
      dark={dark}
      form={{ ref: form, onSubmit }}
      onClose={() => (changed ? setAsking(!asking) : onClose())}
    >
      {children}
      {error && <Problem>{messageOf(error)}</Problem>}
      {asking ? (
        <Problem>
          <p>Your changes are not saved yet.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button autoFocus onClick={() => setAsking(false)}>
              Keep editing
            </Button>
            <Button onClick={onClose}>Close without saving</Button>
          </div>
        </Problem>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <Button type="submit" look="primary" busy={busy}>
            {submit}
          </Button>
          {onDelete && (
            <Button look="quiet" onClick={onDelete}>
              Delete
            </Button>
          )}
        </div>
      )}
    </Dialog>
  );
}

/** Asks before something is deleted. The safe answer comes first. */
export function DeleteDialog({
  title,
  children,
  busy,
  error,
  onDelete,
  onClose,
}: {
  title: string;
  children: ReactNode;
  busy: boolean;
  error: Error | null;
  onDelete: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="text-lg">{children}</p>
      {error && <Problem>{messageOf(error)}</Problem>}
      <div className="flex flex-wrap gap-4">
        <Button onClick={onClose}>Keep it</Button>
        <Button look="primary" busy={busy} onClick={onDelete}>
          Delete
        </Button>
      </div>
    </Dialog>
  );
}
