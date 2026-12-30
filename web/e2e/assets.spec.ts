import { approvedAssessment, expect, logTest, setUp, test } from "./niteni";

test("a tested name becomes an asset, and gets an owner", async ({ page }) => {
  await setUp(page);
  await approvedAssessment(page, "Deployment secrets");
  await logTest(page, {
    activity: "Searched deployment files.",
    technique: "T1552.001",
    asset: "build01.example.test",
    outcome: "Logged only",
  });

  await page.getByRole("link", { name: "Today" }).click();
  await page.getByRole("link", { name: "1 asset without an owner" }).click();
  await page.getByRole("button", { name: "Set owner of build01.example.test" }).click();
  await page.getByLabel("Owner", { exact: true }).fill("Platform team");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Every asset has an owner.")).toBeVisible();

  // The asset shows its history, and stays as long as it has one.
  await page.getByRole("link", { name: "Assets", exact: true }).click();
  await page.getByRole("link", { name: "build01.example.test" }).click();
  await expect(page.getByRole("heading", { name: "Tests" })).toBeVisible();
  await expect(page.getByText("Searched deployment files.")).toBeVisible();
  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("alert")).toContainText("so it has to stay");
  await page.getByRole("button", { name: "Keep it" }).click();
  await page.getByRole("link", { name: "Open the assessment" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Deployment secrets");
});

test("the same name can't be used twice", async ({ page }) => {
  await setUp(page);
  await page.goto("/assets");
  for (const name of ["web01.example.test", "WEB01.example.test"]) {
    await page.getByRole("button", { name: "Add an asset" }).click();
    await page.getByLabel("Name").fill(name);
    await page.getByRole("button", { name: "Add asset" }).click();
  }
  await expect(
    page.getByRole("dialog").getByText("Another asset already has this name.").first(),
  ).toBeVisible();
});

test("ten thousand assets stay quick to search and scroll", async ({ page, request }) => {
  test.slow();
  await setUp(page);
  const token = await page.evaluate(() => localStorage.getItem("niteni.session"));
  const headers = { Authorization: `Bearer ${token}` };
  for (let batch = 0; batch < 100; batch++) {
    await Promise.all(
      Array.from({ length: 100 }, (_, index) => {
        const name = `host-${String(batch * 100 + index).padStart(5, "0")}.example.test`;
        const data = { name, kind: "host", owner: "", exposure: "internal", note: "" };
        return request.post("/api/assets", { headers, data });
      }),
    );
  }

  await page.goto("/assets");
  await expect(page.getByRole("status")).toHaveText("10,000 assets");
  // Only the rows in view exist, so the page stays light.
  expect(await page.getByRole("row").count()).toBeLessThan(60);
  await page.getByRole("table").hover();
  await page.mouse.wheel(0, 300_000);
  await expect(page.getByRole("link", { name: /host-0[1-9]/ }).first()).toBeVisible();

  const started = Date.now();
  await page.getByLabel("Search assets").fill("host-09999");
  await expect(page.getByRole("status")).toHaveText("1 asset");
  expect(Date.now() - started).toBeLessThan(2_000);
});
