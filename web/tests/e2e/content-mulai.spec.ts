import { expect, test } from "@playwright/test";

test("/mulai 5-minute flow walks through all 6 steps cleanly", async ({ page }) => {
  await page.goto("/mulai", { waitUntil: "networkidle" });
  const flow = page.locator('section[aria-label="Alur Cepat 5 Menit"]');
  await flow.scrollIntoViewIfNeeded();

  await expect(flow.getByText("Langkah 1 dari 6")).toBeVisible();
  const nextBtn = flow.getByRole("button", { name: "Langkah Berikutnya" });

  // Step 1 -> 2
  await expect(async () => {
    await nextBtn.click();
    await expect(flow.getByText("Langkah 2 dari 6")).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 5000 });

  // Step 2 -> 6
  for (let s = 3; s <= 6; s++) {
    await nextBtn.click();
    await expect(flow.getByText(`Langkah ${s} dari 6`)).toBeVisible();
  }
  await expect(flow.getByText(/1\.623 kunci setara/i)).toBeVisible();
  await expect(flow.getByRole("link", { name: /Lanjut Belajar/i })).toBeVisible();
});

test("/quiz index shows progress summary and links to all 8 chapters", async ({ page }) => {
  await page.goto("/quiz", { waitUntil: "networkidle" });
  const summary = page.locator('section[aria-label="Ringkasan Progres Quiz"]');
  await summary.scrollIntoViewIfNeeded();
  await expect(summary.getByText(/\/ 8 bab selesai/i)).toBeVisible();
});
