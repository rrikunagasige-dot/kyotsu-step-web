import { expect, test, type Page } from '@playwright/test'
import { appRoute, gotoReady, reloadReady } from './helpers'

const q20 = 'math-a-counting-020'
const q21 = 'math-a-counting-021'

async function choose(page: Page, question: string, blank: string, choice: string) {
  const id = `${question}-${blank}`
  await page.getByTestId(`blank-${id}`).click()
  await page.getByTestId(`option-${id}-${choice}`).click()
  return id
}

async function answer(page: Page, question: string, decisions: readonly (readonly [string, string])[]) {
  for (const [blank, choice] of decisions) {
    const id = await choose(page, question, blank, choice)
    await expect(page.getByTestId(`answer-${id}`)).toBeVisible()
  }
}

for (const width of [320, 390, 430, 1440]) {
  test(`counting research preserves staged decisions and references at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 920 })
    const storageKey = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
    await page.addInitScript(({ storageKey, language }) => {
      if (!localStorage.getItem(storageKey)) {
        localStorage.setItem(storageKey, JSON.stringify({ state: { settings: { language } }, version: 1 }))
      }
    }, { storageKey, language: width === 390 ? 'zh' : 'ja' })
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-research'))

    const figure = page.getByTestId('counting-research-figure')
    const highlighted = figure.locator('[data-highlighted="true"]')
    await expect(page.getByRole('heading', { name: /^20｜/ })).toBeVisible()
    await expect(page.getByTestId('math-topic-question-nav').locator('button')).toHaveCount(2)
    if (width === 390) {
      await page.getByTestId('math-topic-question-2').click()
      await expect(page.getByRole('heading', { name: /^21｜/ })).toBeVisible()
      await page.getByTestId('math-topic-question-1').click()
      await expect(page.getByRole('heading', { name: /^20｜/ })).toBeVisible()
    }
    await expect(highlighted).toHaveCount(0)
    const first = await choose(page, q20, 'single-counts', 'a')
    await expect(page.getByTestId(`math-practice-hint-${first}`)).toBeVisible()
    await expect(highlighted).toHaveCount(0)
    await expect(page.getByTestId(`blank-${q20}-pair-divisors`)).toHaveCount(0)
    await page.getByTestId(`option-${first}-b`).click()
    await expect(page.getByTestId(`answer-${first}`)).toBeVisible()
    await answer(page, q20, [['pair-divisors', 'd'], ['pair-counts', 'a']])
    await expect(highlighted).toHaveCount(4)
    await expect(figure.locator('[data-region="abc"]')).toHaveAttribute('data-highlighted', 'true')
    await expect(figure.locator('[data-value-region="abc"]')).toHaveCount(0)
    await answer(page, q20, [['triple-count', 'c'], ['triple-correction', 'a'], ['union-total', 'd']])
    await page.getByTestId('counting-next-subproblem').click()
    await expect(highlighted).toHaveCount(0)
    const references = page.getByTestId('math-practice-dependency-links')
    await expect(references).toHaveCount(0)
    await answer(page, q20, [['excluded-region', 'b']])
    await expect(highlighted).toHaveCount(3)
    await expect(figure.locator('[data-region="abc"]')).toHaveAttribute('data-highlighted', 'true')
    await expect(references.locator('button')).toHaveCount(4)
    await expect(references).not.toContainText(/33|14|72/)
    await page.getByTestId(`counting-dependency-${q20}-pair-ab-count`).click()
    const pairDetail = page.getByTestId(`counting-detail-${q20}-pair-ab-count`)
    await expect(pairDetail).toContainText('16')
    await expect(pairDetail).not.toContainText(/21×4|14×7/)
    await reloadReady(page)
    await expect(highlighted).toHaveCount(3)
    await expect(references.locator('button')).toHaveCount(4)
    await answer(page, q20, [['remaining-total', 'c']])
    await expect(figure.locator('[data-region="a-only"]')).toHaveAttribute('data-highlighted', 'true')
    await page.getByTestId('math-practice-next-question').click()

    await expect(page.getByRole('heading', { name: /^21｜/ })).toBeVisible()
    await answer(page, q21, [['pair-sum-rule', 'c'], ['pair-sum-values', 'a'], ['total-repetitions', 'd'], ['visit-count-total', 'b'], ['city-counts', 'c']])
    await page.getByTestId('counting-next-subproblem').click()
    await expect(references).toHaveCount(0)
    await expect(figure.locator('[data-value-region="abc"]')).toHaveCount(0)
    await answer(page, q21, [['union-people', 'd']])
    await expect(references.locator('button')).toHaveCount(1)
    await expect(references).toContainText('120')
    await expect(references).not.toContainText(/40|45|35/)
    await expect(figure.locator('[data-value-region="abc"]')).toHaveText('t')
    await answer(page, q21, [['triple-equation', 'a']])
    await reloadReady(page)
    await expect(figure.locator('[data-value-region="abc"]')).toHaveText('t')
    await answer(page, q21, [['triple-people', 'b']])
    await expect(figure.locator('[data-value-region="abc"]')).toHaveText('13')
    await expect(page.getByTestId('math-practice-back-to-themes')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)

    await page.getByTestId('math-practice-back-to-themes').click()
    await expect(page.getByTestId('math-topic-counting-foundation')).toContainText('8')
    await expect(page.getByTestId('math-topic-counting-research')).toContainText('2')
    await page.getByTestId('math-topic-counting-foundation').click()
    await expect(page.getByTestId('math-topic-question-nav').locator('button')).toHaveCount(8)
    await expect(page.getByTestId('math-topic-question-9')).toHaveCount(0)
  })
}
