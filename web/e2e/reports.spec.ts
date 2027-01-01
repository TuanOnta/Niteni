import { readFile } from "node:fs/promises";

import { approvedAssessment, expect, logTest, setUp, test } from "./niteni";

test("a report shows the assessment, prints alone and is saved as files", async ({ page }) => {
  await setUp(page);
  await approvedAssessment(page, "Passwords in *deployment* files");
  await logTest(page, {
    activity: "Searched deployment files for a planted test password.",
    technique: "T1552.001",
    asset: "build01.example.test",
    outcome: "Missed",
  });
  await page.getByRole("link", { name: "Report", exact: true }).click();
  const report = page.getByRole("article", { name: "Report" });
  await expect(report.getByRole("heading", { level: 2 }).first()).toHaveText(
    "Passwords in *deployment* files",
  );
  await expect(report.getByText("1 test, done between")).toBeVisible();

  for (const template of ["Summary for decision makers", "Formal memo"]) {
    await page.getByLabel("Template").selectOption(template);
    await expect(report).toContainText("Passwords in *deployment* files");
  }

  const saved = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save as a web page" }).click();
  const file = await saved;
  expect(file.suggestedFilename()).toBe("Memorandum.html");
  const html = await readFile(await file.path(), "utf8");
  expect(html).toContain("build01.example.test");
  expect(html).not.toContain("<script");

  const excel = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save as Excel" }).click();
  expect((await excel).suggestedFilename()).toBe("Memorandum.xlsx");

  await page.emulateMedia({ media: "print" });
  await expect(report).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Pages" })).toBeHidden();
  await expect(page.getByRole("button", { name: "Save as PDF" })).toBeHidden();
});

test("an own template is edited, explains mistakes and saves itself", async ({ page }) => {
  await setUp(page);
  await page.goto("/reports");
  await page.getByRole("button", { name: "Make your own version" }).click();
  const body = page.getByLabel("Template", { exact: true });
  await expect(body).toHaveValue(/# Findings/);

  await body.fill("# {{ asof }}");
  await expect(page.getByText(/Line 1: This value doesn't exist/)).toBeVisible();
  await body.fill("# Weekly list\n\n{{ counts.findings | plural('finding') }}");
  const preview = page.getByRole("region", { name: "Preview" });
  await expect(preview.getByRole("heading", { name: "Weekly list" })).toBeVisible();
  await expect(preview.getByText("0 findings")).toBeVisible();
  await page.getByLabel("Name").fill("My weekly list");

  // Leaving at once must not lose the last change.
  await page.getByRole("link", { name: "Use it" }).click();
  await expect(page.getByLabel("Template")).toHaveValue(/\d+/);
  await expect(page.getByRole("option", { name: "My weekly list" })).toBeAttached();
  await expect(page.getByRole("heading", { name: "Weekly list" })).toBeVisible();
});

test("a secret in a report gives a warning", async ({ page }) => {
  await setUp(page);
  await page.goto("/findings");
  await page.getByRole("button", { name: "Write a finding" }).click();
  await page.getByLabel("What is wrong, in one line?").fill("Found password=hunter22 in a script");
  await page.getByRole("button", { name: "Save finding" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Found password");
  await page.goto("/reports");
  await expect(page.getByText("This report seems to contain a password.")).toBeVisible();
});

test("everything is saved as notes, after a warning that nothing protects them", async ({
  page,
}) => {
  await setUp(page);
  await page.goto("/findings");
  await page.getByRole("button", { name: "Write a finding" }).click();
  await page.getByLabel("What is wrong, in one line?").fill("Weak lock: door 3");
  await page.getByRole("button", { name: "Save finding" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Weak lock: door 3");

  await page.goto("/reports");
  await page.getByRole("button", { name: "Save everything as notes" }).click();
  const dialog = page.getByRole("dialog", { name: "Save everything as notes" });
  await expect(dialog.getByText("These files are not encrypted")).toBeVisible();
  await expect(dialog.getByText(/seem to contain/)).toBeHidden();

  const saved = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "Save 3 notes" }).click();
  const file = await saved;
  expect(file.suggestedFilename()).toBe("Niteni notes.zip");
  const zip = await readFile(await file.path(), "latin1");
  expect(zip).toContain("Niteni/Read me first.md");
  expect(zip).toContain("Niteni/Findings/Weak lock door 3.md");
  await expect(dialog).toBeHidden();
});
