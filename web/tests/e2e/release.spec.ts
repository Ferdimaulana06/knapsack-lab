import { expect, test } from "@playwright/test";

test("presentation mode (?present=1) enlarges text, hides secondary nav, and exits cleanly", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.goto("/belajar/04-superincreasing/?present=1");
  await expect(page.locator("html")).toHaveClass(/present-mode/);

  const rootFontPx = await page.evaluate(() =>
    Number.parseFloat(getComputedStyle(document.documentElement).fontSize),
  );
  expect(rootFontPx).toBeGreaterThanOrEqual(20);

  await expect(page.locator(".site-nav")).toBeHidden();
  await expect(page.locator(".footer-links")).toBeHidden();
  await expect(page.locator(".present-exit")).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);

  await page.locator(".present-exit").click();
  await expect(page.locator("html")).not.toHaveClass(/present-mode/);
  await expect(page.locator(".site-nav")).toBeVisible();
  expect(errors).toEqual([]);
});

test("site and simulators run offline with external network blocked", async ({ page }) => {
  const externalBlocked: string[] = [];
  const errors: string[] = [];

  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "127.0.0.1" || url.hostname === "localhost" || url.protocol === "data:") {
      await route.continue();
    } else {
      externalBlocked.push(url.href);
      await route.abort();
    }
  });

  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  for (const path of [
    "/",
    "/mulai/",
    "/belajar/04-superincreasing/",
    "/lab/",
    "/lab/attack/",
    "/lab/ctf/",
    "/kode/",
    "/analisis/",
    "/quiz/",
  ]) {
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();
  }

  // Verify interactive simulator works offline
  await page.goto("/lab/");
  await expect(page.locator("h1").first()).toBeVisible();

  expect(externalBlocked).toEqual([]);
  expect(errors).toEqual([]);
});
