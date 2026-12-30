import { useState } from "react";

import { messageOf } from "../../api/client";
import type { Query } from "../../api/types";
import { Button } from "../../ui/button";
import { count } from "../../ui/count";
import { Disclosure } from "../../ui/disclosure";
import { EmptyState } from "../../ui/empty-state";
import { Field, TextInput } from "../../ui/field";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { useQueries } from "./queries";
import { QueryDialog } from "./query-dialog";
import { QueryText } from "./query-text";

/** Searches that found something once, kept for the next time. */
export function QueriesPage() {
  const queries = useQueries();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<Query | "add" | null>(null);
  const nothingYet = queries.data?.length === 0;
  const wanted = search.trim().toLowerCase();
  const shown = queries.data?.filter((query) =>
    [query.name, query.language, query.text, ...query.techniques].some((text) =>
      text.toLowerCase().includes(wanted),
    ),
  );
  const add = (
    <Button look="primary" onClick={() => setOpen("add")}>
      Add a query
    </Button>
  );

  return (
    <div className="grid gap-10">
      <PageHead
        name="Query library"
        title="Query library"
        lead="Searches that found something once. Copy one into your own tools. Niteni never runs them."
      >
        {!nothingYet && add}
      </PageHead>
      {queries.isError && <Problem>{messageOf(queries.error)}</Problem>}
      {queries.isPending && <Loading what="the library" />}
      {nothingYet && (
        <EmptyState title="No queries yet" action={add}>
          Save the next search that helps you, with one line about what it finds. It works for
          Sigma, SPL, KQL, XQL and any other language.
        </EmptyState>
      )}
      {shown && !nothingYet && (
        <div className="grid gap-5">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <search className="grow sm:max-w-md">
              <Field label="Find a query">
                {(props) => (
                  <TextInput
                    {...props}
                    type="search"
                    placeholder="Name, language, technique or text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                )}
              </Field>
            </search>
            <p role="status" className="text-ink-soft">
              {count(shown.length, "query", "queries")}
            </p>
          </div>
          <ul className="border-t-2 border-ink">
            {shown.map((query) => (
              <li key={query.id} className="border-b border-line">
                <Disclosure
                  title={query.name}
                  aside={
                    <span className="border-2 border-edge px-2.5 py-1 text-sm font-bold">
                      {query.language}
                    </span>
                  }
                >
                  <QueryText query={query} />
                  {query.techniques.length > 0 && (
                    <p className="text-ink-soft">Finds {query.techniques.join(", ")}</p>
                  )}
                  <Button className="justify-self-start" onClick={() => setOpen(query)}>
                    Edit
                  </Button>
                </Disclosure>
              </li>
            ))}
          </ul>
          {shown.length === 0 && <p className="py-10 text-lg">No query matches this search.</p>}
        </div>
      )}
      {open && <QueryDialog query={open === "add" ? null : open} onClose={() => setOpen(null)} />}
    </div>
  );
}
