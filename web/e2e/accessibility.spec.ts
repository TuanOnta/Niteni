import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { approvedAssessment, expect, logTest, setUp, test } from "./niteni";

/** Checks what a program can check. Reading order and wording still need a person. */
async function check(page: Page, what: string) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const found = violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.target)}`);
  expect(found, what).toEqual([]);
}

/** Every page that opens without a record of its own. */
const PAGES = [
  "/",
  "/work-log",
  "/follow-ups",
  "/assessments",
  "/findings",
  "/findings/write-ups",
  "/scans",
  "/attack",
  "/detections",
  "/detections/queries",
  "/reports",
  "/learn",
  "/learn/review",
  "/learn/areas/applications",
  "/learn/paths/soc-analyst",
  "/learn/threat-modelling",
  "/incident",
  "/style-guide",
  "/nowhere",
];

for (const colorScheme of ["light", "dark"] as const) {
  test(`every screen is accessible in the ${colorScheme} theme`, async ({ page }) => {
    test.slow();
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await check(page, "set up");
    await setUp(page);
    await check(page, "overview, empty");

    await approvedAssessment(page, "Deployment secrets");
    for (const outcome of ["Prevented", "Detected", "Logged only", "Not checked", "Missed"]) {
      await logTest(page, {
        activity: `A test that was ${outcome.toLowerCase()}.`,
        technique: { Prevented: "T1110", Detected: "T1552.001" }[outcome] ?? "T1555",
        asset: `${outcome}.example.test`,
        outcome,
      });
    }
    await check(page, "assessment");
    await page.getByRole("button", { name: /^Learn\b/ }).click();
    await expect(page.getByText("1 test is not checked yet, so more lessons")).toBeVisible();
    await check(page, "assessment, last stage");
    await page.getByRole("button", { name: "Log a test" }).click();
    await page.getByRole("button", { name: "Log test" }).click();
    await expect(page.getByText("Say what red did.")).toBeVisible();
    await check(page, "log a test, with problems");

    for (const path of PAGES) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await page.waitForLoadState("networkidle");
      await check(page, path);
    }
    await page.goto("/learn/threat-modelling");
    await page.getByRole("button", { name: "What can go wrong?" }).click();
    await page.getByText("Read the film").click();
    await check(page, "a film, in the middle");

    await page.goto("/reports");
    await page.getByRole("button", { name: "Save everything as notes" }).click();
    await expect(page.getByRole("button", { name: /^Save \d+ notes$/ })).toBeVisible();
    await check(page, "save everything as notes");

    await page.goto("/attack");
    await page.getByRole("button", { name: "Open all goals" }).click();
    await check(page, "every goal of the matrix");
    await page.getByRole("button", { name: /^Brute Force/ }).click();
    await check(page, "technique");
    await page.getByRole("button", { name: "Close", exact: true }).click();
    await page.getByRole("button", { name: /^Credentials from Password Stores/ }).click();
    await expect(page.getByRole("heading", { name: "What to learn from it" })).toBeVisible();
    await check(page, "technique that nobody noticed");
  });
}

test("the whole app can be used on a phone, without scrolling sideways", async ({ page }) => {
  test.slow();
  await setUp(page);
  await approvedAssessment(page, "Passwords in deployment files on every build server");
  await logTest(page, {
    activity: "Searched deployment files.",
    technique: "T1552.001",
    asset: "a-very-long-name-for-one-single-build-server.internal.example.test",
    outcome: "Missed",
  });
  await page.setViewportSize({ width: 360, height: 740 });
  for (const path of ["/assessments/1", ...PAGES]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.waitForLoadState("networkidle");
    const sideways = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(sideways, path).toBe(0);
  }
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("link", { name: "Findings", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Findings");
});
