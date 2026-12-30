import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { messageOf } from "../../api/client";
import type { ScanSummary } from "../../api/types";
import { Button } from "../../ui/button";
import { count } from "../../ui/count";
import { EmptyState } from "../../ui/empty-state";
import { Field, Select } from "../../ui/field";
import { readable } from "../../ui/moment";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { ImportDialog } from "./import-dialog";
import { useScans } from "./queries";

export function ScansPage() {
  const scans = useScans();
  const [importing, setImporting] = useState(false);
  const start = (
    <Button look="primary" onClick={() => setImporting(true)}>
      Import a scan
    </Button>
  );
  const nothingYet = scans.data?.length === 0;

  return (
    <div className="grid gap-12">
      <PageHead
        name="Scans"
        title="Scans"
        lead="What nmap found, read from its result file. Niteni never scans anything itself."
      >
        {!nothingYet && start}
      </PageHead>
      {scans.isError && <Problem>{messageOf(scans.error)}</Problem>}
      {scans.isPending && <Loading what="scans" />}
      {nothingYet && (
        <EmptyState title="No scans yet" action={start}>
          Let nmap write its result into a file with <code>-oX result.xml</code>, then import that
          file here. With a second one, you see what changed.
        </EmptyState>
      )}
      {scans.data && scans.data.length > 1 && <CompareForm scans={scans.data} />}
      {scans.data && scans.data.length > 0 && (
        <ul className="border-t-2 border-ink">
          {scans.data.map((scan) => (
            <li
              key={scan.id}
              className="relative grid gap-x-8 gap-y-1 border-b border-line py-4 hover:bg-gold-soft md:grid-cols-[1fr_auto] md:pr-4"
            >
              <div className="min-w-0">
                <Link
                  to={`/scans/${scan.id}`}
                  className="text-xl font-bold wrap-anywhere after:absolute after:inset-0"
                >
                  {scan.name}
                </Link>
                <p className="text-ink-soft">{readable(scan.started_at ?? scan.imported_at)}</p>
              </div>
              <p className="md:text-right">
                {count(scan.hosts, "host")} answered, of {scan.tried.toLocaleString("en")}
                <span className="block text-ink-soft">
                  {count(scan.open, "open port")}, {count(scan.range, "port")} looked at
                </span>
              </p>
            </li>
          ))}
        </ul>
      )}
      {importing && <ImportDialog onClose={() => setImporting(false)} />}
    </div>
  );
}

/** Starts with the two newest scans, because that is what people want to know most. */
function CompareForm({ scans }: { scans: ScanSummary[] }) {
  const navigate = useNavigate();
  const [before, setBefore] = useState(String(scans[1]?.id));
  const [after, setAfter] = useState(String(scans[0]?.id));
  const options = scans.map((scan) => (
    <option key={scan.id} value={scan.id}>
      {scan.name}, {readable(scan.started_at ?? scan.imported_at)}
    </option>
  ));
  return (
    <form
      className="cloth grid items-end gap-x-6 gap-y-5 p-6 md:grid-cols-[1fr_1fr_auto]"
      onSubmit={(event) => {
        event.preventDefault();
        navigate(`/scans/compare?before=${before}&after=${after}`);
      }}
    >
      <h2 className="font-title text-3xl md:col-span-full">What changed?</h2>
      <Field label="From">
        {(props) => (
          <Select {...props} value={before} onChange={(event) => setBefore(event.target.value)}>
            {options}
          </Select>
        )}
      </Field>
      <Field label="To">
        {(props) => (
          <Select {...props} value={after} onChange={(event) => setAfter(event.target.value)}>
            {options}
          </Select>
        )}
      </Field>
      <Button type="submit" look="primary" disabled={before === after}>
        Compare
      </Button>
    </form>
  );
}
