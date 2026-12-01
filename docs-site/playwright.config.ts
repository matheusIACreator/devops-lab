import { defineConfig, devices } from "@playwright/test"
const deployed = process.env.DOCS_TEST_URL
const basePath = process.env.PAGES_BASE_PATH ?? ""
export default defineConfig({
  testDir: "./tests",
  timeout: 30000,
  use: { trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" } },
  ],
  webServer: deployed ? undefined : {
    command: "node ../scripts/serve-docs.mjs",
    env: { PAGES_BASE_PATH: basePath },
    url: "http://127.0.0.1:3077" + basePath + "/",
    reuseExistingServer: !process.env.CI,
  },
})
