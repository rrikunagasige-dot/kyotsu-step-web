import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa03Unit } from '../src/data/textbook/math/data-analysis/da03Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da03'
const items = mathDataAnalysisDa03Unit.sections[0].items
const figureChanges = [
  { id: 'da03-02', before: ['halves'], after: 'central-pair' },
  { id: 'da03-05', before: ['box-outline'], after: 'full-box' },
  { id: 'da03-06', before: [], after: 'outlier-fences' },
  { id: 'da03-08', before: ['full-box', 'outlier-fences'], after: 'flagged-box' },
  { id: 'da03-09', before: [], after: 'compare-boxes' },
]

for (const distractor of [0, 1, 2]) {
  test(`DA03 quartiles and box plots, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
    const activate = async (target: Locator) => {
      if (isMobile) await target.tap()
      else if (distractor === 0) await target.press('Enter')
      else await target.click()
    }
    const figure = (name: string) => page.locator(`img[src$="/${name}.svg"]`)
    const item = (id: string) => page.getByTestId(`textbook-item-${id}`)

    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da02')
      await activate(item('da02-r020-five-records'))
      await activate(page.getByTestId('inline-choice-panel-da02-r020-five-records')
        .getByRole('button', { name: '1+2+2+3+17', exact: true }))
      await activate(item('da02-01'))
      await activate(page.getByTestId('inline-choice-panel-da02-01').getByRole('button', { name: '5', exact: true }))
      await expect(page.getByTestId('resolved-da02-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '散らばりと四分位数', exact: true })).toBeVisible()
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
      if (question.id === 'da03-r005-fence-distance') {
        const example = page.getByTestId('da03-example-outlier-fences')
        const heading = example.getByRole('heading', { name: '例題4　外れ値の境界を求める' })
        await expect(heading).toBeVisible()
        await expect(example.locator('img[src$="/full-box.svg"]')).toBeVisible()
        await page.evaluate(() => document.fonts.ready.then(() => undefined))
        const lastLineLength = await heading.evaluate(element => {
          const text = element.firstChild!
          const textRange = document.createRange()
          const charactersPerLine = new Map<number, number>()
          for (let offset = 0; offset < text.textContent!.length; offset++) {
            textRange.setStart(text, offset)
            textRange.setEnd(text, offset + 1)
            const { top } = textRange.getBoundingClientRect()
            charactersPerLine.set(top, (charactersPerLine.get(top) ?? 0) + 1)
          }
          return Array.from(charactersPerLine.values()).at(-1)
        })
        expect(lastLineLength).toBeGreaterThan(1)
        await expect(page.getByTestId('textbook-formula-da03-06-fence-inputs')).toHaveCount(0)
        await expect(figure('outlier-fences')).toHaveCount(0)
      }
      if (question.id === 'da03-06') {
        await expect(page.getByTestId('textbook-formula-da03-06-fence-inputs')).toBeVisible()
        await expect(page.getByTestId('textbook-formula-da03-06-fences')).toHaveCount(0)
      }
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(question.choices?.length ?? 0)
      if (distractor === 0 && ['da03-02', 'da03-r005-fence-distance', 'da03-08'].includes(question.id)) {
        const anchor = figure(question.id === 'da03-02' ? 'halves' : question.id === 'da03-08' ? 'outlier-fences' : 'full-box')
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
    await expect(page.getByTestId('resolved-da03-10')).toBeVisible()
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da03-01')).toBeVisible()
    await expect(item('da03-02')).toHaveCount(0)
    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da02')
      await expect(page.getByTestId('resolved-da02-r020-five-records')).toBeVisible()
      await expect(page.getByTestId('resolved-da02-01')).toBeVisible()
    }
  })
}
