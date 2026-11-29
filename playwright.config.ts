import { defineConfig, devices } from '@playwright/test'

// The evaluator starts the UI and API itself and points us at them via
// UI_BASE_URL/BASE_URL (and API_BASE_URL for direct API calls from tests,
// e.g. in fixtures). We never start our own servers here (no `webServer`
// block) so we don't race the evaluator's.
export default defineConfig({
  testDir: './tests',
  fullyParallel: false, // tests share warehouse state; keep them sequential
  workers: 1, // multiple spec files would otherwise race for the same free location
  retries: 0,
  reporter: [
    ['list'],
    ['json', { outputFile: process.env.PLAYWRIGHT_JSON_OUTPUT_FILE || 'playwright-report/results.json' }],
  ],
  use: {
    baseURL: process.env.UI_BASE_URL || process.env.BASE_URL || 'http://127.0.0.1:3000',
    // 'retain-on-failure' is the sane default for CI; set PW_VIDEO=on locally
    // to record every run (e.g. for a demo walkthrough).
    video: (process.env.PW_VIDEO as 'on' | 'off' | 'retain-on-failure' | undefined) || 'retain-on-failure',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
})
