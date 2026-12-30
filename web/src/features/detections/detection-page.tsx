import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import { messageOf } from "../../api/client";
import type { Detection } from "../../api/types";
import { Button } from "../../ui/button";
import { Fact, Facts } from "../../ui/facts";
import { DeleteDialog } from "../../ui/form-dialog";
import { TextLink } from "../../ui/link";
import { readable } from "../../ui/moment";
import { Loading, Problem } from "../../ui/notice";
import { OutcomeTag } from "../../ui/outcome-tag";
import { PageHead } from "../../ui/page-head";
import { AttentionNote } from "../../ui/status-tag";
import { fullName } from "../attack/matrix";
import { useMatrix } from "../attack/queries";
import { TextSection } from "../text/text-section";
import { DetectionDialog } from "./detection-dialog";
import { useDeleteDetection, useDetection, useMoveDetection, useQueries } from "./queries";
import { QueryText } from "./query-text";
import { STAGE_ORDER, STAGES, StageShoot } from "./stages";

export function DetectionPage() {
  const detection = useDetection(Number(useParams().id));
  if (detection.isPending) {
    return <Loading what="this detection" />;
  }
  return detection.isError ? (
    <Problem>{messageOf(detection.error)}</Problem>
  ) : (
    <Details key={detection.data.id} detection={detection.data} />
  );
}

function Details({ detection }: { detection: Detection }) {
  const navigate = useNavigate();
  const matrix = useMatrix();
  const queries = useQueries();
  const remove = useDeleteDetection(detection.id);
  const [open, setOpen] = useState<"edit" | "delete" | null>(null);
  const { technique, newest_test, attention } = detection;
  const query = queries.data?.find(({ id }) => id === detection.query?.id);

  return (
    <div className="grid gap-14">
      <PageHead name="Detection" title={detection.name}>
        <Button onClick={() => setOpen("edit")}>Edit</Button>
        <Button look="quiet" onClick={() => setOpen("delete")}>
          Delete
        </Button>
      </PageHead>

      <div className="grid gap-8">
        <Stages detection={detection} />
        {attention && <AttentionNote attention={attention} />}
        <Facts>
          <Fact name="Technique">
            {matrix.data ? `${fullName(matrix.data, technique)} (${technique})` : technique}
          </Fact>
          <Fact name="Newest test">
            {newest_test ? (
              <span className="grid justify-items-start gap-2">
                <OutcomeTag outcome={newest_test.outcome} />
                <span className="text-base font-normal">
                  <TextLink to={`/assessments/${newest_test.assessment.id}`}>
                    {newest_test.assessment.name}
                  </TextLink>
                  , {readable(newest_test.at)}
                </span>
              </span>
            ) : (
              "Never tested"
            )}
          </Fact>
          <Fact name={`${STAGES[detection.stage].label} since`}>
            {readable(detection.stage_since)}
          </Fact>
          <Fact name="Query">{detection.query?.name ?? "None yet"}</Fact>
        </Facts>
      </div>

      <div className="grid gap-10">
        <TextSection title="What to look for" text={detection.look_for} />
        <TextSection title="Which logs it needs" text={detection.needs} />
        {query && (
          <section className="grid gap-4">
            <h2 className="font-title text-3xl">{query.name}</h2>
            <QueryText query={query} />
          </section>
        )}
      </div>

      {open === "edit" && <DetectionDialog detection={detection} onClose={() => setOpen(null)} />}
      {open === "delete" && (
        <DeleteDialog
          title="Delete this detection?"
          busy={remove.isPending}
          error={remove.error}
          onDelete={() => remove.mutate(undefined, { onSuccess: () => navigate("/detections") })}
          onClose={() => setOpen(null)}
        >
          Its query stays in the library.
        </DeleteDialog>
      )}
    </div>
  );
}

/** Where it is now. A press on another stage moves it there. */
function Stages({ detection }: { detection: Detection }) {
  const move = useMoveDetection(detection.id);
  const now = STAGE_ORDER.indexOf(detection.stage);
  return (
    <section className="grid gap-4" aria-label="Stage">
      <ol className="grid grid-cols-4">
        {STAGE_ORDER.map((stage, index) => {
          const isNow = stage === detection.stage;
          return (
            <li key={stage} className="grid">
              <button
                type="button"
                disabled={move.isPending}
                aria-current={isNow ? "step" : undefined}
                onClick={() => !isNow && move.mutate(stage)}
                className="group grid content-start justify-items-center text-center"
              >
                <StageShoot
                  // What is behind it has its leaves already. The rest is only planned.
                  stage={isNow ? stage : index < now ? "building" : "idea"}
                  className="h-24 transition-transform duration-200 ease-out group-hover:-translate-y-1"
                />
                <span
                  className={`w-full border-t-4 px-1 pt-2.5 ${
                    isNow
                      ? "border-gold font-extrabold underline decoration-2 underline-offset-4"
                      : "border-line text-ink-soft group-hover:text-ink"
                  }`}
                >
                  {STAGES[stage].label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {move.isError ? (
        <Problem>{messageOf(move.error)}</Problem>
      ) : (
        <p className="text-ink-soft">{STAGES[detection.stage].about}</p>
      )}
    </section>
  );
}
