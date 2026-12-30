import { approvedAssessment, expect, logTest, setUp, test } from "./niteni";

const TEST = {
  activity: "Searched deployment files for a planted test password.",
  technique: "T1552.001",
  asset: "build01.example.test",
};

test("a missed test becomes a detection, and a noticed one makes it live", async ({ page }) => {
  await setUp(page);
  await approvedAssessment(page, "Passwords in deployment files");
  await logTest(page, { ...TEST, outcome: "Missed" });

  await page.getByRole("article").getByRole("button", { name: "Plan a detection" }).click();
  const dialog = page.getByRole("dialog", { name: "Plan a detection" });
  await expect(dialog.getByLabel("What to look for")).toHaveValue(/planted test password/);
  await dialog.getByRole("button", { name: "Put it on the backlog" }).click();
  await expect(dialog.getByText("Say what it should notice.")).toBeVisible();
  await dialog.getByLabel("What should it notice?").fill("Someone searches files for passwords");
  await dialog.getByRole("button", { name: "Put it on the backlog" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Someone searches files for passwords",
  );

  const stages = page.getByRole("region", { name: "Stage" });
  await stages.getByRole("button", { name: "Testing" }).click();
  await expect(page.getByText("Needs a test that shows it works")).toBeVisible();
  await stages.getByRole("button", { name: "Live" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "The newest test of T1552.001 wasn't detected",
  );

  await page.getByRole("link", { name: "Passwords in deployment files" }).click();
  await logTest(page, { ...TEST, activity: "Searched the same files again.", outcome: "Detected" });
  await page.goto("/detections");
  await expect(page.getByText("The newest test was noticed, so it can go live")).toBeVisible();
  await page.getByRole("link", { name: "Someone searches files for passwords" }).click();
  await stages.getByRole("button", { name: "Live" }).click();
  await expect(page.getByText("A test showed that it works.")).toBeVisible();
});

test("a query is kept, found and copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await setUp(page);
  await page.goto("/detections/queries");
  await page.getByRole("button", { name: "Add a query" }).click();
  const dialog = page.getByRole("dialog", { name: "Add a query" });
  await dialog.getByLabel("Name").fill("Files searched for the word password");
  await dialog.getByLabel("Language").fill("Sigma");
  await dialog.getByLabel("Query", { exact: true }).fill("detection:\n  selection:\n    a0: grep");
  await dialog.getByLabel("ATT&CK techniques it helps to find").fill("T1552.001");
  await dialog.getByRole("button", { name: /Credentials In Files/ }).click();
  await expect(dialog.getByRole("list", { name: "Chosen techniques" })).toContainText(
    "Credentials In Files",
  );
  await dialog.getByRole("button", { name: "Add to the library" }).click();

  await page.getByLabel("Find a query").fill("t1552");
  await page.getByText("Files searched for the word password").click();
  await page.getByRole("button", { name: "Copy the query" }).click();
  await expect(page.getByText(/last used/)).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "detection:\n  selection:\n    a0: grep",
  );
  await page.getByLabel("Find a query").fill("nothing like this");
  await expect(page.getByText("No query matches this search.")).toBeVisible();
});
