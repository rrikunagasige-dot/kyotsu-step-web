import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa01Unit } from '../src/data/textbook/math/data-analysis/da01Lesson'
import { answerTextbookItem, isDataAnalysisGuidedItem, type TextbookUnitProgress } from '../src/domain/textbook'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da01'
const items = mathDataAnalysisDa01Unit.sections[0].items

const fixedFigures = {
  'da01-02': { figure: 'table-a-empty', layer: 'da01-table-a-frequency' },
  'da01-03': { figure: 'histogram-a-start', layer: 'da01-histogram-a-bars' },
} as const

const documentPosition = (figure: Locator) => figure.evaluate(async element => {
  await document.fonts.ready
  await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  const position = (node: Element) => {
    const { x, y, width, height } = node.getBoundingClientRect()
    return [x + window.scrollX, y + window.scrollY, width, height].map(Math.round)
  }
  return {
    figure: position(element),
    baseImage: position(element.querySelector('.textbook-figure-base')!),
    scrollY: Math.round(window.scrollY),
    maximumScrollY: document.documentElement.scrollHeight - window.innerHeight,
  }
})

const figureGeometry = ({ figure, baseImage }: Awaited<ReturnType<typeof documentPosition>>) => ({ figure, baseImage })

const expectStableScroll = (
  before: Awaited<ReturnType<typeof documentPosition>>,
  after: Awaited<ReturnType<typeof documentPosition>>,
) => {
  expect(figureGeometry(after)).toEqual(figureGeometry(before))
  expect(Math.abs(after.scrollY - before.scrollY)).toBeLessThanOrEqual(1)
}

const histogramBaselineDifference = (figure: Locator) => figure.evaluate(async element => {
  const base = element.querySelector<HTMLImageElement>('.textbook-figure-base')!
  const bars = element.querySelector<HTMLImageElement>('.textbook-figure-answer-layer')!
  const complete = new Image()
  complete.src = base.src.replace('/histogram-a-start.svg', '/histogram-a-complete.svg')
  await Promise.all([base.decode(), bars.decode(), complete.decode()])
  const bounds = base.getBoundingClientRect()
  const width = Math.round(bounds.width)
  const height = Math.round(bounds.height)
  const pixels = (...images: HTMLImageElement[]) => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')!
    for (const image of images) context.drawImage(image, 0, 0, width, height)
    return context.getImageData(0, 0, width, height).data
  }
  const layers = pixels(base, bars)
  const previous = pixels(complete)
  const changedRows = new Set<number>()
  for (let offset = 0; offset < layers.length; offset += 4) {
    if (layers[offset] !== previous[offset] || layers[offset + 1] !== previous[offset + 1] || layers[offset + 2] !== previous[offset + 2]) {
      changedRows.add(Math.floor(offset / (4 * width)))
    }
  }
  const baseline = 198 * height / 258
  return { width, height, baseline, changedRows: [...changedRows] }
})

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
  await expect(page.getByTestId('textbook-figure-layer-da01-table-a-frequency')).toBeVisible()
  await expect(page.getByTestId('textbook-figure-layer-da01-histogram-a-bars')).toBeVisible()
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

