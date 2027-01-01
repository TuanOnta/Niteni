import { approvedAssessment, expect, logTest, setUp, test } from "./niteni";

/** The smallest picture there is: one pixel. */
const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);

test("a missed test becomes a finding, and a passed retest closes it", async ({ page }) => {
  await setUp(page);
  await approvedAssessment(page, "Passwords in deployment files");
  await logTest(page, {
    activity: "Searched deployment files for a planted test password.",
    technique: "T1552.001",
    asset: "build01.example.test",
    outcome: "Missed",
  });

  await page.getByRole("article").getByRole("button", { name: "Write a finding" }).click();
  const dialog = page.getByRole("dialog", { name: "Write a finding" });
  await dialog.getByLabel("Start from a write-up").fill("shared files, or files that many");
  await expect(dialog.getByText("No write-up matches.")).toBeVisible();
  await dialog.getByLabel("Start from a write-up").fill("files that many people");
  await dialog.getByRole("button", { name: /Passwords are in files/ }).click();

  // What the test already said is still there, together with the write-up.
  await expect(dialog.getByLabel("What is wrong, in one line?")).toHaveValue(
    "Passwords are in files that many people can read",
  );
  await expect(dialog.getByText("build01.example.test")).toBeVisible();
  await expect(dialog.getByLabel("How to see it")).toHaveValue(/planted test password/);
  await dialog.getByLabel("Who fixes it?").fill("Platform team");
  await dialog.getByLabel("Due").fill("2020-01-01");
  await dialog.getByRole("button", { name: "Save finding" }).click();

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Passwords are in files that many people can read",
  );
  await expect(page.getByText(/days overdue/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Passwords in deployment files" })).toBeVisible();

  await page.getByRole("button", { name: "The fix is in place" }).click();
  await page.getByRole("button", { name: "Add to the history" }).click();
  await page.getByRole("button", { name: "The retest passed" }).click();
  const step = page.getByRole("dialog", { name: "The retest passed" });
  await step.getByRole("button", { name: "Add to the history" }).click();
  await expect(step.getByText("Say what you tested, and what you saw.")).toBeVisible();
  await step.getByLabel("What did you test").fill("Searched again. Nothing left.");
  await step.getByRole("button", { name: "Add to the history" }).click();

  const history = page.getByRole("complementary", { name: "History" });
  await expect(history.getByRole("listitem")).toHaveCount(3);
  await expect(page.getByText("Closed", { exact: true })).toBeVisible();

  await page.goto("/findings");
  await expect(page.getByText("Nothing here.")).toBeVisible();
  await page.getByLabel("Show").selectOption("Closed");
  await expect(page.getByRole("link", { name: /Passwords are in files/ })).toBeVisible();
});

test("proof is added, looked at and deleted", async ({ page }) => {
  await setUp(page);
  await page.goto("/findings");
  await page.getByRole("button", { name: "Write a finding" }).click();
  await page.getByLabel("What is wrong, in one line?").fill("Default password on the printer");
  await page.getByLabel("Where?").fill("printer01");
  await page.getByRole("button", { name: "Save finding" }).click();

  await page.getByLabel("Files that prove it").setInputFiles([
    { name: "sign-in page.png", mimeType: "image/png", buffer: PIXEL },
    { name: "answer.txt", mimeType: "text/plain", buffer: Buffer.from("HTTP/1.1 200 OK") },
  ]);
  const picture = page.getByRole("button", { name: /sign-in page.png/ });
  await expect(picture.getByRole("img")).toBeVisible();

  await page.getByRole("button", { name: /answer.txt/ }).click();
  const file = page.getByRole("dialog", { name: "answer.txt" });
  await expect(file.getByText("HTTP/1.1 200 OK")).toBeVisible();
  const download = page.waitForEvent("download");
  await file.getByRole("button", { name: "Download" }).click();
  expect((await download).suggestedFilename()).toBe("answer.txt");
  await file.getByRole("button", { name: "Delete" }).click();
  await page
    .getByRole("dialog", { name: "Delete answer.txt?" })
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(page.getByRole("button", { name: /answer.txt/ })).toBeHidden();

  // A saved picture can stand inside the text.
  const id = await page.evaluate(async () => {
    const token = localStorage.getItem("niteni.session");
    const answer = await fetch("/api/findings/1", {
      headers: { Authorization: `Bearer ${token}` },
    });
    return (await answer.json()).evidence[0].id as number;
  });
  await page.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("How to see it").fill(`![The sign-in page](evidence:${id})`);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("img", { name: "The sign-in page" })).toBeVisible();
});

