import type { LessonSummary, Test } from "../../api/types";

/** A lesson, and why it is worth reading now. */
export interface Suggestion {
  lesson: LessonSummary;
  /** The techniques that nobody noticed, and that it explains. */
  because: string[];
}

/** The techniques that nobody noticed, each one once, in the order of the tests. */
export function unnoticed(tests: Test[]): string[] {
  return [...new Set(tests.filter((test) => test.unnoticed).map((test) => test.technique))];
}

/**
 * Puts the lessons about several techniques into one list, each lesson once. The best
 * one for every technique comes first, then every second best, and so on.
 */
export function suggest(techniques: string[], found: LessonSummary[][]): Suggestion[] {
  const matches = techniques
    .flatMap((technique, index) =>
      (found[index] ?? []).map((lesson, place) => ({ technique, lesson, place })),
    )
    .sort((a, b) => a.place - b.place);

  const suggestions = new Map<string, Suggestion>();
  for (const { technique, lesson } of matches) {
    const suggestion = suggestions.get(lesson.key) ?? { lesson, because: [] };
    suggestion.because.push(technique);
    suggestions.set(lesson.key, suggestion);
  }
  return [...suggestions.values()];
}
