import type { LearnState, Side } from "../../api/types";

/** The sides, in the order in which their role paths are shown. */
export const SIDES: Record<Exclude<Side, "shared">, { title: string; about: string }> = {
  blue: { title: "Blue", about: "See attacks, understand them and stop them." },
  red: { title: "Red", about: "Attack with permission, and show what to fix." },
  both: { title: "Both sides", about: "Bring red and blue together." },
  build: { title: "Build", about: "Make systems that hold." },
  govern: { title: "Govern", about: "Decide, lead and check." },
};

export const STATES: Record<LearnState, string> = {
  new: "Not started",
  started: "Started",
  learned: "Learned",
};
