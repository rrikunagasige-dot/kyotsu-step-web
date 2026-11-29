import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa02Unit } from '../src/data/textbook/math/data-analysis/da02Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da02'
const items = mathDataAnalysisDa02Unit.sections[0].items

for (const distractor of [0, 1, 2]) {
  test(`DA02 representative values, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
    const activate = async (target: Locator) => {
      if (isMobile) await target.tap()
      else if (distractor === 0) await target.press('Enter')
      else await target.click()
    }
    const figure = (name: string) => page.locator(`img[src$="/${name}.svg"]`)
    const item = (id: string) => page.getByTestId(`textbook-item-${id}`)
    const originals = page.getByText(/20、15、28、12、22、16、24、14、20、25、21、19/)
    const transitions = [
      { id: 'da02-02', before: 'median-before', after: 'median-after' },
      { id: 'da02-06', before: 'class-values-empty', after: 'class-values-filled' },
    ]

    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da01')
      await activate(item('da01-01'))
      await activate(page.getByTestId('inline-choice-panel-da01-01')
        .getByRole('button', { name: '15分以上20分未満', exact: true }))
      await expect(page.getByTestId('resolved-da01-01')).toBeVisible()
    }
    await page.goto(route)
    await expect(page.getByRole('heading', { name: 'データの代表値', exact: true })).toBeVisible()
    for (const [index, question] of items.entries()) {
      const upcoming = items[index + 1]
      const stage = transitions.find(candidate => candidate.id === question.id)
      const panel = page.getByTestId(`inline-choice-panel-${question.id}`)
      const hint = page.getByTestId(`textbook-hint-${question.id}`)
      const wrongChoices = Object.entries(question.wrongChoiceHints ?? {})
      const [wrong, response] = wrongChoices[distractor % wrongChoices.length]
      if (upcoming) await expect(item(upcoming.id)).toHaveCount(0)
      if (index < 8) await expect(originals).toHaveCount(0)
      if (stage) {
        await expect(figure(stage.before)).toBeVisible()
        await expect(figure(stage.after)).toHaveCount(0)
      }
      if (index === 4) await expect(figure('extreme-comparison')).toHaveCount(0)
      if (index === 8) await expect(figure('mean-comparison')).toHaveCount(0)

      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(question.choices!.length)
      if (index === 6) {
        for (const option of await panel.locator('.reading-choice-option > strong').all()) {
          expect(await option.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
        }
      }
      if (distractor === 0 && [1, 5, 6].includes(index)) {
        await panel.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`before-${question.id}.png`) })
      }
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      if (upcoming) await expect(item(upcoming.id)).toHaveCount(0)
      await activate(item(question.id))
      await expect(hint).toContainText(response)
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      await activate(panel.getByRole('button', { name: question.answer, exact: true }))
      await expect(page.getByTestId(`resolved-${question.id}`)).toBeVisible()

      if (stage) {
        await expect(figure(stage.before)).toHaveCount(0)
        await expect(figure(stage.after)).toBeVisible()
      }
      if (index === 7) await expect(originals).toBeVisible()
      if (distractor === 0 && [1, 4, 5, 8].includes(index)) {
        const anchor = figure(stage?.after ?? (index === 4 ? 'extreme-comparison' : 'mean-comparison'))
        await expect(anchor).toBeVisible()
        await anchor.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`after-${question.id}.png`) })
      }
    }
    await expect(figure('mean-comparison')).toBeVisible()
    await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
    for (const image of await page.locator('img[src*="/data-analysis/da02/"]').all()) {
      await expect(image).toHaveJSProperty('complete', true)
      expect(await image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0)
    }
    await page.reload()
    await expect(page.getByTestId('resolved-da02-09')).toBeVisible()
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da02-01')).toBeVisible()
    await expect(item('da02-02')).toHaveCount(0)
    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da01')
      await expect(page.getByTestId('resolved-da01-01')).toBeVisible()
    }
  })
}
