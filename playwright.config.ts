import { defineConfig, devices } from "@playwright/test";

// Not 4321, so a running `astro dev` is never reused instead of the production preview.
const PORT = 4322;
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  // Chromium only for now (docs/decisions.md D10).
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile-360",
      use: { ...devices["Desktop Chrome"], viewport: { width: 360, height: 740 }, isMobile: true },
    },
  ],
  // Tests run against a production build of the fixture content
  // (tests/fixtures/projects, docs/decisions.md D27) in its own folder, so the
  // real `dist/` is never touched. Always a fresh build: no server reuse.
  webServer: {
    command: `pnpm astro build --outDir dist-e2e && pnpm astro preview --outDir dist-e2e --port ${PORT}`,
    env: { PROJECTS_DIR: "./tests/fixtures/projects" },
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
