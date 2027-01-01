import { expect, PASSPHRASE, setUp, test } from "./niteni";

test("a passphrase is checked before anything is created", async ({ page }) => {
  await page.goto("/");
  const first = page.getByLabel("Passphrase", { exact: true });
  await first.fill("too short");
  await page.getByRole("button", { name: "Create Niteni" }).click();
  await expect(page.getByText("Use at least 15 characters.")).toBeVisible();

  await first.fill(PASSPHRASE);
  await page.getByLabel("Passphrase again").fill("something else");
  await page.getByRole("button", { name: "Create Niteni" }).click();
  await expect(page.getByText("This is not the same as the first one.")).toBeVisible();
});

test("locking closes everything, in every tab, until the passphrase is back", async ({
  page,
  context,
}) => {
  await setUp(page);
  const second = await context.newPage();
  await second.goto("/findings");
  await expect(second.getByRole("heading", { level: 1 })).toHaveText("Findings");

  await page.getByRole("button", { name: "Lock", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome back");
  await expect(second.getByRole("heading", { level: 1 })).toHaveText("Welcome back");

  await page.getByLabel("Passphrase", { exact: true }).fill("not the right words");
  await page.getByRole("button", { name: "Unlock" }).click();
  await expect(page.getByText("That passphrase doesn't open this file.")).toBeVisible();
  await page.getByLabel("Passphrase", { exact: true }).fill(PASSPHRASE);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("navigation", { name: "Pages" })).toBeVisible();
});

test("a backup brings everything to another computer", async ({ page, another }) => {
  await setUp(page);
  await page.goto("/work-log");
  await page.getByRole("button", { name: "Add an entry" }).click();
  await page.getByLabel("What did you do?").fill("Met the platform team.");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("Met the platform team.")).toBeVisible();

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download a backup" }).click();
  const backup = await (await download).path();

  await page.goto(await another());
  await page.getByRole("button", { name: "I have a backup" }).click();
  await page.getByLabel("Backup file").setInputFiles(backup);
  await page.getByLabel("Passphrase", { exact: true }).fill(PASSPHRASE);
  await page.getByRole("button", { name: "Restore" }).click();
  await expect(page.getByRole("heading", { name: "What needs you" })).toBeVisible();
  await expect(page.getByText("Met the platform team.")).toBeVisible();
});
