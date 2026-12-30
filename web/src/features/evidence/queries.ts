import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getFile, sendForm, sendOnly } from "../../api/client";
import type { Evidence } from "../../api/types";

/** What a file proves. The path is the one of the finding or the test. */
export type EvidenceOf = { finding: number } | { test: number };

const pathOf = (of: EvidenceOf) =>
  "finding" in of ? `/findings/${of.finding}` : `/tests/${of.test}`;

export function useAddEvidence(of: EvidenceOf) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: async (files: File[]) => {
      // One after the other, so that they stay in the order they were chosen.
      for (const file of files) {
        const form = new FormData();
        form.append("file", file);
        await sendForm<Evidence>(`${pathOf(of)}/evidence`, form);
      }
    },
    onSettled: () => queries.invalidateQueries(),
  });
}

export function useDeleteEvidence() {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => sendOnly("DELETE", `/evidence/${id}`),
    onSuccess: () => queries.invalidateQueries(),
  });
}

/** The content never changes, so it is loaded once. */
export function useEvidenceContent(id: number) {
  return useQuery({
    queryKey: ["evidence", id],
    queryFn: () => getFile(`/evidence/${id}/content`),
    staleTime: Number.POSITIVE_INFINITY,
  });
}
