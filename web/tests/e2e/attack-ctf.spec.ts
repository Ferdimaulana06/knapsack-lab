import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("AttackLab: Worker brute force, MITM, 1623 equivalent keys, decrypt, and cancel", async ({
  page,
}) => {
  const cspViolations: string[] = [];
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (e) => {
      (window as unknown as { __csp?: string[] }).__csp ??= [];
      (window as unknown as { __csp: string[] }).__csp.push(
        `${e.violatedDirective}: ${e.blockedURI}`,
      );
    });
  });

  await page.goto("/lab/attack", { waitUntil: "networkidle" });
  const lab = page.locator('section[aria-label="Attack Lab Merkle-Hellman"]');
  await lab.scrollIntoViewIfNeeded();

  // Brute force via Worker
  const bfBtn = lab.getByRole("button", { name: /Jalankan Brute Force pada C = 147/i });
  await expect(async () => {
    await bfBtn.click();
    await expect(lab.getByText(/Brute Force menemukan:\s*10110/i)).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 8000 });

  // MITM via Worker
  await lab.getByRole("button", { name: /Jalankan MITM pada C = 147/i }).click();
  await expect(lab.getByText(/MITM menemukan:\s*10110/i)).toBeVisible();

  // Equivalent keys (1623) via Worker + decrypt
  await lab.getByRole("button", { name: /Cari Kunci Setara/i }).click();
  await expect(lab.getByText(/Ditemukan\s*1623\s*kunci setara/i)).toBeVisible({ timeout: 15000 });
  await lab.getByRole("button", { name: /Dekripsi C = 147 dengan Kunci Setara #1/i }).click();
  await expect(
    lab.getByText(/Berhasil mendekripsi dengan kunci setara #1:\s*10110/i),
  ).toBeVisible();

  // Cancel test
  await lab.getByRole("button", { name: /Cari Kunci Setara/i }).click();
  const cancelBtn = lab.getByRole("button", { name: /Batal Pencarian/i });
  if (await cancelBtn.isVisible()) {
    await cancelBtn.click();
    await expect(lab.getByText(/Pencarian dibatalkan/i)).toBeVisible();
  }

  // LLL 16-bit low density succeeds & high density fails honestly
  await lab.getByRole("button", { name: /Uji LLL 16-bit \(Kepadatan Rendah\)/i }).click();
  await expect(lab.getByText(/Berhasil menemukan 1011001010011010/i)).toBeVisible({
    timeout: 15000,
  });

  await lab.getByRole("button", { name: /Uji LLL 16-bit \(Kepadatan Tinggi\)/i }).click();
  await expect(lab.getByText(/Gagal menemukan bit target/i)).toBeVisible({ timeout: 15000 });

  const axe = await new AxeBuilder({ page }).analyze();
  const bad = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad).toEqual([]);

  const inPageCsp = await page.evaluate(
    () => (window as unknown as { __csp?: string[] }).__csp ?? [],
  );
  expect([...cspViolations, ...inPageCsp]).toEqual([]);
});

test("CtfSandbox: challenge mode, re-encryption verify, limits, and lattice fallback", async ({
  page,
}) => {
  await page.goto("/lab/ctf", { waitUntil: "networkidle" });
  const lab = page.locator('section[aria-label="CTF Sandbox Knapsack"]');
  await lab.scrollIntoViewIfNeeded();

  // Select Challenge 1 (n=6) and solve via Worker
  const chalBtn = lab.getByRole("button", { name: /Tantangan 1/i });
  await expect(async () => {
    await chalBtn.click();
    await expect(lab.getByText(/n = 6 · Metode otomatis/i)).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 5000 });

  await lab.getByRole("button", { name: /Jalankan Solver Worker/i }).click();
  await expect(lab.getByText(/Solusi bit:/i)).toBeVisible({ timeout: 5000 });

  // Verify candidate re-encryption
  await lab.locator("#ctf-cand").fill("000000");
  await lab.getByRole("button", { name: /Periksa dengan Enkripsi Ulang/i }).click();
  await expect(lab.getByText(/Belum cocok|Benar!/i)).toBeVisible();

  // Reject > 36 elements cleanly (lattice required)
  await lab.locator("#ctf-pub").fill(new Array(37).fill("10").join(", "));
  await expect(lab.getByText(/Memerlukan Serangan Lattice \(n > 36\)/i)).toBeVisible();

  // Reject > 128 elements & > 512 digits without freezing
  await lab.locator("#ctf-pub").fill(new Array(129).fill("10").join(", "));
  await expect(lab.getByRole("alert")).toContainText(/melebihi batas/i);

  await lab.locator("#ctf-pub").fill("9".repeat(513));
  await expect(lab.getByRole("alert")).toContainText(/melebihi batas/i);
});

test("AttackLab under 4x CPU throttling stays responsive", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "CPU throttling measured on desktop Chromium");
  const client = await page.context().newCDPSession(page);
  await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });

  await page.goto("/lab/attack", { waitUntil: "networkidle" });
  const lab = page.locator('section[aria-label="Attack Lab Merkle-Hellman"]');
  await lab.scrollIntoViewIfNeeded();

  const start = Date.now();
  await lab.getByRole("button", { name: /Cari Kunci Setara/i }).click();
  await expect(lab.getByText(/Ditemukan\s*1623\s*kunci setara/i)).toBeVisible({ timeout: 25000 });
  const elapsed = Date.now() - start;
  console.log(`4x CPU throttled equivalentKeys (q'<2000) wall time: ${elapsed} ms`);
  expect(elapsed).toBeLessThan(25000);
});
