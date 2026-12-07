import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa08Unit } from '../src/data/textbook/math/data-analysis/da08Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da08'
const previousRoute = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da07'
const section = mathDataAnalysisDa08Unit.sections[0]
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
      if (question.id === 'da08-06') {
        await expect(page.getByText(cardRule)).toBeVisible()
        await expectLoaded(figure('card-counts'))
      }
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
      if (question.id === 'da08-03' || question.id === 'da08-r008-coin-exponent') {
        await expect(probability).toHaveCount(0)
        await expect(threshold).toHaveCount(0)
        await expect(figure('four-tosses')).toHaveCount(0)
      }
      if (next) await expect(item(next.id)).toHaveCount(0)
      for (const name of after) await expect(figure(name)).toHaveCount(0)
      await activate(item(question.id))
      await expect(hint).toContainText(hintText)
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
      await expect(explanationText).toBeVisible()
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
      if (question.id === 'da08-06') await expect(figure('card-counts')).toHaveCount(0)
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
