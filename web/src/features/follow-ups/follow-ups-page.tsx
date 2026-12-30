import { useState } from "react";

import { messageOf } from "../../api/client";
import { Button } from "../../ui/button";
import { EmptyState } from "../../ui/empty-state";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { FollowUpDialog } from "./follow-up-dialog";
import { FollowUpList } from "./follow-up-list";
import { useFollowUps } from "./queries";

export function FollowUpsPage() {
  const followUps = useFollowUps();
  const [adding, setAdding] = useState(false);
  const open = followUps.data?.filter((one) => one.done_at === null) ?? [];
  const done = followUps.data?.filter((one) => one.done_at !== null) ?? [];
  const nothingYet = followUps.data?.length === 0;
  const add = (
    <Button look="primary" onClick={() => setAdding(true)}>
      Follow up on something
    </Button>
  );

  return (
    <div className="grid gap-12">
      <PageHead
        name="Follow-ups"
        title="Follow-ups"
        lead="What you wait for from someone else. Each one shows up on Today when it's time to ask again."
      >
        {!nothingYet && add}
      </PageHead>
      {followUps.isError && <Problem>{messageOf(followUps.error)}</Problem>}
      {followUps.isPending && <Loading what="follow-ups" />}
      {nothingYet && (
        <EmptyState title="You wait for nobody" action={add}>
          Did someone promise to change a password or to send you a log? Write it down here, so you
          don't have to remember it.
        </EmptyState>
      )}
      {followUps.data && !nothingYet && (
        <section className="grid gap-5">
          <h2 className="font-title text-4xl">Waiting</h2>
          {open.length > 0 ? (
            <FollowUpList followUps={open} />
          ) : (
            <p className="text-lg text-ink-soft">You wait for nobody.</p>
          )}
        </section>
      )}
      {done.length > 0 && (
        <section className="grid gap-5">
          <h2 className="font-title text-4xl">Done</h2>
          <FollowUpList followUps={done} />
        </section>
      )}
      {adding && <FollowUpDialog followUp={null} onClose={() => setAdding(false)} />}
    </div>
  );
}
