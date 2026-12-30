import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getJson, sendJson, sendOnly } from "../../api/client";
import type { Asset, AssetInput, AssetSummary, Test } from "../../api/types";

export interface AssetFilter {
  search: string;
  needsOwner: boolean;
}

export function useAssets(filter: AssetFilter) {
  return useQuery({
    queryKey: ["assets", "list", filter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (filter.search.trim()) {
        params.set("search", filter.search);
      }
      if (filter.needsOwner) {
        params.set("needs_owner", "true");
      }
      return getJson<Asset[]>(`/assets?${params}`);
    },
    // Keeps the old list on screen while someone is still typing.
    placeholderData: keepPreviousData,
  });
}

export function useAssetSummary() {
  return useQuery({
    queryKey: ["assets", "summary"],
    queryFn: () => getJson<AssetSummary>("/assets/summary"),
  });
}

export function useAsset(id: number) {
  return useQuery({
    queryKey: ["assets", id],
    queryFn: () => getJson<Asset>(`/assets/${id}`),
  });
}

export function useAssetTests(id: number) {
  return useQuery({
    queryKey: ["assets", id, "tests"],
    queryFn: () => getJson<Test[]>(`/assets/${id}/tests`),
  });
}

/** Adds a new asset, or changes the one with this `id`. */
export function useSaveAsset(id: number | null) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (input: AssetInput) =>
      id === null
        ? sendJson<Asset>("POST", "/assets", input)
        : sendJson<Asset>("PUT", `/assets/${id}`, input),
    onSuccess: () => queries.invalidateQueries(),
  });
}

export function useDeleteAsset(id: number) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: () => sendOnly("DELETE", `/assets/${id}`),
    // The page that shows it is left right after this, so it isn't asked for again.
    onSuccess: () => queries.invalidateQueries({ refetchType: "none" }),
  });
}
