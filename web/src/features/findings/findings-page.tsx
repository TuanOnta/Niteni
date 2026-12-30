import { useState } from "react";
import { useSearchParams } from "react-router";

import { messageOf } from "../../api/client";
import type { FindingSummary } from "../../api/types";
import { Button, ButtonLink } from "../../ui/button";
import { count } from "../../ui/count";
import { EmptyState } from "../../ui/empty-state";
import { Field, Select, TextInput } from "../../ui/field";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { SEVERITIES, SEVERITY_ORDER } from "../../ui/severity-tag";
import { FindingDialog } from "./finding-dialog";
import { FindingList } from "./finding-list";
import { useFindings } from "./queries";

/** What to show, in the words of the address. */
const VIEWS = {
  work: { label: "What needs work", keep: ["open", "retest"] },
  accepted: { label: "Accepted risks", keep: ["accepted"] },
  closed: { label: "Closed", keep: ["closed"] },
  all: { label: "Everything", keep: ["open", "retest", "accepted", "closed"] },
} as const satisfies Record<string, { label: string; keep: FindingSummary["status"][] }>;

type View = keyof typeof VIEWS;

export function FindingsPage() {
  // What someone searches for stays out of the address, because browsers keep
  // their history unencrypted.
  const [search, setSearch] = useState("");
  const [params, setParams] = useSearchParams();
  const [writing, setWriting] = useState(false);
  const findings = useFindings({ search });

  const view = (params.get("show") ?? "work") as View;
  const severity = params.get("severity") ?? "";
  const choose = (name: string, value: string) => {
    const next = new URLSearchParams(params);
    value ? next.set(name, value) : next.delete(name);
    setParams(next, { replace: true });
  };
  const keep: readonly string[] = (VIEWS[view] ?? VIEWS.work).keep;
  const shown = findings.data?.filter(
    (finding) => keep.includes(finding.status) && (!severity || finding.severity === severity),
  );

  const write = (
    <Button look="primary" onClick={() => setWriting(true)}>
      Write a finding
    </Button>
  );
  const nothingYet = findings.data?.length === 0 && !search;

  return (
    <div className="grid gap-10">
      <PageHead
        name="Findings"
        title="Findings"
        lead="What is wrong, who fixes it, and by when. Only a passed retest or an accepted risk closes one."
      >
        {!nothingYet && write}
        <ButtonLink to="/findings/write-ups">Write-up library</ButtonLink>
      </PageHead>
      {findings.isError && <Problem>{messageOf(findings.error)}</Problem>}
      {findings.isPending && <Loading what="findings" />}
      {nothingYet && (
        <EmptyState title="No findings yet" action={write}>
          Write one down as soon as you see it. The library has write-ups for common ones, so you
          only add where it is and who fixes it.
        </EmptyState>
      )}
      {shown && !nothingYet && (
        <div className="grid gap-5">
          <div className="grid items-end gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr]">
            <search>
              <Field label="Search findings">
                {(props) => (
                  <TextInput
                    {...props}
                    type="search"
                    placeholder="Title, owner or asset"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                )}
              </Field>
            </search>
            <Field label="Show">
              {(props) => (
                <Select
                  {...props}
                  value={view}
                  onChange={(event) => choose("show", event.target.value)}
                >
                  {Object.entries(VIEWS).map(([name, { label }]) => (
                    <option key={name} value={name}>
                      {label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Severity">
              {(props) => (
                <Select
                  {...props}
                  value={severity}
                  onChange={(event) => choose("severity", event.target.value)}
                >
                  <option value="">All</option>
                  {SEVERITY_ORDER.map((name) => (
                    <option key={name} value={name}>
                      {SEVERITIES[name].label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>
          <p role="status" className="text-ink-soft">
            {count(shown.length, "finding")}
          </p>
          {shown.length > 0 ? (
            <FindingList findings={shown} />
          ) : (
            <p className="border-y-2 border-ink py-14 text-lg">
              {search || severity ? "No finding matches." : "Nothing here."}
            </p>
          )}
        </div>
      )}
      {writing && <FindingDialog finding={null} onClose={() => setWriting(false)} />}
    </div>
  );
}
