import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  testMatch: /math-textbook-data-analysis-[a-z-]+\.spec\.ts/,
  timeout: 120_000,
  workers: 2,
  forbidOnly: true,
  retries: 0,
  reporter: [['list'], ['json', { outputFile: process.env.DA05_REPORT ?? 'ci-evidence/playwright.json' }]],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [320, 390, 430, 1440].map(width => ({
    name: 'w' + width,
    use: {
      browserName: 'chromium',
      viewport: { width, height: width === 1440 ? 1000 : 850 },
      isMobile: width < 1440,
      hasTouch: width < 1440,
    },
  })),
  webServer: {
    command: 'pnpm exec vite preview --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/kyotsu-step-web/',
    timeout: 120_000,
  },
})
