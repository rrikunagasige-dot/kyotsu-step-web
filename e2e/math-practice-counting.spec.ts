import { expect, test, type Page } from '@playwright/test'
import { appRoute } from './helpers'

const decisions: readonly (readonly (readonly [string, string])[])[][] = [
  [[['two-count', 'b']], [['nine-count', 'c']], [['common-step', 'a'], ['common-count', 'd']], [['union-count', 'b']]],
  [[['eight-count', 'd']], [['twelve-count', 'b']], [['non-eight-count', 'c']], [['common-step', 'a'], ['common-count', 'd'], ['eight-only-count', 'b']], [['union-region', 'c'], ['neither-count', 'a']], [['common-region', 'd'], ['not-both-count', 'b']]],
  [[['union-count', 'd']], [['neither-count', 'a']], [['a-only-count', 'c']]],
]

async function openCounting(page: Page, language: 'ja' | 'zh') {
  const storageKey = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
  await page.addInitScript(({ lang, storageKey }) => {
    if (!localStorage.getItem(storageKey)) {
      localStorage.setItem(storageKey, JSON.stringify({ state: { settings: { language: lang } }, version: 1 }))
    }
  }, { lang: language, storageKey })
  await page.goto(appRoute('/learning/setup?mode=practice&subject=math-1a'))
  await page.getByTestId('math-exercise-basic').click()
  await page.getByTestId('math-topic-counting-foundation').click()
}

async function choose(page: Page, question: number, blank: string, choice: string) {
  const id = `math-a-counting-0${question}-${blank}`
  await page.getByTestId(`blank-${id}`).click()
  await page.getByTestId(`option-${id}-${choice}`).click()
  return id
}

for (const width of [320, 390, 430, 1440]) {
  test(`Math A counting runs all 13 subproblems at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 920 })
    const language = width === 390 ? 'zh' : 'ja'
    await openCounting(page, language)
    const figure = page.getByTestId('counting-practice-figure')
    for (const [questionIndex, subproblems] of decisions.entries()) {
      const question = questionIndex + 12
      await expect(page.getByRole('heading', { name: new RegExp(`^${question}｜`) })).toBeVisible()
      for (const [subproblemIndex, blanks] of subproblems.entries()) {
        const paper = page.getByTestId('standard-problem').locator('.question-paper')
        await expect(paper).toContainText(`(${subproblemIndex + 1})`)
        await expect(paper).not.toContainText(`(${subproblemIndex + 2})`)
        if (question === 13 && subproblemIndex === 4) {
          await expect(figure).toHaveAttribute('data-variant', 'neutral')
          await expect(page.getByTestId('blank-math-a-counting-013-neither-count')).toHaveCount(0)
          await choose(page, 13, 'union-region', 'a')
          await expect(figure).toHaveAttribute('data-variant', 'neutral')
          await expect(page.getByTestId('math-practice-hint-math-a-counting-013-union-region')).toBeVisible()
          await page.reload()
          await expect(figure).toHaveAttribute('data-variant', 'neutral')
        }
        for (const [blank, answer] of blanks) {
          const id = await choose(page, question, blank, answer)
          await expect(page.getByTestId(`answer-${id}`)).toBeVisible()
          if (question === 13 && blank === 'union-region') {
            await expect(figure).toHaveAttribute('data-variant', 'union')
            await page.reload()
            await expect(figure).toHaveAttribute('data-variant', 'union')
            await page.getByTestId('counting-dependency-math-a-counting-013-common-count').click()
            await expect(page.getByTestId('counting-detail-math-a-counting-013-common-count')).toContainText('120')
            await expect(page.getByTestId('counting-dependency-math-a-counting-013-eight-only-count')).toHaveCount(0)
          }
        }
        if (question === 13 && subproblemIndex === 4) await expect(figure).toHaveAttribute('data-variant', 'outside')
        if (question === 13 && subproblemIndex === 5) await expect(figure).toHaveAttribute('data-variant', 'except-overlap')
        const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)
        expect(hasOverflow).toBe(false)
        if (subproblemIndex < subproblems.length - 1) await page.getByTestId('counting-next-subproblem').click()
      }
      await expect(page.getByTestId('math-practice-complete')).toBeVisible()
      if (question < 14) await page.getByTestId('math-practice-next-question').click()
    }
    await page.getByTestId('math-practice-back-to-themes').click()
    await expect(page.getByTestId('math-topic-counting-foundation')).toBeVisible()
  })
}
