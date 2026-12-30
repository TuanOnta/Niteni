import type { DetectionStage } from "../../api/types";
import { SHOOT, Shoot } from "../../batik/shoot";

export const STAGES: Record<DetectionStage, { label: string; about: string }> = {
  idea: { label: "Idea", about: "Nobody works on it yet." },
  building: { label: "Building", about: "Someone writes the query." },
  testing: { label: "Testing", about: "It runs. Nobody knows yet whether it works." },
  live: { label: "Live", about: "A test showed that it works." },
};

export const STAGE_ORDER = [
  "idea",
  "building",
  "testing",
  "live",
] as const satisfies DetectionStage[];

/** A shoot that gets its dye step by step: outline, first dye, gold, done. */
export function StageShoot({ stage, className }: { stage: DetectionStage; className?: string }) {
  return (
    <svg viewBox="-32 -104 64 104" className={className} aria-hidden="true">
      {stage === "idea" && (
        <path d={SHOOT} className="fill-page stroke-edge" strokeWidth="2" strokeDasharray="6 5" />
      )}
      {stage === "building" && (
        <>
          <path d={SHOOT} className="fill-page stroke-edge" strokeWidth="2" />
          <Shoot shape="fill-none" leaves="fill-edge" />
        </>
      )}
      {stage === "testing" && <Shoot shape="fill-gold" leaves="fill-on-gold" />}
      {stage === "live" && <Shoot shape="fill-done" leaves="fill-on-done" />}
    </svg>
  );
}
