import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa08Unit } from '../src/data/textbook/math/data-analysis/da08Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da08'
const previousRoute = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da07'
const section = mathDataAnalysisDa08Unit.sections[0]
const rateExpression = 'da08-r043-card-rate-difference-expression'
const rateDifference = 'da08-06'
const rateChoices = [
  { value: '\\dfrac{4}{4}-\\dfrac{0}{4}', numerators: ['4', '0'], denominators: ['4', '4'] },
  { value: '\\dfrac{4}{8}-\\dfrac{0}{8}', numerators: ['4', '0'], denominators: ['8', '8'] },
  { value: '\\dfrac{0}{4}-\\dfrac{4}{4}', numerators: ['0', '4'], denominators: ['4', '4'] },
]
const documentBounds = (element: Element) => {
  const { x, y, width, height } = element.getBoundingClientRect()
  return [x + window.scrollX, y + window.scrollY, width, height]
}
const allocationTotal = 'da08-r035-allocation-total'
const testDecision = 'da08-r035-test-decision'
const stagedFigures = new Map([
  ['da08-03', ['four-tosses']],
  ['da08-05', ['coin-comparison', 'card-counts']],
  ['da08-06', ['card-rates', 'allocation-example']],
  [testDecision, ['allocation-result']],
])
const lateFigures = Array.from(stagedFigures.values()).flat()
const coinRule = 'ここでは『表が観測結果以上に多い確率が公平・独立のもとで5%以下』を事前の基準にします。'
const cardRule = 'カードの有無は各人の達成結果に影響しない、と仮定します。'


type ExpectedDisplay = readonly [math: string | null, ...labels: string[]]
const approvedDisplay: Record<string, Record<string, ExpectedDisplay>> = {
  'da08-01': {
    "表の確率は1": ["1", "表の確率は"],
    "各回の表の確率は1/2で、互いに独立": ["\\dfrac{1}{2}", "各回の表の確率は", "で、互いに独立"],
  },
  'da08-05': {
    "1/16なので保留": ["\\dfrac{1}{16}", "なので保留"],
    "2/32なので保留": ["\\dfrac{2}{32}", "なので保留"],
    "硬貨が必ず表だと証明した": [null, "硬貨が必ず表だと証明した"],
    "1/32なので棄却する": ["\\dfrac{1}{32}", "なので棄却する"],
  },
}

const expectApprovedDisplay = async (element: Locator, [math, ...labels]: ExpectedDisplay) => {
  await expect(element.locator('math annotation')).toHaveText(math ? [math] : [])
  for (const label of labels) await expect(element).toContainText(label)
  const fits = await element.evaluate(root => {
    const container = root.querySelector('strong') ?? root
    const boundary = root.tagName === 'BUTTON'
      ? container.getBoundingClientRect() : { left: 0, right: window.innerWidth }
    return Array.from(container.querySelectorAll('.katex-html')).every(part => {
      const rect = part.getBoundingClientRect()
      return rect.left >= boundary.left - 1 && rect.right <= boundary.right + 1
    })
  })
  expect(fits).toBe(true)
}

