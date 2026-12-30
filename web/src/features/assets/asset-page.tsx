import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import { messageOf } from "../../api/client";
import type { Asset } from "../../api/types";
import { Button } from "../../ui/button";
import { DeleteDialog } from "../../ui/form-dialog";
import { TextLink } from "../../ui/link";
import { readable } from "../../ui/moment";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { TestList } from "../assessments/test-list";
import { CvesOfAsset } from "../cves/cves-of-asset";
import { FindingDialog } from "../findings/finding-dialog";
import { FindingList } from "../findings/finding-list";
import { useFindings } from "../findings/queries";
import { PortList } from "../scans/port-list";
import { useLastSeen } from "../scans/queries";
import { AssetDialog } from "./asset-dialog";
import { EXPOSURE_LABEL, KIND_LABEL } from "./labels";
import { Owner } from "./owner";
import { useAsset, useAssetTests, useDeleteAsset } from "./queries";

/** Everything known about one asset, and every test that was done on it. */
export function AssetPage() {
  const asset = useAsset(Number(useParams().id));
  if (asset.isPending) {
    return <Loading what="this asset" />;
  }
  return asset.isError ? (
    <Problem>{messageOf(asset.error)}</Problem>
  ) : (
    <Details asset={asset.data} />
  );
}

function Details({ asset }: { asset: Asset }) {
  const navigate = useNavigate();
  const tests = useAssetTests(asset.id);
  const findings = useFindings({ asset: asset.id });
  const seen = useLastSeen(asset.id);
  const remove = useDeleteAsset(asset.id);
  const [open, setOpen] = useState<"edit" | "delete" | "finding" | null>(null);

  return (
    <div className="grid gap-14">
      <PageHead name="Asset" title={asset.name} exact>
        <Button onClick={() => setOpen("edit")}>Edit</Button>
        <Button look="quiet" onClick={() => setOpen("delete")}>
          Delete
        </Button>
      </PageHead>

      <dl className="grid border-t-2 border-ink sm:grid-cols-3">
        {[
          { name: "Type", value: KIND_LABEL[asset.kind] },
          { name: "Reachable from", value: EXPOSURE_LABEL[asset.exposure] },
          { name: "Owner", value: <Owner name={asset.owner} /> },
        ].map(({ name, value }) => (
          <div key={name} className="grid content-start gap-1 border-b border-line py-5">
            <dt className="text-ink-soft">{name}</dt>
            <dd className="text-xl font-bold">{value}</dd>
          </div>
        ))}
        {asset.note && (
          <div className="grid gap-1 border-b border-line py-5 sm:col-span-3">
            <dt className="text-ink-soft">Note</dt>
            <dd className="max-w-[70ch] whitespace-pre-line wrap-anywhere">{asset.note}</dd>
          </div>
        )}
      </dl>

      {seen.data && (
        <section className="grid gap-4">
          <h2 className="font-title text-4xl">Open ports</h2>
          <PortList ports={seen.data.host.ports} />
          <p className="text-ink-soft">
            From <TextLink to={`/scans/${seen.data.scan.id}`}>{seen.data.scan.name}</TextLink>,{" "}
            {readable(seen.data.scan.started_at ?? seen.data.scan.imported_at)}
          </p>
        </section>
      )}

      <section className="grid gap-6">
        <h2 className="font-title text-4xl">Findings</h2>
        {findings.isError && <Problem>{messageOf(findings.error)}</Problem>}
        {findings.data &&
          (findings.data.length > 0 ? (
            <FindingList findings={findings.data} />
          ) : (
            <p className="text-lg text-ink-soft">Nothing was found on this asset.</p>
          ))}
        <Button className="justify-self-start" onClick={() => setOpen("finding")}>
          Write a finding
        </Button>
      </section>

      <CvesOfAsset asset={asset.id} />

      <section className="grid gap-6">
        <h2 className="font-title text-4xl">Tests</h2>
        {tests.isError && <Problem>{messageOf(tests.error)}</Problem>}
        {tests.data &&
          (tests.data.length > 0 ? (
            <TestList tests={tests.data} />
          ) : (
            <p className="text-lg text-ink-soft">
              None yet. They show up here when you name this asset in an assessment.
            </p>
          ))}
      </section>

      {open === "finding" && (
        <FindingDialog
          finding={null}
          start={{ assets: [asset.name], owner: asset.owner ?? "" }}
          onClose={() => setOpen(null)}
        />
      )}
      {open === "edit" && <AssetDialog asset={asset} onClose={() => setOpen(null)} />}
      {open === "delete" && (
        <DeleteDialog
          title={`Delete ${asset.name}?`}
          busy={remove.isPending}
          error={remove.error}
          onDelete={() => remove.mutate(undefined, { onSuccess: () => navigate("/assets") })}
          onClose={() => setOpen(null)}
        >
          Only a backup can bring it back.
        </DeleteDialog>
      )}
    </div>
  );
}
