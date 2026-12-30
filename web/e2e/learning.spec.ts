import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { Page } from "@playwright/test";

import { approvedAssessment, expect, logTest, setUp, test } from "./niteni";

const LESSON = "threat-modelling";
const file = readFileSync(join(import.meta.dirname, `../../content/lessons/${LESSON}.md`), "utf8");
const answers = (mark: string) =>
  file.split("\n").flatMap((line) => (line.startsWith(mark) ? [line.slice(mark.length)] : []));

/** Answers the questions one after the other, like someone who knows the texts. */
async function answer(page: Page, texts: string[]) {
  for (const text of texts) {
    await page.getByRole("button", { name: text, exact: true }).click();
  }
}

test("a lesson is read, answered wrongly, and then learned", async ({ page }) => {
  await setUp(page);
  await page.goto(`/learn/${LESSON}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Threat modelling");
  await expect(page.getByText("This is a draft.")).toBeVisible();

  const right = answers("- [x] ");
  const [wrong] = answers("- [ ] ");
  await answer(page, [wrong ?? "", ...right.slice(1)]);
  await expect(page.getByText("2 of 3")).toBeVisible();
  await page.getByRole("button", { name: "Try again" }).click();
  await answer(page, right);
  await expect(page.getByText("3 of 3")).toBeVisible();
  await expect(page.getByText("You know this.")).toBeVisible();

  const practised = page.getByLabel(/I did this/);
  await practised.click();
  await expect(practised).toBeChecked();
  await page.reload();
  await expect(practised).toBeChecked();
});

test("an animation is walked through with the keyboard", async ({ page }) => {
  await setUp(page);
  await page.goto(`/learn/${LESSON}`);
  const player = page.getByRole("group", { name: "Four questions about a new feature" });
  await expect(player).toContainText("What are we building?");
  await player.getByRole("button", { name: "Next" }).click();
  await expect(player).toContainText("What can go wrong?");
});

test("a role path is followed, and its skills are ticked", async ({ page }) => {
  await setUp(page);
  await page.goto("/learn/paths/soc-analyst");
  await page.getByRole("button", { name: "Follow this path" }).click();
  await expect(page.getByRole("button", { name: "Stop following" })).toBeVisible();
  const skill = page.getByLabel("Know when to wake someone up");
  await skill.click();
  await expect(skill).toBeChecked();
  await page.reload();
  await expect(skill).toBeChecked();
});

test("a lesson is found by its technique", async ({ page }) => {
  await setUp(page);
  await page.goto("/learn");
  await page.getByLabel("Find a lesson").fill("T1505.003");
  await expect(page.getByRole("link", { name: /File upload/ })).toBeVisible();
});

test("a missed test suggests its lessons in the log, in the matrix and at the end", async ({
  page,
}) => {
  await setUp(page);
  await approvedAssessment(page, "Passwords in deployment files");
  await logTest(page, {
    activity: "Searched deployment files for a planted test password.",
    technique: "T1552.001",
    asset: "build01.example.test",
    outcome: "Not checked",
  });
  const suggested = page.getByRole("link", { name: "Secrets management" });
  const lastStage = page.getByRole("button", { name: /^Learn\b/ });

  // Nobody knows yet whether it was missed, and that must not look like good news.
  await lastStage.click();
  await expect(page.getByText("1 test is not checked yet. If blue missed one")).toBeVisible();
  await expect(suggested).toHaveCount(0);

  await page.getByRole("button", { name: "Say what blue saw" }).click();
  await page.getByRole("radio", { name: "Missed" }).check();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("article").filter({ has: suggested })).toContainText("Missed");

  await page.getByRole("button", { name: /Credentials In Files.*Missed, 1 test/ }).click();
  const technique = page.getByRole("dialog", { name: "Unsecured Credentials" });
  await expect(technique.getByRole("link", { name: "Secrets management" })).toBeVisible();
  await technique.getByRole("button", { name: "Close" }).click();

  const atTheEnd = page.getByRole("region", { name: "Stages" });
  await expect(atTheEnd).toContainText(
    "Nobody noticed Unsecured Credentials: Credentials In Files (T1552.001)",
  );
  await atTheEnd.getByRole("link", { name: "Secrets management" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Secrets management");
});

test("a technique without a lesson says so, and a noticed test suggests nothing", async ({
  page,
}) => {
  await setUp(page);
  await approvedAssessment(page, "Reading the clock");
  const clock = { technique: "T1124", asset: "build01.example.test" };
  await logTest(page, { ...clock, activity: "Read the time.", outcome: "Detected" });
  await page.getByRole("button", { name: /^Learn\b/ }).click();
  await expect(page.getByText("Blue prevented or detected every test")).toBeVisible();

  await logTest(page, { ...clock, activity: "Read it again.", outcome: "Logged only" });
  await expect(page.getByText("No lesson explains this yet. MITRE does:")).toBeVisible();
  await expect(page.getByRole("link", { name: /System Time Discovery/ })).toBeVisible();
});
