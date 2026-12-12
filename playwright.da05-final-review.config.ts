import { defineConfig, devices } from '@playwright/test'

const reviewBuild = process.env.E2E_DATA_ANALYSIS_CHAPTER_REVIEW === 'true'
const localBaseURL = process.env.DA05_BASE_URL
const baseURL = localBaseURL || 'http://127.0.0.1:4173'
const executablePath = process.env.DA05_CHROMIUM_EXECUTABLE

const reviewTests = /chapter five walks through all ninety decisions|chapter five gates old answer layers|chapter five resumes a partly answered DA04 v1 at the new sign and factor choices|chapter five resumes the new stage from completed v1 history in math-data-analysis-da04/
const ordinaryTest = /chapter five stays out of ordinary setup/

const mobile = devices['Pixel 7']
const mobileProject = (width: number, height: number) => ({
  name: 'da05-' + width,
  use: { ...mobile, viewport: { width, height }, deviceScaleFactor: 1 },
})
const desktopProject = {
  name: 'da05-1440',
  use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 },
}

export default defineConfig({
  testDir: './e2e',
  testMatch: 'math-textbook-data-analysis-chapter-flow.spec.ts',
  grep: reviewBuild ? reviewTests : ordinaryTest,
  forbidOnly: Boolean(process.env.CI),
  workers: 1,
  retries: 0,
  outputDir: process.env.DA05_OUTPUT_DIR || 'test-results/da05-final-review',
  reporter: [['list'], ['json', { outputFile: process.env.DA05_REPORT || 'test-results/da05-final-review-report.json' }]],
  use: {
    baseURL,
    locale: 'ja-JP',
    launchOptions: executablePath ? { executablePath } : undefined,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [mobileProject(320, 720), mobileProject(390, 844), mobileProject(430, 932), desktopProject],
  webServer: localBaseURL ? undefined : {
    command: 'pnpm exec vite preview --host 127.0.0.1',
    url: baseURL + '/kyotsu-step-web/',
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
