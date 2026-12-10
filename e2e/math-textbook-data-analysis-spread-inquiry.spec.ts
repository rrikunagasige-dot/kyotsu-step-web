import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa12Unit } from '../src/data/textbook/math/data-analysis/da12Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da12'
const previousRoute = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da11'
const section = mathDataAnalysisDa12Unit.sections[0]
const distanceGuide = 'da12-r012-distance-from-one'
const squareGuide = 'da12-r012-six-squared'
const squaredSum = 'da12-r035-squared-sum'
const stagedFigures = new Map([
  ['da12-01', ['distance-from-three']],
  ['da12-02', ['distance-from-one']],
  ['da12-03', ['mean-comparison']],
])
const initialFigures = ['points-and-center']
const lateFigures = Array.from(stagedFigures.values()).flat()

for (const distractor of [0, 1, 2]) {
  test(`DA12 choosing a measure of spread, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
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
      await activate(item('da11-01'))
      await activate(page.getByTestId('inline-choice-panel-da11-01').getByRole('button', { name: '集団A', exact: true }))
      await expect(page.getByTestId('resolved-da11-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '散らばりの指標を選ぶ', exact: true })).toBeVisible()
    for (const name of initialFigures) await expectLoaded(figure(name))
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    if (distractor === 0) await screenshot(figure('points-and-center'), 'before-points-and-center')

    const distanceSetup = page.getByTestId('textbook-formula-da12-02-distance-setup')
    const squareFrame = page.getByTestId('da12-example-squared-distance')
    const baseThreeSetup = squareFrame.getByTestId('textbook-formula-da12-03-base-three-setup')
    const baseOneSetup = squareFrame.getByTestId('textbook-formula-da12-03-base-one-setup')
    const squareComparison = squareFrame.getByTestId('textbook-formula-da12-03-compare')
    const counterexample = squareFrame.getByText('この例では、平均値を基準にしても絶対値で測った距離の平均は最小になりません。', { exact: false })

    for (const [index, question] of section.items.entries()) {
      const next = section.items[index + 1]
      if (question.id === distanceGuide || question.id === squareGuide) {
        const isDistance = question.id === distanceGuide
        const frame = page.getByTestId(isDistance ? 'da12-example-mean-distance' : 'da12-example-squared-distance')
        const expectedTitle = isDistance ? '例題9 距離を平均する' : '例題10 距離を二乗する'
        await expect(frame.getByRole('heading', { name: expectedTitle, exact: true })).toBeVisible()
        if (isDistance) {
          await expectLoaded(frame.locator('img[src$="/points-and-center.svg"]'))
        } else {
          await expect(frame.getByText('基準3からの距離は2、2、4。', { exact: true })).toBeVisible()
          await expect(frame.getByText('基準1からの距離は0、0、6。', { exact: true })).toBeVisible()
        }
        const formula = page.getByTestId(isDistance ? 'textbook-formula-da12-01-first-distance' : 'textbook-formula-da12-03-first-square')
        await expect(formula.locator('math annotation')).toHaveText(isDistance ? '\\lvert1-3\\rvert=' : '6^2=')
        expect(await formula.evaluate(element => {
          const text = element.querySelector('.katex-html')!.getBoundingClientRect()
          const button = element.querySelector('button')!.getBoundingClientRect()
          return text.top < button.bottom && button.top < text.bottom && text.right <= button.left + 1
        })).toBe(true)
        if (distractor === 0) await screenshot(formula, isDistance ? 'distance-formula' : 'square-formula')
      }
      if (question.id === 'da12-01') {
        await expect(page.getByTestId('textbook-formula-da12-01-average-setup').locator('math mfrac')).toBeAttached()
        await expect(page.getByTestId('textbook-formula-da12-01-average')).toHaveCount(0)
      }
      if (question.id === 'da12-02') {
        const fraction = distanceSetup.locator('math mfrac')
        await expect(fraction).toBeAttached()
        await expect(fraction.locator('> :nth-child(1)')).toHaveText('∣1−1∣+∣1−1∣+∣7−1∣')
        await expect(fraction.locator('> :nth-child(2)')).toHaveText('3')
        await expect(figure('distance-from-one')).toHaveCount(0)
      }
      if (question.id === squareGuide || question.id === squaredSum) {
        await expect(baseThreeSetup.or(baseOneSetup).or(squareComparison)).toHaveCount(0)
        await expect(figure('mean-comparison')).toHaveCount(0)
      }
      if (question.id === 'da12-03') {
        await expect(baseThreeSetup.locator('math mfrac')).toHaveCount(2)
        await expect(baseOneSetup.locator('math mfrac')).toHaveCount(2)
        await expect(baseThreeSetup.locator('.katex-html .base').last()).toContainText('8')
        await expect(baseOneSetup.locator('.katex-html .base').last()).toContainText('12')
        await expect(squareComparison).toHaveCount(0)
        await expect(counterexample).toHaveCount(0)
      }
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
      await expect(explanationText).toHaveCount(0)
      for (const name of after) await expect(figure(name)).toHaveCount(0)
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(question.choices?.length ?? 0)
      if (question.id === 'da12-01') {
        await expect(panel.getByRole('button', { name: '8/3', exact: true }).locator('math mfrac')).toBeAttached()
        if (distractor === 0) await screenshot(panel, 'distance-fraction-choice')
      }
      if (question.id === squaredSum) {
        await expect(squareFrame.getByTestId('inline-choice-panel-' + squaredSum)).toBeVisible()
        for (const choice of question.choices ?? []) {
          const option = panel.getByRole('button', { name: choice, exact: true })
          await expect(option.locator('math annotation')).toHaveText(choice)
          expect(await option.locator('strong').evaluate(element =>
            element.scrollWidth - element.clientWidth,
          )).toBeLessThanOrEqual(1)
        }
        if (distractor === 0) await screenshot(panel, 'squared-sum-choices')
      }
      await activate(wrongButton)
      if (question.id === 'da12-03') {
        await expect(squareComparison).toHaveCount(0)
        await expect(counterexample).toHaveCount(0)
      }
      if (question.id === squaredSum) {
        await expect(baseThreeSetup.or(baseOneSetup).or(squareComparison)).toHaveCount(0)
        await expect(figure('mean-comparison')).toHaveCount(0)
      }
      if (next) await expect(item(next.id)).toHaveCount(0)
      for (const name of after) await expect(figure(name)).toHaveCount(0)
      await activate(item(question.id))
      await expect(hint).toContainText(hintText)
      await activate(wrongButton)
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      await activate(panel.getByRole('button', { name: question.answer, exact: true }))
      await expect(page.getByTestId(`resolved-${question.id}`)).toBeVisible()
      await expect(explanationText).toBeVisible()
      if (question.id === 'da12-03') {
        await expect(squareComparison).toBeVisible()
        await expect(counterexample).toBeVisible()
      }
      if (question.id === 'da12-01') {
        await expect(figure('points-and-center')).toHaveCount(0)
        await expect(page.getByTestId('resolved-da12-01').locator('math mfrac')).toBeAttached()
      }
      if (question.id === 'da12-02' && distractor === 0) await screenshot(distanceSetup, 'comparison-base-setup')
      if (question.id === squaredSum) {
        await expect(squareFrame.getByTestId('resolved-' + squaredSum).locator('math annotation')).toHaveText(question.answer)
        await expect(baseThreeSetup.locator('math mfrac')).toHaveCount(2)
        await expect(baseOneSetup.locator('math mfrac')).toHaveCount(2)
        await expect(squareComparison).toHaveCount(0)
        await expect(figure('mean-comparison')).toHaveCount(0)
      }
      if (question.id === 'da12-04' && distractor === 0) await screenshot(explanationText, 'after-choose-measure')
      for (const name of after) {
        const image = figure(name)
        await expectLoaded(image)
        if (distractor === 0) await screenshot(image, `after-${name}`)
      }
    }
    await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
    await page.reload()
    await expect(page.getByTestId('resolved-da12-04')).toBeVisible()
    await expect(squareFrame.getByTestId('resolved-' + squaredSum)).toBeVisible()
    await expectLoaded(figure('mean-comparison'))
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item(distanceGuide)).toBeVisible()
    await expect(item('da12-01')).toHaveCount(0)
    await expect(item('da12-02')).toHaveCount(0)
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    if (distractor === 0) {
      await page.goto(previousRoute)
      await expect(page.getByTestId('resolved-da11-01')).toBeVisible()
    }
  })
}
