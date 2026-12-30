import { useState } from "react";

import { messageOf } from "../../api/client";
import { Flower } from "../../batik/flower";
import { ButtonLink } from "../../ui/button";
import { count } from "../../ui/count";
import { TextLink } from "../../ui/link";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { useLearnMap, useLesson } from "./queries";
import { Quiz } from "./quiz";

/** The questions of every lesson that should be repeated today, one after another. */
export function ReviewPage() {
  const map = useLearnMap();
  if (map.isError) {
    return <Problem>{messageOf(map.error)}</Problem>;
  }
  if (map.isPending) {
    return <Loading what="your lessons" />;
  }
  const due = map.data.areas
    .flatMap((area) => area.lessons)
    .filter((lesson) => lesson.progress.is_due)
    .map((lesson) => lesson.key);
  return <Review first={due} />;
}

/** The list is taken once, because answered lessons drop out of it at once. */
function Review({ first }: { first: string[] }) {
  const [keys] = useState(first);
  const [at, setAt] = useState(0);
  const key = keys[at];

  if (key === undefined) {
    return (
      <div className="grid items-center gap-x-12 gap-y-10 xl:grid-cols-[1fr_26rem]">
        <PageHead
          name="Repeat"
          title="Nothing to repeat"
          lead={
            keys.length > 0
              ? `You repeated ${count(keys.length, "lesson")}. The next ones come back when you are about to forget them.`
              : "Lessons come back here after some days, just before you forget them."
          }
        >
          <ButtonLink look="primary" to="/learn">
            Learn something new
          </ButtonLink>
        </PageHead>
        <Flower part="heart" className="w-64 justify-self-center xl:w-full" />
      </div>
    );
  }
  return (
    <div className="grid gap-10">
      <PageHead
        name="Repeat"
        title="Do you still know?"
        lead={`Lesson ${at + 1} of ${keys.length}. Answer from memory first.`}
      />
      <One key={key} lessonKey={key} onDone={() => setAt(at + 1)} />
    </div>
  );
}

function One({ lessonKey, onDone }: { lessonKey: string; onDone: () => void }) {
  const lesson = useLesson(lessonKey);
  if (lesson.isError) {
    return <Problem>{messageOf(lesson.error)}</Problem>;
  }
  if (lesson.isPending) {
    return <Loading what="the questions" />;
  }
  return (
    <section className="grid gap-8 border-t-2 border-ink pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <h2 className="font-title text-4xl">{lesson.data.text.title}</h2>
        <TextLink to={`/learn/${lessonKey}`}>Read the lesson again</TextLink>
      </div>
      <Quiz lesson={lesson.data} onDone={onDone} />
    </section>
  );
}
