import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("CSP 'wasm-unsafe-eval' is isolated strictly to /kode/playground", async ({ page }) => {
  for (const strictRoute of [
    "/",
    "/mulai/",
    "/belajar/04-superincreasing/",
    "/lab/attack/",
    "/kode/",
  ]) {
    const resp = await page.goto(strictRoute);
    const csp = resp?.headers()["content-security-policy"] ?? "";
    expect(csp).toContain("script-src 'self'");
    expect(csp).not.toContain("'wasm-unsafe-eval'");
  }

  const pgResp = await page.goto("/kode/playground/");
  const pgCsp = pgResp?.headers()["content-security-policy"] ?? "";
  expect(pgCsp).toContain("'wasm-unsafe-eval'");
});

test("Pyodide playground lazy-loads only on consent, runs knapsack_lab offline/self-hosted, and passes axe", async ({
  page,
}) => {
  test.setTimeout(60_000);
  const pyodideRequests: string[] = [];
  const externalRequests: string[] = [];
  const cspViolations: string[] = [];

  page.on("request", (req) => {
    const url = new URL(req.url());
    if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost" && url.protocol !== "data:") {
      externalRequests.push(url.href);
    }
    if (url.pathname.includes("/pyodide/")) {
      pyodideRequests.push(url.pathname);
    }
  });
  page.on("pageerror", (err) => cspViolations.push(err.message));

  await page.goto("/kode/playground/", { waitUntil: "networkidle" });
  expect(pyodideRequests).toEqual([]);

  const loadBtn = page.getByRole("button", { name: /Muat Python/i });
  await expect(loadBtn).toBeVisible();
  await loadBtn.click();

  await expect(page.getByText(/Pyodide siap/i)).toBeVisible({ timeout: 30_000 });
  expect(pyodideRequests.length).toBeGreaterThan(0);

  await page.getByRole("button", { name: /Jalankan Fungsi Python/i }).click();
  await expect(page.locator(".kl-code-output")).toContainText('"ciphertext": 147', {
    timeout: 15_000,
  });

  expect(externalRequests).toEqual([]);
  expect(cspViolations).toEqual([]);

  const axe = await new AxeBuilder({ page }).analyze();
  const bad = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(bad).toEqual([]);
});
