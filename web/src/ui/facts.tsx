import type { ReactNode } from "react";

/** Short facts about one thing, side by side, each with its name above it. */
export function Facts({ children }: { children: ReactNode }) {
  return <dl className="grid border-t-2 border-ink sm:grid-cols-2 xl:grid-cols-4">{children}</dl>;
}

export function Fact({
  name,
  wide = false,
  children,
}: {
  name: string;
  /** For long ones, which need the whole row. */
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`grid content-start gap-1 border-b border-line py-5 pr-6 ${wide ? "sm:col-span-full" : ""}`}
    >
      <dt className="text-ink-soft">{name}</dt>
      <dd className={wide ? "" : "text-lg font-bold wrap-anywhere"}>{children}</dd>
    </div>
  );
}
