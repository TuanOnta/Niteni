import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getFile, getJson, sendForm, sendOnly } from "../../api/client";
import type { Comparison, LastSeen, SavedScan, ScanSummary } from "../../api/types";
import { saveFile } from "../../ui/save-file";

export function useScans() {
  return useQuery({
    queryKey: ["scans"],
    queryFn: () => getJson<ScanSummary[]>("/scans"),
  });
}

export function useScan(id: number) {
  return useQuery({
    queryKey: ["scans", id],
    queryFn: () => getJson<SavedScan>(`/scans/${id}`),
  });
}

export function useComparison(before: number, after: number) {
  return useQuery({
    queryKey: ["scans", "compare", before, after],
    queryFn: () => getJson<Comparison>(`/scans/compare?before=${before}&after=${after}`),
  });
}

export function useLastSeen(asset: number) {
  return useQuery({
    queryKey: ["assets", asset, "last-seen"],
    queryFn: () => getJson<LastSeen | null>(`/assets/${asset}/last-seen`),
  });
}

export function useImportScan() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: ({ file, addAssets }: { file: File; addAssets: boolean }) => {
      const form = new FormData();
      form.append("file", file);
      return sendForm<SavedScan>(`/scans?add_assets=${addAssets}`, form);
    },
    onSuccess: () => queries.invalidateQueries(),
  });
}

export function useDownloadOriginal(scan: ScanSummary) {
  return useMutation({
    mutationFn: async () => saveFile(await getFile(`/scans/${scan.id}/original`), scan.name),
  });
}

export function useDeleteScan(id: number) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: () => sendOnly("DELETE", `/scans/${id}`),
    // The page that shows it is left right after this, so it isn't asked for again.
    onSuccess: () => queries.invalidateQueries({ refetchType: "none" }),
  });
}
