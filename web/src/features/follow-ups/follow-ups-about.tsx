import { useState } from "react";

import type { FollowUpInput } from "../../api/types";
import { Button } from "../../ui/button";
import { FollowUpDialog } from "./follow-up-dialog";
import { FollowUpList } from "./follow-up-list";
import { useFollowUps } from "./queries";

/** The follow-ups about one finding or one CVE, and a way to add another. */
export function FollowUpsAbout({ start }: { start: Partial<FollowUpInput> }) {
  const followUps = useFollowUps();
  const [adding, setAdding] = useState(false);
  const about = followUps.data?.filter(
    (one) =>
      (start.finding_id != null && one.finding?.id === start.finding_id) ||
      (start.cve_id != null && one.cve?.id === start.cve_id),
  );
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
      {adding && <FollowUpDialog followUp={null} start={start} onClose={() => setAdding(false)} />}
    </section>
  );
}
