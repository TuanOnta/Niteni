import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useRef, useState } from "react";
import { Link } from "react-router";

import type { Asset } from "../../api/types";
import { AssetDialog } from "./asset-dialog";
import { EXPOSURE_LABEL, KIND_LABEL } from "./labels";

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric },
});

const column = createColumnHelper<typeof features, Asset>();

const columns = column.columns([
  column.accessor("name", { header: "Name", sortFn: "alphanumeric" }),
  column.accessor((asset) => KIND_LABEL[asset.kind], { id: "kind", header: "Type" }),
  column.accessor((asset) => EXPOSURE_LABEL[asset.exposure], {
    id: "exposure",
    header: "Reachable from",
  }),
  column.accessor("tests", { header: "Tests" }),
  // Assets without an owner come first, because those need someone to act.
  column.accessor((asset) => asset.owner ?? "", {
    id: "owner",
    header: "Owner",
    sortFn: "alphanumeric",
  }),
]);

/** On narrow screens the type and exposure move below the name. */
const WIDTH: Record<string, string> = {
  name: "sm:w-[32%]",
  kind: "hidden sm:table-cell sm:w-[15%]",
  exposure: "hidden sm:table-cell sm:w-[22%]",
  tests: "hidden sm:table-cell sm:w-[11%]",
  owner: "",
};

/** The list of assets. Only the rows in view are drawn, so long lists stay quick. */
export function AssetTable({ assets }: { assets: Asset[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [editing, setEditing] = useState<Asset | null>(null);
  const table = useTable({
    features,
    columns,
    data: assets,
    getRowId: (asset) => String(asset.id),
    initialState: { sorting: [{ id: "name", desc: false }] },
    enableSortingRemoval: false,
  });
  const { rows } = table.getRowModel();
  const virtual = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scroller.current,
    getItemKey: (index) => rows[index]?.id ?? index,
    estimateSize: () => 61,
    overscan: 12,
  });
  const visible = virtual.getVirtualItems();
  const above = visible[0]?.start ?? 0;
  const below = virtual.getTotalSize() - (visible.at(-1)?.end ?? 0);

  return (
    <div ref={scroller} className="max-h-[72dvh] overflow-y-auto border-b-2 border-ink">
      <table className="w-full table-fixed border-collapse" aria-rowcount={rows.length + 1}>
        <caption className="sr-only">Assets</caption>
        <thead className="cloth sticky top-0 z-[1]">
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id} aria-rowindex={1}>
              {group.headers.map((header) => {
                const sorted = header.column.getIsSorted();
                return (
                  <th
                    key={header.id}
                    scope="col"
                    aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : "none"}
                    className={`p-0 text-left ${WIDTH[header.column.id]}`}
                  >
                    <button
                      type="button"
                      onClick={header.column.getToggleSortingHandler()}
                      className="flex min-h-13 w-full items-center gap-2.5 px-4 text-left font-bold -outline-offset-4 hover:text-gold"
                    >
                      <table.FlexRender header={header} />
                      <SortSign sorted={sorted} />
                    </button>
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          <Gap height={above} />
          {visible.map((item) => {
            const row = rows[item.index];
            if (row === undefined) {
              return null;
            }
            const asset = row.original;
            const cell = "px-4 py-4.5 leading-6";
            return (
              <tr
                key={row.id}
                ref={virtual.measureElement}
                data-index={item.index}
                aria-rowindex={item.index + 2}
                className="border-t border-line align-top hover:bg-gold-soft"
              >
                <td className={`px-4 py-4 ${WIDTH.name}`}>
                  <Link
                    to={`/assets/${asset.id}`}
                    className="text-[1.0625rem] leading-7 font-bold wrap-anywhere underline decoration-line decoration-2 underline-offset-4 hover:decoration-ink"
                  >
                    {asset.name}
                  </Link>
                  <p className="text-sm text-ink-soft sm:hidden">
                    {KIND_LABEL[asset.kind]}, {EXPOSURE_LABEL[asset.exposure].toLowerCase()}
                  </p>
                </td>
                <td className={`${cell} ${WIDTH.kind}`}>{KIND_LABEL[asset.kind]}</td>
                <td className={`${cell} ${WIDTH.exposure}`}>{EXPOSURE_LABEL[asset.exposure]}</td>
                <td className={`${cell} tabular-nums ${WIDTH.tests}`}>{asset.tests}</td>
                <td className={`${cell} wrap-anywhere ${WIDTH.owner}`}>
                  {asset.owner ?? (
                    <button
                      type="button"
                      onClick={() => setEditing(asset)}
                      className="border-2 border-on-gold bg-gold px-3 text-sm leading-7 font-bold text-on-gold hover:bg-on-gold hover:text-gold"
                    >
                      Set owner<span className="sr-only"> of {asset.name}</span>
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
          <Gap height={below} />
        </tbody>
      </table>
      {editing && <AssetDialog asset={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

/** Stands in for the rows that are scrolled out of view. */
function Gap({ height }: { height: number }) {
  if (height <= 0) {
    return null;
  }
  return (
    // biome-ignore lint/a11y/noAriaHiddenOnFocusable: nothing in this row can take the focus.
    <tr aria-hidden="true">
      <td colSpan={columns.length} style={{ height, padding: 0 }} />
    </tr>
  );
}

function SortSign({ sorted }: { sorted: false | "asc" | "desc" }) {
  return (
    <svg viewBox="0 0 12 18" className="h-4 w-2.5 shrink-0" aria-hidden="true">
      <path d="M6 0L12 7.5H0Z" className={sorted === "asc" ? "fill-gold" : "fill-edge"} />
      <path d="M6 18L12 10.5H0Z" className={sorted === "desc" ? "fill-gold" : "fill-edge"} />
    </svg>
  );
}
