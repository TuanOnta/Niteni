import { defineConfig, devices } from "@playwright/test";

// Set this when the browser is already installed somewhere else.
const executablePath = process.env.NITENI_E2E_CHROMIUM;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    ...devices["Desktop Chrome"],
    trace: "retain-on-failure",
    launchOptions: executablePath ? { executablePath } : {},
  },
});
