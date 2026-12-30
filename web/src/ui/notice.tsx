import type { ReactNode } from "react";

import { Alert } from "./field";

/** Something went wrong. Read out by screen readers as soon as it appears. */
export function Problem({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 border-2 border-gold bg-gold-soft px-4 py-3 font-bold"
    >
      <Alert />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Tells people that something is on its way, without making the page jump. */
export function Loading({ what }: { what: string }) {
  return (
    <p role="status" className="py-10 text-ink-soft">
      Loading {what}
    </p>
  );
}
