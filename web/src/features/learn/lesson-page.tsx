import { useState } from "react";
import { Link, useParams } from "react-router";

import { messageOf } from "../../api/client";
import type { Lesson } from "../../api/types";
import { Tumpal } from "../../batik/tumpal";
import { Button, ButtonLink } from "../../ui/button";
import { Checkbox } from "../../ui/field";
import { FormDialog } from "../../ui/form-dialog";
import { TextLink, WebLink } from "../../ui/link";
import { readable, readableDay } from "../../ui/moment";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { fullName, mitreUrl } from "../attack/matrix";
import { useMatrix } from "../attack/queries";
import { NoteField } from "../text/note-field";
import { Prose } from "../text/prose";
import { STATES } from "./labels";
import { Player } from "./player";
import { useLesson, useLessonNote, usePractice } from "./queries";
import { Quiz } from "./quiz";

export function LessonPage() {
  const { key = "" } = useParams();
  const lesson = useLesson(key);
  if (lesson.isPending) {
    return <Loading what="this lesson" />;
  }
  return lesson.isError ? (
    <Problem>{messageOf(lesson.error)}</Problem>
  ) : (
    <Read key={key} lesson={lesson.data} />
  );
}

function Read({ lesson }: { lesson: Lesson }) {
  const { text, area, next } = lesson;
  const practice = usePractice(text.key);
  return (
    <article className="grid gap-12">
      <div className="grid gap-5">
        <p>
          <TextLink to="/learn">Learn</TextLink>,{" "}
          <TextLink to={`/learn/areas/${area.key}`}>{area.title}</TextLink>
        </p>
        <PageHead name={text.title} title={text.title} />
        <div className="max-w-[62ch] text-xl leading-relaxed">
          <Prose blocks={text.intro} large />
        </div>
        {text.status !== "ready" && (
          <p className="max-w-[70ch] border-l-4 border-gold pl-4 text-ink-soft">
            {text.status === "planned"
              ? "This lesson is planned, and not written yet."
              : "This is a draft. Not everything in it was compared with its sources yet."}
          </p>
        )}
      </div>

      {text.animation && <Player animation={text.animation} />}

      <div className="grid items-start gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="grid min-w-0 gap-12 text-[1.0625rem] leading-relaxed">
          {text.sections.map(({ title, blocks }) => (
            <section key={title} className="grid gap-4">
              <h2 className="font-title text-3xl">{title}</h2>
              <Prose blocks={blocks} />
            </section>
          ))}
          {text.practice.length > 0 && (
            <section className="grid gap-4 border-2 border-ink p-6">
              <h2 className="font-title text-3xl">Practice</h2>
              <Prose blocks={text.practice} />
              <Checkbox
                checked={lesson.practised_at !== null}
                disabled={practice.isPending}
                onChange={(event) => practice.mutate(event.target.checked)}
              >
                <span>
                  I did this
                  {lesson.practised_at && (
                    <span className="font-normal text-ink-soft">
                      , {readable(lesson.practised_at)}
                    </span>
                  )}
                </span>
              </Checkbox>
              {practice.isError && <Problem>{messageOf(practice.error)}</Problem>}
            </section>
          )}
          {text.questions.length > 0 && (
            <section className="grid gap-6">
              <h2 className="font-title text-3xl">Check yourself</h2>
              <Quiz lesson={lesson} />
            </section>
          )}
          <section className="grid gap-4">
            <h2 className="font-title text-3xl">Where to read more</h2>
            <ul className="grid gap-2">
              {text.sources.map(({ name, url }) => (
                <li key={url}>
                  <WebLink href={url}>{name}</WebLink>
                </li>
              ))}
            </ul>
          </section>
          {next && (
            <ButtonLink look="primary" to={`/learn/${next.key}`} className="justify-self-start">
              Next: {next.title}
            </ButtonLink>
          )}
        </div>
        <Aside lesson={lesson} />
      </div>
    </article>
  );
}

/** Where you are with the lesson, and what is yours in it. */
function Aside({ lesson }: { lesson: Lesson }) {
  const { text, progress, note, paths } = lesson;
  const matrix = useMatrix();
  const [writing, setWriting] = useState(false);
  return (
    <aside className="relative lg:sticky lg:top-8" aria-label="About this lesson">
      <div className="cloth grid gap-7 px-6 pt-6 pb-5">
        {text.goals.length > 0 && (
          <section className="grid gap-3">
            <h2 className="text-lg font-bold">You will be able to</h2>
            <Prose blocks={text.goals} />
          </section>
        )}
        <dl className="grid gap-4 border-t-2 border-line pt-5">
          <div>
            <dt className="text-ink-soft">You are here</dt>
            <dd className="text-lg font-bold">{STATES[progress.state]}</dd>
          </div>
          {progress.due && (
            <div>
              <dt className="text-ink-soft">Repeat it</dt>
              <dd className="text-lg font-bold">
                {progress.is_due ? "Now" : readableDay(progress.due)}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-ink-soft">Reading time</dt>
            <dd className="text-lg font-bold">{text.minutes} minutes</dd>
          </div>
        </dl>
        {text.attack.length > 0 && (
          <section className="grid gap-2 border-t-2 border-line pt-5">
            <h2 className="text-lg font-bold">ATT&CK techniques</h2>
            <ul className="grid gap-1.5">
              {text.attack.map((id) => (
                <li key={id}>
                  <WebLink href={mitreUrl(id)}>
                    {matrix.data ? fullName(matrix.data, id) : id}
                  </WebLink>{" "}
                  <span className="text-ink-soft">{id}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="grid gap-3 border-t-2 border-line pt-5">
          <h2 className="text-lg font-bold">Your notes</h2>
          {note.blocks.length > 0 && <Prose blocks={note.blocks} />}
          <Button className="justify-self-start" onClick={() => setWriting(true)}>
            {note.source ? "Change them" : "Write one"}
          </Button>
        </section>
        {paths.length > 0 && (
          <section className="grid gap-2 border-t-2 border-line pt-5">
            <h2 className="text-lg font-bold">Roles that need it</h2>
            <ul className="grid gap-1">
              {paths.map(({ key, title }) => (
                <li key={key}>
                  <Link
                    to={`/learn/paths/${key}`}
                    className="underline decoration-edge underline-offset-4 hover:text-gold"
                  >
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <Tumpal from="cloth" point="down" motif="eye" length={30} />
      {writing && <NoteDialog lesson={lesson} onClose={() => setWriting(false)} />}
    </aside>
  );
}

function NoteDialog({ lesson, onClose }: { lesson: Lesson; onClose: () => void }) {
  const [note, setNote] = useState(lesson.note.source);
  const save = useLessonNote(lesson.text.key);
  return (
    <FormDialog
      title="Your notes"
      changed={note !== lesson.note.source}
      submit="Save"
      busy={save.isPending}
      error={save.error}
      onSubmit={() => save.mutate(note, { onSuccess: onClose })}
      onClose={onClose}
    >
      <NoteField
        label={lesson.text.title}
        hint="Your own words stay in your head longer than anyone else's. You can use Markdown."
        rows={8}
        value={note}
        onChange={setNote}
      />
    </FormDialog>
  );
}
