import type { ReactNode } from "react";

import type { Outcome } from "../api/types";
import { Tumpal } from "../batik/tumpal";
import { OutcomeTag } from "./outcome-tag";

/**
 * One test, seen from both sides. Batik is made on a dark or on a light ground,
 * and so is this: what red did is on dark cloth, what blue saw is on light cloth.
 */
export function TestCard({
  activity,
  details,
  outcome,
  seen,
  action,
}: {
  activity: string;
  /** Short facts below the activity: technique, asset, time. */
  details: ReactNode;
  outcome: Outcome;
  seen: string;
  action?: ReactNode;
}) {
  return (
    <article className="grid border-2 border-ink md:grid-cols-2">
      <div className="cloth relative grid content-start gap-2.5 p-6 md:pr-8">
        <h3 className="font-bold text-gold">Red did</h3>
        <p className="text-xl leading-snug font-bold whitespace-pre-line wrap-anywhere">
          {activity}
        </p>
        <div className="text-ink-soft wrap-anywhere">{details}</div>
        <Tumpal
          from="cloth"
          point="right"
          motif="eye"
          length={34}
          className="absolute top-0 left-full hidden md:block"
        />
        <Tumpal
          from="cloth"
          point="down"
          motif="eye"
          length={30}
          className="absolute top-full md:hidden"
        />
      </div>
      <div className="grid content-between justify-items-start gap-5 p-6 pt-12 md:pt-6 md:pl-14">
        <div className="grid justify-items-start gap-2.5">
          <h3 className="font-bold text-soga">Blue saw</h3>
          <OutcomeTag outcome={outcome} />
          <p className="text-lg leading-snug whitespace-pre-line wrap-anywhere">
            {seen || (outcome === "unchecked" && "Blue hasn't looked for this yet.")}
          </p>
        </div>
        {action}
      </div>
    </article>
  );
}
