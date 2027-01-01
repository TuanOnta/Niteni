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

/** The film of the lesson, and how far it is. */
function filmOn(page: Page) {
  const player = page.getByRole("group", { name: "Four questions about a new feature" });
  const bar = player.getByRole("slider", { name: "Go to another moment" });
  return { player, seconds: async () => Number(await bar.inputValue()) };
}

test("a film plays, stops, and goes wherever someone wants", async ({ page }) => {
  await setUp(page);
  await page.goto(`/learn/${LESSON}`);
  const { player, seconds } = filmOn(page);
  expect(await seconds()).toBe(0);
  await player.getByRole("button", { name: "Watch", exact: true }).click();
  await expect.poll(seconds).toBeGreaterThan(0.5);

  const scene = player.getByRole("button", { name: "What can go wrong?" });
  await scene.click();
  await expect(scene).toHaveAttribute("aria-current", "step");
  await player.getByRole("button", { name: "Pause" }).click();
  const stopped = await seconds();
  await page.keyboard.press("ArrowRight");
  expect(await seconds()).toBeCloseTo(stopped + 5);
  await page.keyboard.press("k");
  await expect.poll(seconds).toBeGreaterThan(stopped + 5.5);

  await page.getByText("Read the film").click();
  const written = page.getByRole("listitem").getByText("Now everyone is allowed to be mean.");
  await expect(written).toBeVisible();
});

test("a film goes on where the browser can't play its voice", async ({ page }) => {
  await page.addInitScript(() => Reflect.deleteProperty(window, "AudioContext"));
  await setUp(page);
  await page.goto(`/learn/${LESSON}`);
  const { player, seconds } = filmOn(page);
  await player.getByRole("button", { name: "Watch", exact: true }).click();
  await expect(page.getByText("This browser can't play the voice.")).toBeVisible();
  await expect.poll(seconds).toBeGreaterThan(1);
});

test("in a narrow window, the words of a film stand under its picture", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await setUp(page);
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(`/learn/${LESSON}`);
  const { player } = filmOn(page);
  await player.getByRole("button", { name: "What can go wrong?" }).click();
  const words = player.getByRole("paragraph");
  await expect(words.filter({ hasText: "The attacker: What can go wrong?" })).toBeVisible();
  const narrator = words.filter({ hasText: "Now everyone is allowed to be mean." });
  await expect(narrator).toContainText("I'd send a program.");
});

test("a film speaks, and stays silent for those who want that", async ({ page }) => {
  const voices: number[] = [];
  page.on("response", (response) => {
    if (response.url().endsWith("/voice")) {
      voices.push(response.status());
    }
  });
  await setUp(page);
  await page.goto(`/learn/${LESSON}`);
  const { player, seconds } = filmOn(page);
  await player.getByRole("button", { name: "Watch", exact: true }).click();
  await expect.poll(() => voices).toEqual([200]);
  await expect(page.getByText("This browser can't play the voice.")).toBeHidden();
  await player.getByRole("button", { name: "Turn the voice off" }).click();

  await page.reload();
  await expect(player.getByRole("button", { name: "Turn the voice on" })).toBeVisible();
  await player.getByRole("button", { name: "Watch", exact: true }).click();
  await expect.poll(seconds).toBeGreaterThan(1);
  expect(voices).toEqual([200]);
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