test("a screenshot can be pasted", async ({ page }) => {
  await setUp(page);
  await page.goto("/findings");
  await page.getByRole("button", { name: "Write a finding" }).click();
  await page.getByLabel("What is wrong, in one line?").fill("Default password on the printer");
  await page.getByRole("button", { name: "Save finding" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Proof" })).toBeVisible();
  await page.evaluate((data) => {
    const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
    const clipboardData = new DataTransfer();
    clipboardData.items.add(new File([bytes], "image.png", { type: "image/png" }));
    document.dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true }));
  }, PIXEL.toString("base64"));
  await expect(
    page.getByRole("button", { name: /screenshot-\d{4}-\d{2}-\d{2}-\d{6}.png/ }),
  ).toBeVisible();
});

test("a password in a note is noticed and hidden", async ({ page }) => {
  await setUp(page);
  await page.goto("/findings");
  await page.getByRole("button", { name: "Write a finding" }).click();
  const proof = page.getByLabel("How to see it");
  await proof.fill("Found DB_PASSWORD=Winter2026! in deploy.env");
  await expect(page.getByText(/This looks like it contains a password/)).toBeVisible();
  await page.getByRole("button", { name: "Hide it" }).click();
  await expect(proof).toHaveValue("Found DB_PASSWORD=[password hidden] in deploy.env");
  await expect(page.getByText(/This looks like it contains/)).toBeHidden();
});

test("an own write-up is kept and used again", async ({ page }) => {
  await setUp(page);
  await page.goto("/findings/write-ups");
  // Saving during the very first load would leave the old list on the screen.
  await expect(page.getByRole("status")).toHaveText(/\d+ write-ups/);
  await page.getByRole("button", { name: "Add your own" }).click();
  await page.getByLabel("What is wrong, in one line?").fill("Badge readers trust every card");
  await page.getByLabel("What is wrong", { exact: true }).fill("The reader never checks the list.");
  await page.getByRole("button", { name: "Add to the library" }).click();

  const entry = page.getByRole("listitem").filter({ hasText: "Badge readers trust every card" });
  await expect(entry.getByText("Yours")).toBeVisible();
  await entry.getByText("Badge readers trust every card").click();
  await entry.getByRole("button", { name: "Use it for a finding" }).click();
  await page.getByRole("button", { name: "Save finding" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Badge readers trust every card",
  );
  await expect(page.getByText("The reader never checks the list.")).toBeVisible();
});

test("many places can be pasted at once, and are suggested later", async ({ page }) => {
  await setUp(page);
  await page.goto("/findings");
  await page.getByRole("button", { name: "Write a finding" }).click();
  await page.getByLabel("What is wrong, in one line?").fill("Old TLS versions");
  await page.getByLabel("Where?").focus();
  await page.evaluate(() => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text", "web01.example.test\nweb02.example.test\nWEB01.example.test\n");
    document.activeElement?.dispatchEvent(
      new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }),
    );
  });
  const chosen = page.getByRole("list", { name: "Chosen places" }).getByRole("listitem");
  await expect(chosen, "the same name counts once").toHaveCount(2);
  await page.getByRole("button", { name: "Remove web01.example.test" }).click();
  await expect(chosen).toHaveCount(1);
  await page.getByRole("button", { name: "Save finding" }).click();
  await expect(chosen, "the form is closed").toHaveCount(0);
  await expect(page.getByRole("listitem").getByText("web02.example.test")).toBeVisible();

  // The same name keeps everything about one host together, so it is offered again.
  await page.goto("/findings");
  await page.getByLabel("Search findings").fill("WEB02");
  await expect(page.getByRole("link", { name: "Old TLS versions" })).toBeVisible();
  await page.getByRole("button", { name: "Write a finding" }).click();
  await page.getByLabel("Where?").fill("web");
  await expect(page.locator('datalist option[value="web02.example.test"]')).toBeAttached();
  await expect(page.locator('datalist option[value="web01.example.test"]')).toHaveCount(0);
});
