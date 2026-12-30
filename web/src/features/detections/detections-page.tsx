import { useState } from "react";
import { Link } from "react-router";

import { messageOf } from "../../api/client";
import type { Detection, DetectionStage } from "../../api/types";
import { Button, ButtonLink } from "../../ui/button";
import { EmptyState } from "../../ui/empty-state";
import { Loading, Problem } from "../../ui/notice";
import { PageHead } from "../../ui/page-head";
import { AttentionNote } from "../../ui/status-tag";
import { DetectionDialog } from "./detection-dialog";
import { useDetections } from "./queries";
import { STAGE_ORDER, STAGES, StageShoot } from "./stages";

/** From an idea to an alert that works, one column for each stage. */
export function DetectionsPage() {
  const detections = useDetections();
  const [planning, setPlanning] = useState(false);
  const nothingYet = detections.data?.length === 0;
  const plan = (
    <Button look="primary" onClick={() => setPlanning(true)}>
      Plan a detection
    </Button>
  );

  return (
    <div className="grid gap-12">
      <PageHead
        name="Detections"
        title="Detections"
        lead="Alerts you still want to build, and the ones that work. One is only live after a test showed that it notices something."
      >
        {!nothingYet && plan}
        <ButtonLink to="/detections/queries">Query library</ButtonLink>
      </PageHead>
      {detections.isError && <Problem>{messageOf(detections.error)}</Problem>}
      {detections.isPending && <Loading what="detections" />}
      {nothingYet && (
        <EmptyState title="Nothing planned yet" action={plan}>
          A test that nobody noticed is the best idea for a detection. You can also start one from
          the test itself.
        </EmptyState>
      )}
      {detections.data && !nothingYet && (
        <div className="grid items-start gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
          {STAGE_ORDER.map((stage) => (
            <Column
              key={stage}
              stage={stage}
              detections={detections.data.filter((detection) => detection.stage === stage)}
            />
          ))}
        </div>
      )}
      {planning && <DetectionDialog detection={null} onClose={() => setPlanning(false)} />}
    </div>
  );
}

function Column({ stage, detections }: { stage: DetectionStage; detections: Detection[] }) {
  const { label, about } = STAGES[stage];
  return (
    <section className="grid gap-4">
      <div className="flex items-end gap-3 border-b-2 border-ink pb-3">
        <StageShoot stage={stage} className="h-14 shrink-0" />
        <h2 className="font-title text-2xl">
          {label}
          <span className="ml-2 text-ink-soft tabular-nums">{detections.length}</span>
        </h2>
      </div>
      {detections.length === 0 && <p className="text-sm text-ink-soft">{about}</p>}
      <ul className="grid gap-3">
        {detections.map((detection) => (
          <li
            key={detection.id}
            className="relative grid gap-1.5 border-2 border-line p-4 hover:border-ink"
          >
            <Link
              to={`/detections/${detection.id}`}
              className="leading-snug font-bold wrap-anywhere after:absolute after:inset-0"
            >
              {detection.name}
            </Link>
            <p className="text-sm text-ink-soft">{detection.technique}</p>
            {detection.attention && <AttentionNote attention={detection.attention} />}
          </li>
        ))}
      </ul>
    </section>
  );
}
