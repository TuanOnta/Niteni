import { useState } from "react";

import { Button } from "../../ui/button";
import { FollowUpDialog } from "./follow-up-dialog";
import { FollowUpList } from "./follow-up-list";
import { useFollowUps } from "./queries";

/** The follow-ups about one finding, and a way to add another. */
export function FollowUpsAbout({ finding, person }: { finding: number; person: string }) {
  const followUps = useFollowUps();
  const [adding, setAdding] = useState(false);
  const about = followUps.data?.filter((one) => one.finding?.id === finding);
  return (
    <section className="grid gap-4">
      <h2 className="font-title text-3xl">Follow-ups</h2>
      {about && about.length > 0 ? (
        <FollowUpList followUps={about} />
      ) : (
        <p className="text-lg text-ink-soft">You wait for nobody.</p>
      )}
      <Button className="justify-self-start" onClick={() => setAdding(true)}>
        Follow up
      </Button>
      {adding && (
        <FollowUpDialog
          followUp={null}
          start={{ finding_id: finding, person }}
          onClose={() => setAdding(false)}
        />
      )}
    </section>
  );
}
