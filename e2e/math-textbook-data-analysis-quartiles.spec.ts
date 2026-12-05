import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa03Unit } from '../src/data/textbook/math/data-analysis/da03Lesson'
import { answerTextbookItem, isDataAnalysisGuidedItem, type TextbookUnitProgress } from '../src/domain/textbook'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da03'
const unit = mathDataAnalysisDa03Unit
const section = unit.sections[0]
const items = section.items
const figureChanges = [
  { id: 'da03-02', before: ['halves'], after: 'central-pair' },
  { id: 'da03-05', before: ['box-outline'], after: 'full-box' },
  { id: 'da03-06', before: [], after: 'outlier-fences' },
  { id: 'da03-08', before: ['full-box', 'outlier-fences'], after: 'flagged-box' },
  { id: 'da03-09', before: [], after: 'compare-boxes' },
]

const documentBounds = (image: Element) => {
  const { x, y, width, height } = image.getBoundingClientRect()
  return [x + window.scrollX, y + window.scrollY, width, height]
}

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
      const keepsReferenceFigures = question.id === 'da03-08'
      const panel = page.getByTestId(`inline-choice-panel-${question.id}`)
      const hint = page.getByTestId(`textbook-hint-${question.id}`)
      const wrongChoices = Object.entries(question.wrongChoiceHints ?? {})
      const [wrong, hintText] = wrongChoices[distractor % wrongChoices.length]
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (transition) {
        for (const name of transition.before) await expect(figure(name)).toBeVisible()
        await expect(figure(transition.after)).toHaveCount(0)
      }
      const referenceFigures = keepsReferenceFigures && transition ? await Promise.all(transition.before.map(async name => {
        const image = figure(name)
        await expect(image).toHaveJSProperty('complete', true)
        return { image, original: await image.elementHandle(), bounds: await image.evaluate(documentBounds) }
      })) : []
      const resultExplanation = page.getByText('ひげの左端は2、右端は6。', { exact: false })
      const expectSameReferenceFigures = async () => {
        for (const { image, original, bounds } of referenceFigures) {
          expect(await image.evaluate((current, previous) => current === previous, original)).toBe(true)
          const current = await image.evaluate(documentBounds)
          current.forEach((value, index) => expect(Math.abs(value - bounds[index])).toBeLessThanOrEqual(1))
        }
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
      await expectSameReferenceFigures()
      if (keepsReferenceFigures) await expect(resultExplanation).toHaveCount(0)
      if (distractor === 0 && ['da03-02', 'da03-r005-fence-distance', 'da03-08'].includes(question.id)) {
        const anchor = figure(question.id === 'da03-02' ? 'halves' : question.id === 'da03-08' ? 'outlier-fences' : 'full-box')
        await anchor.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`before-${question.id}.png`) })
      }
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      await expectSameReferenceFigures()
      if (keepsReferenceFigures) await expect(resultExplanation).toHaveCount(0)
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (transition) await expect(figure(transition.after)).toHaveCount(0)
      await activate(item(question.id))
      await expect(hint).toContainText(hintText)
      await expectSameReferenceFigures()
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      const correct = panel.getByRole('button', { name: question.answer, exact: true })
      if (keepsReferenceFigures) await correct.scrollIntoViewIfNeeded()
      const scrollBefore = keepsReferenceFigures ? await page.evaluate(() => window.scrollY) : undefined
      await activate(correct)
      await expect(page.getByTestId(`resolved-${question.id}`)).toBeVisible()
      if (scrollBefore !== undefined) {
        const scrollAfter = await page.evaluate(() => window.scrollY)
        await testInfo.attach('da03-08-scroll', {
          body: JSON.stringify({ before: scrollBefore, after: scrollAfter, delta: scrollAfter - scrollBefore }),
          contentType: 'application/json',
        })
        await expectSameReferenceFigures()
        await expect(resultExplanation).toBeVisible()
      }

      if (transition) {
        if (!keepsReferenceFigures) {
          for (const name of transition.before) await expect(figure(name)).toHaveCount(0)
        }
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
    for (const name of ['full-box', 'outlier-fences', 'flagged-box']) {
      await expect(figure(name)).toBeVisible()
    }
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

test('DA03 revision 1 restores the result only after the guided distance', async ({ page }) => {
  const original = items.filter(item => !isDataAnalysisGuidedItem(unit, item.id))
  const priorUnit = { ...unit, revision: 1, sections: [{ ...section, items: original }] }
  const saved = original.reduce<TextbookUnitProgress | undefined>((progress, item, index) =>
    answerTextbookItem(progress, priorUnit, item, item.answer, index + 1), undefined)
  await page.addInitScript(({ unitId, saved }) => {
    if (sessionStorage.getItem('da03-v1-seeded')) return
    sessionStorage.setItem('da03-v1-seeded', 'yes')
    localStorage.setItem('kyotsu-step-store', JSON.stringify({
      state: { textbookProgress: { [unitId]: saved } },
      version: 1,
    }))
  }, { unitId: unit.unitId, saved })

  await page.goto(route)
  const guideId = 'da03-r005-fence-distance'
  const guide = page.getByTestId(`textbook-item-${guideId}`)
  const fullBox = page.getByTestId('textbook-figure-full-box')
  const fences = page.getByTestId('textbook-figure-outlier-fences')
  const result = page.getByTestId('textbook-figure-flagged-box')
  await expect(guide).toBeFocused()
  await expect(fullBox).toBeVisible()
  await expect(fences).toHaveCount(0)
  await expect(result).toHaveCount(0)
  await guide.click()
  await page.getByTestId(`inline-choice-panel-${guideId}`).getByRole('button', { name: '3', exact: true }).click()
  await expect(fullBox).toBeVisible()
  await expect(fences).toBeVisible()
  await expect(page.getByTestId('resolved-da03-08')).toBeVisible()
  await expect(result).toBeVisible()
  await page.reload()
  await expect(fullBox).toBeVisible()
  await expect(fences).toBeVisible()
  await expect(result).toBeVisible()
})
