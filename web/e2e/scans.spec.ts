import { join } from "node:path";

import { expect, setUp, test } from "./niteni";

const samples = join(import.meta.dirname, "../../crates/core/tests/scans");

test("two scans are imported, and the difference is shown carefully", async ({ page }) => {
  await setUp(page);
  await page.goto("/scans");
  await page.getByRole("button", { name: "Import a scan" }).click();
  const dialog = page.getByRole("dialog", { name: "Import a scan" });
  await dialog.getByRole("button", { name: "Import", exact: true }).click();
  await expect(dialog.getByText("Choose a file.")).toBeVisible();

  const file = dialog.getByLabel("Result file from nmap");
  await file.setInputFiles({
    name: "stopped.xml",
    mimeType: "text/xml",
    buffer: Buffer.from('<nmaprun scanner="nmap" version="7.95"><host>'),
  });
  await dialog.getByRole("button", { name: "Import", exact: true }).click();
  await expect(dialog.getByText("This file isn't complete.")).toBeVisible();

  await file.setInputFiles(join(samples, "first.xml"));
  await dialog.getByRole("button", { name: "Import", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "first.xml" })).toBeVisible();
  await expect(page.getByText("4 hosts answered, with 7 open ports in total.")).toBeVisible();

  await page.getByLabel("Find a host, port or service").fill("telnet");
  await expect(page.getByText("1 host", { exact: true })).toBeVisible();

  await page.goto("/scans");
  await page.getByRole("button", { name: "Import a scan" }).click();
  await file.setInputFiles(join(samples, "second.xml"));
  await dialog.getByRole("button", { name: "Import", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "second.xml" })).toBeVisible();

  await page.goto("/scans");
  await page.getByRole("button", { name: "Compare" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "What changed" })).toBeVisible();
  await expect(page.getByText(/From first.xml .* to second.xml/)).toBeVisible();
  const missing = page.getByRole("row").filter({ hasText: "old01.example.test" });
  await expect(missing.getByText("Not looked at")).toBeVisible();
  await expect(page.getByText("This is not the same as fixed.")).toBeVisible();
});

test("what a scan shows becomes a finding on the right assets", async ({ page }) => {
  await setUp(page);
  await page.goto("/scans");
  await page.getByRole("button", { name: "Import a scan" }).click();
  await page.getByLabel("Result file from nmap").setInputFiles(join(samples, "first.xml"));
  await page.getByRole("button", { name: "Import", exact: true }).click();

  const hint = page.getByRole("listitem").filter({ hasText: "Old versions of TLS" });
  await hint.getByRole("button", { name: "Write a finding" }).click();
  await page.getByRole("button", { name: "Save finding" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Old TLS versions are still on");
  await page.getByRole("link", { name: "web01.example.test" }).click();

  // The asset knows what the scan saw, and what was found on it.
  await expect(page.getByRole("heading", { level: 1, name: "web01.example.test" })).toBeVisible();
  await expect(page.getByText("https, nginx 1.18.0")).toBeVisible();
  await expect(page.getByRole("link", { name: "Old TLS versions are still on" })).toBeVisible();
});
