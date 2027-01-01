import { test, expect } from "@playwright/test";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

test("a new service worker preserves bookmarks and collections on the same origin", async ({
  page,
  context,
  baseURL,
}) => {
  // Simulate two successive production builds without changing the built files.
  let edition = "first";
  const worker = readFileSync("scripts/worker.js", "utf8");
  const proxy = createServer(async (req, res) => {
    if (req.url === "/sw.js") {
      res.setHeader("content-type", "application/javascript");
      res.end(worker.replace("BUILD_VERSION", edition));
      return;
    }
    try {
      const path = new URL(req.url!, baseURL).pathname;
      const response = await fetch(baseURL + path);
      res.writeHead(response.status, {
        "content-type": response.headers.get("content-type") || "text/plain",
      });
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch {
      res.writeHead(502).end();
    }
  });
  await new Promise<void>((resolve) => proxy.listen(0, "127.0.0.1", resolve));
  const address = proxy.address();
  if (!address || typeof address === "string") throw Error("Missing test port");
  const url = "http://127.0.0.1:" + address.port + "/#quotebook/1";
  try {
    await page.goto(url);
    const text = await page.locator(".daily blockquote").textContent();
    await page.getByText(/Add reflection/).click();
    await page.getByLabel("Collection name").fill("Keep across updates");
    await page.getByText("Create & add").click();
    await expect(
      page.getByText("Saved locally", { exact: true }),
    ).toBeVisible();
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    edition = "second";
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      await reg.update();
    });
    await expect
      .poll(() =>
        page.evaluate(
          async () => !!(await navigator.serviceWorker.ready).waiting,
        ),
      )
      .toBe(true);
    // Keep the origin free of clients until the waiting worker has activated.
    const nextWorker = context.serviceWorkers().at(-1)!;
    await page.close();
    await expect
      .poll(() => nextWorker.evaluate(() => caches.keys()), { timeout: 15000 })
      .toEqual(["verbale-v2-second"]);
    const after = await context.newPage();
    await after.goto(url);
    await expect
      .poll(() => after.evaluate(() => caches.keys()))
      .toEqual(["verbale-v2-second"]);
    await after.getByText("My Collections", { exact: true }).click();
    await after.getByText("Keep across updates · 1").click();
    await expect(after.locator("article blockquote")).toHaveText(text!);
    await expect(
      after.locator("article button[aria-pressed=true]"),
    ).toHaveCount(1);
  } finally {
    proxy.close();
    proxy.closeAllConnections();
  }
});
