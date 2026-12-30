import { useQuery } from "@tanstack/react-query";

import { getJson } from "../../api/client";
import type { Cell, Matrix, Test } from "../../api/types";

/** One version of the matrix, or the newest one that Niteni includes. */
export function useMatrix(version?: string) {
  return useQuery({
    queryKey: ["attack", version ?? "current"],
    queryFn: () =>
      getJson<Matrix>(
        version === undefined ? "/attack" : `/attack/versions/${encodeURIComponent(version)}`,
      ),
  });
}

/** The colours of the matrix for all assessments together. */
export function useCoverage() {
  return useQuery({
    queryKey: ["coverage"],
    queryFn: () => getJson<Cell[]>("/attack/coverage"),
  });
}

/** Every test of a technique and its sub-techniques. */
export function useTechniqueTests(technique: string) {
  return useQuery({
    queryKey: ["tests", technique],
    queryFn: () => getJson<Test[]>(`/tests?technique=${encodeURIComponent(technique)}`),
  });
}
