import type { ReactNode } from "react";

/** One row of a list that opens to show more. */
export function Disclosure({
  title,
  aside,
  children,
}: {
  title: ReactNode;
  /** Short facts at the end of the row. */
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <details className="group">
      <summary className="flex min-h-16 flex-wrap items-center gap-x-5 gap-y-2 py-3 hover:bg-gold-soft [&::-webkit-details-marker]:hidden">
        <svg
          viewBox="0 0 12 12"
          className="size-3 shrink-0 transition-transform group-open:rotate-90"
          aria-hidden="true"
        >
          <path d="M2 0L11 6L2 12Z" className="fill-soga" />
        </svg>
        <span className="min-w-0 grow basis-60 text-lg font-bold wrap-anywhere">{title}</span>
        {aside}
      </summary>
      <div className="grid gap-6 pt-2 pb-8 pl-8">{children}</div>
    </details>
  );
}
