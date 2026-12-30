import {
  type FormEvent,
  type ReactNode,
  type RefObject,
  useId,
  useLayoutEffect,
  useRef,
} from "react";

import { Tumpal } from "../batik/tumpal";

/**
 * A window on top of the page. It stays open until the parent removes it, and
 * `onClose` is only a request: the parent may first ask about unsaved changes.
 */
export function Dialog({
  title,
  onClose,
  form,
  dark,
  children,
}: {
  title: ReactNode;
  onClose: () => void;
  /** Makes the whole window one form. */
  form?: { ref: RefObject<HTMLFormElement | null>; onSubmit: () => void };
  /** Shown on the dark cloth, below the title. */
  dark?: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // A layout effect, because closing only gives the focus back while the dialog is
  // still on the page.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const content = (
    <>
      <div className="cloth grid gap-6 px-6 pt-6 pb-4 sm:px-8">
        <h2 id={titleId} className="font-title pr-12 text-2xl wrap-anywhere sm:text-3xl">
          {title}
        </h2>
        {dark}
      </div>
      <Tumpal from="cloth" point="down" motif="eye" length={30} />
      <div className="grid gap-6 px-6 pt-4 pb-7 sm:px-8">{children}</div>
    </>
  );

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        // Browsers close it anyway when Escape is pressed twice.
        if (!event.currentTarget.open) {
          event.currentTarget.showModal();
          onClose();
        }
      }}
      className="m-auto w-[min(44rem,calc(100vw-2rem))] bg-page text-ink"
    >
      {form ? (
        <form
          ref={form.ref}
          noValidate
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            form.onSubmit();
          }}
        >
          {content}
        </form>
      ) : (
        content
      )}
      {/* Last, so that the first field gets the focus and not this button. */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="cloth absolute top-4 right-4 grid size-11 place-items-center hover:bg-gold hover:text-on-gold"
      >
        <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
          <path d="M2 2L14 14M14 2L2 14" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      </button>
    </dialog>
  );
}
