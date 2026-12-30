import { useState } from "react";
import { Link } from "react-router";

import { messageOf } from "../../api/client";
import type { CveSummary } from "../../api/types";
import { Button } from "../../ui/button";
import { count } from "../../ui/count";
import { EmptyState } from "../../ui/empty-state";
import { Field, TextInput } from "../../ui/field";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { SeverityTag } from "../../ui/severity-tag";
import { CveDialog } from "./cve-dialog";
import { ExploitedDialog } from "./exploited-dialog";
import { useCves, useExploited } from "./queries";
import { UrgencyTag } from "./tags";

export function CvesPage() {
  // What someone searches for stays out of the address, because browsers keep
  // their history unencrypted.
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<"add" | "exploited" | null>(null);
  const cves = useCves(search);
  const nothingYet = cves.data?.length === 0 && !search;

  const add = (
    <Button look="primary" onClick={() => setOpen("add")}>
      Add a CVE
    </Button>
  );
  return (
    <div className="grid gap-10">
      <PageHead
        name="CVEs"
        title="CVEs"
        lead="Known vulnerabilities, which of your assets have them, and what to do first."
      >
        {!nothingYet && add}
        <Button onClick={() => setOpen("exploited")}>What attackers use</Button>
      </PageHead>
      {cves.isError && <Problem>{messageOf(cves.error)}</Problem>}
      {cves.isPending && <Loading what="CVEs" />}
      {nothingYet && (
        <EmptyState title="No CVEs yet" action={add}>
          When someone asks "are we affected?", add the CVE here. Paste its official record, link
          the assets that may have it, and check them one by one.
        </EmptyState>
      )}
      {cves.data && !nothingYet && (
        <div className="grid gap-5">
          <search className="max-w-xl">
            <Field label="Search CVEs">
              {(props) => (
                <TextInput
                  {...props}
                  type="search"
                  placeholder="Number, title or product"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              )}
            </Field>
          </search>
          <p role="status" className="text-ink-soft">
            {count(cves.data.length, "CVE")}
          </p>
          {cves.data.length > 0 ? (
            <CveList cves={cves.data} />
          ) : (
            <p className="border-y-2 border-ink py-14 text-lg">No CVE matches.</p>
          )}
          <ListOfCisa />
        </div>
      )}
      {open === "add" && <CveDialog cve={null} onClose={() => setOpen(null)} />}
      {open === "exploited" && <ExploitedDialog onClose={() => setOpen(null)} />}
    </div>
  );
}

function ListOfCisa() {
  const { data } = useExploited();
  return data?.list ? (
    <p className="text-sm text-ink-soft">
      Compared with version {data.list.version} of CISA's list of exploited vulnerabilities.
    </p>
  ) : null;
}

/** One row for each vulnerability. The most urgent ones come first. */
export function CveList({ cves }: { cves: CveSummary[] }) {
  return (
    <ul className="border-t-2 border-ink">
      {cves.map((cve) => (
        <li
          key={cve.id}
          className="relative grid items-start gap-x-6 gap-y-3 border-b border-line py-4 hover:bg-gold-soft md:grid-cols-[9rem_1fr_12rem] md:pr-4"
        >
          <span>
            <UrgencyTag urgency={cve.advice.urgency} />
          </span>
          <div className="grid min-w-0 gap-1">
            <Link
              to={`/cves/${cve.id}`}
              className="text-xl leading-snug font-bold tabular-nums after:absolute after:inset-0"
            >
              {cve.name}
            </Link>
            {cve.title && <p className="wrap-anywhere">{cve.title}</p>}
            <p className="text-ink-soft">{assetsOf(cve)}</p>
          </div>
          {cve.severity && (
            <span className="flex items-center gap-3">
              <SeverityTag severity={cve.severity} />
              <span className="font-bold tabular-nums">{cve.score?.toFixed(1)}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

function assetsOf({ advice, affected, unchecked }: CveSummary): string {
  const parts = [
    affected > 0 && `${affected.toLocaleString("en")} affected`,
    unchecked > 0 && `${unchecked.toLocaleString("en")} not checked`,
  ].filter(Boolean);
  return parts.join(", ") || advice.reasons[0] || "";
}
