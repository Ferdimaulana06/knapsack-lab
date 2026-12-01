import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const designDir = resolve(__dirname, "../../../docs/design");

test("styleguide passes a11y, layout, SVG CSP, touch target, keyboard, and reduced-motion checks", async ({
  page,
}, testInfo) => {
  mkdirSync(designDir, { recursive: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const response = await page.goto("/dev/styleguide", { waitUntil: "networkidle" });
  expect(response?.status()).toBe(200);

  // Wait for React island hydration
  const player = page.locator(".kl-player");
  await expect(player).toBeVisible();
  await expect(page.locator(".kl-player-counter")).toContainText("Langkah 1 / 5");

  // No horizontal scroll
  const hasHorizontalScroll = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasHorizontalScroll).toBe(false);

  // No inline style attribute on BlockRuler SVG or its children
  const svgInlineStyleCount = await page.evaluate(() => {
    const svgs = document.querySelectorAll(".kl-ruler-svg, .kl-ruler-svg *");
    let count = 0;
    for (const el of svgs) {
      if (el.hasAttribute("style")) count++;
    }
    return count;
  });
  expect(svgInlineStyleCount).toBe(0);

  // Touch targets >= 44px
  const smallTargets = await page.evaluate(() => {
    const els = document.querySelectorAll(".kl-btn, .kl-bit-btn, .kl-select");
    const bad: string[] = [];
    for (const el of els) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && (rect.width < 43.5 || rect.height < 43.5)) {
        bad.push(
          `${el.tagName}.${el.className}: ${rect.width.toFixed(1)}x${rect.height.toFixed(1)}`,
        );
      }
    }
    return bad;
  });
  expect(smallTargets).toEqual([]);

  // Keyboard controls on StepPlayer
  const playBtn = page.getByRole("button", { name: "Putar animasi langkah" });
  await playBtn.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".kl-player-counter")).toContainText("Langkah 2 / 5");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".kl-player-counter")).toContainText("Langkah 1 / 5");
  await page.locator(".kl-select").focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "Jeda animasi langkah" })).toBeVisible();
  await page.keyboard.press("Space");

  // Axe accessibility scan
  const axeResults = await new AxeBuilder({ page }).analyze();
  const seriousOrCritical = axeResults.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical",
  );
  expect(seriousOrCritical).toEqual([]);

  // Capture screenshot for human review
  await page.screenshot({
    path: resolve(designDir, `styleguide-${testInfo.project.name}.png`),
    fullPage: true,
  });
});
