import { test, expect } from "@playwright/test";
for (const width of [1893, 1024, 390])
  test("overview " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 1893 ? 820 : 880 });
    await page.goto("/");
    await expect(
      page.getByText("Say what you mean.", { exact: false }),
    ).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: ".cache/dashboard" + width + ".png" });
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBeTruthy();
    if (width <= 1024) await page.getByLabel("Menu", { exact: true }).click();
    const idioms = page.locator("nav button").filter({ hasText: "Idioms" });
    await expect(idioms).toHaveCount(1);
    await expect(idioms).toHaveText(/05\s*Idioms/);
    await expect(
      page.locator("nav button:has-text('Idioms') + button"),
    ).toHaveText(/06\s*Today’s Quiz/);
    await idioms.click();
    await expect(
      page.getByRole("heading", { name: "poisoned chalice" }),
    ).toBeVisible();
    if (width <= 1024) await page.getByLabel("Menu", { exact: true }).click();
    await page.locator("nav").getByText("Vocabulary", { exact: false }).click();
    await expect(
      page.getByRole("heading", { name: "perspicacious" }),
    ).toBeVisible();
    await page.getByText("Mark learned").click();
    await expect(
      page.getByRole("heading", { name: "obsequious" }),
    ).toBeVisible();
    await page.reload();
    await expect(page.getByText("1 of 17 studied")).toBeVisible();
    await page.getByLabel("Scope").selectOption("all");
    await page.getByLabel("Search terms or meanings").fill("obsequious");
    await expect(
      page.getByRole("heading", { name: "obsequious" }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBeTruthy();
  });
test("offline draft, submission, backup and retry survive reload", async ({
  page,
  context,
}) => {
  await page.goto("/#writing/1");
  await page
    .getByLabel("Your draft")
    .fill("The facts alone conceal the sequence.");
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page.getByText("Submission history · 1")).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.waitForTimeout(450);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByLabel("Your draft")).toHaveValue(
    "The facts alone conceal the sequence.",
  );
  await page.goto("/#quiz/1");
  await page.getByText("Start session").click();
  const q = page.locator(".question");
  if (await q.locator("input").count()) {
    await q.locator("input").fill("wrong");
    await q.getByText("Check answer").click();
  } else await q.locator(".list button").first().click();
  await expect(q.getByText("Continue →")).toBeVisible();
  await page.waitForTimeout(350);
  await page.reload();
  await expect(q.getByText(/1 attempts/)).toBeVisible();
  await context.setOffline(false);
  await page.goto("/#backup/1");
  const wait = page.waitForEvent("download");
  await page.getByText("Export full backup").click();
  const file = await (await wait).path();
  await page.getByLabel("Backup file").setInputFiles(file!);
  await expect(page.getByText(/1 submissions/)).toBeVisible();
  await page.getByRole("button", { name: "Merge", exact: true }).click();
  await page.getByLabel("Backup file").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await expect(page.getByText(/incomplete or incompatible/)).toBeVisible();
});
test("personal records and microphone", async ({ page }) => {
  await page.goto("/#personal/1");
  await page.getByLabel("Term", { exact: true }).fill("periphrasis");
  await page
    .getByLabel("Meaning", { exact: true })
    .fill("An indirect way of saying something.");
  await page.getByText("Add entry").click();
  await page.reload();
  await expect(page.getByText("periphrasis")).toBeVisible();
  await page.goto("/#speaking/1");
  await page.getByText("● Record").click();
  await page.getByText("Pause", { exact: true }).click();
  await page.getByText("Resume", { exact: true }).click();
  await page.waitForTimeout(1000);
  await page.getByText("Stop & save").click();
  await page.getByText("Play", { exact: true }).click();
  await expect(page.locator("audio")).toBeVisible();
});
