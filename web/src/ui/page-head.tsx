import { type ReactNode, useEffect } from "react";

/** The top of every page: what this page says, as large as it can be said. */
export function PageHead({
  name,
  title,
  exact = false,
  lead,
  children,
}: {
  /** The name in the browser tab. Never put anything someone wrote down in it. */
  name: string;
  title: ReactNode;
  /** For names of hosts and files, where every letter must be plain to read. */
  exact?: boolean;
  lead?: ReactNode;
  children?: ReactNode;
}) {
  usePageName(name);
  const long = typeof title === "string" && title.length > 32;
  return (
    <header className="grid justify-items-start gap-4">
      <h1
        className={`font-title wrap-anywhere ${exact ? "[font-feature-settings:normal]" : ""} ${
          long
            ? "max-w-[24ch] text-4xl sm:text-5xl"
            : "max-w-[15ch] text-5xl sm:text-6xl xl:text-7xl"
        }`}
      >
        {title}
      </h1>
      {lead && <p className="max-w-[58ch] text-lg text-ink-soft">{lead}</p>}
      {children && <div className="mt-2 flex flex-wrap gap-3">{children}</div>}
    </header>
  );
}

export function usePageName(name: string): void {
  useEffect(() => {
    document.title = `${name} - Niteni`;
  }, [name]);
}
