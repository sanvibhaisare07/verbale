import { test, expect } from "@playwright/test";
test("daily epigraph, discovery, notes, multi-collection editing and offline archive", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 360, height: 790 });
  await page.goto("/");
  const btn = (name: string) => page.getByRole("button", { name, exact: true });
  const daily = page.locator(".daily blockquote");
  await expect(daily).toBeVisible();
  const text = await daily.textContent();
  await btn("Save").click();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await expect(daily).toHaveText(text!);
  await expect(page.locator(".epigraph button[aria-pressed=true]")).toHaveCount(
    1,
  );
  await btn("Open The Quotebook →").click();
  await page.getByText(/Daily genres/).click();
  await page.getByLabel("Friendship", { exact: true }).check();
  await btn("Serendipity ↗").click();
  await expect(page.locator("blockquote")).toHaveCount(2);
  await expect(daily).toHaveText(text!);
  await btn("Close discovery").click();
  await page.getByText(/Add reflection/).click();
  await page.getByLabel("Personal notes").fill("My marginalia");
  for (const name of ["First", "Second"]) {
    await page.getByLabel("Collection name").fill(name);
    await btn("Create & add").click();
  }
  await btn("My Collections").click();
  await btn("First · 1").click();
  await expect(page.locator("blockquote")).toHaveText(text!);
  page.once("dialog", (dialog) => dialog.accept("Renamed"));
  await btn("Rename").first().click();
  await expect(btn("Renamed · 1")).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await btn("Delete collection").first().click();
  await btn("Second · 1").click();
  await expect(page.locator("blockquote")).toHaveText(text!);
  await context.setOffline(true);
  await page.reload();
  await expect(daily).toHaveText(text!);
  await page.locator(".bookTabs").getByText("Saved").click();
  await page.getByText(/Read or edit/).click();
  await expect(page.getByLabel("Personal notes")).toHaveValue("My marginalia");
  await btn("Archive").click();
  await expect(daily).toHaveText(text!);
  await btn("Explore").click();
  await page.getByLabel("Search quotations").fill("marriage of true minds");
  await page
    .getByLabel("Author", { exact: true })
    .selectOption({ label: "William Shakespeare" });
  await page
    .getByLabel("Genre", { exact: true })
    .selectOption({ label: "Love & Romance" });
  await expect(page.locator("blockquote")).toHaveCount(1);
  await expect(page.locator("blockquote")).toContainText("true minds");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: ".cache/quote-phone.png" });
  await context.setOffline(false);
});
test("automatic midnight rotation follows the configured zone and holds today stable", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2027-03-16T03:59:20Z") });
  await page.goto("/#settings/1");
  await page
    .getByRole("combobox", { name: "Time zone" })
    .selectOption("America/New_York");
  await page.goto("/#quotebook/60");
  const card = page.locator(".epigraph.daily");
  await expect(card.locator("time")).toHaveAttribute("datetime", "2027-03-15");
  const start = await card.locator("blockquote").textContent();
  await page.getByText(/Daily genres/).click();
  await page.getByLabel("Friendship", { exact: true }).check();
  await expect(card.locator("blockquote")).toHaveText(start!);
  await page.clock.fastForward(46000);
  await expect(card.locator("time")).toHaveAttribute("datetime", "2027-03-16");
  await expect(card.locator("blockquote")).not.toHaveText(start!);
  await expect(card.getByText("Friendship", { exact: true })).toBeVisible();
  await page.getByText("Archive", { exact: true }).click();
  await expect(page.locator("time")).toHaveCount(2);
});
test("personal quotation edit, export and recovery into another browser", async ({
  page,
  browser,
}) => {
  await page.goto("/#quotebook/1");
  await page.getByText("Personal Quotes", { exact: true }).click();
  await page.getByText("Add quotation", { exact: true }).click();
  await page.getByLabel("Quotation text").fill("First draft");
  await page.getByLabel("Author or speaker").fill("A reader");
  await page.getByText("Save quotation").click();
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await page
    .getByLabel("Quotation text")
    .fill("Another afternoon in the stacks.");
  await page.getByText("Save quotation").click();
  await page.getByText(/Add reflection/).click();
  await page.getByLabel("Collection name").fill("Desk");
  await page.getByText("Create & add").click();
  const exported = page.waitForEvent("download");
  await page.getByText("Export Quotebook").click();
  const file = await (await exported).path();
  const other = await browser.newPage();
  await other.goto("/#backup/1");
  await other.getByLabel("Backup file").setInputFiles(file!);
  await other.getByRole("button", { name: "Merge", exact: true }).click();
  await other.goto("/#quotebook/1");
  await other.getByText("My Collections", { exact: true }).click();
  await other.getByText("Desk · 1").click();
  await expect(other.locator("blockquote")).toHaveText(
    "Another afternoon in the stacks.",
  );
  await other.close();
});
