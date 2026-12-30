import { Link } from "react-router";

import type { LessonSummary } from "../../api/types";
import { SHOOT, Shoot } from "../../batik/shoot";
import { STATES } from "./labels";

/** A shoot for each lesson: outlined at first, gold when begun, brown when learned. */
function LessonShoot({ state }: { state: LessonSummary["progress"]["state"] }) {
  return (
    <svg viewBox="-28 -102 56 104" className="h-11 shrink-0" aria-hidden="true">
      {state === "new" && <path d={SHOOT} className="fill-page stroke-edge" strokeWidth="4" />}
      {state === "started" && <Shoot shape="fill-gold" leaves="fill-on-gold" />}
      {state === "learned" && <Shoot shape="fill-done" leaves="fill-on-done" />}
    </svg>
  );
}

/** Lessons in the order in which they are best read. */
export function LessonList({
  lessons,
  reasons,
}: {
  lessons: LessonSummary[];
  /** Why each lesson is shown, by its key. For lists that would raise the question. */
  reasons?: ReadonlyMap<string, string> | undefined;
}) {
  return (
    <ul className="border-t-2 border-ink">
      {lessons.map((lesson) => (
        <li
          key={lesson.key}
          className="relative flex items-center gap-4 border-b border-line py-2.5 has-[a:hover]:bg-gold-soft"
        >
          <LessonShoot state={lesson.progress.state} />
          <div className="min-w-0 grow">
            {lesson.status === "planned" ? (
              <span className="font-bold text-ink-soft">{lesson.title}</span>
            ) : (
              <Link
                to={`/learn/${lesson.key}`}
                className="text-lg leading-snug font-bold after:absolute after:inset-0"
              >
                {lesson.title}
              </Link>
            )}
            {reasons && (
              <p className="text-sm text-ink-soft wrap-anywhere">{reasons.get(lesson.key)}</p>
            )}
          </div>
          <span className="shrink-0 pr-2 text-right text-sm text-ink-soft">
            {lesson.status === "planned" ? "Planned" : describe(lesson)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function describe({ minutes, progress }: LessonSummary): string {
  if (progress.is_due) {
    return "Repeat it";
  }
  return progress.state === "new" ? `${minutes} min` : STATES[progress.state];
}
