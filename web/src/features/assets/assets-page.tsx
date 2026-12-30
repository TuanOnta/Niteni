import { useState } from "react";
import { useSearchParams } from "react-router";

import { messageOf } from "../../api/client";
import { Button } from "../../ui/button";
import { count } from "../../ui/count";
import { EmptyState } from "../../ui/empty-state";
import { Checkbox, TextInput } from "../../ui/field";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { AssetDialog } from "./asset-dialog";
import { AssetTable } from "./asset-table";
import { useAssetSummary, useAssets } from "./queries";

export function AssetsPage() {
  // What someone searches for stays out of the address, because browsers keep
  // their history unencrypted.
  const [search, setSearch] = useState("");
  const [params, setParams] = useSearchParams();
  const needsOwner = params.has("needs-owner");

  const assets = useAssets({ search, needsOwner });
  const summary = useAssetSummary();
  const [adding, setAdding] = useState(false);

  const add = (
    <Button look="primary" onClick={() => setAdding(true)}>
      Add an asset
    </Button>
  );
  const nothingYet = summary.data?.total === 0;

  return (
    <div className="grid gap-10">
      <PageHead
        name="Assets"
        title="Assets"
        lead="Every host, domain and application you test, and who can fix each one."
      >
        {!nothingYet && add}
      </PageHead>
      {nothingYet ? (
        <EmptyState title="No assets yet" action={add}>
          Add one server, domain or application you know well. Or just start an assessment: whatever
          you test there is added here by itself.
        </EmptyState>
      ) : (
        <div className="grid gap-5">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <search className="grow basis-72 sm:max-w-md">
              <TextInput
                type="search"
                aria-label="Search assets"
                placeholder="Search by name, owner or note"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </search>
            <Checkbox
              checked={needsOwner}
              onChange={(event) =>
                setParams(event.target.checked ? { "needs-owner": "" } : {}, { replace: true })
              }
            >
              Only those without an owner
            </Checkbox>
            {assets.data && (
              <p role="status" className="text-ink-soft sm:ml-auto">
                {count(assets.data.length, "asset")}
              </p>
            )}
          </div>
          {assets.isError && <Problem>{messageOf(assets.error)}</Problem>}
          {assets.isPending && <Loading what="assets" />}
          {assets.data &&
            (assets.data.length > 0 ? (
              <AssetTable assets={assets.data} />
            ) : (
              <p className="border-y-2 border-ink py-14 text-lg">
                {search ? "No asset matches this search." : "Every asset has an owner."}
              </p>
            ))}
        </div>
      )}
      {adding && <AssetDialog asset={null} onClose={() => setAdding(false)} />}
    </div>
  );
}
