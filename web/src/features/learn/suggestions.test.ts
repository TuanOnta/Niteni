import { expect, test } from "vitest";

import type { LessonSummary, Test } from "../../api/types";
import { suggest, unnoticed } from "./suggestions";

const lesson = (key: string): LessonSummary => ({
  key,
  title: key,
  status: "draft",
  attack: [],
  minutes: 4,
  progress: { state: "new", due: null, is_due: false },
});

const logged = (technique: string, isUnnoticed: boolean): Test => ({
  id: 1,
  assessment_id: 1,
  technique,
  tactic: "TA0006",
  asset_id: 1,
  asset: "build01.example.test",
  activity: "Tried it.",
  outcome: isUnnoticed ? "missed" : "detected",
  unnoticed: isUnnoticed,
  seen: "",
  at: "2026-12-29T08:15:00Z",
  findings: [],
  evidence: [],
});

test("only techniques that nobody noticed are asked for, and each one once", () => {
  const tests = [
    logged("T1552.001", true),
    logged("T1110", false),
    logged("T1078", true),
    logged("T1552.001", true),
  ];
  expect(unnoticed(tests)).toEqual(["T1552.001", "T1078"]);
  expect(unnoticed([])).toEqual([]);
});

test("the best lesson for every technique comes before the second best for any", () => {
  const found = suggest(
    ["T1190", "T1110"],
    [[lesson("injection"), lesson("file-upload")], [lesson("password-attacks")]],
  );
  expect(found.map(({ lesson }) => lesson.key)).toEqual([
    "injection",
    "password-attacks",
    "file-upload",
  ]);
});

test("a lesson that explains two techniques is suggested once, with both reasons", () => {
  const secrets = lesson("secrets-management");
  const found = suggest(["T1552.001", "T1555"], [[secrets], [lesson("key-management"), secrets]]);
  expect(found).toEqual([
    { lesson: secrets, because: ["T1552.001", "T1555"] },
    { lesson: lesson("key-management"), because: ["T1555"] },
  ]);
});

test("a technique without a lesson, or without an answer yet, suggests nothing", () => {
  expect(suggest(["T1083", "T1005"], [[]])).toEqual([]);
});
