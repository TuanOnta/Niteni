import type { Query } from "../../api/types";
import { CopyButton } from "../../ui/copy-button";
import { readable } from "../../ui/moment";
import { CodeBlock, Prose } from "../text/prose";
import { useQueryUsed } from "./queries";

/** A query to be copied. Niteni never runs it. */
export function QueryText({ query }: { query: Query }) {
  const used = useQueryUsed(query.id);
  return (
    <div className="grid gap-4">
      <CodeBlock code={query.text} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <CopyButton text={query.text} onCopy={() => used.mutate()}>
          Copy the query
        </CopyButton>
        <p className="text-sm text-ink-soft">
          {query.language}
          {query.used_at && `, last used ${readable(query.used_at)}`}
        </p>
      </div>
      {query.note.blocks.length > 0 && <Prose blocks={query.note.blocks} />}
    </div>
  );
}
