import { useDeferredValue, useState } from "react";
import { Link } from "react-router";

import { messageOf } from "../../api/client";
import type { AreaSummary, LearnMap, PathSummary } from "../../api/types";
import { Flower } from "../../batik/flower";
import { ButtonLink } from "../../ui/button";
import { count } from "../../ui/count";
import { Disclosure } from "../../ui/disclosure";
import { Field, TextInput } from "../../ui/field";
import { TextLink } from "../../ui/link";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { SIDES } from "./labels";
import { LessonList } from "./lesson-list";
import { useLearnMap, useLessonSearch } from "./queries";

/** Everything there is to learn, by role and by area. */
export function LearnPage() {
  const map = useLearnMap();
  if (map.isError) {
    return <Problem>{messageOf(map.error)}</Problem>;
  }
  return map.isPending ? <Loading what="the lessons" /> : <Everything map={map.data} />;
}

function Everything({ map: { areas, paths, mine } }: { map: LearnMap }) {
  const lessons = areas.flatMap((area) => area.lessons);
  const due = lessons.filter((lesson) => lesson.progress.is_due).length;
  const learned = lessons.filter((lesson) => lesson.progress.state === "learned").length;

  return (
    <div className="grid gap-16">
      <PageHead
        name="Learn"
        title="Learn both sides"
        lead={`${lessons.length} lessons. Every attack is explained together with the traces it leaves and the way to stop it.${
          learned > 0 ? ` You know ${learned.toLocaleString("en")} of them.` : ""
        }`}
      >
        {due > 0 && (
          <ButtonLink look="primary" to="/learn/review">
            Repeat {count(due, "lesson")}
          </ButtonLink>
        )}
        {mine?.next && (
          <ButtonLink look={due > 0 ? "secondary" : "primary"} to={`/learn/${mine.next.key}`}>
            Go on with {mine.next.title}
          </ButtonLink>
        )}
      </PageHead>

      {mine ? (
        <section className="cloth grid items-center gap-x-10 gap-y-6 p-6 sm:grid-cols-[10rem_1fr] sm:p-8">
          <Petals path={mine.path} className="w-40" />
          <div className="grid justify-items-start gap-2">
            <h2 className="font-title text-3xl">{mine.path.title}</h2>
            <p className="text-lg text-ink-soft">{mine.path.about}</p>
            <p className="font-bold">{progressOf(mine.path)}</p>
            <TextLink to={`/learn/paths/${mine.path.key}`} className="mt-2">
              Open my path
            </TextLink>
          </div>
        </section>
      ) : null}

      <section className="grid gap-10">
        <div className="grid gap-2">
          <h2 className="font-title text-4xl">Choose a role</h2>
          <p className="max-w-[58ch] text-lg text-ink-soft">
            Each path starts with the same basics and ends with something you can show. Its flower
            has a petal for every lesson.
          </p>
        </div>
        {Object.entries(SIDES).map(([side, { title, about }]) => (
          <section key={side} className="grid gap-4">
            <h3 className="border-b-2 border-ink pb-2 text-xl font-bold">
              {title} <span className="font-normal text-ink-soft">{about}</span>
            </h3>
            <ul className="grid gap-x-8 gap-y-2 md:grid-cols-2">
              {paths
                .filter((path) => path.side === side)
                .map((path) => (
                  <PathRow key={path.key} path={path} />
                ))}
            </ul>
          </section>
        ))}
      </section>

      <Lessons areas={areas} />
    </div>
  );
}

function PathRow({ path }: { path: PathSummary }) {
  return (
    <li className="relative grid grid-cols-[4.5rem_1fr] items-center gap-4 py-3 pr-3 hover:bg-gold-soft">
      <Petals path={path} />
      <div className="grid min-w-0 gap-0.5">
        <Link
          to={`/learn/paths/${path.key}`}
          className="text-lg leading-snug font-bold after:absolute after:inset-0"
        >
          {path.title}
        </Link>
        <p className="text-ink-soft">{path.about}</p>
        <p className="text-sm font-bold">{progressOf(path)}</p>
      </div>
    </li>
  );
}

export function Petals({ path, className }: { path: PathSummary; className?: string }) {
  return (
    <Flower part="heart" petals={path.lessons} filled={path.learned} className={className ?? ""} />
  );
}

export function progressOf({ learned, lessons }: PathSummary): string {
  return learned === 0 ? count(lessons, "lesson") : `${learned} of ${lessons} lessons learned`;
}

/** Every lesson, by area. Searching looks into the lessons too. */
function Lessons({ areas }: { areas: AreaSummary[] }) {
  const [search, setSearch] = useState("");
  const wanted = useDeferredValue(search).trim();
  const found = useLessonSearch(wanted);
  return (
    <section className="grid gap-6">
      <h2 className="font-title text-4xl">All lessons</h2>
      <search className="max-w-xl">
        <Field label="Find a lesson">
          {(props) => (
            <TextInput
              {...props}
              type="search"
              placeholder="Kerberos, phishing, T1552"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          )}
        </Field>
      </search>
      {wanted.length > 1 && found.data ? (
        <div className="grid gap-4">
          <p role="status" className="text-ink-soft">
            {count(found.data.length, "lesson")}
          </p>
          {found.data.length > 0 ? (
            <LessonList lessons={found.data} />
          ) : (
            <p className="border-y-2 border-ink py-14 text-lg">No lesson matches.</p>
          )}
        </div>
      ) : (
        <ul className="border-t-2 border-ink">
          {areas.map((area) => (
            <li key={area.key} className="border-b border-line">
              <Disclosure
                title={area.title}
                aside={<span className="text-sm text-ink-soft">{learnedIn(area)}</span>}
              >
                <p className="max-w-[65ch] text-lg">
                  {area.about}{" "}
                  <TextLink to={`/learn/areas/${area.key}`}>
                    Cheat sheet, words and a real case
                  </TextLink>
                </p>
                <LessonList lessons={area.lessons} />
              </Disclosure>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function learnedIn({ lessons }: AreaSummary): string {
  const learned = lessons.filter((lesson) => lesson.progress.state === "learned").length;
  return learned === 0
    ? count(lessons.length, "lesson")
    : `${learned} of ${lessons.length} learned`;
}
