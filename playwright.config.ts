import { defineConfig, devices } from "@playwright/test";

// Zelfde poort als `npm run dev`: lokaal hergebruikt Playwright een draaiende server.
const POORT = 3000;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${POORT}`,
    locale: "nl-NL",
    timezoneId: "Europe/Amsterdam",
    trace: "on-first-retry",
    // Optioneel: een al geïnstalleerde Chromium gebruiken (bijv. in een cloudomgeving).
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
  },
  projects: [
    { name: "mobiel", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: process.env.CI ? `npm run build && npx next start -p ${POORT}` : `npx next dev -p ${POORT}`,
    url: `http://localhost:${POORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
