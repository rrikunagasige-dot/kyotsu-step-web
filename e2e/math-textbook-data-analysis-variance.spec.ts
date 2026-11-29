import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa04Unit } from '../src/data/textbook/math/data-analysis/da04Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da04'
const items = mathDataAnalysisDa04Unit.sections[0].items
const figureChanges = [
  { id: 'da04-01', before: [], after: 'deviations-table' },
  { id: 'da04-03', before: ['squared-deviations-table'], after: 'variance-table' },
  { id: 'da04-06', before: [], after: 'variance-identity-comparison' },
  { id: 'da04-10', before: [], after: 'negative-scale' },
]

for (const distractor of [0, 1, 2]) {
  test(`DA04 variance and standard deviation, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
    const activate = async (target: Locator) => {
      if (isMobile) await target.tap()
      else if (distractor === 0) await target.press('Enter')
      else await target.click()
    }
    const figure = (name: string) => page.locator(`img[src$="/${name}.svg"]`)
    const item = (id: string) => page.getByTestId(`textbook-item-${id}`)

    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da03')
      await activate(item('da03-01'))
      await activate(page.getByTestId('inline-choice-panel-da03-01').getByRole('button', { name: '12回', exact: true }))
      await expect(page.getByTestId('resolved-da03-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '分散と標準偏差', exact: true })).toBeVisible()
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
      if (index === 1) await expect(figure('deviations-table')).toBeVisible()
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(question.choices?.length ?? 0)
      if (distractor === 0 && [2, 4, 9].includes(index)) {
        const anchor = index === 2 ? figure('squared-deviations-table') : panel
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
      if (index === 1) await expect(figure('deviations-table')).toHaveCount(0)
      if (distractor === 0 && index === 4) {
        const result = page.getByText('二乗の平均−平均の二乗', { exact: true })
        await result.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath('after-da04-05.png') })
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
    await expect(page.getByTestId('resolved-da04-11')).toBeVisible()
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da04-01')).toBeVisible()
    await expect(item('da04-02')).toHaveCount(0)
    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da03')
      await expect(page.getByTestId('resolved-da03-01')).toBeVisible()
    }
  })
}
