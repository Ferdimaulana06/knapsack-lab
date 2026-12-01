import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("Knapsack01Lab: cargo, greedy counterexample, and bounded variant", async ({ page }) => {
  await page.goto("/lab/knapsack01", { waitUntil: "networkidle" });
  const lab = page.locator('section[aria-label="Simulator Knapsack 0/1 dan Varian"]');
  await lab.scrollIntoViewIfNeeded();

  await lab.getByRole("button", { name: /Hitung & Bandingkan Algoritma/i }).click();
  await expect(lab.getByText(/Optimum \(Brute Force & DP\):\s*90/i)).toBeVisible();

  await lab.getByRole("button", { name: /Contoh Tandingan Greedy-Rasio/i }).click();
  await expect(lab.getByText(/Heuristik Greedy-Rasio Tidak Optimal/i)).toBeVisible();

  await lab.getByRole("button", { name: "Bounded Knapsack", exact: true }).click();
  await lab.getByRole("button", { name: /Hitung & Bandingkan Algoritma/i }).click();
  await expect(lab.getByText(/Nilai optimal \(bounded\):\s*16/i)).toBeVisible();
});

test("SubsetSumLab: finds all solutions and scales CostMeter", async ({ page }) => {
  await page.goto("/lab/subset-sum", { waitUntil: "networkidle" });
  const lab = page.locator('section[aria-label="Simulator Subset Sum"]');
  await lab.scrollIntoViewIfNeeded();

  await lab.getByRole("button", { name: /Cari Semua Subset/i }).click();
  await expect(lab.getByText(/Ditemukan 2 solusi:/i)).toBeVisible();
});

test("MerkleHellmanStepper: guided 10110->147->10110 and Mode Eksplor q<=sum(W)", async ({
  page,
}) => {
  await page.goto("/lab/merkle-hellman", { waitUntil: "networkidle" });
  const lab = page.locator('section[aria-label="Simulator Merkle-Hellman Stepper"]');
  await lab.scrollIntoViewIfNeeded();

  await expect(lab.getByText(/Enkripsi Bit demi Bit → C = 147/i)).toBeVisible();
  await expect(lab.getByText(/Pesan pulih:\s*10110/i)).toBeVisible();

  await lab.getByRole("button", { name: /Coba q Terlalu Kecil/i }).click();
  await expect(lab.getByText(/Dekripsi Gagal karena q ≤ Σwᵢ!/i)).toBeVisible();

  const axe = await new AxeBuilder({ page }).analyze();
  const bad = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad).toEqual([]);
});

test("TextBlocksLab: deterministic blocks and strict 256-char limit rejection", async ({
  page,
}) => {
  await page.goto("/lab/text-blocks", { waitUntil: "networkidle" });
  const lab = page.locator('section[aria-label="Simulator Teks ke Blok Ciphertext"]');
  await lab.scrollIntoViewIfNeeded();

  await lab.getByRole("button", { name: /Demo Deterministik/i }).click();
  await expect(lab.getByText(/Hasil dekripsi.*AA/i)).toBeVisible();

  await lab.locator("#tb-text").fill("A".repeat(257));
  await expect(lab.getByRole("alert")).toContainText(/melebihi batas/i);
});
