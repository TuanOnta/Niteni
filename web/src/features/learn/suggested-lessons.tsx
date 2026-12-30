import { Fragment, useState } from "react";

import { messageOf } from "../../api/client";
import type { Test } from "../../api/types";
import { Button } from "../../ui/button";
import { Dialog } from "../../ui/dialog";
import { TextLink, WebLink } from "../../ui/link";
import { Loading, Problem } from "../../ui/notice";
import { fullName, mitreUrl } from "../attack/matrix";
import { useMatrix } from "../attack/queries";
import { LessonList } from "./lesson-list";
import { useLessonsAbout, useSuggestions } from "./queries";

/** How many lessons stand on the card of a test. */
const ON_A_CARD = 3;
/** How many lessons a list shows before someone asks for the rest. */
const AT_FIRST = 6;

/** The lessons that fit a technique best, in one line. The others open in a window. */
export function BestLessons({ technique }: { technique: string }) {
  const matrix = useMatrix();
  const { data: lessons = [] } = useLessonsAbout(technique);
  const [open, setOpen] = useState(false);
  if (lessons.length === 0) {
    return null;
  }
  const best = lessons.slice(0, ON_A_CARD);
  const more = lessons.length - best.length;
  return (
    <>
      <p>
        {lessons.length === 1 ? "Lesson" : "Lessons"}:{" "}
        {best.map(({ key, title }, index) => (
          <Fragment key={key}>
            {index > 0 && ", "}
            <TextLink to={`/learn/${key}`}>{title}</TextLink>
          </Fragment>
        ))}
        {more > 0 && (
          <>
            {" and "}
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="underline decoration-edge underline-offset-4 hover:decoration-ink"
            >
              {more} more
            </button>
          </>
        )}
      </p>
      {open && (
        <Dialog
          title={`Lessons about ${matrix.data ? fullName(matrix.data, technique) : technique}`}
          onClose={() => setOpen(false)}
        >
          <LessonList lessons={lessons} />
        </Dialog>
      )}
    </>
  );
}

/** Lessons for every test that nobody noticed, each one with its reason. */
export function SuggestedLessons({ tests }: { tests: Test[] }) {
  const matrix = useMatrix();
  const { isPending, error, suggestions, unexplained } = useSuggestions(tests);
  const [all, setAll] = useState(false);
  if (error) {
    return <Problem>{messageOf(error)}</Problem>;
  }
  if (isPending) {
    return <Loading what="the lessons" />;
  }

  const name = (technique: string) =>
    matrix.data ? `${fullName(matrix.data, technique)} (${technique})` : technique;
  const reasons = new Map(
    suggestions.map(({ lesson, because }) => [
      lesson.key,
      `Nobody noticed ${because.map(name).join(", ")}`,
    ]),
  );
  // One technique is the reason for every lesson, so it is said once.
  const [shared] = new Set(reasons.values()).size === 1 ? reasons.values() : [];
  const shown = all ? suggestions : suggestions.slice(0, AT_FIRST);
  return (
    <div className="grid gap-4">
      {shared && <p className="text-ink-soft wrap-anywhere">{shared}</p>}
      {shown.length > 0 && (
        <LessonList
          lessons={shown.map(({ lesson }) => lesson)}
          reasons={shared ? undefined : reasons}
        />
      )}
      {suggestions.length > AT_FIRST && (
        <Button
          look="quiet"
          className="justify-self-start"
          aria-expanded={all}
          onClick={() => setAll(!all)}
        >
          {all ? "Show fewer lessons" : `Show all ${suggestions.length} lessons`}
        </Button>
      )}
      {unexplained.length > 0 && (
        <div className="grid gap-1">
          <p>No lesson explains {unexplained.length === 1 ? "this" : "these"} yet. MITRE does:</p>
          <ul className="grid gap-1">
            {unexplained.map((technique) => (
              <li key={technique}>
                <WebLink href={mitreUrl(technique)}>{name(technique)}</WebLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
