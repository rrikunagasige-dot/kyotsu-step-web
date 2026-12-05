import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa01Unit } from '../src/data/textbook/math/data-analysis/da01Lesson'
import { answerTextbookItem, isDataAnalysisGuidedItem, type TextbookUnitProgress } from '../src/domain/textbook'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da01'
const items = mathDataAnalysisDa01Unit.sections[0].items

test('DA01 resumes the guided example without hiding its source figure', async ({ page }) => {
  const oldItems = items.filter(item => !isDataAnalysisGuidedItem(mathDataAnalysisDa01Unit, item.id))
  const oldUnit = {
    ...mathDataAnalysisDa01Unit,
    revision: 1,
    sections: [{ ...mathDataAnalysisDa01Unit.sections[0], items: oldItems }],
  }
  const previous = oldItems.reduce<TextbookUnitProgress | undefined>(
    (progress, item, index) => answerTextbookItem(progress, oldUnit, item, item.answer, 100 + index),
    undefined,
  )
  await page.goto(route)
  await page.evaluate(({ id, previous }) => {
    localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [id]: previous } }, version: 1 }))
  }, { id: oldUnit.unitId, previous })
  await page.reload()

  const first = page.getByTestId('textbook-item-da01-r004-b-first')
  await expect(first).toBeFocused()
  await expect(page.getByTestId('da01-example-b').locator('img[src$="/histogram-b.svg"]')).toBeVisible()
  await expect(page.getByTestId('da01-example-a')).toHaveCount(0)
  await expect(page.getByTestId('resolved-da01-05')).toHaveCount(0)
  await expect(page.getByTestId('da01-guided-progress')).toContainText('0/9')

  await first.click()
  await page.getByTestId('inline-choice-panel-da01-r004-b-first').getByRole('button', { name: '3', exact: true }).click()
  await page.reload()
  await expect(page.getByTestId('resolved-da01-r004-b-first')).toBeVisible()
  await expect(page.getByTestId('textbook-item-da01-r004-b-second')).toBeFocused()
  await expect(page.getByTestId('da01-guided-progress')).toContainText('1/9')
})

test('DA01 v2 completion keeps the original answer and resumes at the cumulative denominator', async ({ page }) => {
  const v2Items = items.filter(item => !item.id.startsWith('da01-r016-'))
  const v2 = {
    ...mathDataAnalysisDa01Unit,
    revision: 2,
    sections: [{ ...mathDataAnalysisDa01Unit.sections[0], items: v2Items }],
  }
  const previous = v2Items.reduce<TextbookUnitProgress | undefined>(
    (progress, item, index) => answerTextbookItem(progress, v2, item, item.answer, 100 + index),
    undefined,
  )
  await page.goto(route)
  await page.evaluate(({ id, previous }) => {
    localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [id]: previous } }, version: 1 }))
  }, { id: v2.unitId, previous })
  await page.reload()

  const totalId = 'da01-r016-cumulative-total'
  const meaningId = 'da01-r016-cumulative-meaning'
  const total = page.getByTestId('textbook-item-' + totalId).getByRole('button')
  await expect(total).toBeFocused()
  await expect(page.getByTestId('resolved-da01-07')).toBeVisible()
  await expect(page.getByTestId('textbook-unit-complete')).toHaveCount(0)
  await total.press('Enter')
  await page.getByTestId('inline-choice-panel-' + totalId).getByRole('button', { name: '12', exact: true }).click()
  await page.reload()
  await expect(page.getByTestId('textbook-item-' + meaningId)).toBeFocused()
  await expect(page.locator('img[src$="/table-a-cumulative.svg"]')).toHaveCount(0)
})

for (const firstWrongIndex of [0, 1, 2]) {
  test(`DA01 first distractor ${firstWrongIndex + 1}, retry, staged figures and progress`, async ({ page, isMobile }, testInfo) => {
    const figure = (name: string) => page.locator(`img[src$="/${name}.svg"]`)
    const item = (id: string) => {
      const container = page.getByTestId(`textbook-item-${id}`)
      return (id === 'da01-r004-b-total' || id === 'da01-r016-cumulative-total') ? container.getByRole('button') : container
    }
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
      if (question.id === 'da01-r004-a-first') {
        await expect(page.getByTestId('da01-example-a').locator('img[src$="/table-a-frequency.svg"]')).toBeVisible()
        await expect(page.getByText(/最初のクラスでは同じ範囲に8人いた/)).toHaveCount(0)
      }
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(4)
      await expect(hint).toHaveCount(0)
      if (question.id === 'da01-r004-b-total') {
        await expect(item(question.id)).toHaveAttribute('aria-expanded', 'true')
        const bounds = await item(question.id).boundingBox()
        expect(bounds?.width ?? 0).toBeGreaterThanOrEqual(44)
        expect(bounds?.height ?? 0).toBeGreaterThanOrEqual(44)
        await expect(page.locator('[data-equation-number="1"]')).toHaveCount(0)
      }
      if (question.id === 'da01-06') {
        await expect(panel.locator('.katex-html .mfrac')).toHaveCount(4)
      }

      if (firstWrongIndex === 0 && ['da01-01', 'da01-03', 'da01-r004-b-first'].includes(question.id)) {
        const visualAnchor = question.id === 'da01-01' ? panel : figure(question.id === 'da01-03' ? 'histogram-a-start' : 'histogram-b')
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
      if (['da01-07', 'da01-r016-cumulative-total', 'da01-r016-cumulative-meaning'].includes(question.id)) {
        await expect(figure('table-a-cumulative')).toHaveCount(0)
      }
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
        await expect(page.getByTestId('da01-example-b').locator('img[src$="/histogram-b.svg"]')).toBeVisible()
        await expect(page.getByTestId('da01-example-b').locator('[data-derivation-id="da01-05-calculation"]')).toHaveCount(1)
        await expect(figure('histogram-b-highlighted')).toBeVisible()
        await expect(page.getByTestId('textbook-formula-da01-b-rate-percent').locator('[data-axis-status="VERIFIED"]')).toBeVisible()
        await expect(page.locator('[data-equation-number="1"]')).toHaveCount(1)
      }
      if (question.id === 'da01-06') {
        await expect(page.getByTestId('resolved-da01-06').locator('.katex-html .mfrac')).toHaveCount(1)
        await expect(page.getByTestId('textbook-formula-da01-06-first-rate').locator('[data-axis-status="VERIFIED"]')).toBeVisible()
        await expect(page.locator('[data-equation-number="2"]')).toHaveCount(1)
      }

      const names: Record<string, string> = {
        'da01-03': 'histogram-a-complete',
        'da01-05': 'histogram-b-highlighted',
        'da01-r016-cumulative-meaning': 'table-a-cumulative',
      }
      if (firstWrongIndex === 0 && names[question.id]) {
        const anchor = figure(names[question.id])
        await expect(anchor).toBeVisible()
        await anchor.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`after-${question.id}.png`) })
      }
    }

    await expect(figure('table-a-cumulative')).toBeVisible()
    const tableLabelSize = await figure('table-a-cumulative').evaluate((image: HTMLImageElement) =>
      image.getBoundingClientRect().width * 16 / image.naturalWidth,
    )
    expect(tableLabelSize).toBeGreaterThanOrEqual(12)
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
