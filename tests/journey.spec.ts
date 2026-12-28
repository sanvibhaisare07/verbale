import { test, expect } from "@playwright/test";
test("all practice screens fit on a narrow phone and the surprise prompt stays hidden", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/");
  await expect(
    page.getByText("Say what you mean.", { exact: false }),
  ).toBeVisible();
  for (const route of [
    "vocab",
    "writing",
    "speaking",
    "pron",
    "quiz",
    "idiom",
    "pair",
    "precision",
    "phrase",
    "literary",
    "refine",
    "impromptu",
    "elocution",
    "review",
    "weak",
    "personal",
    "debate",
    "assessment",
    "analytics",
    "settings",
    "backup",
  ]) {
    await page.goto("/#" + route + "/1");
    await expect(page.getByLabel("Practice day")).toHaveValue("1");
    await page.waitForTimeout(120);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      route,
    ).toBe(true);
    if (route === "impromptu") {
      await expect(page.getByText(/a panel calls/i)).toHaveCount(0);
      await page.getByText("Reveal topic & start").click();
      await expect(page.getByText(/a panel calls/i)).toBeVisible();
    }
  }
  expect(errors).toEqual([]);
});
test("contextual response and failed feedback preserve the original work", async ({
  page,
}) => {
  await page.goto("/#vocab/1");
  await page.getByText(/Practise using this language/).click();
  const phrase = "Her perspicacious analysis changed our view.";
  await page.getByLabel(/Use the expression/).fill(phrase);
  await page.getByText("Save response").click();
  await page.getByText("Check with AI").click();
  await expect(page.getByText(/AI unavailable/)).toBeVisible();
  await page.reload();
  await page.getByText(/Practise using this language/).click();
  await expect(page.getByText(phrase)).toBeVisible();
});
test("preview does not advance current day or complete activities", async ({
  page,
}) => {
  await page.goto("/#overview/1");
  await page.getByRole("button", { name: "Day 60", exact: true }).click();
  await expect(page.getByText("Day 60 practice")).toBeVisible();
  await expect(page.locator(".current strong")).toHaveText("01");
  await expect(page.locator(".checked")).toHaveCount(0);
  await page.getByText("← Current day").click();
  await expect(page.getByText("Today’s practice")).toBeVisible();
});
