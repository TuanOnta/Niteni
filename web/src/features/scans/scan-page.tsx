import { useDeferredValue, useState } from "react";
import { useNavigate, useParams } from "react-router";

import { messageOf } from "../../api/client";
import type { Hint, Host, SavedScan } from "../../api/types";
import { Button } from "../../ui/button";
import { count } from "../../ui/count";
import { Alert, Field, TextInput } from "../../ui/field";
import { DeleteDialog } from "../../ui/form-dialog";
import { TextLink } from "../../ui/link";
import { readable } from "../../ui/moment";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { FindingDialog } from "../findings/finding-dialog";
import { useWriteUps } from "../findings/queries";
import { inputOf } from "../findings/write-up-dialog";
import { CodeBlock } from "../text/prose";
import { PortList } from "./port-list";
import { useDeleteScan, useDownloadOriginal, useScan } from "./queries";

/** Large networks are shown in steps, so that the page stays quick. */
const STEP = 50;

export function ScanPage() {
  const scan = useScan(Number(useParams().id));
  if (scan.isPending) {
    return <Loading what="this scan" />;
  }
  return scan.isError ? (
    <Problem>{messageOf(scan.error)}</Problem>
  ) : (
    <Details key={scan.data.summary.id} scan={scan.data} />
  );
}

function Details({ scan: { summary, hints, hosts, sha256 } }: { scan: SavedScan }) {
  const navigate = useNavigate();
  const original = useDownloadOriginal(summary);
  const remove = useDeleteScan(summary.id);
  const [deleting, setDeleting] = useState(false);

  return (
    <div className="grid gap-14">
      <PageHead
        name="Scan"
        title={summary.name}
        exact
        lead={`${count(summary.hosts, "host")} answered, with ${count(summary.open, "open port")} in total.`}
      >
        <Button busy={original.isPending} onClick={() => original.mutate()}>
          Download the original
        </Button>
        <Button look="quiet" onClick={() => setDeleting(true)}>
          Delete
        </Button>
      </PageHead>
      {original.isError && <Problem>{messageOf(original.error)}</Problem>}

      {hints.length > 0 && (
        <section className="grid gap-5">
          <h2 className="font-title text-4xl">Worth a closer look</h2>
          <ul className="grid gap-4">
            {hints.map((hint) => (
              <li key={hint.write_up}>
                <HintCard hint={hint} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <Hosts hosts={hosts} />

      <section className="grid gap-4">
        <h2 className="font-title text-3xl">Where this comes from</h2>
        <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-[auto_1fr]">
          <dt className="text-ink-soft">Scanned</dt>
          <dd>{summary.started_at ? readable(summary.started_at) : "The file doesn't say"}</dd>
          <dt className="text-ink-soft">Imported</dt>
          <dd>{readable(summary.imported_at)}</dd>
          <dt className="text-ink-soft">Program</dt>
          <dd>{summary.scanner}</dd>
          <dt className="text-ink-soft">Looked at</dt>
          <dd>
            {count(summary.range, "port")} on {count(summary.tried, "address", "addresses")}
          </dd>
          <dt className="text-ink-soft">SHA-256</dt>
          <dd className="font-mono text-sm wrap-anywhere">{sha256}</dd>
        </dl>
        {summary.args && <CodeBlock code={summary.args} />}
      </section>

      {deleting && (
        <DeleteDialog
          title={`Delete ${summary.name}?`}
          busy={remove.isPending}
          error={remove.error}
          onDelete={() => remove.mutate(undefined, { onSuccess: () => navigate("/scans") })}
          onClose={() => setDeleting(false)}
        >
          The assets that came from it stay. Only a backup can bring the scan back.
        </DeleteDialog>
      )}
    </div>
  );
}

/** Something that several hosts have in common, and a finding that says so. */
function HintCard({ hint }: { hint: Hint }) {
  const writeUps = useWriteUps();
  const [writing, setWriting] = useState(false);
  const writeUp = writeUps.data?.find(({ key }) => key === hint.write_up);
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4 border-2 border-gold bg-gold-soft p-5">
      <div className="grid min-w-0 grow basis-80 gap-1.5">
        <h3 className="flex items-start gap-2.5 text-lg font-bold">
          <Alert />
          {hint.text}
        </h3>
        <p className="max-h-40 overflow-y-auto wrap-anywhere">{hint.places.join(", ")}</p>
      </div>
      <Button disabled={!writeUp} onClick={() => setWriting(true)}>
        Write a finding
      </Button>
      {writing && writeUp && (
        <FindingDialog
          finding={null}
          start={{
            ...inputOf(writeUp),
            assets: hint.hosts,
            proof: `Seen in a scan on:\n\n${hint.places.map((place) => `- ${place}`).join("\n")}`,
          }}
          onClose={() => setWriting(false)}
        />
      )}
    </div>
  );
}

function Hosts({ hosts }: { hosts: Host[] }) {
  const [search, setSearch] = useState("");
  const [shown, setShown] = useState(STEP);
  const wanted = useDeferredValue(search).trim().toLowerCase();
  const found = hosts.filter((host) => matches(host, wanted));

  return (
    <section className="grid gap-5">
      <h2 className="font-title text-4xl">Hosts</h2>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <search className="grow sm:max-w-md">
          <Field label="Find a host, port or service">
            {(props) => (
              <TextInput
                {...props}
                type="search"
                placeholder="web01, 443, nginx, TLS 1.0"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            )}
          </Field>
        </search>
        <p role="status" className="text-ink-soft">
          {count(found.length, "host")}
        </p>
      </div>
      <ul className="border-t-2 border-ink">
        {found.slice(0, shown).map((host) => (
          <li
            key={host.address}
            className="grid gap-x-8 gap-y-2 border-b border-line py-4 md:grid-cols-[minmax(0,2fr)_3fr]"
          >
            <div className="min-w-0 wrap-anywhere">
              <p className="text-lg font-bold">
                {host.asset_id === null ? (
                  (host.name ?? host.address)
                ) : (
                  <TextLink to={`/assets/${host.asset_id}`}>{host.name ?? host.address}</TextLink>
                )}
              </p>
              {host.name && <p className="text-ink-soft">{host.address}</p>}
            </div>
            <PortList ports={host.ports} />
          </li>
        ))}
      </ul>
      {found.length === 0 && <p className="py-8 text-lg">No host matches this search.</p>}
      {found.length > shown && (
        <Button className="justify-self-start" onClick={() => setShown(shown + STEP)}>
          Show {Math.min(STEP, found.length - shown)} more
        </Button>
      )}
    </section>
  );
}

function matches(host: Host, wanted: string): boolean {
  if (!wanted) {
    return true;
  }
  const texts = [host.name ?? "", host.address];
  for (const port of host.ports.filter(({ state }) => state === "open")) {
    texts.push(String(port.number), port.service, port.product, ...port.tls);
  }
  return texts.some((text) => text.toLowerCase().includes(wanted));
}
