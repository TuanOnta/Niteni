import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getJson, sendJson, sendOnly } from "../../api/client";
import type { Detection, DetectionInput, DetectionStage, Query, QueryInput } from "../../api/types";

export function useDetections() {
  return useQuery({
    queryKey: ["detections"],
    queryFn: () => getJson<Detection[]>("/detections"),
  });
}

export function useDetection(id: number) {
  return useQuery({
    queryKey: ["detections", id],
    queryFn: () => getJson<Detection>(`/detections/${id}`),
  });
}

/** The server answers every change with the whole detection, ready to be shown. */
function useChange<T>(change: (input: T) => Promise<Detection>) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: (detection) => {
      queries.setQueryData(["detections", detection.id], detection);
      queries.invalidateQueries();
    },
  });
}

/** Plans a detection, or changes the one with this `id`. */
export function useSaveDetection(id: number | null) {
  return useChange((input: DetectionInput) =>
    id === null
      ? sendJson<Detection>("POST", "/detections", input)
      : sendJson<Detection>("PUT", `/detections/${id}`, input),
  );
}

export function useMoveDetection(id: number) {
  return useChange((stage: DetectionStage) =>
    sendJson<Detection>("PUT", `/detections/${id}/stage`, { stage }),
  );
}

export function useDeleteDetection(id: number) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: () => sendOnly("DELETE", `/detections/${id}`),
    // The page that shows it is left right after this, so it isn't asked for again.
    onSuccess: () => queries.invalidateQueries({ refetchType: "none" }),
  });
}

export function useQueries() {
  return useQuery({
    queryKey: ["queries"],
    queryFn: () => getJson<Query[]>("/queries"),
  });
}

/** Adds a query to the library, or changes the one with this `id`. */
export function useSaveQuery(id: number | null) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (input: QueryInput) =>
      id === null
        ? sendJson<Query>("POST", "/queries", input)
        : sendJson<Query>("PUT", `/queries/${id}`, input),
    onSuccess: () => queries.invalidateQueries(),
  });
}

/** Remembers that a query was copied. The list keeps its order until the next visit. */
export function useQueryUsed(id: number) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: () => sendJson<Query>("POST", `/queries/${id}/used`),
    onSuccess: (used) =>
      queries.setQueryData<Query[]>(["queries"], (known) =>
        known?.map((query) => (query.id === id ? used : query)),
      ),
  });
}

export function useDeleteQuery(id: number) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: () => sendOnly("DELETE", `/queries/${id}`),
    onSuccess: () => queries.invalidateQueries(),
  });
}
