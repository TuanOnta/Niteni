import type { ReactNode } from "react";
import { useParams } from "react-router";

import { messageOf } from "../../api/client";
import type { LessonSummary, RolePath, Tick, TickKind } from "../../api/types";
import { Button, ButtonLink } from "../../ui/button";
import { Checkbox } from "../../ui/field";
import { TextLink } from "../../ui/link";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { Petals, progressOf } from "./learn-page";
import { LessonList } from "./lesson-list";
import { useFollow, usePath, useTick } from "./queries";

export function PathPage() {
  const { key = "" } = useParams();
  const path = usePath(key);
  if (path.isPending) {
    return <Loading what="this path" />;
  }
  return path.isError ? (
    <Problem>{messageOf(path.error)}</Problem>
  ) : (
    <Details key={key} path={path.data} />
  );
}

function Details({ path }: { path: RolePath }) {
  const { summary, is_mine, basics, core, advanced, next, skills, project, portfolio } = path;
  const follow = useFollow(summary.key);
  return (
    <div className="grid gap-14">
      <div className="grid items-center gap-x-12 gap-y-8 md:grid-cols-[1fr_auto]">
        <div className="grid gap-5">
          <p>
            <TextLink to="/learn">Learn</TextLink>
          </p>
          <PageHead name={summary.title} title={summary.title} lead={summary.about}>
            {next && (
              <ButtonLink look="primary" to={`/learn/${next.key}`}>
                {summary.learned === 0 ? "Start" : "Go on"} with {next.title}
              </ButtonLink>
            )}
            <Button busy={follow.isPending} onClick={() => follow.mutate(!is_mine)}>
              {is_mine ? "Stop following" : "Follow this path"}
            </Button>
          </PageHead>
          {follow.isError && <Problem>{messageOf(follow.error)}</Problem>}
          <p className="text-lg font-bold">{progressOf(summary)}</p>
        </div>
        <Petals path={summary} className="hidden w-64 md:block xl:w-72" />
      </div>

      <Stage title="Shared basics" about="What every role needs first." lessons={basics} />
      <Stage title="Core" about="What you need from the first day." lessons={core} />
      {advanced.length > 0 && (
        <Stage title="Advanced" about="What makes you good at it." lessons={advanced} />
      )}

      <Ticks
        title="Can you do this?"
        about="Tick what you could do tomorrow, without looking it up. The rest shows what to learn next."
        path={summary.key}
        kind="skill"
        ticks={skills}
      />
      <Ticks
        title="Final project"
        about="Use your own lab, and only invented data."
        path={summary.key}
        kind="project"
        ticks={[project]}
      />
      <Ticks
        title="Something to show"
        about="For an interview, or for your own team."
        path={summary.key}
        kind="portfolio"
        ticks={[portfolio]}
      />
    </div>
  );
}

function Part({ title, about, children }: { title: string; about: string; children: ReactNode }) {
  return (
    <section className="grid gap-5">
      <div className="grid gap-1">
        <h2 className="font-title text-4xl">{title}</h2>
        <p className="max-w-[62ch] text-lg text-ink-soft">{about}</p>
      </div>
      {children}
    </section>
  );
}

function Stage({
  title,
  about,
  lessons,
}: {
  title: string;
  about: string;
  lessons: LessonSummary[];
}) {
  return (
    <Part title={title} about={about}>
      <LessonList lessons={lessons} />
    </Part>
  );
}

function Ticks({
  title,
  about,
  path,
  kind,
  ticks,
}: {
  title: string;
  about: string;
  path: string;
  kind: TickKind;
  ticks: Tick[];
}) {
  const tick = useTick(path);
  return (
    <Part title={title} about={about}>
      <ul className="grid max-w-3xl gap-1">
        {ticks.map(({ text, done }) => (
          <li key={text}>
            <Checkbox
              checked={done}
              disabled={tick.isPending}
              onChange={(event) => tick.mutate({ kind, text, done: event.target.checked })}
            >
              <span className="font-normal">{text}</span>
            </Checkbox>
          </li>
        ))}
      </ul>
      {tick.isError && <Problem>{messageOf(tick.error)}</Problem>}
    </Part>
  );
}
