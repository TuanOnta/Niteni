import { type ReactNode, useState } from "react";
import { Link } from "react-router";

import { messageOf } from "../../api/client";
import type { Today, Todo, TodoKind } from "../../api/types";
import { Flower } from "../../batik/flower";
import { Button, ButtonLink } from "../../ui/button";
import { count } from "../../ui/count";
import { longDay } from "../../ui/moment";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { AttentionNote } from "../../ui/status-tag";
import { AssessmentDialog } from "../assessments/assessment-dialog";
import { AssessmentList } from "../assessments/assessment-list";
import { useDownloadBackup } from "../vault/queries";
import { useToday } from "../work-log/queries";
import { QuickEntry } from "../work-log/quick-entry";
import { WorkList } from "../work-log/work-list";

/** The rows shown at first. The rest is one click away. */
const SHOWN = 8;

/** What needs you, before anything else. */
export function TodayPage() {
  const today = useToday();
  const [starting, setStarting] = useState(false);
  if (today.isError) {
    return <Problem>{messageOf(today.error)}</Problem>;
  }
  if (today.isPending) {
    return <Loading what="today" />;
  }

  const start = (
    <Button look="primary" onClick={() => setStarting(true)}>
      Start an assessment
    </Button>
  );
  return (
    <>
      {today.data.is_empty ? <Begin>{start}</Begin> : <Day today={today.data}>{start}</Day>}
      {starting && <AssessmentDialog assessment={null} onClose={() => setStarting(false)} />}
    </>
  );
}

/** The first visit. The flower is only outlined, because nothing is done yet. */
function Begin({ children }: { children: ReactNode }) {
  return (
    <div className="grid items-center gap-x-12 gap-y-10 xl:grid-cols-[1fr_30rem]">
      <PageHead
        name="Today"
        title="What do you want to find out?"
        lead="An assessment is one question, tested from both sides: what red did, and what blue saw. The flower gets a petal for every stage you finish."
      >
        {children}
        <ButtonLink to="/learn">Learn something first</ButtonLink>
      </PageHead>
      <Flower part="heart" filled={0} className="w-72 justify-self-center xl:w-full" />
    </div>
  );
}

function Day({ today, children }: { today: Today; children: ReactNode }) {
  const { todos, running, work, day } = today;
  return (
    <div className="grid gap-14">
      <PageHead name="Today" title={headline(todos)} lead={longDay(day)}>
        {children}
        <ButtonLink to="/follow-ups">Follow-ups</ButtonLink>
        <ButtonLink to="/work-log">Work log</ButtonLink>
      </PageHead>
      <div className="grid items-start gap-x-14 gap-y-14 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid gap-14">
          {todos.length > 0 && <Todos todos={todos} />}
          {running.length > 0 && (
            <section className="grid gap-5">
              <h2 className="font-title text-4xl">Running</h2>
              <AssessmentList assessments={running} />
            </section>
          )}
        </div>
        <section className="grid gap-6 border-t-2 border-ink pt-5">
          <h2 className="font-title text-3xl">Done today</h2>
          <QuickEntry />
          {work.length > 0 ? (
            <WorkList work={work.slice(-SHOWN)} />
          ) : (
            <p className="text-ink-soft">Tests, findings and scans show up here by themselves.</p>
          )}
          {work.length > SHOWN && (
            <ButtonLink to="/work-log" look="quiet" className="justify-self-start">
              See all {work.length.toLocaleString("en")}
            </ButtonLink>
          )}
        </section>
      </div>
    </div>
  );
}

/** What can't wait, in one short sentence. */
export function headline(todos: Pick<Todo, "attention">[]): string {
  const urgent = todos.filter((todo) => todo.attention.urgent).length;
  if (urgent > 0) {
    return `${count(urgent, "thing")} can't wait`;
  }
  return todos.length > 0 ? "Nothing is urgent" : "Nothing needs you";
}

/** What each kind is called, and the page to open. */
const KINDS: Record<TodoKind, { label: string; to: (id: number | null) => string }> = {
  follow_up: { label: "Follow-up", to: () => "/follow-ups" },
  finding: { label: "Finding", to: (id) => `/findings/${id}` },
  cve: { label: "CVE", to: (id) => `/cves/${id}` },
  assessment: { label: "Assessment", to: (id) => `/assessments/${id}` },
  detection: { label: "Detection", to: (id) => `/detections/${id}` },
  lessons: { label: "Learning", to: () => "/learn/review" },
  assets: { label: "Assets", to: () => "/assets?needs-owner" },
  backup: { label: "Backup", to: () => "/" },
};

function Todos({ todos }: { todos: Todo[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? todos : todos.slice(0, SHOWN);
  return (
    <section className="grid justify-items-start gap-5">
      <h2 className="font-title text-4xl">What needs you</h2>
      <ul className="w-full border-t-2 border-ink">
        {shown.map((todo) => (
          <Row key={`${todo.kind} ${todo.id}`} todo={todo} />
        ))}
      </ul>
      {todos.length > shown.length && (
        <Button look="quiet" onClick={() => setAll(true)}>
          Show all {todos.length.toLocaleString("en")}
        </Button>
      )}
    </section>
  );
}

function Row({ todo: { kind, id, title, attention } }: { todo: Todo }) {
  const backup = useDownloadBackup();
  const { label, to } = KINDS[kind];
  const look =
    "text-lg leading-snug font-bold wrap-anywhere text-left after:absolute after:inset-0";
  return (
    <li className="relative grid gap-x-6 gap-y-1 border-b border-line py-4 hover:bg-gold-soft sm:grid-cols-[7rem_1fr] sm:pr-4">
      <span className="text-ink-soft sm:pt-0.5">{label}</span>
      <div className="grid min-w-0 justify-items-start gap-1">
        {kind === "backup" ? (
          <button type="button" className={look} onClick={() => backup.mutate()}>
            {title}
          </button>
        ) : (
          <Link to={to(id)} className={look}>
            {title}
          </Link>
        )}
        <AttentionNote attention={attention} />
        {backup.error && <Problem>{messageOf(backup.error)}</Problem>}
      </div>
    </li>
  );
}
