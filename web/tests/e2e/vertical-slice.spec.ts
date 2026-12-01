import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const designDir = resolve(process.cwd(), "../docs/design");

test("chapter 04 vertical slice: predict -> play -> explore -> quiz -> localStorage", async ({
  page,
}, testInfo) => {
  mkdirSync(designDir, { recursive: true });
  const cspViolations: string[] = [];

  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (e) => {
      (window as unknown as { __csp?: string[] }).__csp ??= [];
      (window as unknown as { __csp: string[] }).__csp.push(
        `${e.violatedDirective}: ${e.blockedURI}`,
      );
    });
  });

  page.on("console", (msg) => {
    if (msg.type() === "error" && msg.text().toLowerCase().includes("content security policy")) {
      cspViolations.push(msg.text());
    }
  });

  const response = await page.goto("/belajar/04-superincreasing", { waitUntil: "networkidle" });
  expect(response?.status()).toBe(200);

  // Check no horizontal scroll
  const hasHScroll = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasHScroll).toBe(false);

  // Step 1: Scroll client:visible island into view, predict first (10110) then reveal
  const solver = page.locator('section[aria-label="Simulator Deret Superincreasing"]');
  await solver.scrollIntoViewIfNeeded();
  const bitButtons = solver.locator(".kl-bit-btn");
  await expect(bitButtons).toHaveCount(5);
  await expect(async () => {
    await bitButtons.nth(0).click();
    await expect(solver.getByText(/Jumlah tebakanmu:\s*2\b/i)).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 5000 });
  await bitButtons.nth(2).click();
  await bitButtons.nth(3).click();
  await expect(solver.getByText(/Jumlah tebakanmu:\s*23\b/i)).toBeVisible();

  await page.getByRole("button", { name: /Ungkap & Jalankan Greedy/i }).click();
  await expect(page.getByText(/Hasil Greedy:/i)).toBeVisible();
  await expect(page.getByText(/Tebakanmu tepat!/i)).toBeVisible();

  if (testInfo.project.name === "mobile-small") {
    await page.screenshot({
      path: resolve(designDir, "phase5-solver-mobile-small.png"),
      fullPage: false,
    });
  }

  // Step 2: StepPlayer advance
  await page.getByRole("button", { name: /Maju ke langkah berikutnya/i }).click();
  await expect(page.locator(".kl-player-counter")).toContainText("Langkah 2 / 5");

  // Step 3: Mode Eksplor failure
  await page.getByRole("button", { name: /Coba Deret Gagal/i }).click();
  await expect(page.getByText(/Greedy Gagal!/i)).toBeVisible();

  // Step 4: Quiz + localStorage persistence
  const quizSection = page.locator('section[aria-label*="Cek Pemahaman"]');
  await quizSection.scrollIntoViewIfNeeded();
  await quizSection.getByRole("button", { name: "2, 3, 6, 12" }).click();
  await quizSection.getByRole("button", { name: /Karena jumlah seluruh elemen/i }).click();
  await quizSection.getByRole("button", { name: "20 operasi" }).click();
  await quizSection
    .getByRole("button", { name: /Mengambil 8 lalu berhenti dengan sisa 1/i })
    .click();
  await quizSection.getByRole("button", { name: /Simpan & Periksa Semua Jawaban/i }).click();
  await expect(quizSection.getByText(/Progres tersimpan: skor 4\/4/i)).toBeVisible();

  // Reload and verify localStorage persisted
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByText(/Progres tersimpan: skor terakhir 4\/4/i)).toBeVisible();

  // Axe scan
  const axe = await new AxeBuilder({ page }).analyze();
  const bad = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad).toEqual([]);

  const inPageCsp = await page.evaluate(
    () => (window as unknown as { __csp?: string[] }).__csp ?? [],
  );
  expect([...cspViolations, ...inPageCsp]).toEqual([]);
});

test("chapter 04 survives when localStorage is denied", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("SecurityError: localStorage denied");
      },
    });
  });

  const response = await page.goto("/belajar/04-superincreasing", { waitUntil: "networkidle" });
  expect(response?.status()).toBe(200);

  const quizSection = page.locator('section[aria-label*="Cek Pemahaman"]');
  await quizSection.scrollIntoViewIfNeeded();
  const q1Opt = quizSection.getByRole("button", { name: "2, 3, 6, 12" });
  await expect(async () => {
    await q1Opt.click();
    await expect(q1Opt).toHaveAttribute("aria-pressed", "true", { timeout: 500 });
  }).toPass({ timeout: 5000 });
  await quizSection.getByRole("button", { name: /Karena jumlah seluruh elemen/i }).click();
  await quizSection.getByRole("button", { name: "20 operasi" }).click();
  await quizSection
    .getByRole("button", { name: /Mengambil 8 lalu berhenti dengan sisa 1/i })
    .click();
  await quizSection.getByRole("button", { name: /Simpan & Periksa Semua Jawaban/i }).click();
  await expect(quizSection.getByText(/penyimpanan lokal tidak tersedia/i)).toBeVisible();
});
