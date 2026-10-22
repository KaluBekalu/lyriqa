import { defineConfig } from "@playwright/test";

const isCI = Boolean(process.env.CI);
const port = 3077;

export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  globalTeardown: "./e2e/global-teardown.ts",
  // Screenshot and sketch specs are local design tooling, not regression tests.
  testIgnore: isCI ? ["**/screenshots.spec.ts", "**/sketch-shots.spec.ts"] : [],
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: process.env.BASE_URL ?? `http://localhost:${port}`,
    trace: isCI ? "retain-on-failure" : "off",
  },
  // In CI, serve the production build on the test port. Locally, reuse your running dev server.
  webServer: {
    command: `npx next start -p ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
});
