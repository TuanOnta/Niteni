import { type ComponentProps, type ReactNode, useId, useState } from "react";

const CONTROL =
  "min-h-12 w-full border-2 border-edge bg-page px-3.5 py-2 text-ink hover:border-ink " +
  "aria-invalid:border-soga aria-invalid:bg-gold-soft";

/** What a control needs so that screen readers connect it to its label and help. */
interface ControlProps {
  id: string;
  "aria-describedby": string | undefined;
  "aria-invalid": boolean | undefined;
}

/** A label, a control, a hint and what to fix, wired together. */
export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: ReactNode;
  error?: string | undefined;
  children: (props: ControlProps) => ReactNode;
}) {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="justify-self-start font-bold">
        {label}
      </label>
      {children({
        id,
        "aria-describedby": described || undefined,
        "aria-invalid": error ? true : undefined,
      })}
      {error && (
        <p id={`${id}-error`} className="flex items-start gap-2 text-sm font-bold">
          <Alert />
          {error}
        </p>
      )}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-ink-soft">
          {hint}
        </p>
      )}
    </div>
  );
}

/** The sign for something that needs fixing. */
export function Alert() {
  return (
    <svg viewBox="0 0 20 20" className="mt-px size-5 shrink-0" aria-hidden="true">
      <path d="M10 0.5L20 19H0Z" className="fill-gold" />
      <path d="M10 7V12.5" className="stroke-on-gold" strokeWidth="2.4" />
      <path d="M10 14.4V16.8" className="stroke-on-gold" strokeWidth="2.4" />
    </svg>
  );
}

/**
 * Browsers remember what is typed in forms, and some send it away to check the
 * spelling. Neither may happen to someone's findings, so both are off.
 */
const PRIVATE = { autoComplete: "off", spellCheck: false } as const;

export function TextInput({ className = "", ...rest }: ComponentProps<"input">) {
  return <input type="text" {...PRIVATE} {...rest} className={`${CONTROL} ${className}`} />;
}

export function TextArea({ className = "", ...rest }: ComponentProps<"textarea">) {
  return <textarea rows={3} {...PRIVATE} {...rest} className={`${CONTROL} ${className}`} />;
}

export function FileInput({ className = "", ...rest }: Omit<ComponentProps<"input">, "type">) {
  return (
    <input
      {...rest}
      type="file"
      className={`w-full border-2 border-dashed border-edge p-3 file:mr-4 file:min-h-11 file:border-2 file:border-ink file:bg-page file:px-4 file:font-bold hover:border-ink ${className}`}
    />
  );
}

export function Select({ className = "", ...rest }: ComponentProps<"select">) {
  return (
    <span className="relative block">
      <select {...rest} className={`${CONTROL} appearance-none pr-11 text-ellipsis ${className}`} />
      <svg
        viewBox="0 0 12 8"
        className="pointer-events-none absolute top-1/2 right-4 w-3 -translate-y-1/2"
        aria-hidden="true"
      >
        <path d="M0 0H12L6 8Z" className="fill-soga" />
      </svg>
    </span>
  );
}

export function Checkbox({ children, ...rest }: Omit<ComponentProps<"input">, "type">) {
  return (
    <label className="flex min-h-11 items-start gap-3 py-2 font-bold has-disabled:cursor-not-allowed">
      <span className="relative mt-px size-6 shrink-0">
        <input
          type="checkbox"
          {...rest}
          className="peer size-6 appearance-none border-2 border-edge bg-page checked:border-on-gold checked:bg-gold"
        />
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute inset-0 hidden peer-checked:block"
          aria-hidden="true"
        >
          <path d="M6 12.5L10.5 17L18.5 7.5" className="fill-none stroke-on-gold" strokeWidth="3" />
        </svg>
      </span>
      {children}
    </label>
  );
}

/** A passphrase field that can be shown, because long passphrases are hard to type blind. */
export function PassphraseInput(props: Omit<ComponentProps<"input">, "type">) {
  const [shown, setShown] = useState(false);
  return (
    <div className="flex">
      <TextInput
        autoCapitalize="none"
        autoCorrect="off"
        {...props}
        type={shown ? "text" : "password"}
      />
      <button
        type="button"
        onClick={() => setShown(!shown)}
        aria-pressed={shown}
        className="min-h-12 w-20 shrink-0 border-2 border-l-0 border-edge text-sm font-bold hover:bg-ink hover:text-page"
      >
        {shown ? "Hide" : "Show"}
      </button>
    </div>
  );
}
