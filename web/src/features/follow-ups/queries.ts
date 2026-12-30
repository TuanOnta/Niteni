import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getJson, sendJson, sendOnly } from "../../api/client";
import type { AskInput, FollowUp, FollowUpInput } from "../../api/types";

export function useFollowUps() {
  return useQuery({
    queryKey: ["follow-ups"],
    queryFn: () => getJson<FollowUp[]>("/follow-ups"),
  });
}

function useChange<T>(change: (input: T) => Promise<unknown>) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: () => queries.invalidateQueries(),
  });
}

/** Writes a follow-up down, or changes the one with this `id`. */
export function useSaveFollowUp(id: number | null) {
  return useChange((input: FollowUpInput) =>
    id === null
      ? sendJson<FollowUp>("POST", "/follow-ups", input)
      : sendJson<FollowUp>("PUT", `/follow-ups/${id}`, input),
  );
}

/** Someone was asked again. Without a new day, nothing is left to wait for. */
export function useAsk(id: number) {
  return useChange((input: AskInput) =>
    sendJson<FollowUp>("POST", `/follow-ups/${id}/asks`, input),
  );
}

export function useDeleteFollowUp(id: number) {
  return useChange(() => sendOnly("DELETE", `/follow-ups/${id}`));
}
