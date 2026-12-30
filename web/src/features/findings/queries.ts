import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getJson, sendJson, sendOnly } from "../../api/client";
import type {
  Finding,
  FindingInput,
  FindingSummary,
  StepInput,
  WriteUp,
  WriteUpInput,
} from "../../api/types";

export function useFindings({ search = "", asset }: { search?: string; asset?: number }) {
  return useQuery({
    queryKey: ["findings", "list", search, asset],
    queryFn: () => {
      const params = new URLSearchParams();
      if (search.trim()) {
        params.set("search", search);
      }
      if (asset !== undefined) {
        params.set("asset", String(asset));
      }
      return getJson<FindingSummary[]>(`/findings?${params}`);
    },
    // Keeps the old list on screen while someone is still typing.
    placeholderData: keepPreviousData,
  });
}

export function useFinding(id: number) {
  return useQuery({
    queryKey: ["findings", id],
    queryFn: () => getJson<Finding>(`/findings/${id}`),
  });
}

/** The server answers every change with the whole finding, ready to be shown. */
function useChange<T>(change: (input: T) => Promise<Finding>) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: (finding) => {
      queries.setQueryData(["findings", finding.id], finding);
      queries.invalidateQueries();
    },
  });
}

/** Writes a new finding down, or changes the one with this `id`. */
export function useSaveFinding(id: number | null) {
  return useChange((input: FindingInput) =>
    id === null
      ? sendJson<Finding>("POST", "/findings", input)
      : sendJson<Finding>("PUT", `/findings/${id}`, input),
  );
}

export function useTakeStep(id: number) {
  return useChange((input: StepInput) => sendJson<Finding>("POST", `/findings/${id}/steps`, input));
}

export function useUndoStep(id: number) {
  return useChange(() => sendJson<Finding>("DELETE", `/findings/${id}/steps/last`));
}

export function useDeleteFinding(id: number) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: () => sendOnly("DELETE", `/findings/${id}`),
    // The page that shows it is left right after this, so it isn't asked for again.
    onSuccess: () => queries.invalidateQueries({ refetchType: "none" }),
  });
}

export function useWriteUps() {
  return useQuery({
    queryKey: ["write-ups"],
    queryFn: () => getJson<WriteUp[]>("/write-ups"),
  });
}

/** Adds a write-up, or changes your own one with this `key`. */
export function useSaveWriteUp(key: string | null) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (input: WriteUpInput) =>
      key === null
        ? sendJson<WriteUp>("POST", "/write-ups", input)
        : sendJson<WriteUp>("PUT", `/write-ups/${key}`, input),
    onSuccess: () => queries.invalidateQueries({ queryKey: ["write-ups"] }),
  });
}

export function useDeleteWriteUp(key: string) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: () => sendOnly("DELETE", `/write-ups/${key}`),
    onSuccess: () => queries.invalidateQueries({ queryKey: ["write-ups"] }),
  });
}
