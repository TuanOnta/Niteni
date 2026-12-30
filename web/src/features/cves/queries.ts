import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getJson, sendForm, sendJson, sendOnly } from "../../api/client";
import type {
  AssetCve,
  Candidate,
  Cve,
  CveAssetInput,
  CveInput,
  CveSummary,
  Exploited,
} from "../../api/types";

export function useCves(search = "") {
  return useQuery({
    queryKey: ["cves", "list", search],
    queryFn: () => getJson<CveSummary[]>(`/cves?${new URLSearchParams({ search })}`),
    // Keeps the old list on screen while someone is still typing.
    placeholderData: keepPreviousData,
  });
}

export function useCve(id: number) {
  return useQuery({
    queryKey: ["cves", id],
    queryFn: () => getJson<Cve>(`/cves/${id}`),
  });
}

export function useCvesOfAsset(asset: number) {
  return useQuery({
    queryKey: ["assets", asset, "cves"],
    queryFn: () => getJson<AssetCve[]>(`/assets/${asset}/cves`),
  });
}

/** Assets that run a product, as far as the newest scans know. */
export function useCandidates(id: number, product: string) {
  return useQuery({
    queryKey: ["cves", id, "candidates", product],
    queryFn: () =>
      getJson<Candidate[]>(`/cves/${id}/candidates?${new URLSearchParams({ product })}`),
    enabled: product.trim().length > 1,
    placeholderData: keepPreviousData,
  });
}

/** Turns the official record into a filled in form. Nothing is saved yet. */
export function useReadRecord() {
  return useMutation({
    mutationFn: (record: string) => sendJson<CveInput>("POST", "/cves/read", { record }),
  });
}

/** The server answers every change with the whole record, ready to be shown. */
function useChange<T>(change: (input: T) => Promise<Cve>) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: (cve) => {
      queries.setQueryData(["cves", cve.id], cve);
      queries.invalidateQueries();
    },
  });
}

/** Adds a vulnerability, or changes the one with this `id`. */
export function useSaveCve(id: number | null) {
  return useChange((input: CveInput) =>
    id === null
      ? sendJson<Cve>("POST", "/cves", input)
      : sendJson<Cve>("PUT", `/cves/${id}`, input),
  );
}

export function useLinkAssets(id: number) {
  return useChange((assets: string[]) => sendJson<Cve>("POST", `/cves/${id}/assets`, { assets }));
}

export function useSetState(id: number) {
  return useChange((input: CveAssetInput) => sendJson<Cve>("PUT", `/cves/${id}/assets`, input));
}

export function useUnlinkAsset(id: number) {
  return useChange((asset: number) => sendJson<Cve>("DELETE", `/cves/${id}/assets/${asset}`));
}

export function useDeleteCve(id: number) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: () => sendOnly("DELETE", `/cves/${id}`),
    // The page that shows it is left right after this, so it isn't asked for again.
    onSuccess: () => queries.invalidateQueries({ refetchType: "none" }),
  });
}

export function useExploited() {
  return useQuery({
    queryKey: ["cves", "exploited"],
    queryFn: () => getJson<Exploited>("/cves/exploited"),
  });
}

export function useImportExploited() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append("file", file);
      return sendForm<Exploited>("/cves/exploited", form);
    },
    onSuccess: () => queries.invalidateQueries(),
  });
}
