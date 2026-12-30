import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getJson, sendJson, sendOnly } from "../../api/client";
import type {
  Assessment,
  AssessmentInput,
  AssessmentSummary,
  CheckInput,
  TestInput,
} from "../../api/types";

export function useAssessments() {
  return useQuery({
    queryKey: ["assessments"],
    queryFn: () => getJson<AssessmentSummary[]>("/assessments"),
  });
}

export function useAssessment(id: number) {
  return useQuery({
    queryKey: ["assessments", id],
    queryFn: () => getJson<Assessment>(`/assessments/${id}`),
  });
}

/** The server answers every change with the whole assessment, ready to be shown. */
function useChange<T>(change: (input: T) => Promise<Assessment>) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: (assessment) => {
      queries.setQueryData(["assessments", assessment.id], assessment);
      // Lists, assets and the matrix may all depend on it. The server is on this
      // computer, so asking for everything again is quick.
      queries.invalidateQueries();
    },
  });
}

/** Starts a new assessment, or changes the one with this `id`. */
export function useSaveAssessment(id: number | null) {
  return useChange((input: AssessmentInput) =>
    id === null
      ? sendJson<Assessment>("POST", "/assessments", input)
      : sendJson<Assessment>("PUT", `/assessments/${id}`, input),
  );
}

export function useSetCheck(id: number) {
  return useChange(({ key, done }: { key: string } & CheckInput) =>
    sendJson<Assessment>("PUT", `/assessments/${id}/checks/${key}`, { done }),
  );
}

/** Logs a new test in an assessment, or changes the test with this `id`. */
export function useSaveTest(assessmentId: number, id: number | null) {
  return useChange((input: TestInput) =>
    id === null
      ? sendJson<Assessment>("POST", `/assessments/${assessmentId}/tests`, input)
      : sendJson<Assessment>("PUT", `/tests/${id}`, input),
  );
}

export function useDeleteTest(id: number) {
  return useChange(() => sendJson<Assessment>("DELETE", `/tests/${id}`));
}

export function useDeleteAssessment(id: number) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: () => sendOnly("DELETE", `/assessments/${id}`),
    // The page that shows it is left right after this, so it isn't asked for again.
    onSuccess: () => queries.invalidateQueries({ refetchType: "none" }),
  });
}
