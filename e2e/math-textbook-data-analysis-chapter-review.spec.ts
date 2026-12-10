import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa11Unit } from '../src/data/textbook/math/data-analysis/da11Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da11'
const previousRoute = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da10'
const section = mathDataAnalysisDa11Unit.sections[0]
const changedFactor = 'da11-r021-changed-factor'
const previousMean = 'da11-r028-previous-y-mean'
const stagedFigures = new Map([
  ['da11-01', ['quartile-summary', 'scatter-before-answer']],
  [changedFactor, ['scatter-after-answer', 'cumulative-graph']],
  ['da11-03', ['cumulative-table']],
])
const initialFigures = ['box-comparison']
const lateFigures = Array.from(stagedFigures.values()).flat()

for (const distractor of [0, 1, 2]) {
  test(`DA11 chapter review, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
    const activate = async (target: Locator) => {
      if (isMobile) await target.tap()
      else if (distractor === 0) await target.press('Enter')
      else await target.click()
    }
    const figure = (name: string) => page.locator(`img[src$="/${name}.svg"]`)
    const item = (id: string) => page.getByTestId(`textbook-item-${id}`)
    const screenshot = async (anchor: Locator, name: string) => {
      await anchor.scrollIntoViewIfNeeded()
      await page.screenshot({ path: testInfo.outputPath(`${name}.png`) })
    }
    const expectLoaded = async (image: Locator) => {
      await expect(image).toBeVisible()
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0)
    }

    if (distractor === 0) {
      await page.goto(previousRoute)
      await activate(item('da10-01'))
      await activate(page.getByTestId('inline-choice-panel-da10-01').getByRole('button', { name: '同じ期間の減少人数と、もとの人口に対する減少割合', exact: true }))
      await expect(page.getByTestId('resolved-da10-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '章末の確認', exact: true })).toBeVisible()
    const example = page.getByTestId('da11-example-correction')
    const before = example.getByTestId('textbook-formula-da11-02-r-before')
    const afterCorrection = example.getByTestId('textbook-formula-da11-02-r-after')
    const deviations = example.getByTestId('textbook-formula-da11-02-deviations')
    const labeledVariances = [
      ['da11-02-x-variance', 's_x^2&='],
      ['da11-02-y-variance-before', 's_{y,\\text{前}}^2&='],
      ['da11-02-y-variance-after', 's_{y,\\text{後}}^2&='],
    ] as const
    const varianceFormula = (id: string) => example.getByTestId('textbook-formula-' + id)
    const standardDeviations = example.getByText('各分散の平方根を取ると、標準偏差になります。横は', { exact: true }).locator('..')
    const changedFactorConclusion = example.getByText('変わるのは、縦の標準偏差だけです。訂正後は', { exact: true }).locator('..')
    const median = example.getByTestId('textbook-formula-da11-02-median')
    const graphNote = example.getByText('次の散布図で、訂正後の5点が', { exact: true })
    const resultFigure = figure('scatter-after-answer')
    const expectMedianAndResultFigureHidden = async () => {
      await expect(median).toHaveCount(0)
      await expect(graphNote).toHaveCount(0)
      await expect(resultFigure).toHaveCount(0)
    }
    const expectMedianAndResultFigure = async () => {
      await expect(median.locator('math mtr')).toHaveCount(2)
      await expect(graphNote).toBeVisible()
      const paragraph = graphNote.locator('xpath=ancestor::p[1]')
      await expect(paragraph.locator('math annotation')).toHaveText('\\mathord{y=2x}')
      await expect(paragraph).toContainText('相関係数が1')
      expect(await paragraph.evaluate(element => Boolean(
        element.closest('[data-derivation-id]')?.nextElementSibling?.querySelector('img[src$="/scatter-after-answer.svg"]'),
      ))).toBe(true)
      await expectLoaded(resultFigure)
    }
    const expectLabeledVariances = async () => {
      for (const [id, symbol] of labeledVariances) {
        const formula = varianceFormula(id)
        await expect(formula.locator('math annotation')).toContainText(symbol)
        await expect(formula.locator('math mtable').first().locator(':scope > mtr')).toHaveCount(3)
        await expect(formula.locator('math mfrac')).toHaveCount(2)
        if (id !== 'da11-02-x-variance') {
          await expect(formula.locator('math mfrac').first().locator('mtable > mtr')).toHaveCount(2)
          await expect(formula.locator('math mfrac').first().locator(':scope > :nth-child(2)')).toHaveText('5')
        }
        const geometry = await formula.evaluate(async element => {
          await document.fonts.ready
          const bounds = element.getBoundingClientRect()
          const rects = Array.from(element.querySelectorAll('.reading-formula-expression .katex-html .base'), node => node.getBoundingClientRect())
          const equals = Array.from(element.querySelectorAll('.katex-html .mrel'))
            .filter(node => node.textContent === '=')
            .map(node => node.getBoundingClientRect().left)
          return {
            overrun: Math.max(element.scrollWidth - element.clientWidth,
              ...rects.map(rect => Math.max(bounds.left - rect.left, rect.right - bounds.right))),
            equals,
          }
        })
        expect(geometry.overrun, id).toBeLessThanOrEqual(1)
        expect(geometry.equals).toHaveLength(3)
        expect(Math.max(...geometry.equals) - Math.min(...geometry.equals)).toBeLessThanOrEqual(1)
      }
      await expect(standardDeviations.locator('math annotation')).toHaveText([
        's_x=\\sqrt{2}', '\\mathord{s_{y,\\text{前}}=\\sqrt{24}\\text{、}}', 's_{y,\\text{後}}=\\sqrt{8}',
      ])
      await expect(standardDeviations.locator('math').nth(1).locator('mtext').last()).toHaveText('、')
      expect(await standardDeviations.evaluate(element => {
        const bounds = element.getBoundingClientRect()
        return Array.from(element.querySelectorAll('.katex-html .base')).every(node => {
          const rect = node.getBoundingClientRect()
          return rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1
        })
      })).toBe(true)
    }
    await expect(example).toHaveCount(0)
    for (const name of initialFigures) await expectLoaded(figure(name))
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    if (distractor === 0) await screenshot(figure('box-comparison'), 'before-box-comparison')

    for (const [index, question] of section.items.entries()) {
      const next = section.items[index + 1]
      const after = stagedFigures.get(question.id) ?? []
      const panel = page.getByTestId(`inline-choice-panel-${question.id}`)
      const hint = page.getByTestId(`textbook-hint-${question.id}`)
      const explanation = section.readingFlow.find(block => block.id === `explain-${question.id}`)
      if (explanation?.type !== 'paragraph') throw new Error(`Missing explanation for ${question.id}`)
      const firstPart = explanation.parts[0]
      if (firstPart.type !== 'text') throw new Error(`Missing explanatory text for ${question.id}`)
      const explanationText = page.getByText(firstPart.text, { exact: explanation.parts.length === 1 })
      const wrongChoices = Object.entries(question.wrongChoiceHints ?? {})
      const [wrong, hintText] = wrongChoices[distractor % wrongChoices.length]
      const wrongButton = panel.getByRole('button', { name: wrong, exact: true })
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (question.id === previousMean) {
        await expect(deviations).toHaveCount(0)
        for (const [id] of labeledVariances) await expect(varianceFormula(id)).toHaveCount(0)
        await expect(standardDeviations).toHaveCount(0)
        await expect(example.getByTestId('textbook-formula-da11-02-mean').locator('math annotation'))
          .toHaveText('\\bar y_{\\text{前}}=\\frac{40}{5}=8')
        await expect(example.getByTestId('textbook-formula-da11-02-mean-after').locator('math annotation'))
          .toHaveText('\\bar y_{\\text{後}}=\\frac{30}{5}=6')
      }
      if (question.id === changedFactor) {
        await expectLabeledVariances()
        await expect(changedFactorConclusion).toHaveCount(0)
        await expect(before.or(afterCorrection)).toHaveCount(0)
        if (distractor === 0) {
          await screenshot(standardDeviations, 'r052-before-comparing-deviations')
          for (const [id] of labeledVariances) {
            await varianceFormula(id).screenshot({ path: testInfo.outputPath(id + '.png') })
          }
        }
      }
      if (question.id === previousMean || question.id === changedFactor) await expectMedianAndResultFigureHidden()
      await expect(explanationText).toHaveCount(0)
      for (const name of after) await expect(figure(name)).toHaveCount(0)
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(question.choices?.length ?? 0)
      await activate(wrongButton)
      if (question.id === previousMean) await expect(deviations).toHaveCount(0)
      if (question.id === previousMean || question.id === changedFactor) await expectMedianAndResultFigureHidden()
      if (question.id === changedFactor) {
        await expect(before).toHaveCount(0)
        await expect(afterCorrection).toHaveCount(0)
        await expect(changedFactorConclusion).toHaveCount(0)
      }
      if (next) await expect(item(next.id)).toHaveCount(0)
      for (const name of after) await expect(figure(name)).toHaveCount(0)
      await activate(item(question.id))
      await expect(hint).toContainText(hintText)
      await activate(wrongButton)
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      const correct = panel.getByRole('button', { name: question.answer, exact: true })
      const comparison = question.id === 'da11-02' ? await figure('scatter-before-answer').elementHandle() : null
      const position = () => comparison?.evaluate(element => {
        const box = element.getBoundingClientRect()
        return { connected: element.isConnected, x: box.x + scrollX, y: box.y + scrollY, width: box.width, height: box.height, scrollY }
      })
      if (comparison) await correct.scrollIntoViewIfNeeded()
      const previousPosition = await position()
      await activate(correct)
      await expect(page.getByTestId(`resolved-${question.id}`)).toBeVisible()
      await expect(explanationText).toBeVisible()
      if (question.id === 'da11-02') {
        await expect(figure('scatter-before-answer')).toBeVisible()
        const newPosition = await position()
        expect(newPosition?.connected).toBe(true)
        if (!previousPosition || !newPosition) throw new Error('Missing comparison position')
        for (const key of ['x', 'y', 'width', 'height', 'scrollY'] as const) {
          expect(Math.abs(previousPosition[key] - newPosition[key]), key).toBeLessThanOrEqual(1)
        }
        await expect(example.getByRole('heading')).toHaveText('確認例　記録の訂正を相関係数で確かめる')
        await expect(deviations).toHaveCount(0)
        await expect(before).toHaveCount(0)
        await expect(afterCorrection).toHaveCount(0)
        for (const name of stagedFigures.get(changedFactor)!) await expect(figure(name)).toHaveCount(0)
        if (distractor === 0) await screenshot(item(previousMean), 'before-previous-mean')
      }
      if (question.id === previousMean) {
        await expectMedianAndResultFigureHidden()
        await expect(deviations.locator('math mtr')).toHaveCount(6)
        await expect(example.getByTestId('textbook-formula-da11-r028-deviation-before')).toBeVisible()
        await expect(example.getByTestId('textbook-formula-da11-r028-deviation-after')).toBeVisible()
        if (distractor === 0) {
          await screenshot(deviations, 'after-previous-mean')
          await screenshot(item(changedFactor), 'before-changed-factor')
        }
      }
      if (question.id === changedFactor) {
        await expect(changedFactorConclusion.locator('math annotation')).toHaveText(['\\sqrt{24}', '\\sqrt{8}'])
        await expect(before.locator('math mtr')).toHaveCount(3)
        await expect(afterCorrection.locator('math mtr')).toHaveCount(3)
        await expectMedianAndResultFigure()
        if (distractor === 0) await screenshot(graphNote, 'r038-da11-result-figure-intro')
        await expect(example.locator('img[src$="/cumulative-graph.svg"]')).toHaveCount(0)
        await expect(page.locator('[data-equation-number]')).toHaveCount(0)
        const overflowing = await example.locator('[data-testid^="textbook-formula-"]').evaluateAll(async formulas => {
          await document.fonts.ready
          return formulas.filter(formula => formula.scrollWidth - formula.clientWidth > 1)
            .map(formula => formula.getAttribute('data-testid'))
        })
        expect(overflowing).toEqual([])
      }
      for (const name of after) {
        const image = figure(name)
        await expectLoaded(image)
        if (distractor === 0) await screenshot(image, `after-${name}`)
      }
    }
    await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
    await page.reload()
    await expectLabeledVariances()
    await expect(changedFactorConclusion).toBeVisible()
    await expect(page.getByTestId('resolved-da11-04')).toBeVisible()
    await expect(figure('scatter-before-answer')).toBeVisible()
    await expectMedianAndResultFigure()
    await expectLoaded(figure('cumulative-table'))
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da11-01')).toBeVisible()
    await expect(item('da11-02')).toHaveCount(0)
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    if (distractor === 0) {
      await page.goto(previousRoute)
      await expect(page.getByTestId('resolved-da10-01')).toBeVisible()
    }
  })
}
