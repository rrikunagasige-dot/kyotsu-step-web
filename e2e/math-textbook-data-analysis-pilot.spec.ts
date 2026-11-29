import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa01Unit } from '../src/data/textbook/math/data-analysis/da01Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da01'
const items = mathDataAnalysisDa01Unit.sections[0].items

for (const firstWrongIndex of [0, 1, 2]) {
  test(`DA01 first distractor ${firstWrongIndex + 1}, retry, staged figures and progress`, async ({ page, isMobile }, testInfo) => {
    const figure = (name: string) => page.locator(`img[src$="/${name}.svg"]`)
    const item = (id: string) => page.getByTestId(`textbook-item-${id}`)
    const activate = async (target: Locator) => {
      if (isMobile) await target.tap()
      else if (firstWrongIndex === 0) await target.press('Enter')
      else await target.click()
    }

    if (firstWrongIndex === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-sets')
      await activate(item('set-a01'))
      const firstSetChoice = page.getByTestId('inline-choice-panel-set-a01')
        .getByRole('button', { name: '1, 2, 3, 4, 6, 8, 12, 24', exact: true })
      await activate(firstSetChoice)
      await expect(page.getByTestId('resolved-set-a01')).toBeVisible()
    }
    await page.goto(route)
    await expect(page.getByTestId('textbook-reading-flow')).toBeVisible()
    await expect(figure('table-a-empty')).toBeVisible()
    await expect(figure('table-a-frequency')).toHaveCount(0)
    for (const [index, question] of items.entries()) {
      const future = items[index + 1]
      const panel = page.getByTestId(`inline-choice-panel-${question.id}`)
      const hint = page.getByTestId(`textbook-hint-${question.id}`)
      const wrongOptions = Object.entries(question.wrongChoiceHints ?? {})
      const [wrong, specificHint] = wrongOptions[firstWrongIndex]
      await expect(item(question.id)).toBeVisible()
      if (future) await expect(item(future.id)).toHaveCount(0)
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(4)
      await expect(hint).toHaveCount(0)

      if (firstWrongIndex === 0 && [0, 2, 4].includes(index)) {
        const visualAnchor = index === 0 ? panel : figure(index === 2 ? 'histogram-a-start' : 'histogram-b')
        await expect(visualAnchor).toBeVisible()
        await visualAnchor.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`before-${question.id}.png`) })
      }

      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      if (future) await expect(item(future.id)).toHaveCount(0)
      await activate(item(question.id))
      await expect(hint).toContainText(specificHint)
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      if (future) await expect(item(future.id)).toHaveCount(0)
      if (question.id === 'da01-03') await expect(figure('histogram-a-complete')).toHaveCount(0)
      if (question.id === 'da01-05') await expect(figure('histogram-b-highlighted')).toHaveCount(0)
      if (question.id === 'da01-07') await expect(figure('table-a-cumulative')).toHaveCount(0)
      await activate(panel.getByRole('button', { name: question.answer, exact: true }))
      await expect(page.getByTestId(`resolved-${question.id}`)).toBeVisible()

      if (question.id === 'da01-02') {
        await expect(figure('table-a-empty')).toHaveCount(0)
        await expect(figure('table-a-frequency')).toBeVisible()
        await expect(figure('histogram-a-start')).toBeVisible()
      }
      if (question.id === 'da01-03') {
        await expect(figure('histogram-a-start')).toHaveCount(0)
        await expect(figure('histogram-a-complete')).toBeVisible()
        await expect(page.getByText(/20、22、24、20、21/)).toHaveCount(0)
      }
      if (question.id === 'da01-05') {
        await expect(figure('histogram-b')).toHaveCount(0)
        await expect(figure('histogram-b-highlighted')).toBeVisible()
      }

      if (firstWrongIndex === 0 && [2, 4, 6].includes(index)) {
        const names = { 2: 'histogram-a-complete', 4: 'histogram-b-highlighted', 6: 'table-a-cumulative' } as const
        const anchor = figure(names[index as keyof typeof names])
        await expect(anchor).toBeVisible()
        await anchor.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`after-${question.id}.png`) })
      }
    }

    await expect(figure('table-a-cumulative')).toBeVisible()
    await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth))
    for (const image of await page.locator('img[src*="/data-analysis/da01/"]').all()) {
      await expect(image).toHaveJSProperty('complete', true)
      expect(await image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0)
    }
    await page.reload()
    await expect(page.getByTestId('resolved-da01-07')).toBeVisible()
    await expect(figure('table-a-cumulative')).toBeVisible()
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da01-01')).toBeVisible()
    await expect(item('da01-02')).toHaveCount(0)
    await expect(figure('table-a-cumulative')).toHaveCount(0)
    if (firstWrongIndex === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-sets')
      await expect(page.getByTestId('resolved-set-a01')).toBeVisible()
    }
  })
}
