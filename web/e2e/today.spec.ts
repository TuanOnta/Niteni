import { copiedText, expect, setUp, test } from "./niteni";

const DAY = 24 * 60 * 60 * 1000;

test("someone who has to be asked shows up on Today until it is done", async ({ page }) => {
  await setUp(page);
  await page.goto("/follow-ups");
  await page.getByRole("button", { name: "Follow up on something" }).click();
  const dialog = page.getByRole("dialog", { name: "Follow up" });
  await dialog.getByRole("button", { name: "Remind me" }).click();
  await expect(dialog.getByText("Say what you wait for.")).toBeVisible();
  await dialog.getByLabel("What do you wait for?").fill("The new rule for passwords");
  await dialog.getByLabel("From whom?").fill("Rina Hartono");
  await dialog.getByLabel("Ask again on").fill("2020-01-01");
  await dialog.getByRole("button", { name: "Remind me" }).click();
  await expect(page.getByText(/days overdue/)).toBeVisible();

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("1 thing can't wait");
  await page.getByRole("link", { name: "Ask Rina Hartono: The new rule for passwords" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Follow-ups");

  await page.getByRole("button", { name: "I asked again (The new rule for passwords)" }).click();
  await page.getByLabel("What did they say?").fill("She sends it next month.");
  const later = new Date(Date.now() + 30 * DAY).toISOString().slice(0, 10);
  await page.getByLabel("Ask again on").fill(later);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText(/asked again 1 time/)).toBeVisible();
  await expect(page.getByText(/overdue/)).toBeHidden();

  await page.getByRole("button", { name: "It's done (The new rule for passwords)" }).click();
  await page.getByRole("button", { name: "Close it" }).click();
  await expect(page.getByRole("heading", { name: "Done" })).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing is urgent");
});

test("a week of work can be copied as text", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await setUp(page);
  await page.goto("/work-log");
  await page.getByRole("button", { name: "Add an entry" }).click();
  await page.getByLabel("What did you do?").fill("Met the platform team.");
  await page.getByRole("button", { name: "Add", exact: true }).click();

  await page.goto("/");
  await page.getByLabel("What did you just do?").fill("Wrote to the network team.");
  await page.getByLabel("What did you just do?").press("Enter");
  await expect(page.getByText("Wrote to the network team.")).toBeVisible();
  await expect(page.getByLabel("What did you just do?")).toHaveValue("");

  // Your own entries can be changed. The others tell what really happened.
  await page.getByRole("button", { name: /Met the platform team/ }).click();
  await page.getByLabel("What did you do?").fill("Met the platform team about passwords.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Met the platform team about passwords.")).toBeVisible();

  await page.getByRole("link", { name: "Work log" }).click();
  await page.getByRole("button", { name: "Copy this week as text" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  const text = await copiedText(page);
  expect(text).toMatch(/^Work log, \d+ \w+ \d+ to \d+ \w+ \d+\n/);
  expect(text).toContain("\n- Met the platform team about passwords.\n");
  expect(text).toContain("\n- Wrote to the network team.\n");

  await page.getByRole("button", { name: "Week before" }).click();
  await expect(page.getByText("Nothing was logged in this week.")).toBeVisible();
  await page.getByRole("button", { name: "Week after" }).click();
  await expect(page.getByText("Wrote to the network team.")).toBeVisible();
});

test("a backup makes its reminder go away", async ({ page }) => {
  await setUp(page);
  await page.goto("/work-log");
  await page.getByRole("button", { name: "Add an entry" }).click();
  await page.getByLabel("What did you do?").fill("Met the platform team.");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Met the platform team.")).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("There is none yet")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("listitem").getByRole("button", { name: "Download a backup" }).click();
  await download;
  await expect(page.getByText("There is none yet")).toBeHidden();
});
