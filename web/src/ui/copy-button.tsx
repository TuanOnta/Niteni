import { type ReactNode, useEffect, useState } from "react";

import { Button } from "./button";

/** Puts a text on the clipboard, and says that it did. */
export function CopyButton({
  text,
  look,
  onCopy,
  children,
}: {
  text: string;
  look?: "primary" | "secondary" | "quiet";
  /** Called after it worked. */
  onCopy?: () => void;
  children: ReactNode;
}) {
  const [state, setState] = useState<"ready" | "copied" | "failed">("ready");
  useEffect(() => {
    if (state !== "ready") {
      const timer = setTimeout(() => setState("ready"), 2500);
      return () => clearTimeout(timer);
    }
  }, [state]);

  const said = { ready: "", copied: "Copied", failed: "Your browser didn't allow it" }[state];
  return (
    <>
      <Button
        look={look ?? "secondary"}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setState("copied");
            onCopy?.();
          } catch {
            setState("failed");
          }
        }}
      >
        {said || children}
      </Button>
      <span role="status" className="sr-only">
        {said}
      </span>
    </>
  );
}
