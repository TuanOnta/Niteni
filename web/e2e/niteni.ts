import { type ChildProcess, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { test as base, expect, type Page } from "@playwright/test";

export const PASSPHRASE = "correct horse battery staple";

// Cargo puts it somewhere else when someone asked for that.
const target = process.env.CARGO_TARGET_DIR ?? join(import.meta.dirname, "../../target");
const program = join(target, "debug", process.platform === "win32" ? "niteni.exe" : "niteni");

/** Starts the real program with an empty data folder of its own. */
async function start(): Promise<{ url: string; stop: () => Promise<void> }> {
  if (!existsSync(program)) {
    throw new Error("Run `cargo build` first, these tests use the real program.");
  }
  const folder = await mkdtemp(join(tmpdir(), "niteni-e2e-"));
  const port = await freePort();
  const running = spawn(program, ["--no-open", "--port", `${port}`, "--data-dir", folder]);
  const url = `http://127.0.0.1:${port}`;
  await expect(async () => expect((await fetch(url)).ok).toBe(true)).toPass({ timeout: 10_000 });
  return {
    url,
    stop: async () => {
      await end(running);
      await rm(folder, { recursive: true, force: true, maxRetries: 5 });
    },
  };
}

function end(running: ChildProcess): Promise<void> {
  return new Promise((resolve) => {
    running.once("exit", () => resolve());
    running.kill();
  });
}

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close(() =>
        typeof address === "object" && address ? resolve(address.port) : reject(new Error("port")),
      );
    });
  });
}

/** Every test gets its own Niteni. `another` starts one more, like a second computer. */
export const test = base.extend<{ another: () => Promise<string>; baseURL: string }>({
  baseURL: async ({ browserName: _ }, use) => {
    const niteni = await start();
    await use(niteni.url);
    await niteni.stop();
  },
  another: async ({ browserName: _ }, use) => {
    const started: Awaited<ReturnType<typeof start>>[] = [];
    await use(async () => {
      const niteni = await start();
      started.push(niteni);
      return niteni.url;
    });
    await Promise.all(started.map((niteni) => niteni.stop()));
  },
  // A page that throws or breaks its own security policy fails the test.
  page: async ({ page }, use) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error" && !message.text().startsWith("Failed to load resource")) {
        problems.push(message.text());
      }
    });
    await use(page);
    expect(problems).toEqual([]);
  },
});

export async function setUp(page: Page): Promise<void> {
  await page.goto("/");
  await page.getByLabel("Passphrase", { exact: true }).fill(PASSPHRASE);
  await page.getByLabel("Passphrase again").fill(PASSPHRASE);
  await page.getByRole("button", { name: "Create Niteni" }).click();
  await expect(page.getByRole("navigation", { name: "Pages" })).toBeVisible();
}

/** Starts an assessment and works through it until tests can be logged. */
export async function approvedAssessment(page: Page, title: string): Promise<void> {
  await page.goto("/assessments");
  await page.getByRole("button", { name: "Start an assessment" }).click();
  await page.getByLabel("Name").fill(title);
  await page.getByLabel("Scope").fill("Only the lab.");
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
  for (const stage of ["Plan", "Approve scope"]) {
    await tickAll(page, stage);
  }
  await expect(page.getByRole("button", { name: "Log a test" })).toBeVisible();
}

/** Ticks everything in the stage that is shown. The next stage then opens by itself. */
export async function tickAll(page: Page, stage: string): Promise<void> {
  await expect(page.getByRole("heading", { level: 2, name: stage })).toBeVisible();
  const open = page.getByRole("region", { name: "Stages" }).getByRole("checkbox", {
    checked: false,
  });
  const count = await open.count();
  for (let left = count; left > 0; left--) {
    await open.first().click();
    if (left > 1) {
      await expect(open).toHaveCount(left - 1);
    }
  }
  await expect(page.getByRole("heading", { level: 2, name: stage })).toBeHidden();
}

export async function logTest(
  page: Page,
  test: { activity: string; technique: string; asset: string; outcome: string },
): Promise<void> {
  await page.getByRole("button", { name: "Log a test" }).click();
  const dialog = page.getByRole("dialog", { name: "Log a test" });
  await dialog.getByLabel("What was done?").fill(test.activity);
  await dialog.getByLabel("Technique", { exact: true }).fill(test.technique);
  await dialog.getByRole("listitem").getByRole("button").first().click();
  await dialog.getByLabel("Where?", { exact: true }).fill(test.asset);
  await dialog.getByRole("radio", { name: test.outcome }).check();
  await dialog.getByRole("button", { name: "Log test" }).click();
  await expect(dialog).toBeHidden();
}

/** The text that was copied last. Windows ends its lines in another way. */
export async function copiedText(page: Page): Promise<string> {
  const text = await page.evaluate(() => navigator.clipboard.readText());
  return text.replaceAll("\r\n", "\n");
}

export { expect };
