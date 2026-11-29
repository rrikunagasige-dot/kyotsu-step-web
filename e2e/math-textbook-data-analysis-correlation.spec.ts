import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa06Unit } from '../src/data/textbook/math/data-analysis/da06Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da06'
const items = mathDataAnalysisDa06Unit.sections[0].items
const figureChanges = [
  { id: 'da06-01', before: ['partial-products'], after: 'complete-products' },
  { id: 'da06-03', before: [], after: 'positive-rescale' },
  { id: 'da06-07', before: [], after: 'axes-swapped' },
  { id: 'da06-08', before: [], after: 'negative-rescale' },
  { id: 'da06-10', before: [], after: 'perfect-lines' },
]

for (const distractor of [0, 1, 2]) {
  test(`DA06 covariance and correlation, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
    const activate = async (target: Locator) => {
      if (isMobile) await target.tap()
      else if (distractor === 0) await target.press('Enter')
      else await target.click()
    }
    const figure = (name: string) => page.locator(`img[src$="/${name}.svg"]`)
    const item = (id: string) => page.getByTestId(`textbook-item-${id}`)

    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da05')
      await activate(item('da05-01'))
      await activate(page.getByTestId('inline-choice-panel-da05-01').getByRole('button', { name: '(30,11)', exact: true }))
      await expect(page.getByTestId('resolved-da05-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '共分散と相関係数', exact: true })).toBeVisible()
    for (const [index, question] of items.entries()) {
      const next = items[index + 1]
      const transition = figureChanges.find(change => change.id === question.id)
      const panel = page.getByTestId(`inline-choice-panel-${question.id}`)
      const hint = page.getByTestId(`textbook-hint-${question.id}`)
      const wrongChoices = Object.entries(question.wrongChoiceHints ?? {})
      const [wrong, hintText] = wrongChoices[distractor % wrongChoices.length]
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (transition) {
        for (const name of transition.before) await expect(figure(name)).toBeVisible()
        await expect(figure(transition.after)).toHaveCount(0)
      }
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(question.choices?.length ?? 0)
      if (distractor === 0 && [0, 3, 7, 8].includes(index)) {
        const anchor = index === 0 ? figure('partial-products') : panel
        await anchor.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`before-${question.id}.png`) })
      }
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (transition) await expect(figure(transition.after)).toHaveCount(0)
      await activate(item(question.id))
      await expect(hint).toContainText(hintText)
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      await activate(panel.getByRole('button', { name: question.answer, exact: true }))
      await expect(page.getByTestId(`resolved-${question.id}`)).toBeVisible()
      if (distractor === 0 && index === 8) {
        const bound = page.getByTestId('textbook-formula-square-sum-and-bound')
        await expect(bound.locator('.katex')).toHaveCount(1)
        await bound.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath('after-da06-09.png') })
      }

      if (transition) {
        for (const name of transition.before) await expect(figure(name)).toHaveCount(0)
        const anchor = figure(transition.after)
        await expect(anchor).toBeVisible()
        await expect(anchor).toHaveJSProperty('complete', true)
        expect(await anchor.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
        if (distractor === 0) {
          await anchor.scrollIntoViewIfNeeded()
          await page.screenshot({ path: testInfo.outputPath(`after-${question.id}.png`) })
        }
      }
    }
    await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
    await page.reload()
    await expect(page.getByTestId('resolved-da06-10')).toBeVisible()
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da06-01')).toBeVisible()
    await expect(item('da06-02')).toHaveCount(0)
    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da05')
      await expect(page.getByTestId('resolved-da05-01')).toBeVisible()
    }
  })
}
