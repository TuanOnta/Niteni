import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getJson, send } from "../../api/client";
import type { Today, WorkInput, WorkWeek } from "../../api/types";

export function useToday() {
  return useQuery({
    queryKey: ["work", "today"],
    queryFn: () => getJson<Today>("/work/today"),
  });
}

/** The week in which this day lies. */
export function useWeek(day: string) {
  return useQuery({
    queryKey: ["work", "week", day],
    queryFn: () => getJson<WorkWeek>(`/work?day=${day}`),
  });
}

/** Adds an entry of your own, or changes the one with this `id`. */
export function useSaveWork(id: string | null) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (input: WorkInput) =>
      id === null ? send("POST", "/work", input) : send("PUT", `/work/${id}`, input),
    onSuccess: () => queries.invalidateQueries({ queryKey: ["work"] }),
  });
}

export function useDeleteWork(id: string) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: () => send("DELETE", `/work/${id}`),
    onSuccess: () => queries.invalidateQueries({ queryKey: ["work"] }),
  });
}
