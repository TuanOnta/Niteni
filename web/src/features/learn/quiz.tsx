import { useId, useState } from "react";

import { messageOf } from "../../api/client";
import type { Choice, Lesson, Question } from "../../api/types";
import { Button } from "../../ui/button";
import { readableDay } from "../../ui/moment";
import { Problem } from "../../ui/notice";
import { Inlines, Prose } from "../text/prose";
import { useAttempt } from "./queries";

/** The answers of one question, in the order in which they are shown this time. */
interface Asked {
  question: Question;
  choices: Choice[];
  /** The answer that was chosen first. Only that one counts. */
  chosen: Choice | null;
}

const ask = (questions: Question[]): Asked[] =>
  questions.map((question) => ({ question, choices: shuffled(question.choices), chosen: null }));

/**
 * The questions of a lesson. Each answer is explained at once, and all of them have to
 * be right before the lesson counts as learned.
 */
export function Quiz({ lesson, onDone }: { lesson: Lesson; onDone?: () => void }) {
  const { key, questions } = lesson.text;
  const [asked, setAsked] = useState(() => ask(questions));
  const attempt = useAttempt(key);
  const right = asked.filter(({ chosen }) => chosen?.right).length;
  const isDone = asked.every(({ chosen }) => chosen !== null);

  function choose(at: number, chosen: Choice) {
    const next = asked.map((one, index) => (index === at ? { ...one, chosen } : one));
    setAsked(next);
    if (next.every((one) => one.chosen !== null)) {
      attempt.mutate({
        right: next.filter((one) => one.chosen?.right).length,
        asked: next.length,
      });
    }
  }

  return (
    <div className="grid gap-10">
      <ol className="grid gap-10">
        {asked.map((one, index) => (
          <li key={plainKey(one.question, index)}>
            <OneQuestion asked={one} onChoose={(choice) => choose(index, choice)} />
          </li>
        ))}
      </ol>
      <div role="status">
        {isDone && (
          <div className="cloth grid justify-items-start gap-3 p-6">
            <p className="font-title text-3xl">
              {right} of {asked.length}
            </p>
            {right === asked.length ? (
              <p className="text-lg">
                You know this.
                {lesson.progress.due &&
                  !lesson.progress.is_due &&
                  ` Niteni asks you again on ${readableDay(lesson.progress.due)}.`}
              </p>
            ) : (
              <p className="text-lg">Read the reasons, then answer all of them once more.</p>
            )}
            {attempt.isError && <Problem>{messageOf(attempt.error)}</Problem>}
            <div className="flex flex-wrap gap-4">
              {right < asked.length && (
                <Button look="primary" onClick={() => setAsked(ask(questions))}>
                  Try again
                </Button>
              )}
              {onDone && (
                <Button look={right < asked.length ? "secondary" : "primary"} onClick={onDone}>
                  Next lesson
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function OneQuestion({
  asked: { question, choices, chosen },
  onChoose,
}: {
  asked: Asked;
  onChoose: (choice: Choice) => void;
}) {
  const id = useId();
  return (
    <fieldset aria-describedby={chosen ? `${id}-why` : undefined}>
      <legend className="mb-4 max-w-[60ch] text-xl leading-snug font-bold">
        <Inlines inlines={question.text} />
      </legend>
      <div className="grid max-w-3xl gap-2">
        {choices.map((choice, index) => {
          const isRight = chosen !== null && choice.right;
          const isWrong = chosen === choice && !choice.right;
          const look = isRight
            ? "border-soga bg-done text-on-done"
            : isWrong
              ? "border-on-gold bg-gold text-on-gold"
              : chosen
                ? "border-line text-ink-soft"
                : "border-edge hover:border-ink hover:bg-gold-soft";
          return (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: the order stays for one attempt.
              key={index}
              type="button"
              disabled={chosen !== null}
              onClick={() => onChoose(choice)}
              className={`flex min-h-12 items-start gap-3 border-2 px-4 py-2.5 text-left ${look}`}
            >
              <svg viewBox="0 0 16 16" className="mt-1 size-4 shrink-0" aria-hidden="true">
                <path
                  d={isRight ? "M2 8.5L6.5 13L14 3.5" : isWrong ? "M3 3L13 13M13 3L3 13" : ""}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                />
                {!isRight && !isWrong && (
                  <rect x="2" y="2" width="12" height="12" fill="none" stroke="currentColor" />
                )}
              </svg>
              <span>
                <Inlines inlines={choice.text} />
                {isRight && <span className="sr-only"> (right)</span>}
                {isWrong && <span className="sr-only"> (your answer, wrong)</span>}
              </span>
            </button>
          );
        })}
      </div>
      <div role="status" id={`${id}-why`} className="mt-4">
        {chosen && (
          <div className="grid gap-2 border-l-4 border-gold pl-5">
            <p className="font-bold">{chosen.right ? "That's right." : "Not quite."}</p>
            <Prose blocks={question.why} />
          </div>
        )}
      </div>
    </fieldset>
  );
}

const plainKey = (question: Question, index: number) => `${index} ${JSON.stringify(question.text)}`;

/** Another order each time, so that nobody remembers places instead of answers. */
function shuffled<T>(items: T[]): T[] {
  return items
    .map((item) => ({ item, place: Math.random() }))
    .sort((a, b) => a.place - b.place)
    .map(({ item }) => item);
}