test('DA01 keeps the viewport steady on a first correct answer and while answering the next item', async ({ page, isMobile }, testInfo) => {
  const activate = (target: Locator) => isMobile ? target.tap() : target.click()
  const item = (id: string) => page.getByTestId('textbook-item-' + id)
  const panel = (id: string) => page.getByTestId('inline-choice-panel-' + id)
  const choice = (id: string, value: string) => panel(id).getByRole('button', { name: value, exact: true })
  const histogram = page.getByTestId('textbook-figure-histogram-a-start')
  const bars = page.getByTestId('textbook-figure-layer-da01-histogram-a-bars')
  const flow = page.getByTestId('textbook-reading-flow')
  const paddingEnd = () => flow.evaluate(element => Number.parseFloat(getComputedStyle(element).paddingBlockEnd))
  const measure = async (name: string, target: Locator, result: Locator, visible = true) => {
    await target.scrollIntoViewIfNeeded()
    const before = await documentPosition(histogram)
    await activate(target)
    if (visible) await expect(result).toBeVisible()
    else await expect(result).toHaveCount(0)
    const after = await documentPosition(histogram)
    await testInfo.attach(name, { contentType: 'application/json', body: JSON.stringify({ before, after }) })
    expectStableScroll(before, after)
  }

  await page.goto(route)
  for (const question of items.slice(0, 2)) {
    await activate(item(question.id))
    await activate(choice(question.id, question.answer))
    await expect(page.getByTestId('resolved-' + question.id)).toBeVisible()
  }
  await expect(histogram).toBeVisible()
  await expect(bars).toHaveCount(0)
  const normalPadding = await paddingEnd()
  const extraPadding = await page.evaluate(() => window.innerWidth <= 359
    ? 6 * Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
    : 0)
  const histogramItem = items.find(question => question.id === 'da01-03')!
  await activate(item(histogramItem.id))
  await measure('da01-03-first-correct-scroll', choice(histogramItem.id, histogramItem.answer), bars)
  expect(await paddingEnd()).toBeCloseTo(normalPadding + extraPadding)

  const next = items.find(question => question.id === 'da01-04')!
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await measure('da01-04-open-scroll', item(next.id), panel(next.id))
  expect(await paddingEnd()).toBeCloseTo(normalPadding)

  const wrong = next.choices!.find(option => option !== next.answer)!
  await measure('da01-04-wrong-scroll', choice(next.id, wrong), panel(next.id), false)
  await expect(page.getByTestId('resolved-' + next.id)).toHaveCount(0)
  expect(await paddingEnd()).toBeCloseTo(normalPadding + extraPadding)
  await measure('da01-04-reopen-scroll', item(next.id), panel(next.id))
  await expect(page.getByTestId('textbook-hint-' + next.id)).toBeVisible()
  await measure('da01-04-correct-scroll', choice(next.id, next.answer), page.getByTestId('resolved-' + next.id))
  expect(await paddingEnd()).toBeCloseTo(normalPadding)
  await expect(bars).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('da01-04-after-scroll-check.png') })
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
    const revealedPositions: Record<string, Awaited<ReturnType<typeof documentPosition>>> = {}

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
    await expect(page.getByTestId('textbook-figure-layer-da01-table-a-frequency')).toHaveCount(0)
    await expect(figure('table-a-frequency')).toHaveCount(0)
    for (const [index, question] of items.entries()) {
      const future = items[index + 1]
      const panel = page.getByTestId(`inline-choice-panel-${question.id}`)
      const hint = page.getByTestId(`textbook-hint-${question.id}`)
      const wrongOptions = Object.entries(question.wrongChoiceHints ?? {})
      const [wrong, specificHint] = wrongOptions[firstWrongIndex]
      const fixed = fixedFigures[question.id as keyof typeof fixedFigures]
      const fixedFigure = fixed && page.getByTestId('textbook-figure-' + fixed.figure)
      const answerLayer = fixed && page.getByTestId('textbook-figure-layer-' + fixed.layer)
      const initialPosition = fixedFigure && await documentPosition(fixedFigure)
      const originalElement = fixedFigure && await fixedFigure.elementHandle()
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
      if (fixedFigure && answerLayer && initialPosition && originalElement) {
        await expect(answerLayer).toHaveCount(0)
        expect(await originalElement.evaluate(element => element.isConnected)).toBe(true)
        expect(figureGeometry(await documentPosition(fixedFigure))).toEqual(figureGeometry(initialPosition))
      }
      await activate(item(question.id))
      await expect(hint).toContainText(specificHint)
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      if (future) await expect(item(future.id)).toHaveCount(0)
      if (answerLayer) await expect(answerLayer).toHaveCount(0)
      if (question.id === 'da01-05') await expect(figure('histogram-b-highlighted')).toHaveCount(0)
      if (['da01-07', 'da01-r016-cumulative-total', 'da01-r016-cumulative-meaning'].includes(question.id)) {
        await expect(figure('table-a-cumulative')).toHaveCount(0)
      }
      const correctOption = panel.getByRole('button', { name: question.answer, exact: true })
      if (fixedFigure) await correctOption.scrollIntoViewIfNeeded()
      const beforeAnswer = fixedFigure && await documentPosition(fixedFigure)
      await activate(correctOption)
      await expect(page.getByTestId(`resolved-${question.id}`)).toBeVisible()

      if (fixedFigure && answerLayer && beforeAnswer && originalElement) {
        await expect(answerLayer).toBeVisible()
        const afterAnswer = await documentPosition(fixedFigure)
        expect(await originalElement.evaluate(element => element.isConnected)).toBe(true)
        if (question.id === 'da01-03') expectStableScroll(beforeAnswer, afterAnswer)
        else expect(figureGeometry(afterAnswer)).toEqual(figureGeometry(beforeAnswer))
        revealedPositions[question.id] = afterAnswer
        await testInfo.attach(question.id + '-figure-position', {
          contentType: 'application/json',
          body: JSON.stringify({ beforeAnswer, afterAnswer }),
        })
      }
      if (question.id === 'da01-02') {
        await expect(figure('table-a-empty')).toBeVisible()
        await expect(figure('table-a-frequency')).toHaveCount(0)
        await expect(figure('histogram-a-start')).toBeVisible()
      }
      if (question.id === 'da01-03') {
        await expect(figure('histogram-a-start')).toBeVisible()
        await expect(page.getByText(/20、22、24、20、21/)).toBeVisible()
        if (firstWrongIndex === 0 && fixedFigure) {
          const pixels = await histogramBaselineDifference(fixedFigure)
          expect(pixels.changedRows.every(y => Math.abs(y + 0.5 - pixels.baseline) <= 2)).toBe(true)
          await testInfo.attach('da01-03-axis-pixels', { contentType: 'application/json', body: JSON.stringify(pixels) })
        }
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
        'da01-03': 'histogram-a-bars-layer',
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
    for (const [id, { figure: base, layer }] of Object.entries(fixedFigures)) {
      await expect(page.getByTestId('textbook-figure-layer-' + layer)).toBeVisible()
      const position = await documentPosition(page.getByTestId('textbook-figure-' + base))
      expect(figureGeometry(position)).toEqual(figureGeometry(revealedPositions[id]))
    }
    await expect(figure('table-a-cumulative')).toBeVisible()
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da01-01')).toBeVisible()
    await expect(item('da01-02')).toHaveCount(0)
    await expect(page.getByTestId('textbook-figure-layer-da01-table-a-frequency')).toHaveCount(0)
    await expect(page.getByTestId('textbook-figure-layer-da01-histogram-a-bars')).toHaveCount(0)
    await expect(figure('table-a-cumulative')).toHaveCount(0)
    if (firstWrongIndex === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-sets')
      await expect(page.getByTestId('resolved-set-a01')).toBeVisible()
    }
  })
}
