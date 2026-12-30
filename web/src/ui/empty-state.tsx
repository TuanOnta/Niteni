import type { ReactNode } from "react";

import { Flower } from "../batik/flower";

/**
 * Shown instead of an empty list. Says what belongs here and how to begin. The
 * flower is only outlined, because nothing has been dyed yet.
 */
export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="grid items-center gap-x-12 gap-y-6 border-y-2 border-ink py-10 md:grid-cols-[18rem_1fr]">
      <Flower part="heart" filled={0} className="w-48 md:w-full" />
      <div className="grid justify-items-start gap-3">
        <h2 className="font-title text-3xl sm:text-4xl">{title}</h2>
        <p className="max-w-[52ch] text-lg text-ink-soft">{children}</p>
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}
