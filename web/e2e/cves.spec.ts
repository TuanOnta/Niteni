import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { expect, setUp, test } from "./niteni";

const file = (path: string) =>
  fileURLToPath(new URL(`../../crates/core/tests/${path}`, import.meta.url));
const RECORD = file("cves/CVE-2099-10001.json");
const LIST = file("cves/kev.json");
const SCAN = file("scans/first.xml");

test("an official record becomes a list of assets to check", async ({ page }) => {
  await setUp(page);
  await page.goto("/scans");
  await page.getByRole("button", { name: "Import a scan" }).click();
  await page.getByLabel("Result file from nmap").setInputFiles(SCAN);
  await page.getByRole("button", { name: "Import", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("first.xml");

  await page.goto("/cves");
  await page.getByRole("button", { name: "Add a CVE" }).click();
  const dialog = page.getByRole("dialog", { name: "Add a CVE" });
  await dialog.getByLabel("Number").fill("cve-2099-10001");
  await expect(dialog.getByRole("link", { name: "Open the official record" })).toHaveAttribute(
    "href",
    "https://cveawg.mitre.org/api/cve/CVE-2099-10001",
  );
  await dialog.getByLabel("Paste the whole record here").fill("not a record");
  await expect(
    dialog.getByText("This isn't a complete record. Copy all of the text."),
  ).toBeVisible();
  await dialog.getByLabel("Paste the whole record here").fill(await readFile(RECORD, "utf8"));
  await expect(dialog.getByText("The form is filled in from the record.")).toBeVisible();
  await expect(dialog.getByLabel("CVSS vector")).toHaveValue(/^CVSS:3\.1/);
  await dialog.getByRole("button", { name: "Save CVE" }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("CVE-2099-10001");
  await expect(page.getByRole("heading", { name: "No assets yet" })).toBeVisible();

  // Scans know which assets run a product. The others are named by hand.
  await page.getByRole("button", { name: "Link assets" }).click();
  const link = page.getByRole("dialog", { name: "Link assets" });
  await link.getByLabel("Find assets that run").fill("nginx");
  await expect(link.getByText("nginx 1.18.0 on 80/tcp, nginx 1.18.0 on 443/tcp")).toBeVisible();
  await link.getByLabel("Or name them").fill("payroll.example.test");
  await link.getByLabel("Or name them").press("Enter");
  await link.getByRole("button", { name: "Link 2 assets" }).click();
  await expect(page.getByRole("heading", { name: "Act now" })).toBeVisible();

  // One answer can count for all of them.
  await page.getByRole("button", { name: "Choose all 2 that aren't checked" }).click();
  await page.getByRole("button", { name: "Write down what you found on 2" }).click();
  const state = page.getByRole("dialog", { name: "2 assets" });
  await state.getByLabel("What did you find?").selectOption("Not affected");
  await state.getByRole("button", { name: "Save" }).click();
  await expect(state.getByText(/Say how you know/)).toBeVisible();
  await state.getByLabel("How do you know that it isn't affected?").fill("They run 1.4.3.");
  await state.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { name: "Nothing to do" })).toBeVisible();
});

test("a finding starts with what the CVE already says", async ({ page }) => {
  await setUp(page);
  await page.goto("/cves");
  await page.getByRole("button", { name: "Add a CVE" }).click();
  await page.getByLabel("Paste the whole record here").fill(await readFile(RECORD, "utf8"));
  await expect(page.getByLabel("CVE", { exact: true })).toHaveValue("CVE-2099-10001");
  await page.getByRole("button", { name: "Save CVE" }).click();

  await page.getByRole("button", { name: "Link assets" }).click();
  await page.getByLabel("Or name them").fill("web01.example.test");
  await page.getByLabel("Or name them").press("Enter");
  await page.getByRole("button", { name: "Link 1 asset" }).click();
  await page.getByRole("button", { name: "Check web01.example.test" }).click();
  await page.getByLabel("How do you know?").fill("Version 1.2.4 is installed.");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Affected", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Write a finding" }).click();
  await expect(page.getByLabel("What is wrong, in one line?")).toHaveValue(
    "CVE-2099-10001: Example Server lets anyone read files",
  );
  await expect(page.getByLabel("Severity")).toHaveValue("high");
  await expect(page.getByRole("list", { name: "Chosen assets" })).toHaveText("web01.example.test");
  await page.getByRole("button", { name: "Save finding" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("CVE-2099-10001");

  await page.goto("/cves/1");
  await expect(page.getByRole("link", { name: /^CVE-2099-10001: Example Server/ })).toBeVisible();
});

test("CISA's list marks what attackers use", async ({ page }) => {
  await setUp(page);
  await page.goto("/cves");
  await page.getByRole("button", { name: "Add a CVE" }).click();
  await page.getByLabel("CVE", { exact: true }).fill("CVE-2099-10007");
  await page.getByRole("button", { name: "Save CVE" }).click();
  await expect(page.getByText("Not known")).toBeVisible();

  await page.goto("/cves");
  await page.getByRole("button", { name: "What attackers use" }).click();
  const dialog = page.getByRole("dialog", { name: "What attackers use" });
  await dialog.getByRole("button", { name: "Import the list" }).click();
  await expect(dialog.getByText("Choose a file.")).toBeVisible();
  await dialog.getByLabel("The list, as a JSON file").setInputFiles(SCAN);
  await dialog.getByRole("button", { name: "Import the list" }).click();
  await expect(dialog.getByText(/This isn't the list from CISA/)).toBeVisible();
  await dialog.getByLabel("The list, as a JSON file").setInputFiles(LIST);
  await dialog.getByRole("button", { name: "Import the list" }).click();
  await expect(page.getByText(/Compared with version 2099.02.03/)).toBeVisible();

  await page.getByRole("link", { name: "CVE-2099-10007" }).click();
  await expect(page.getByText("Attackers use it", { exact: true })).toBeVisible();
  await expect(page.getByText("15 Jan 2099")).toBeVisible();
});