for (const distractor of [0, 1, 2]) {
  test(`DA08 hypothesis testing, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
    const activate = async (target: Locator) => {
      const nested = target.getByRole('button')
      const control = await nested.count() === 1 ? nested : target
      if (isMobile) await control.tap()
      else if (distractor === 0) await control.press('Enter')
      else await control.click()
    }
    const figure = (name: string) => page.locator(`img[src$="/${name}.svg"]`)
    const item = (id: string) => page.getByTestId(`textbook-item-${id}`)
    const screenshot = async (anchor: Locator, name: string) => {
      await anchor.scrollIntoViewIfNeeded()
      await page.screenshot({ path: testInfo.outputPath(`${name}.png`) })
    }
    const captureRate = async (anchor: Locator, name: string, offset = 220) => {
      if (distractor !== 0) return
      await anchor.evaluate((element, offset) =>
        window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - offset), offset)
      await page.screenshot({ path: testInfo.outputPath(`r043-${name}.png`) })
    }
    const expectLoaded = async (image: Locator) => {
      await expect(image).toBeVisible()
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0)
    }

    if (distractor === 0) {
      await page.goto(previousRoute)
      await activate(item('da07-01'))
      await activate(page.getByTestId('inline-choice-panel-da07-01').getByRole('button', { name: '飲み物が多く売れた日ほど、帽子も多く売れる傾向', exact: true }))
      await expect(page.getByTestId('resolved-da07-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '仮説検定の考え方', exact: true })).toBeVisible()
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    const firstCoinResult = page.getByTestId('da08-example-four-tosses')
    const product = page.getByTestId('textbook-formula-da08-03-product')
    const exponent = page.getByTestId('textbook-formula-da08-03-exponent-hole')
    const probability = page.getByTestId('textbook-formula-da08-03-four-probability')
    const threshold = page.getByTestId('textbook-formula-da08-04-threshold')
    const cardProbability = page.getByTestId('textbook-formula-da08-07-probability')
    const cardThreshold = page.getByTestId('textbook-formula-da08-07-threshold')
    const cardDecision = page.getByText('約1.43%は5%以下なので、事前の基準に従い、帰無仮説を棄却します。')
    const allocationTotalFormula = page.getByTestId('textbook-formula-da08-07-allocation-total')
    const differenceChoice = page.getByTestId('textbook-formula-da08-06-difference-choice')
    const cardCounts = figure('card-counts')
    const ratesFigure = figure('card-rates')
    const cardOnRate = page.getByTestId('textbook-formula-da08-06-rates')
    const cardOffRate = page.getByTestId('textbook-formula-da08-06-without-card-rate')
    const differenceResult = page.getByTestId('textbook-formula-da08-06-rate-difference')
    const percentagePoint = page.getByText(/百分率で表し、その数値を引いた差の単位をパーセントポイント/)
    const expectRatesHidden = async () => {
      for (const element of [cardOnRate, cardOffRate, differenceResult, ratesFigure, figure('allocation-example')]) {
        await expect(element).toHaveCount(0)
      }
    }
    let countsBounds: number[] | undefined
    let countsImage: Awaited<ReturnType<Locator['elementHandle']>> | undefined
    const expectSameCounts = async (sameNode = true) => {
      await expectLoaded(cardCounts)
      if (sameNode) expect(await cardCounts.evaluate((current, initial) => current === initial, countsImage)).toBe(true)
      const bounds = await cardCounts.evaluate(documentBounds)
      bounds.forEach((value, index) => expect(Math.abs(value - countsBounds![index])).toBeLessThanOrEqual(1))
    }
    const measureDifference = async () => {
      await expect(differenceChoice.locator('[data-axis-status="VERIFIED"]')).toBeVisible()
      return differenceChoice.evaluate(async (element, id) => {
        await document.fonts.ready
        const frame = element.getBoundingClientRect()
        const relation = element.querySelector('.axis-frame [data-axis-cell="relation"] .katex-html')!.getBoundingClientRect()
        const slot = element.querySelector(`[data-axis-slot="${id}"]`)!
        const hole = slot.getBoundingClientRect()
        const baseline = slot.querySelector('[data-axis-baseline]')!.getBoundingClientRect()
        const hit = slot.querySelector('button')?.getBoundingClientRect()
        const ink = Array.from(element.querySelectorAll('.axis-frame .katex-html .base'), node => node.getBoundingClientRect())
        return {
          anchor: [relation.left - frame.left, relation.top - frame.top, hole.left - frame.left, baseline.top - frame.top, hole.width],
          hit: hit ? [hit.width, hit.height] : undefined,
          overflow: Math.max(element.scrollWidth - element.clientWidth, ...ink.map(rect =>
            Math.max(frame.left - rect.left, rect.right - frame.right))),
        }
      }, rateExpression)
    }
    let differenceAnchor: number[] | undefined
    const expectSameDifference = async () => {
      const measured = await measureDifference()
      measured.anchor.forEach((value, index) => expect(Math.abs(value - differenceAnchor![index])).toBeLessThanOrEqual(1))
      expect(measured.overflow).toBeLessThanOrEqual(1)
    }
    const visibleMath = (formula: Locator) => formula.locator(':is(.axis-frame, .reading-formula-expression) math')
    const expectRateResults = async () => {
      for (const formula of [cardOnRate, cardOffRate, differenceResult]) {
        await expect(formula.locator('[data-axis-status="VERIFIED"]')).toBeVisible()
        const geometry = await formula.evaluate(element => {
          const frame = element.getBoundingClientRect()
          const parts = Array.from(element.querySelectorAll('.axis-frame .katex-html .base'), node => node.getBoundingClientRect())
          const equals = Array.from(element.querySelectorAll('.axis-frame [data-axis-cell="relation"] .katex-html'),
            node => node.getBoundingClientRect().left)
          return { rowJitter: Math.max(...equals) - Math.min(...equals), rowCount: equals.length,
            overflow: Math.max(element.scrollWidth - element.clientWidth, ...parts.map(rect =>
              Math.max(frame.left - rect.left, rect.right - frame.right))) }
        })
        expect(geometry.rowCount).toBe(2)
        expect(geometry.rowJitter).toBeLessThanOrEqual(1)
        expect(geometry.overflow).toBeLessThanOrEqual(1)
      }
      for (const [formula, numerator, percent] of [[cardOnRate, '4', '100'], [cardOffRate, '0', '0']] as const) {
        await expect(formula).toBeVisible()
        await expect(visibleMath(formula).locator('mfrac > *')).toHaveText([numerator, '4'])
        await expect(visibleMath(formula).locator('annotation').last()).toContainText(percent + '\\%')
      }
      await expect(visibleMath(differenceResult).locator('annotation').filter({ hasText: /1-0/ })).toHaveCount(1)
      await expect(page.getByText(/観測された達成割合の差は100パーセントポイント/)).toBeVisible()
      await expectLoaded(ratesFigure)
      const figuresAndProofFollow = await cardCounts.evaluate(counts => {
        const difference = document.querySelector('[data-testid="textbook-formula-da08-06-rate-difference"]')!
        const rates = document.querySelector('img[src$="/card-rates.svg"]')!
        const allocation = document.querySelector('img[src$="/allocation-example.svg"]')!
        return [counts, difference, rates].every((node, index) =>
          Boolean(node.compareDocumentPosition([difference, rates, allocation][index]) & Node.DOCUMENT_POSITION_FOLLOWING))
      })
      expect(figuresAndProofFollow).toBe(true)
    }
    const symbolicProbability = page.getByTestId('textbook-formula-da08-07-general-probability')
    const expectCardProbability = async () => {
      const fraction = cardProbability.locator('math mfrac')
      await expect(fraction.locator('> :nth-child(1)')).toHaveText('1')
      await expect(fraction.locator('> :nth-child(2)')).toHaveText('70')
      await expect(cardProbability.locator('math annotation')).toHaveText('p=\\dfrac{1}{70}\\approx1.43\\%')
    }
    const expectCardDecision = async () => {
      await expectCardProbability()
      await expect(cardThreshold.locator('math annotation')).toHaveText('1.43\\%<5\\%')
      await expect(cardDecision).toBeVisible()
      expect(await cardProbability.or(cardThreshold).or(cardDecision).evaluateAll(nodes => nodes.map(node => node.getAttribute('data-testid'))))
        .toEqual(['textbook-formula-da08-07-probability', 'textbook-formula-da08-07-threshold', null])
    }
    await expect(firstCoinResult).toHaveCount(0)
    await expect(page.getByText(coinRule)).toHaveCount(0)
    await expect(page.getByText(cardRule)).toHaveCount(0)

    for (const [index, question] of section.items.entries()) {
      const next = section.items[index + 1]
      const after = stagedFigures.get(question.id) ?? []
      if (question.id === 'da08-02') await expect(firstCoinResult).toHaveCount(0)
      if (question.id === 'da08-r008-coin-exponent') {
        await expect(page.getByText(coinRule)).toBeVisible()
        await expect(firstCoinResult.getByRole('heading', { name: '例題7 4回とも表になる確率' })).toBeVisible()
        await expect(firstCoinResult).toContainText('表がこれ以上多い結果はない')
        await expect(product.locator('.katex-mathml mfrac')).toHaveCount(5)
        await expect(exponent.locator('.katex-mathml')).toContainText('k=')
        await expect(probability).toHaveCount(0)
        await expect(threshold).toHaveCount(0)
        await expect(figure('four-tosses')).toHaveCount(0)
        if (distractor === 0) {
          await screenshot(firstCoinResult, 'before-four-tosses')
          await screenshot(exponent, 'exponent-blank')
        }
      }
      if (question.id === 'da08-03') {
        await expect(exponent.getByTestId('resolved-da08-r008-coin-exponent')).toContainText('4')
        await expect(exponent.getByRole('button')).toHaveCount(0)
        await expect(probability).toHaveCount(0)
      }
      const isRateQuestion = [rateExpression, rateDifference].includes(question.id)
      if (question.id === rateExpression) {
        await expect(page.getByText(cardRule)).toBeVisible()
        await expectLoaded(cardCounts)
        await expect(page.getByText(/一つの組の達成人数を、その組の人数で割って求めます/)).toBeVisible()
        countsBounds = await cardCounts.evaluate(documentBounds)
        countsImage = await cardCounts.elementHandle()
        const initial = await measureDifference()
        differenceAnchor = initial.anchor
        for (const size of initial.hit ?? [0]) expect(size).toBeGreaterThanOrEqual(44)
        expect(initial.overflow).toBeLessThanOrEqual(1)
        await expect(percentagePoint).toHaveCount(0)
        await expect(item(rateDifference)).toHaveCount(0)
      }
      if (question.id === rateDifference) {
        await expectSameCounts()
        await expectSameDifference()
        await expect(percentagePoint).toBeVisible()
        await expect(differenceChoice.getByTestId('resolved-' + rateExpression).locator('math annotation')).toHaveText(rateChoices[0].value)
      }
      if (isRateQuestion) await expectRatesHidden()
      if (question.id === 'da08-07') {
        await expect(page.getByText('カードありの達成割合から、カードなしの達成割合を引いた値を差とします。')).toBeVisible()
        await expect(symbolicProbability).toHaveCount(0)
        await expect(allocationTotalFormula).toHaveCount(0)
      }
      const cardStages = ['da08-07', allocationTotal, testDecision]
      const expectCardStage = async () => {
        if (!cardStages.includes(question.id)) return
        await expect(cardThreshold.or(cardDecision)).toHaveCount(0)
        await expect(figure('allocation-result')).toHaveCount(0)
        if (question.id === testDecision) await expectCardProbability()
        else await expect(cardProbability).toHaveCount(0)
      }
      await expectCardStage()
      if (question.id === allocationTotal) {
        await expect(symbolicProbability.locator('math annotation')).toHaveText('p=\\dfrac{1}{N}')
        await expect(allocationTotalFormula.getByTestId('textbook-item-' + allocationTotal)).toBeVisible()
      }
      const panel = page.getByTestId(`inline-choice-panel-${question.id}`)
      const hint = page.getByTestId(`textbook-hint-${question.id}`)
      const explanation = section.readingFlow.find(block => block.id === `explain-${question.id}`)
      if (explanation?.type !== 'paragraph' && question.id !== rateExpression) {
        throw new Error(`Missing explanation for ${question.id}`)
      }
      const firstPart = explanation?.type === 'paragraph' ? explanation.parts[0] : undefined
      if (explanation?.type === 'paragraph' && firstPart?.type !== 'text') {
        throw new Error(`Missing explanatory text for ${question.id}`)
      }
      const explanationText = firstPart?.type === 'text' && explanation?.type === 'paragraph'
        ? page.getByText(firstPart.text, { exact: explanation.parts.length === 1 }) : undefined
      const wrongChoices = Object.entries(question.wrongChoiceHints ?? {})
      const [wrong, hintText] = wrongChoices[distractor % wrongChoices.length]
      const wrongButton = panel.getByRole('button', { name: wrong, exact: true })
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (explanationText) await expect(explanationText).toHaveCount(0)
      for (const name of after) await expect(figure(name)).toHaveCount(0)
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(question.choices?.length ?? 0)
      if (question.id === rateExpression) {
        for (const { value, numerators, denominators } of rateChoices) {
          const choice = panel.getByRole('button', { name: value, exact: true })
          await expectApprovedDisplay(choice, [value])
          await expect(choice.locator('math mfrac > :nth-child(1)')).toHaveText(numerators)
          await expect(choice.locator('math mfrac > :nth-child(2)')).toHaveText(denominators)
          const digits = await choice.locator('.katex-html .mfrac .mord').evaluateAll(parts =>
            parts.filter(node => node.children.length === 0 && /^[048]$/.test(node.textContent?.trim() ?? ''))
              .map(node => ({ fontSize: Number.parseFloat(getComputedStyle(node).fontSize),
                height: node.getBoundingClientRect().height })))
          expect(digits).toHaveLength(4)
          for (const digit of digits) {
            expect(digit.fontSize).toBeGreaterThanOrEqual(12)
            expect(digit.height).toBeGreaterThanOrEqual(12)
          }
          expect(await choice.locator('strong').evaluate(label => label.scrollWidth - label.clientWidth))
            .toBeLessThanOrEqual(1)
        }
      }
      if (isRateQuestion) {
        await expectSameCounts()
        await expectRatesHidden()
        await captureRate(panel, `before-${question.id}`, 320)
      }
      const display = approvedDisplay[question.id]
      if (display) {
        for (const [choice, parts] of Object.entries(display)) {
          const card = panel.getByRole('button', { name: choice, exact: true })
          await expectApprovedDisplay(card, parts)
          expect(await card.locator('strong').evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
        }
        if (distractor === 0) await panel.screenshot({ path: testInfo.outputPath('r014-choice-' + question.id + '.png') })
      }
      if (question.id === 'da08-01') {
        const choice = panel.getByRole('button', { name: question.answer, exact: true })
        const phrase = choice.getByText('で、互いに独立', { exact: true })
        expect(await phrase.evaluate(element => {
          const range = document.createRange()
          range.selectNodeContents(element)
          return Array.from(range.getClientRects()).filter(rect => rect.width > 0).length
        })).toBe(1)
      }
      if (question.id === 'da08-03') {
        for (const [value, numerator, denominator] of [['1/16', '1', '16'], ['1/4', '1', '4'], ['2/16', '2', '16']]) {
          const fraction = panel.getByRole('button', { name: value, exact: true }).locator('.katex-mathml mfrac')
          await expect(fraction.locator('> :nth-child(1)')).toHaveText(numerator)
          await expect(fraction.locator('> :nth-child(2)')).toHaveText(denominator)
        }
        if (distractor === 0) await screenshot(panel, 'fraction-choices')
      }
      await activate(wrongButton)
      await expectCardStage()
      if (isRateQuestion) {
        await expectSameCounts()
        await expectSameDifference()
        await expectRatesHidden()
      }
      if (question.id === rateExpression) await expect(percentagePoint).toHaveCount(0)
      if (question.id === 'da08-03' || question.id === 'da08-r008-coin-exponent') {
        await expect(probability).toHaveCount(0)
        await expect(threshold).toHaveCount(0)
        await expect(figure('four-tosses')).toHaveCount(0)
      }
      if (next) await expect(item(next.id)).toHaveCount(0)
      for (const name of after) await expect(figure(name)).toHaveCount(0)
      await activate(item(question.id))
      await expect(hint).toContainText(hintText)
      if (question.id === rateExpression) await captureRate(hint, 'retry-rate-expression', 300)
      await activate(wrongButton)
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      await expectCardStage()
      await activate(panel.getByRole('button', { name: question.answer, exact: true }))
      await expect(page.getByTestId(`resolved-${question.id}`)).toBeVisible()
      if (display) {
        const resolved = page.getByTestId('resolved-' + question.id)
        await expectApprovedDisplay(resolved, display[question.answer])
        if (distractor === 0) await resolved.locator('..').screenshot({ path: testInfo.outputPath('r014-resolved-' + question.id + '.png') })
      }
      if (explanationText) await expect(explanationText).toBeVisible()
      if (question.id === 'da08-03') {
        const resolved = page.getByTestId('resolved-da08-03').locator('.katex-mathml mfrac')
        await expect(resolved.locator('> :nth-child(1)')).toHaveText('1')
        await expect(resolved.locator('> :nth-child(2)')).toHaveText('16')
        await expect(probability.locator('.katex-mathml mtable mtr')).toHaveCount(3)
        await expect(probability.locator('.katex-mathml')).toContainText('6.25%')
        const equalsPositions = await probability.locator('.katex-html .mrel').evaluateAll(
          elements => elements.map(element => element.getBoundingClientRect().left),
        )
        expect(equalsPositions).toHaveLength(3)
        expect(Math.max(...equalsPositions) - Math.min(...equalsPositions)).toBeLessThanOrEqual(1)
        await expect(threshold).toHaveCount(0)
        if (distractor === 0) await screenshot(probability, 'probability-calculation')
      }
      if (question.id === rateExpression) {
        await expectSameCounts()
        await expectSameDifference()
        await expect(percentagePoint).toBeVisible()
        await expect(item(rateDifference)).toBeVisible()
        await expectRatesHidden()
        await captureRate(differenceChoice, 'after-rate-expression')
      }
      if (question.id === rateDifference) {
        await expectSameCounts()
        await expectSameDifference()
        await expectRateResults()
        await captureRate(cardOnRate, 'after-rate-calculation')
        await captureRate(ratesFigure, 'after-rate-figure')
      }
      if (question.id === 'da08-07') {
        await expect(allocationTotalFormula.getByTestId('textbook-item-' + allocationTotal)).toBeVisible()
        await expect(cardProbability.or(cardThreshold).or(cardDecision)).toHaveCount(0)
      }
      if (question.id === allocationTotal) {
        await expectCardProbability()
        await expect(item(testDecision)).toBeVisible()
        await expect(cardThreshold.or(cardDecision)).toHaveCount(0)
        if (distractor === 0) await screenshot(cardProbability, 'allocation-probability')
      }
      if (question.id === testDecision) await expectCardDecision()
      for (const name of after) {
        const image = figure(name)
        await expectLoaded(image)
        if (distractor === 0) await screenshot(image, `after-${name}`)
      }
    }
    await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
    await expect(page.locator('.katex-error')).toHaveCount(0)
    await page.reload()
    for (const [id, display] of Object.entries(approvedDisplay)) {
      const question = section.items.find(entry => entry.id === id)!
      await expectApprovedDisplay(page.getByTestId('resolved-' + id), display[question.answer])
    }
    await expect(page.getByTestId('resolved-da08-07')).toBeVisible()
    await expect(page.getByTestId('resolved-' + rateExpression)).toBeVisible()
    await expectSameCounts(false)
    await expectSameDifference()
    await expectRateResults()
    await expect(page.getByTestId('resolved-' + allocationTotal)).toBeVisible()
    await expect(page.getByTestId('resolved-' + testDecision)).toBeVisible()
    await expectCardDecision()
    await expectLoaded(figure('allocation-result'))
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da08-01')).toBeVisible()
    await expect(item('da08-02')).toHaveCount(0)
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    if (distractor === 0) {
      await page.goto(previousRoute)
      await expect(page.getByTestId('resolved-da07-01')).toBeVisible()
    }
  })
}
