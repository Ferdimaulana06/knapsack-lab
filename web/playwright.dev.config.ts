import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "**/styleguide.spec.ts",
  fullyParallel: false,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:4322",
  },
  webServer: {
    command: "npm run dev -- --port 4322 --host 127.0.0.1",
    url: "http://127.0.0.1:4322/dev/styleguide",
    reuseExistingServer: false,
    timeout: 60000,
  },
  projects: [
    { name: "mobile-small", use: { viewport: { width: 360, height: 640 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 } } },
    { name: "tablet", use: { viewport: { width: 768, height: 1024 } } },
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
  ],
});
