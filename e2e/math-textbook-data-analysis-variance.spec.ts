import { expect, test, type Locator } from '@playwright/test'
import { getTextbookChoices } from '../src/domain/textbook'
import { mathDataAnalysisDa03Unit } from '../src/data/textbook/math/data-analysis/da03Lesson'
import { mathDataAnalysisDa04Unit } from '../src/data/textbook/math/data-analysis/da04Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da04'
const section = mathDataAnalysisDa04Unit.sections[0]
const items = section.items
const shiftedDeviation = 'da04-r042-shifted-deviation'
const affineSign = 'da04-r006-shift-sign'
const affineFactor = 'da04-r062-factor-deviation'
const answerLayers: Record<string, string> = {
  'da04-01': 'baseline-deviation-arrow-layer',
  'da04-r062-first-square': 'variance-square-layer',
  'da04-03': 'variance-result-layer',
  'da04-07': 'translated-deviation-arrow-layer',
  'da04-08': 'scaled-deviation-arrow-layer',
  'da04-10': 'negative-deviation-arrow-layer',
}

type ExpectedDisplay = readonly [math: string | null, ...labels: string[]]
const approvedDisplay: Record<string, Record<string, ExpectedDisplay>> = {
  'da04-03': {
    "(4＋0＋4)÷3": ["\\dfrac{4+0+4}{3}"],
    "(−2＋0＋2)÷3": ["\\dfrac{-2+0+2}{3}"],
    "(4＋0＋4)÷2": ["\\dfrac{4+0+4}{2}"],
  },
  'da04-05': {
    "0": ["0"],
    "−2m": ["-2m"],
    "＋2m²": ["+2m^2"],
    "−2m²": ["-2m^2"],
  },
  'da04-06': {
    "41/3−9＝14/3": ["\\dfrac{41}{3}-9"],
    "41/3−3": ["\\dfrac{41}{3}-3"],
    "41/3": ["\\dfrac{41}{3}"],
    "9−41/3": ["9-\\dfrac{41}{3}"],
  },
  'da04-09': {
    "常に同じ": [null, "常に同じ"],
    "b倍": ["b", "倍"],
    "a²倍": ["a^2", "倍"],
    "a倍": ["a\\text{倍}", "倍"],
  },
  'da04-11': {
    "5/9倍": ["\\dfrac{5}{9}", "倍"],
    "9/5倍": ["\\dfrac{9}{5}", "倍"],
    "25/81倍": ["\\dfrac{25}{81}", "倍"],
    "32倍": ["32", "倍"],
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
  test(`DA04 variance and standard deviation, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
    test.setTimeout(120_000)
    const activate = async (target: Locator) => {
      const nested = target.getByRole('button')
      const control = await nested.count() === 1 ? nested : target
      if (isMobile) await control.tap()
      else if (distractor === 0) await control.press('Enter')
      else await control.click()
    }
    const figure = (name: string) => page.getByTestId(`textbook-figure-${name}`).locator("img").first()
    const layer = (name: string) => page.getByTestId(`textbook-figure-layer-${name}`)
    const formula = (id: string) => page.getByTestId(`textbook-formula-${id}`)
    const expectReadableFormula = async (id: string) => {
      const line = formula(id)
      await expect(line).toBeVisible()
      await expect(line.locator(':is(.axis-frame, .reading-formula-expression) .katex-html').first()).toBeVisible()
      expect(await line.evaluate(async element => {
        await document.fonts.ready
        const boundary = element.getBoundingClientRect()
        const ink = Array.from(element.querySelectorAll(':is(.axis-frame, .reading-formula-expression) .katex-html .base'),
          node => node.getBoundingClientRect())
        return Math.max(element.scrollWidth - element.clientWidth, ...ink.map(rect =>
          Math.max(boundary.left - rect.left, rect.right - boundary.right)))
      })).toBeLessThanOrEqual(1)
    }
    const guideBlock = section.readingFlow.find(block => block.type === 'formula'
      && block.parts.some(part => part.type === 'choice' && part.itemId === shiftedDeviation))!
    const shiftResult = ['da04-07-mean', 'da04-07-deviations', 'da04-07-shift-cancels', 'da04-07-variance']
    const expectShiftConclusionHidden = async () => {
      await expect(formula('da04-07-variance')).toHaveCount(0)
      await expect(figure('scaled-number-line')).toHaveCount(0)
    }
    const measureGuide = async () => {
      await expect(formula(guideBlock.id).locator('[data-axis-status="VERIFIED"]')).toBeVisible()
      return formula(guideBlock.id).evaluate(async (element, id) => {
        await document.fonts.ready
        const boundary = element.getBoundingClientRect()
        const slot = element.querySelector(`[data-axis-slot="${id}"]`)!
        const relation = element.querySelector('.axis-frame [data-axis-cell="relation"] .katex-html')!.getBoundingClientRect()
        const hole = slot.getBoundingClientRect()
        const baseline = slot.querySelector('[data-axis-baseline]')!.getBoundingClientRect()
        const hit = slot.querySelector('button')?.getBoundingClientRect()
        return { coords: [relation.left - boundary.left, relation.top - boundary.top, hole.left - boundary.left,
          baseline.y - boundary.top, hole.width], hit: hit ? [hit.width, hit.height] : undefined }
      }, shiftedDeviation)
    }
    let guideAnchor: number[] | undefined
    const expectSameGuideAnchor = (coords: number[]) => coords.forEach((position, index) => {
      expect(Math.abs(position - guideAnchor![index])).toBeLessThanOrEqual(1)
    })
    const capture = async (anchor: Locator, name: string, offset = 200) => {
      if (distractor !== 0) return
      await anchor.evaluate((element, offset) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - offset), offset)
      await page.screenshot({ path: testInfo.outputPath(`r042-${name}.png`) })
    }
    const example = page.getByTestId('da04-example-affine-deviation')
    const zeroDeviation = example.getByText(/元の偏差が0でも式\(4\)は成り立ちます/)
    const affine = formula('da04-09-shift-sign')
    const affineNumber = affine.locator('[data-equation-number="4"]')
    const item = (id: string) => page.getByTestId(`textbook-item-${id}`)
    const varianceByIdentity = formula('da04-06-alternative')
    const varianceByDefinition = formula('da04-06-verify')
    const expectVarianceMethods = async () => {
      await expectReadableFormula('da04-06-alternative')
      await expect(varianceByIdentity.locator('.axis-frame math annotation').first()).toHaveText('V')
      await expect(varianceByIdentity.locator('.axis-frame math mfrac')).toHaveCount(4)
      await expectLabeledCalculation('da04-06-verify', 's^2&=\\frac{(-2)^2+(-1)^2+3^2}{3}', 3, 3)
    }
    const expectLabeledCalculation = async (id: string, symbol: string, rows: number, fractions: number) => {
      await expectReadableFormula(id)
      const line = formula(id)
      await expect(line.locator('math annotation')).toContainText(symbol)
      await expect(line.locator('math mtr')).toHaveCount(rows)
      await expect(line.locator('math mfrac')).toHaveCount(fractions)
      const equals = await line.locator('.katex-html .mrel').evaluateAll(nodes => nodes
        .filter(node => node.textContent === '=')
        .map(node => node.getBoundingClientRect().left))
      expect(equals).toHaveLength(rows)
      expect(Math.max(...equals) - Math.min(...equals)).toBeLessThanOrEqual(1)
    }

    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da03')
      const da03 = mathDataAnalysisDa03Unit
      const range = da03.sections[0].items.find(choice => choice.id === 'da03-r062-range-formula')!
      await item(range.id).getByRole('button').click()
      const correctIndex = getTextbookChoices(da03, range).indexOf(range.answer)
      await page.getByTestId('textbook-choice-' + range.id + '-' + correctIndex).click()
      await activate(item('da03-01'))
      await activate(page.getByTestId('inline-choice-panel-da03-01').getByRole('button', { name: '12回', exact: true }))
      await expect(page.getByTestId('resolved-da03-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '分散と標準偏差', exact: true })).toBeVisible()
    for (const [index, question] of items.entries()) {
      const next = items[index + 1]
      const revealedLayer = answerLayers[question.id] ? layer(answerLayers[question.id]) : undefined
      const choices = getTextbookChoices(mathDataAnalysisDa04Unit, question)
      const select = (value: string) => page.getByTestId('textbook-choice-' + question.id + '-' + choices.indexOf(value))
      const panel = page.getByTestId(`inline-choice-panel-${question.id}`)
      const hint = page.getByTestId(`textbook-hint-${question.id}`)
      const wrongChoices = Object.entries(question.wrongChoiceHints ?? {}).filter(([value]) => choices.includes(value))
      const [wrong, hintText] = wrongChoices[distractor % wrongChoices.length]
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (revealedLayer) await expect(revealedLayer).toHaveCount(0)
      if (question.id === 'da04-02') await expect(figure('variance-table')).toBeVisible()
      if (question.id === 'da04-06') {
        await expectLabeledCalculation('da04-06-mean', 'm&=', 3, 2)
        await expectLabeledCalculation('da04-06-mean-square', '\\overline{x^2}&=', 3, 3)
        await expect(item(question.id)).toBeVisible()
        await expect(varianceByIdentity.or(varianceByDefinition)).toHaveCount(0)
      }
      if ([shiftedDeviation, 'da04-07'].includes(question.id)) {
        await expect(figure('translated-number-line')).toBeVisible()
        await expectShiftConclusionHidden()
      }
      if (question.id === shiftedDeviation) {
        await expectReadableFormula(guideBlock.id)
        const initial = await measureGuide()
        guideAnchor = initial.coords
        for (const size of initial.hit ?? [0]) expect(size).toBeGreaterThanOrEqual(44)
        await expect(item('da04-07')).toHaveCount(0)
      }
      if (question.id === 'da04-07') {
        await expect(page.getByTestId('resolved-' + shiftedDeviation).locator('math annotation')).toHaveText(items.find(entry => entry.id === shiftedDeviation)!.answer)
        await expect(formula('da04-07-mean')).toBeVisible()
        await expect(formula('da04-07-shift-cancels')).toBeVisible()
      }
      if (question.id === affineSign) {
        await expect(example.getByRole('heading')).toHaveText('例題5 一次変換後の偏差と散らばり')
        await expect(figure('scaled-number-line')).toBeVisible()
        await expect(formula('da04-09-new-mean').locator('.axis-frame math mfrac')).toHaveCount(2)
        await expect(affine.locator('.axis-frame math annotation').last()).toHaveText('b')
        await expectReadableFormula('da04-09-shift-sign')
        await expect(item(affineFactor)).toHaveCount(0)
        await expect(affineNumber).toHaveCount(0)
        if (distractor === 0) await example.screenshot({ path: testInfo.outputPath('da04-example-frame.png') })
      }
      if (question.id === affineFactor) {
        await expect(affine.getByTestId('resolved-' + affineSign)).toBeVisible()
        await expect(affine.locator('.axis-frame math annotation').filter({ hasText: /^ax-am$/ })).toHaveCount(1)
        await expect(affineNumber).toHaveCount(0)
        await expect(item('da04-09')).toHaveCount(0)
      }
      if (question.id === 'da04-09') {
        await expectReadableFormula('da04-09-shift-sign')
        await expect(affineNumber).toHaveText('(4)')
        await expect(affine.getByTestId('resolved-' + affineFactor).locator('math annotation')).toHaveText('a(x-m)')
        if (distractor === 0) await affine.screenshot({ path: testInfo.outputPath('da04-cancel-shift.png') })
        await expect(formula('transformed-spread')).toHaveCount(0)
        await expect(zeroDeviation).toHaveCount(0)
      }
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(choices.length)
      if ([shiftedDeviation, 'da04-07'].includes(question.id)) {
        await expectShiftConclusionHidden()
        await capture(panel, `before-${question.id}`, 380)
      }
      const display = approvedDisplay[question.id]
      if (display) {
        for (const [choice, parts] of Object.entries(display)) {
          const card = select(choice)
          await expectApprovedDisplay(card, parts)
          expect(await card.locator('strong').evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
        }
        if (distractor === 0) await panel.screenshot({ path: testInfo.outputPath('r014-choice-' + question.id + '.png') })
      }
      if (distractor === 0 && ['da04-03', 'da04-05', 'da04-10', 'da04-r006-shift-sign', 'da04-09'].includes(question.id)) {
        const anchor = question.id === 'da04-03' ? figure('variance-table') : panel
        await anchor.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`before-${question.id}.png`) })
      }
      await activate(select(wrong))
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (revealedLayer) await expect(revealedLayer).toHaveCount(0)
      await activate(item(question.id))
      await expect(hint).toContainText(hintText)
      await activate(select(wrong))
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      if (question.id === 'da04-06') await expect(varianceByIdentity.or(varianceByDefinition)).toHaveCount(0)
      if ([shiftedDeviation, 'da04-07'].includes(question.id)) await expectShiftConclusionHidden()
      if (question.id === shiftedDeviation) expectSameGuideAnchor((await measureGuide()).coords)
      if (question.id === 'da04-09') {
        await expect(affineNumber).toBeVisible()
        await expect(formula('transformed-spread')).toHaveCount(0)
        await expect(zeroDeviation).toHaveCount(0)
      }
      await activate(select(question.answer))
      await expect(page.getByTestId(`resolved-${question.id}`)).toBeVisible()
      if (question.id === 'da04-06') {
        await expectVarianceMethods()
        await expect(figure('variance-identity-comparison')).toBeVisible()
        const explanation = varianceByIdentity.or(varianceByDefinition).or(figure('variance-identity-comparison'))
        const order = await explanation.evaluateAll(nodes => nodes.map(node =>
          node.getAttribute('data-testid') ?? (node as HTMLImageElement).getAttribute('src')?.split('/').at(-1)))
        expect(order).toEqual([
          'textbook-formula-da04-06-alternative', 'textbook-formula-da04-06-verify', 'variance-identity-comparison.svg',
        ])
        await capture(varianceByIdentity, 'r052-da04-06-variance')
      }
      if (question.id === shiftedDeviation) {
        expectSameGuideAnchor((await measureGuide()).coords)
        await expect(item('da04-07')).toBeVisible()
        await expectShiftConclusionHidden()
        await capture(formula(guideBlock.id), 'after-shifted-deviation')
      }
      if (question.id === 'da04-07') {
        for (const id of shiftResult) await expectReadableFormula(id)
        await expect(formula('da04-07-variance').locator(':is(.axis-frame, .reading-formula-expression) math mfrac > :nth-child(2)'))
          .toHaveText(['3', '3'])
        await expect(page.getByText(/平均は4から5に増え、分散は元と同じ/)).toBeVisible()
        await expect(figure('scaled-number-line')).toBeVisible()
        const resultBeforeNextFigure = await formula('da04-07-variance').evaluate(node =>
          Boolean(node.compareDocumentPosition(document.querySelector('img[src$="/scaled-number-line.svg"]')!) & Node.DOCUMENT_POSITION_FOLLOWING))
        expect(resultBeforeNextFigure).toBe(true)
        await capture(formula('da04-07-mean'), 'after-da04-07')
      }
      if (display) {
        const resolved = page.getByTestId('resolved-' + question.id)
        await expectApprovedDisplay(resolved, display[question.answer])
        if (distractor === 0) await resolved.locator('..').screenshot({ path: testInfo.outputPath('r014-resolved-' + question.id + '.png') })
      }
      if (revealedLayer) await expect(revealedLayer).toBeVisible()
      if (question.id === 'da04-09') {
        await expect(zeroDeviation).toBeVisible()
        await expect(item('da04-r062-variance-factor')).toBeVisible()
        await expect(formula('transformed-spread')).toHaveCount(0)
      }
      if (question.id === 'da04-r062-standard-factor') {
        for (const id of ['da04-09-shift-sign', 'transformed-spread', 'da04-09-standard-deviation']) await expectReadableFormula(id)
        if (distractor === 0) {
          const result = formula('transformed-spread')
          await result.scrollIntoViewIfNeeded()
          await page.screenshot({ path: testInfo.outputPath('after-da04-09.png') })
          await formula('da04-09-standard-deviation').screenshot({ path: testInfo.outputPath('da04-standard-deviation.png') })
        }
      }
      if (distractor === 0 && question.id === 'da04-05') {
        const result = formula('variance-identity-line')
        await result.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath('after-da04-05.png') })
      }

      if (revealedLayer) {
        await expect(revealedLayer).toHaveJSProperty('complete', true)
        expect(await revealedLayer.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
      }
      if (question.id === 'da04-10') await expect(example.getByTestId('textbook-figure-negative-scale')).toHaveCount(0)
    }
    await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
    if (distractor === 0) {
      await page.evaluate(() => {
        const key = 'kyotsu-step-store'
        const saved = JSON.parse(localStorage.getItem(key)!)
        const correct = saved.state.textbookProgress['math-data-analysis-da04'].answers['da04-05']
        correct.value = correct.value.replace('−', '-')
        localStorage.setItem(key, JSON.stringify(saved))
      })
    }
    await page.reload()
    for (const [id, display] of Object.entries(approvedDisplay)) {
      const question = items.find(entry => entry.id === id)!
      await expectApprovedDisplay(page.getByTestId('resolved-' + id), display[question.answer])
    }
    await expect(page.getByTestId('resolved-da04-11')).toBeVisible()
    await expect(page.getByTestId('resolved-' + shiftedDeviation)).toBeVisible()
    expectSameGuideAnchor((await measureGuide()).coords)
    await expect(figure('translated-number-line')).toBeVisible()
    await expect(figure('scaled-number-line')).toBeVisible()
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da04-r062-first-deviation')).toBeVisible()
    await expect(item('da04-01')).toHaveCount(0)
    await expect(item('da04-02')).toHaveCount(0)
    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da03')
      await expect(page.getByTestId('resolved-da03-01')).toBeVisible()
    }
  })
}
