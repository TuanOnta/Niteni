import { useState } from "react";
import { useSearchParams } from "react-router";

import { messageOf } from "../../api/client";
import { Button } from "../../ui/button";
import { CopyButton } from "../../ui/copy-button";
import { addDays, readableDay, toDay, weekday } from "../../ui/moment";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { useWeek } from "./queries";
import { WorkDialog } from "./work-dialog";
import { WorkList } from "./work-list";

/** One week of work, ready to be copied into a weekly report. */
export function WorkLogPage() {
  const [params, setParams] = useSearchParams();
  const [adding, setAdding] = useState(false);
  const today = toDay(new Date());
  const day = params.get("day") ?? today;
  const week = useWeek(day);
  const go = (days: number) => setParams({ day: addDays(day, days) }, { replace: true });
  const isThisWeek = week.data && week.data.first <= today && today <= week.data.last;

  return (
    <div className="grid gap-12">
      <PageHead
        name="Work log"
        title="Work log"
        lead="Tests, findings, retests and scans log themselves. Add what you did somewhere else."
      >
        <Button look="primary" onClick={() => setAdding(true)}>
          Add an entry
        </Button>
        {week.data && <CopyButton text={week.data.text}>Copy this week as text</CopyButton>}
      </PageHead>

      <section className="grid gap-8">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b-2 border-ink pb-4">
          <h2 className="font-title text-3xl" aria-live="polite">
            {week.data
              ? `${readableDay(week.data.first)} to ${readableDay(week.data.last)}`
              : "One week"}
          </h2>
          <div className="flex gap-3">
            <Button onClick={() => go(-7)}>Week before</Button>
            {!isThisWeek && <Button onClick={() => go(7)}>Week after</Button>}
          </div>
        </div>
        {week.isError && <Problem>{messageOf(week.error)}</Problem>}
        {week.isPending && <Loading what="the week" />}
        {week.data?.days.length === 0 && (
          <p className="text-lg text-ink-soft">Nothing was logged in this week.</p>
        )}
        {week.data?.days.map(({ day, work }) => (
          <section
            key={day}
            className="grid gap-x-8 gap-y-4 border-b border-line pb-8 md:grid-cols-[11rem_1fr]"
          >
            <h3 className="text-lg leading-snug font-bold">
              {weekday(day)}
              <span className="block text-base font-normal text-ink-soft">{readableDay(day)}</span>
            </h3>
            <WorkList work={work} />
          </section>
        ))}
      </section>
      {adding && <WorkDialog work={null} onClose={() => setAdding(false)} />}
    </div>
  );
}
