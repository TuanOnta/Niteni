import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { getJson, sendJson } from "../../api/client";
import type {
  Area,
  AttemptInput,
  LearnMap,
  Lesson,
  LessonSummary,
  RolePath,
  Test,
  TickInput,
} from "../../api/types";
import { suggest, unnoticed } from "./suggestions";

export function useLearnMap() {
  return useQuery({
    queryKey: ["learn", "map"],
    queryFn: () => getJson<LearnMap>("/learn"),
  });
}

/** Lessons whose title or text has these words. */
export function useLessonSearch(search: string) {
  return useQuery({
    queryKey: ["learn", "search", search],
    queryFn: () => getJson<LessonSummary[]>(`/learn/lessons?${new URLSearchParams({ search })}`),
    enabled: search.trim().length > 1,
    placeholderData: keepPreviousData,
  });
}

function lessonsAbout(technique: string) {
  return queryOptions({
    queryKey: ["learn", "about", technique],
    queryFn: () => getJson<LessonSummary[]>(`/learn/lessons?${new URLSearchParams({ technique })}`),
  });
}

/** Lessons that explain a technique, the best match first. */
export function useLessonsAbout(technique: string) {
  return useQuery(lessonsAbout(technique));
}

/** What the tests that nobody noticed suggest to learn. */
export function useSuggestions(tests: Test[]) {
  const techniques = unnoticed(tests);
  return useQueries({
    queries: techniques.map(lessonsAbout),
    combine: (found) => ({
      isPending: found.some((query) => query.isPending),
      error: found.find((query) => query.isError)?.error ?? null,
      suggestions: suggest(
        techniques,
        found.map((query) => query.data ?? []),
      ),
      /** Techniques that no lesson explains yet. */
      unexplained: techniques.filter((_, index) => found[index]?.data?.length === 0),
    }),
  });
}

export function useLesson(key: string) {
  return useQuery({
    queryKey: ["learn", "lesson", key],
    queryFn: () => getJson<Lesson>(`/learn/lessons/${key}`),
  });
}

export function useArea(key: string) {
  return useQuery({
    queryKey: ["learn", "area", key],
    queryFn: () => getJson<Area>(`/learn/areas/${key}`),
  });
}

export function usePath(key: string) {
  return useQuery({
    queryKey: ["learn", "path", key],
    queryFn: () => getJson<RolePath>(`/learn/paths/${key}`),
  });
}

/** The server answers every change with the whole lesson, ready to be shown. */
function useLessonChange<T>(key: string, change: (input: T) => Promise<Lesson>) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: (lesson) => {
      queries.setQueryData(["learn", "lesson", key], lesson);
      queries.invalidateQueries({ queryKey: ["learn"] });
      queries.invalidateQueries({ queryKey: ["work"] });
    },
  });
}

export function useAttempt(key: string) {
  return useLessonChange(key, (input: AttemptInput) =>
    sendJson<Lesson>("POST", `/learn/lessons/${key}/attempts`, input),
  );
}

export function useLessonNote(key: string) {
  return useLessonChange(key, (note: string) =>
    sendJson<Lesson>("PUT", `/learn/lessons/${key}/note`, { note }),
  );
}

export function usePractice(key: string) {
  return useLessonChange(key, (done: boolean) =>
    sendJson<Lesson>("PUT", `/learn/lessons/${key}/practice`, { done }),
  );
}

function usePathChange<T>(key: string, change: (input: T) => Promise<RolePath>) {
  const queries = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: (path) => {
      queries.setQueryData(["learn", "path", key], path);
      queries.invalidateQueries({ queryKey: ["learn", "map"] });
    },
  });
}

export function useTick(key: string) {
  return usePathChange(key, (input: TickInput) =>
    sendJson<RolePath>("PUT", `/learn/paths/${key}/ticks`, input),
  );
}

export function useFollow(key: string) {
  return usePathChange(key, (done: boolean) =>
    sendJson<RolePath>("PUT", `/learn/paths/${key}/follow`, { done }),
  );
}
