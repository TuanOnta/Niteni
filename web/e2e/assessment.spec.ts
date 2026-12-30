import { approvedAssessment, expect, logTest, setUp, test, tickAll } from "./niteni";

test("an assessment goes from a question to a finished flower", async ({ page }) => {
  await setUp(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What do you want to find out?");

  await page.getByRole("button", { name: "Start an assessment" }).click();
  await page.getByLabel("Name").fill("Passwords in deployment files");
  await page.getByRole("button", { name: "Start", exact: true }).click();

  // Nothing can be logged yet, and the page says why.
  await expect(page.getByText('No test can be logged yet. Finish "Plan" first.')).toBeVisible();
  await expect(page.getByRole("button", { name: "Log a test" })).toBeHidden();
  await tickAll(page, "Plan");

  // The scope can't be ticked off while it is empty.
  const written = page.getByRole("checkbox", { name: /What may be tested/ });
  await expect(written).toBeDisabled();
  await expect(page.getByText("The scope is still empty.")).toBeVisible();
  await page.getByRole("button", { name: "Write the scope" }).click();
  await page.getByLabel("Scope", { exact: true }).fill("Only build01.example.test.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await tickAll(page, "Approve scope");

  await logTest(page, {
    activity: "Searched deployment files for a planted test password.",
    technique: "T1552.001",
    asset: "build01.example.test",
    outcome: "Not checked",
  });
  await expect(page.getByText("Blue hasn't looked for this yet.")).toBeVisible();
  await tickAll(page, "Execute");

  // Blue has to look for the test first.
  await expect(page.getByText("1 test is not checked yet.")).toBeVisible();
  await page.getByRole("button", { name: "Say what blue saw" }).click();
  await page.getByRole("radio", { name: "Missed" }).check();
  await page.getByLabel("What was seen, and where?").fill("Nothing in the logs.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(
    page.getByRole("button", { name: /Credentials In Files.*Missed, 1 test/ }),
  ).toBeVisible();

  for (const stage of ["Detect", "Report", "Remediate", "Retest"]) {
    await tickAll(page, stage);
  }
  const last = page.getByRole("region", { name: "Stages" }).getByRole("checkbox");
  for (const check of await last.all()) {
    await check.click();
    await expect(check).toBeChecked();
  }
  await page.goto("/assessments");
  await expect(page.getByText("Finished")).toBeVisible();
});

test("every assessment has its own matrix, and one view shows all", async ({ page }) => {
  await setUp(page);
  const probe = { activity: "Tried it.", technique: "T1110", asset: "Customer portal" };
  await approvedAssessment(page, "First try");
  await logTest(page, { ...probe, outcome: "Missed" });

  // A new assessment starts with an empty matrix.
  await approvedAssessment(page, "After the fix");
  await page.goto("/attack?assessment=2");
  await page.getByLabel("Only what was tested").check();
  await expect(page.getByText("Nothing was tested yet.")).toBeVisible();

  await page.goto("/assessments/2");
  await logTest(page, { ...probe, outcome: "Prevented" });

  const cell = page.getByRole("button", { name: /^Brute Force T1110/ });
  await page.goto("/attack?assessment=1");
  await expect(cell).toContainText("Missed, 1 test");
  await page.getByLabel("Coloured by").selectOption("After the fix");
  await expect(cell).toContainText("Prevented, 1 test");

  // Together, the newest test on the same asset counts.
  await page.getByLabel("Coloured by").selectOption("All assessments together");
  await expect(cell).toContainText("Prevented, 2 tests");
  await cell.click();
  const dialog = page.getByRole("dialog", { name: "Brute Force" });
  await expect(dialog.getByRole("link", { name: "First try" })).toBeVisible();
  await expect(dialog.getByRole("link", { name: "After the fix" })).toBeVisible();
});

test("a form explains what is missing and never loses changes", async ({ page }) => {
  await setUp(page);
  await approvedAssessment(page, "Careful typing");
  await page.getByRole("button", { name: "Log a test" }).click();
  await page.getByRole("button", { name: "Log test" }).click();
  await expect(page.getByText("Say what red did.")).toBeVisible();
  await expect(page.getByText("Choose a technique.")).toBeVisible();
  await expect(page.getByText("Say where this was tested.")).toBeVisible();
  // The first field to fix has the focus.
  const activity = page.getByLabel("What was done?");
  await expect(activity).toBeFocused();

  await activity.fill("Half a sentence");
  await page.keyboard.press("Escape");
  await expect(page.getByText("Your changes are not saved yet.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(activity).toHaveValue("Half a sentence");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Close without saving" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "Log a test" })).toBeFocused();
});
