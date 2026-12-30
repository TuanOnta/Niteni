import { messageOf } from "../../api/client";
import type { StageStatus } from "../../api/types";
import { Checkbox } from "../../ui/field";
import { Problem } from "../../ui/notice";
import { useSetCheck } from "./queries";

/** What has to be done in one stage. Says why, when something can't be ticked yet. */
export function Checklist({ assessmentId, stage }: { assessmentId: number; stage: StageStatus }) {
  const set = useSetCheck(assessmentId);
  const reasons = new Set(stage.checks.map((check) => check.blocked));
  // A stage that hasn't begun has the same reason everywhere, so it is said once.
  const [shared] = reasons.size === 1 ? reasons : [];

  return (
    <div className="grid content-start gap-4">
      <h2 className="font-title text-4xl">{stage.name}</h2>
      {shared && <p className="text-lg text-ink-soft">{shared}</p>}
      <ul className="grid gap-1">
        {stage.checks.map(({ key, text, done, blocked }) => (
          <li key={key}>
            <Checkbox
              // Shows the tick at once, and takes it back if the server refuses.
              checked={set.isPending && set.variables.key === key ? set.variables.done : done}
              disabled={set.isPending || (blocked !== null && !done)}
              onChange={(event) => set.mutate({ key, done: event.target.checked })}
            >
              <span className="grid">
                {text}
                {blocked && !shared && (
                  <span className="text-sm font-normal text-ink-soft">{blocked}</span>
                )}
              </span>
            </Checkbox>
          </li>
        ))}
      </ul>
      {set.isError && <Problem>{messageOf(set.error)}</Problem>}
    </div>
  );
}
