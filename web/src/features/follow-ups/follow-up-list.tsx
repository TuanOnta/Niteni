import { useState } from "react";

import type { FollowUp } from "../../api/types";
import { Button } from "../../ui/button";
import { count } from "../../ui/count";
import { TextLink } from "../../ui/link";
import { readable, readableDay } from "../../ui/moment";
import { AttentionNote } from "../../ui/status-tag";
import { AskDialog } from "./ask-dialog";
import { FollowUpDialog } from "./follow-up-dialog";

type Open = { what: "edit" | "ask" | "done"; followUp: FollowUp } | null;

/** One row for each follow-up, with what to do about it. */
export function FollowUpList({ followUps }: { followUps: FollowUp[] }) {
  const [open, setOpen] = useState<Open>(null);
  return (
    <>
      <ul className="border-t-2 border-ink">
        {followUps.map((followUp) => (
          <Row key={followUp.id} followUp={followUp} onOpen={setOpen} />
        ))}
      </ul>
      {open?.what === "edit" && (
        <FollowUpDialog followUp={open.followUp} onClose={() => setOpen(null)} />
      )}
      {(open?.what === "ask" || open?.what === "done") && (
        <AskDialog
          followUp={open.followUp}
          done={open.what === "done"}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
}

function Row({ followUp, onOpen }: { followUp: FollowUp; onOpen: (open: Open) => void }) {
  const { what, person, due, note, finding, cve, history, done_at, attention } = followUp;
  // The last entry of one that is done isn't another time that someone was asked.
  const asked = history.filter((ask) => ask.due !== null);
  const last = history.at(-1);
  return (
    <li className="grid items-start gap-x-8 gap-y-3 border-b border-line py-5 md:grid-cols-[1fr_auto]">
      <div className="grid min-w-0 gap-1.5">
        <h3 className="text-xl leading-snug font-bold wrap-anywhere">{what}</h3>
        <p className="wrap-anywhere">
          From <strong>{person}</strong>
          {done_at ? (
            <>, done {readable(done_at)}</>
          ) : (
            <>
              , ask again on {readableDay(due)}
              {asked.length > 0 && ` (asked again ${count(asked.length, "time")})`}
            </>
          )}
        </p>
        {attention && <AttentionNote attention={attention} />}
        {note && <p className="max-w-[70ch] whitespace-pre-line wrap-anywhere">{note}</p>}
        {last?.note && (
          <p className="max-w-[70ch] whitespace-pre-line text-ink-soft wrap-anywhere">
            {readable(last.at)}: {last.note}
          </p>
        )}
        {(finding || cve) && (
          <p className="wrap-anywhere">
            About {finding && <TextLink to={`/findings/${finding.id}`}>{finding.name}</TextLink>}
            {finding && cve && " and "}
            {cve && <TextLink to={`/cves/${cve.id}`}>{cve.name}</TextLink>}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        {done_at ? (
          <Button look="quiet" onClick={() => onOpen({ what: "ask", followUp })}>
            Open it again<span className="sr-only"> ({what})</span>
          </Button>
        ) : (
          <>
            <Button onClick={() => onOpen({ what: "ask", followUp })}>
              I asked again<span className="sr-only"> ({what})</span>
            </Button>
            <Button onClick={() => onOpen({ what: "done", followUp })}>
              It's done<span className="sr-only"> ({what})</span>
            </Button>
          </>
        )}
        <Button look="quiet" onClick={() => onOpen({ what: "edit", followUp })}>
          Edit<span className="sr-only"> ({what})</span>
        </Button>
      </div>
    </li>
  );
}
