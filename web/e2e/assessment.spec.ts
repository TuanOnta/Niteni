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

  const technique = page.getByRole("button", { name: /^Brute Force/ });
  await page.goto("/attack?assessment=1");
  await expect(technique).toContainText("missed, 1 test");
  await page.getByLabel("Coloured by").selectOption("After the fix");
  await expect(technique).toContainText("prevented, 1 test");

  // Together, the newest test in the same place counts.
  await page.getByLabel("Coloured by").selectOption("All assessments together");
  await expect(technique).toContainText("prevented, 2 tests");
  await technique.click();
  const dialog = page.getByRole("dialog", { name: "Brute Force" });
  await expect(dialog.getByRole("link", { name: "First try" })).toBeVisible();
  await expect(dialog.getByRole("link", { name: "After the fix" })).toBeVisible();
});

test("the matrix opens goal by goal, and scrolls only with the page", async ({ page }) => {
  await setUp(page);
  await approvedAssessment(page, "Guessing passwords");
  await logTest(page, {
    activity: "Tried it.",
    technique: "T1110",
    asset: "Customer portal",
    outcome: "Missed",
  });
  await page.goto("/attack");
  const matrix = page.getByRole("region", { name: "Matrix" });
  const goal = matrix.getByRole("button", { name: /^Credential Access/ });
  const forced = matrix.getByRole("button", { name: /^Forced Authentication/ });

  // What was tested is there from the start. The rest unfolds with its goal.
  await expect(goal).toContainText("1 of 18");
  await expect(matrix.getByRole("button", { name: /^Brute Force/ })).toBeVisible();
  await expect(forced).toHaveCount(0);
  await goal.click();
  await expect(forced).toContainText("T1187");

  // Another choice of colours doesn't close it again.
  await page.getByLabel("Coloured by").selectOption("Guessing passwords");
  await expect(goal).toHaveAttribute("aria-expanded", "true");
  await goal.click();
  await expect(forced).toHaveCount(0);

  // A search opens what it finds, and the numbers still count the whole goal.
  await page.getByLabel("Find a technique").fill("T1187");
  await expect(forced).toBeVisible();
  await expect(matrix.getByRole("heading", { level: 3 })).toHaveCount(1);
  await expect(matrix.getByRole("heading", { level: 3 })).toContainText("1 of 18");
  await page.getByLabel("Find a technique").fill("");

  await page.getByRole("button", { name: "Open all goals" }).click();
  await expect(matrix.getByRole("button", { name: /^Active Scanning/ })).toBeVisible();
  for (const width of [1440, 360]) {
    await page.setViewportSize({ width, height: 700 });
    const inside = await matrix.evaluate((section) =>
      [section, ...section.querySelectorAll("*")]
        .filter((part) => /auto|scroll/.test(getComputedStyle(part).overflow))
        .map((part) => part.outerHTML.slice(0, 80)),
    );
    expect(inside).toEqual([]);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(wide).toBeLessThanOrEqual(width);
  }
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
