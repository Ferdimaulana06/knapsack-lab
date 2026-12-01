import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/mulai",
  "/belajar",
  "/belajar/01-masalah-tas",
  "/belajar/02-varian",
  "/belajar/03-subset-sum",
  "/belajar/04-superincreasing",
  "/belajar/05-trapdoor",
  "/belajar/06-merkle-hellman",
  "/belajar/07-mengapa-jebol",
  "/belajar/08-knapsack-ctf",
  "/lab",
  "/lab/superincreasing",
  "/lab/knapsack01",
  "/lab/subset-sum",
  "/lab/merkle-hellman",
  "/lab/text-blocks",
  "/lab/attack",
  "/lab/ctf",
  "/kode",
  "/kode/knapsack01",
  "/analisis",
  "/quiz",
  "/quiz/01-masalah-tas",
  "/glosarium",
  "/referensi",
  "/tentang",
];

for (const route of routes) {
  test(`route ${route} passes status, CSP, origin, layout, and axe checks`, async ({ page }) => {
    const cspViolations: string[] = [];
    const externalRequests: string[] = [];
    const consoleErrors: string[] = [];

    await page.addInitScript(() => {
      document.addEventListener("securitypolicyviolation", (e) => {
        (window as unknown as { __cspViolations?: string[] }).__cspViolations ??= [];
        (window as unknown as { __cspViolations: string[] }).__cspViolations.push(
          `${e.violatedDirective}: ${e.blockedURI}`,
        );
      });
    });

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        if (text.toLowerCase().includes("content security policy")) {
          cspViolations.push(text);
        } else {
          consoleErrors.push(text);
        }
      }
    });

    page.on("request", (req) => {
      const url = new URL(req.url());
      if (url.origin !== "http://127.0.0.1:4321" && url.protocol !== "data:") {
        externalRequests.push(req.url());
      }
    });

    const response = await page.goto(route, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);

    const inPageCsp = await page.evaluate(
      () => (window as unknown as { __cspViolations?: string[] }).__cspViolations ?? [],
    );
    expect([...cspViolations, ...inPageCsp]).toEqual([]);
    expect(externalRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);

    const hasHorizontalScroll = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalScroll).toBe(false);

    const axeResults = await new AxeBuilder({ page }).analyze();
    const seriousOrCritical = axeResults.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(seriousOrCritical).toEqual([]);
  });
}

test("dev styleguide is excluded from production dist", async ({ page }) => {
  const response = await page.goto("/dev/styleguide");
  expect(response?.status()).toBe(404);
});
