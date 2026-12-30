import { useSearchParams } from "react-router";

import { messageOf } from "../../api/client";
import type { Change, ChangeKind, Comparison } from "../../api/types";
import { ButtonLink } from "../../ui/button";
import { count } from "../../ui/count";
import { TextLink } from "../../ui/link";
import { readable } from "../../ui/moment";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { useComparison, useScans } from "./queries";

/** What each kind of change means. The careful ones say what nobody can know. */
const KINDS: Record<ChangeKind, { title: string; text: string }> = {
  new: { title: "New", text: "Open now. The first scan looked, and they weren't open." },
  changed: { title: "Changed", text: "Open in both scans, but something is different." },
  first_look: {
    title: "Seen for the first time",
    text: "Open now. The first scan didn't look there, so they may have been open before.",
  },
  gone: {
    title: "Not open any more",
    text: "The second scan looked again, and found them closed.",
  },
  not_scanned: {
    title: "Not scanned again",
    text: "They were open. The second scan didn't look there, so nobody knows. This is not the same as fixed.",
  },
  same: { title: "Still open", text: "Open in both scans, without a difference." },
};

const ORDER = [
  "new",
  "changed",
  "first_look",
  "gone",
  "not_scanned",
  "same",
] as const satisfies ChangeKind[];

export function ComparePage() {
  const [params] = useSearchParams();
  const before = Number(params.get("before"));
  const after = Number(params.get("after"));
  const scans = useScans();
  const comparison = useComparison(before, after);
  const nameOf = (id: number) => {
    const scan = scans.data?.find((scan) => scan.id === id);
    return scan ? `${scan.name} (${readable(scan.started_at ?? scan.imported_at)})` : "";
  };

  return (
    <div className="grid gap-12">
      <PageHead
        name="Compare scans"
        title="What changed"
        lead={scans.data && `From ${nameOf(before)} to ${nameOf(after)}`}
      >
        <ButtonLink to={`/scans/compare?before=${after}&after=${before}`}>Swap them</ButtonLink>
        <ButtonLink to="/scans">Choose others</ButtonLink>
      </PageHead>
      {comparison.isError && <Problem>{messageOf(comparison.error)}</Problem>}
      {comparison.isPending && <Loading what="both scans" />}
      {comparison.data && <Result comparison={comparison.data} />}
    </div>
  );
}

function Result({ comparison: { changes, new_hosts, missing_hosts } }: { comparison: Comparison }) {
  const of = (kind: ChangeKind) => changes.filter((change) => change.kind === kind);
  return (
    <>
      <ul className="grid grid-cols-2 border-t-2 border-ink sm:grid-cols-3 xl:grid-cols-6">
        {ORDER.map((kind) => (
          <li key={kind} className="grid content-start gap-1 border-b border-line py-4 pr-4">
            <span className="font-title text-4xl">{of(kind).length}</span>
            <span className="leading-snug font-bold">{KINDS[kind].title}</span>
          </li>
        ))}
      </ul>
      {(new_hosts.length > 0 || missing_hosts.length > 0) && (
        <div className="grid gap-8 md:grid-cols-2">
          <HostNames
            title={count(new_hosts.length, "new host")}
            text="They only answered the second scan."
            names={new_hosts}
          />
          <HostNames
            title={count(missing_hosts.length, "missing host")}
            text="They only answered the first scan. They may be off, or were not scanned again."
            names={missing_hosts}
          />
        </div>
      )}
      {ORDER.filter((kind) => of(kind).length > 0).map((kind) => (
        <Group key={kind} kind={kind} changes={of(kind)} />
      ))}
      {changes.length === 0 && (
        <p className="border-y-2 border-ink py-14 text-lg">Neither scan found an open port.</p>
      )}
    </>
  );
}

function HostNames({ title, text, names }: { title: string; text: string; names: string[] }) {
  return names.length === 0 ? null : (
    <section className="grid content-start gap-2 border-l-4 border-gold pl-5">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="text-ink-soft">{text}</p>
      <p className="max-h-40 overflow-y-auto wrap-anywhere">{names.join(", ")}</p>
    </section>
  );
}

/** What didn't change is folded away, because it is usually the longest list. */
function Group({ kind, changes }: { kind: ChangeKind; changes: Change[] }) {
  const { title, text } = KINDS[kind];
  return (
    <details open={kind !== "same"} className="group grid">
      <summary className="flex items-start gap-4 hover:text-soga [&::-webkit-details-marker]:hidden">
        <svg
          viewBox="0 0 12 12"
          className="mt-3 size-4 shrink-0 transition-transform group-open:rotate-90"
          aria-hidden="true"
        >
          <path d="M2 0L11 6L2 12Z" className="fill-soga" />
        </svg>
        <span className="grid gap-1">
          <h2 className="font-title text-3xl">
            {title} ({changes.length})
          </h2>
          <span className="text-ink-soft">{text}</span>
        </span>
      </summary>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-2xl table-fixed border-collapse text-left">
          <thead className="border-b-2 border-ink">
            <tr>
              <th scope="col" className="w-3/12 py-2 pr-6">
                Host
              </th>
              <th scope="col" className="w-28 py-2 pr-6">
                Port
              </th>
              <th scope="col" className="py-2 pr-6">
                Before
              </th>
              <th scope="col" className="py-2">
                Now
              </th>
            </tr>
          </thead>
          <tbody>
            {changes.map((change) => (
              <tr
                key={`${change.host} ${change.port}`}
                className="border-b border-line align-top wrap-anywhere"
              >
                <td className="py-2.5 pr-6 font-bold">
                  {change.asset_id === null ? (
                    change.host
                  ) : (
                    <TextLink to={`/assets/${change.asset_id}`}>{change.host}</TextLink>
                  )}
                </td>
                <td className="py-2.5 pr-6 font-bold whitespace-nowrap tabular-nums">
                  {change.port}
                </td>
                <td className="py-2.5 pr-6">
                  {change.before || (kind === "first_look" ? "Not looked at" : "Not open")}
                </td>
                <td className="py-2.5">
                  {change.after || (kind === "not_scanned" ? "Not looked at" : "Not open")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
