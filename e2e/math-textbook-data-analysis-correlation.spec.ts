import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa06Unit } from '../src/data/textbook/math/data-analysis/da06Lesson'
import { answerTextbookItem, type TextbookUnitProgress } from '../src/domain/textbook'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da06'
const items = mathDataAnalysisDa06Unit.sections[0].items
const squareMeanComparison = 'da06-r038-square-mean-comparison'
const progressiveEquations: Record<string, { block: string; before: number; after: number }> = {
  'da06-r039-a-x-mean': { block: 'da06-a-x-deviation', before: 1, after: 3 },
  'da06-r039-a-product-factor': { block: 'da06-01-product', before: 1, after: 3 },
  'da06-r027-negative-mean-sign': { block: 'da06-r027-negative-sign', before: 2, after: 4 },
}
const figureChanges = [
  { id: 'da06-r039-zero-axes', before: [], after: 'complete-products' },
  { id: 'da06-03', before: [], after: 'positive-rescale' },
  { id: 'da06-07', before: [], after: 'axes-swapped' },
  { id: 'da06-08', before: [], after: 'negative-rescale' },
  { id: 'da06-10', before: [], after: 'perfect-lines' },
]

type ExpectedDisplay = readonly [math: string | null, ...labels: string[]]
const approvedDisplay: Record<string, Record<string, ExpectedDisplay>> = {
  'da06-02': {
    "1": ["1"],
    "1/3": ["\\dfrac{1}{3}"],
  },
  [squareMeanComparison]: {
    '2-2r\\geq0': ['2-2r\\geq0'],
    '2-2r>0': ['2-2r>0'],
    '2-2r<0': ['2-2r<0'],
  },
  'da06-09': {
    'rは1以下': ['r\\leq1'],
    'rは1以上': ['r\\geq1'],
    'rは−1以下': ['r\\leq-1'],
  },
  'da06-10': {
    'すべて0': ['0', 'すべて'],
    '平均は0だが、一部は正にも負にもなる': ['0', '平均は'],
    'すべて2': ['2', 'すべて'],
    '一つだけ分かればよい': [null, '一つだけ分かればよい'],
  },
  'da06-08': {
    "−1/2": ["-\\dfrac{1}{2}"],
    "＋2": ["+2"],
    "−1": ["-1"],
    "1/2": ["\\dfrac{1}{2}"],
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
  test(`DA06 covariance and correlation, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
    test.setTimeout(300_000)
    const activate = async (target: Locator) => {
      if (isMobile) await target.tap()
      else if (distractor === 0) await target.press('Enter')
      else await target.click()
    }
    const figure = (name: string) => page.locator(`img[src$="/${name}.svg"]`)
    const item = (id: string) => {
      const slot = page.getByTestId('textbook-item-' + id)
      return slot.and(page.getByRole('button')).or(slot.getByRole('button'))
    }
    const formula = (id: string) => page.getByTestId(`textbook-formula-${id}`)
    const rowPosition = (block: Locator, itemId: string) => block.evaluate(async (element, id) => {
      await document.fonts.ready
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
      const frame = element.getBoundingClientRect()
      const firstRelation = element.querySelector('[data-axis-row] [data-axis-cell="relation"] [data-axis-baseline]')
      const slot = element.querySelector('[data-axis-slot="' + id + '"]')
      const slotBaseline = slot?.querySelector(':scope > [data-axis-baseline]')
      if (!firstRelation || !slot || !slotBaseline) throw new Error('Missing equation row or slot for ' + id)
      const relationBox = firstRelation.getBoundingClientRect()
      const slotBox = slot.getBoundingClientRect()
      return [relationBox.left - frame.left, relationBox.top - frame.top,
        slotBox.left - frame.left, slotBaseline.getBoundingClientRect().top - frame.top]
    }, itemId)
    const assertFraction = async (choice: Locator, numerator: string, denominator: string) => {
      await expect(choice.locator('math mfrac > :nth-child(1)')).toHaveText(numerator)
      await expect(choice.locator('math mfrac > :nth-child(2)')).toHaveText(denominator)
    }
    const assertFits = async (id: string) => {
      const line = formula(id)
      await expect(line).toBeVisible()
      expect(await line.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
    }
    const assertEquationNumber = async (id: string, number: string) => {
      const block = formula(id)
      const label = block.locator('[data-equation-number="' + number + '"]')
      await expect(label).toBeVisible()
      await expect(label).toHaveText('(' + number + ')')
      const placement = await label.evaluate(node => {
        const group = node.closest('[data-axis-group]')!
        const finalRow = group.querySelector('[data-construction-number-anchor]')!
        const mark = node.getBoundingClientRect()
        const row = finalRow.getBoundingClientRect()
        if (node.classList.contains('axis-number--below')) return mark.top >= row.bottom - 1
        const markerBaseline = node.querySelector('[data-axis-number-baseline]')!.getBoundingClientRect().top
        const rowBaselines = Array.from(finalRow.querySelectorAll('[data-axis-cell="relation"] [data-axis-baseline]'))
        return Math.abs(markerBaseline - rowBaselines.at(-1)!.getBoundingClientRect().top) <= 1
      })
      expect(placement).toBe(true)
    }

    const addition = 'da06-r038-adding-to-both-sides'
    const expectBoundsHidden = async () => {
      for (const id of ['da06-09-upper', 'da06-09-lower', 'square-sum-and-bound']) {
        await expect(formula(id)).toHaveCount(0)
      }
    }
    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da05')
      await activate(item('da05-01'))
      await activate(page.getByTestId('inline-choice-panel-da05-01').getByRole('button', { name: '(30,11)', exact: true }))
      await expect(page.getByTestId('resolved-da05-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '共分散と相関係数', exact: true })).toBeVisible()
    for (const [index, question] of items.entries()) {
      const next = items[index + 1]
      const transition = figureChanges.find(change => change.id === question.id)
      const panel = page.getByTestId(`inline-choice-panel-${question.id}`)
      const hint = page.getByTestId(`textbook-hint-${question.id}`)
      const wrongChoices = Object.entries(question.wrongChoiceHints ?? {})
      const [wrong, hintText] = wrongChoices[distractor % wrongChoices.length]
      const checksPositiveFactorPrompt = question.id === 'da06-r039-positive-factor'
      const factorPrompt = 'かっこの中を元の横の偏差のままにすると、かっこの外から掛ける数はいくつですか？'
      if (checksPositiveFactorPrompt) {
        await expect(page.getByText(factorPrompt, { exact: false })).toBeVisible()
        await expect(item(question.id)).toHaveAccessibleName(factorPrompt)
      }
      const staged = progressiveEquations[question.id]
      const stagedFormula = staged ? formula(staged.block) : null
      const stagedRows = stagedFormula?.locator('[data-axis-row]')
      if (staged && stagedRows) await expect(stagedRows).toHaveCount(staged.before)
      const beforePosition = stagedFormula ? await rowPosition(stagedFormula, question.id) : []
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (question.id === squareMeanComparison) {
        await assertFits('square-difference-mean')
        await expect(formula(addition)).toHaveCount(0)
        await expectBoundsHidden()
      }
      if (question.id === 'da06-09') {
        await assertFits(addition)
        await expect(formula(addition).locator('[data-axis-row]')).toHaveCount(2)
        await expectBoundsHidden()
      }
      if (question.id === 'da06-10') {
        const prompt = item(question.id).locator('xpath=ancestor::p[1]')
        await expect(prompt.locator('math msup')).toHaveText('(u−v)2')
      }
      if (index < 4) {
        await expect(figure('centered-original')).toBeVisible()
        await expect(figure('complete-products')).toHaveCount(0)
      }
      if (question.id === 'da06-r039-a-x-mean') {
        await expect(formula('da06-a-y-deviation')).toHaveCount(0)
        await expect(figure('centered-original')).toHaveAttribute('alt', /A\(1,1\)、B\(2,3\)、C\(3,2\)/)
        await assertFits('da06-a-x-deviation')
        const example = page.getByTestId('da06-example-covariance')
        await expect(example.getByText('例題', { exact: true })).toBeVisible()
        await expect(example.getByText('解法', { exact: true })).toBeVisible()
        await expect(item(question.id)).toHaveAccessibleName('Aの横の値から引く量を表す記号はどれですか？')
        const slot = (await item(question.id).boundingBox())!
        expect(slot.width).toBeGreaterThanOrEqual(44)
        expect(slot.height).toBeGreaterThanOrEqual(44)
      }
      if (question.id === 'da06-r039-a-product-factor') await assertFits('da06-01-product')
      if (question.id === 'da06-03') {
        const prompt = item(question.id).locator('xpath=ancestor::p[1]')
        await expect(prompt).toContainText('どの組にも共通する倍率を平均の外に出すと、共分散は何倍になりますか？')
        await expect(prompt).not.toContainText('100')
        await expect(formula('da06-03-covariance')).toHaveCount(0)
      }
      if (question.id === 'da06-r027-positive-mean') {
        const setup = page.getByTestId('da06-example-positive-rescale').locator('p').filter({ hasText: 'を100倍した値を' })
        await expect(setup.locator('math annotation')).toHaveText(['x', "x'"])
        await expect(setup).toContainText('横の値1、2、3は100、200、300になります。縦の値は変えません。')
        await expect(formula('da06-r027-positive-mean').locator('.axis-frame math annotation')
          .filter({ hasText: /^\\frac\{100\+200\+300\}\{3\}$/ })).toHaveCount(1)
        await assertFits('da06-r027-positive-mean')
        await expect(formula('da06-r027-positive-mean-result')).toHaveCount(0)
      }
      if (question.id === 'da06-r027-negative-mean-sign') {
        const example = page.getByTestId('da06-example-negative-rescale')
        const condition = example.locator('p').filter({ hasText: '縦の値は変えません。相関係数はどう変わるでしょうか。' })
        await expect(condition.locator('math annotation')).toHaveText(["x'=-2x+5"])
        const substitution = example.locator('p').filter({ hasText: 'を順に入れます。' })
        await expect(substitution.locator('math annotation')).toHaveText(["x'=-2x+5", 'x=1,2,3'])
        const substitutions = formula('da06-negative-values')
        await expect(substitutions.locator('[data-axis-row]')).toHaveCount(3)
        await assertFits('da06-negative-values')
        const heading = example.getByRole('heading', { name: /横の値を−2倍して5を足す/ })
        const title = heading.getByText('横の値を−2倍して5を足す', { exact: true })
        expect(await title.evaluate(async element => {
          await document.fonts.ready
          const text = element.firstChild!
          const range = document.createRange()
          const lineLengths = new Map<number, number>()
          for (let i = 0; i < text.textContent!.length; i += 1) {
            range.setStart(text, i)
            range.setEnd(text, i + 1)
            const { top } = range.getBoundingClientRect()
            lineLengths.set(top, (lineLengths.get(top) ?? 0) + 1)
          }
          return [...lineLengths.values()].at(-1)
        })).toBeGreaterThan(1)
        await assertFits('da06-r039-negative-mean-general')
        await assertFits('da06-r027-negative-sign')
        await expect(formula('da06-r027-negative-variance')).toHaveCount(0)
      }
      if (question.id === 'da06-r027-negative-sd-factor') {
        await assertFits('da06-r027-negative-variance')
        await assertFits('da06-r027-negative-sd')
        await expect(formula('da06-r027-negative-r-setup')).toHaveCount(0)
      }
      if (question.id === 'da06-01') {
        await assertFits('da06-a-y-deviation')
        await assertFits('da06-01-product')
      }
      if (question.id === 'da06-r025-pair-count') {
        await expect(figure('complete-products')).toBeVisible()
        await assertFits('da06-b-calculation')
        await assertFits('da06-c-calculation')
        await assertFits('da06-pair-count')
        const fraction = formula('da06-pair-count').locator('.reading-da01-fraction')
        const numerator = fraction.locator(':scope > span').first()
        const numeratorBox = (await numerator.boundingBox())!
        const slotBox = (await item(question.id).boundingBox())!
        const numeratorCenter = numeratorBox.x + numeratorBox.width / 2
        const slotCenter = slotBox.x + slotBox.width / 2
        expect(Math.abs(numeratorCenter - slotCenter)).toBeLessThanOrEqual(1)
      }
      if (question.id === 'da06-02') await assertFits('da06-02-average')
      if (transition) {
        for (const name of transition.before) await expect(figure(name)).toBeVisible()
        await expect(figure(transition.after)).toHaveCount(0)
      }
      if (question.id === 'da06-r007-denominator') {
        const example = page.getByTestId('da06-example-correlation')
        const heading = example.getByRole('heading', { name: /標準偏差から相関係数を求める/ })
        await expect(heading.getByText('例題6', { exact: true })).toBeVisible()
        await assertEquationNumber('da06-r039-sxy-definition', '3')
        await assertEquationNumber('r-definition', '4')
        expect(await heading.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
        await assertFits('da06-04-x-variance')
        await assertFits('da06-04-y-variance')
        await assertFits('da06-04-standard-deviations')
        await assertFits('da06-04-denominator')
        await expect(formula('ask-da06-04')).toHaveCount(0)
        if (distractor === 0) await example.screenshot({ path: testInfo.outputPath('da06-example-frame.png') })
      }
      if (question.id === 'da06-04') {
        await assertFits('da06-04-denominator')
        await assertFits('ask-da06-04')
        await expect(formula('da06-04-ratio')).toHaveCount(0)
        await expect(figure('compare-strength')).toHaveCount(0)
      }
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(question.choices?.length ?? 0)
      const display = approvedDisplay[question.id]
      if (display) {
        for (const [choice, parts] of Object.entries(display)) {
          const card = panel.getByRole('button', { name: choice, exact: true })
          await expectApprovedDisplay(card, parts)
          expect(await card.locator('strong').evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
        }
        if (distractor === 0) {
          const prefix = question.id === squareMeanComparison ? 'r038-choice-' : 'r014-choice-'
          await panel.screenshot({ path: testInfo.outputPath(prefix + question.id + '.png') })
        }
      }
      if (question.id === 'da06-r007-denominator') {
        await assertFraction(panel.getByRole('button', { name: '2/3', exact: true }), '2', '3')
        await assertFraction(panel.getByRole('button', { name: '4/9', exact: true }), '4', '9')
        const radical = panel.getByRole('button', { name: '√(2/3)', exact: true })
        await assertFraction(radical, '2', '3')
        await expect(radical.locator('math msqrt')).toHaveCount(1)
      }
      if (question.id === 'da06-r039-reciprocal') {
        await assertFraction(panel.getByRole('button', { name: '\\frac{3}{2}', exact: true }), '3', '2')
        await expect(formula('ask-da06-04')).toHaveCount(0)
      }
      if (question.id === 'da06-04') {
        await assertFraction(panel.getByRole('button', { name: '1/2', exact: true }), '1', '2')
        await assertFraction(panel.getByRole('button', { name: '1/3', exact: true }), '1', '3')
        await assertFraction(panel.getByRole('button', { name: '3/4', exact: true }), '3', '4')
      }
      if (distractor === 0 && (index <= 5 || question.id.startsWith('da06-r027-')
        || ['da06-r007-denominator', 'da06-04', 'da06-08', squareMeanComparison, 'da06-09'].includes(question.id))) {
        const anchor = panel
        await anchor.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`before-${question.id}.png`) })
      }
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      if (staged && stagedRows) await expect(stagedRows).toHaveCount(staged.before)
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (question.id === squareMeanComparison) await expect(formula(addition)).toHaveCount(0)
      if (question.id === squareMeanComparison || question.id === 'da06-09') await expectBoundsHidden()
      if (question.id === 'da06-r007-denominator') await expect(formula('ask-da06-04')).toHaveCount(0)
      if (question.id === 'da06-04') await expect(formula('da06-04-ratio')).toHaveCount(0)
      if (transition) await expect(figure(transition.after)).toHaveCount(0)
      const checksFactorHintAfterReload = question.id === 'da06-r039-positive-factor'
        || question.id === 'da06-r027-negative-sd-factor'
      if (checksFactorHintAfterReload) await page.reload()
      await activate(item(question.id))
      await expect(hint).toContainText(hintText)
      if (checksFactorHintAfterReload && next) await expect(item(next.id)).toHaveCount(0)
      const retry = checksFactorHintAfterReload && distractor === 1
        ? wrongChoices.find(([choice]) => choice !== wrong)![0]
        : wrong
      await activate(panel.getByRole('button', { name: retry, exact: true }))
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      if (checksPositiveFactorPrompt) {
        await expect(page.getByText(factorPrompt, { exact: false })).toBeVisible()
        await expect(item(question.id)).toHaveAccessibleName(factorPrompt)
      }
      await activate(panel.getByRole('button', { name: question.answer, exact: true }))
      const answer = page.getByTestId(`resolved-${question.id}`)
      await expect(answer).toBeVisible()
      if (staged && stagedFormula && stagedRows) {
        await expect(stagedRows).toHaveCount(staged.after)
        const afterPosition = await rowPosition(stagedFormula, question.id)
        for (const [index, position] of afterPosition.entries()) {
          expect(Math.abs(position - beforePosition[index]), `${question.id} equation offset ${index}`).toBeLessThanOrEqual(1)
        }
      }
      if (question.id === 'da06-07') {
        expect(await answer.evaluate(element => element.getClientRects().length)).toBe(1)
      }
      if (question.id === 'da06-r027-negative-mean-sign') {
        await expect(answer.locator('math mo')).toHaveText('+')
        await assertFits('da06-r027-negative-sign')
      }
      if (display) {
        const resolved = page.getByTestId('resolved-' + question.id)
        await expectApprovedDisplay(resolved, display[question.answer])
        if (distractor === 0) {
          const prefix = question.id === squareMeanComparison ? 'r038-resolved-' : 'r014-resolved-'
          await resolved.locator('..').screenshot({ path: testInfo.outputPath(prefix + question.id + '.png') })
        }
      }
      if (question.id === 'da06-r007-denominator') await assertFraction(answer, '2', '3')
      if (question.id === 'da06-04') {
        await assertFraction(answer, '1', '2')
        await assertFits('da06-04-ratio')
        await expect(figure('compare-strength')).toBeVisible()
        if (distractor === 0) await formula('da06-04-ratio').screenshot({ path: testInfo.outputPath('after-da06-04.png') })
      }
      if (question.id === squareMeanComparison) {
        await assertFits(addition)
        await expectBoundsHidden()
        await expect(item('da06-09')).toBeVisible()
        if (distractor === 0) await formula(addition).screenshot({ path: testInfo.outputPath('r038-add-to-both-sides.png') })
      }
      if (question.id === 'da06-09') {
        await assertFits('da06-09-upper')
        await expect(formula('da06-09-upper').locator('[data-axis-row]')).toHaveCount(3)
      }
      if (distractor === 0 && question.id === 'da06-09') {
        const bound = page.getByTestId('textbook-formula-square-sum-and-bound')
        await expect(bound.locator('.axis-frame .katex')).not.toHaveCount(0)
        await bound.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath('after-da06-09.png') })
      }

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
    for (const [id, display] of Object.entries(approvedDisplay)) {
      const question = items.find(entry => entry.id === id)!
      await expectApprovedDisplay(page.getByTestId('resolved-' + id), display[question.answer])
    }
    await expect(page.getByTestId('resolved-da06-10')).toBeVisible()
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da06-r039-a-x-mean')).toBeVisible()
    await expect(item('da06-01')).toHaveCount(0)
    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da05')
      await expect(page.getByTestId('resolved-da05-01')).toBeVisible()
    }
  })
}

test('DA06 resumes the square-mean comparison after either former distractor', async ({ page }) => {
  const unit = mathDataAnalysisDa06Unit
  const index = items.findIndex(item => item.id === squareMeanComparison)
  const item = items[index]
  const completed = items.slice(0, index).reduce<TextbookUnitProgress | undefined>((progress, previous, attempt) =>
    answerTextbookItem(progress, unit, previous, previous.answer, attempt + 1), undefined)

  for (const formerChoice of ['2-2r\\leq0', '2-2r=0']) {
    const saved = answerTextbookItem(completed, unit, item, formerChoice, index + 1)
    await page.goto(route)
    await page.evaluate(({ unitId, saved }) => {
      localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [unitId]: saved } }, version: 1 }))
    }, { unitId: unit.unitId, saved })
    await page.reload()
    const slot = page.getByTestId('textbook-item-' + squareMeanComparison)
    const control = slot.and(page.getByRole('button')).or(slot.getByRole('button'))
    await control.click()
    const panel = page.getByTestId('inline-choice-panel-' + squareMeanComparison)
    await expect(panel.getByRole('button', { name: formerChoice, exact: true })).toHaveCount(0)
    await expect(panel.locator('button[aria-invalid="true"]')).toHaveCount(0)
    await expect(page.getByTestId('textbook-hint-' + squareMeanComparison)).toContainText(item.hints[0])
    await panel.getByRole('button', { name: item.answer, exact: true }).click()
    await expect(page.getByTestId('textbook-formula-da06-r038-adding-to-both-sides')).toBeVisible()
    const answer = await page.evaluate(({ unitId, itemId }) => {
      const stored = localStorage.getItem('kyotsu-step-store')
      return stored ? JSON.parse(stored).state.textbookProgress[unitId].answers[itemId] : null
    }, { unitId: unit.unitId, itemId: item.id })
    expect(answer).toMatchObject({ firstValue: formerChoice, attemptCount: 2, resolved: true, value: item.answer })
  }
})

test('R040 keeps an original saved answer behind its new factor decision', async ({ page }, testInfo) => {
  const unit = mathDataAnalysisDa06Unit
  const original = items.find(question => question.id === 'da06-01')!
  const oldUnit = { ...unit, revision: 5 }
  const saved = answerTextbookItem(undefined, oldUnit, original, original.answer, 1)
  await page.addInitScript(({ unitId, saved }) => {
    if (sessionStorage.getItem('da06-r040-seeded')) return
    sessionStorage.setItem('da06-r040-seeded', 'yes')
    localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [unitId]: saved } }, version: 1 }))
  }, { unitId: unit.unitId, saved })
  await page.goto(route)

  const open = (id: string) => page.getByTestId('textbook-item-' + id).getByRole('button').press('Enter')
  const choose = (id: string, name: string) => page.getByTestId('inline-choice-panel-' + id)
    .getByRole('button', { name, exact: true }).press('Enter')
  const savedAnswer = page.getByTestId('resolved-da06-01')
  await expect(savedAnswer).toHaveCount(0)
  await open('da06-r039-a-x-mean')
  await choose('da06-r039-a-x-mean', '\\bar x')
  await open('da06-r039-a-product-factor')
  await choose('da06-r039-a-product-factor', 'y_A')
  await expect(savedAnswer).toHaveCount(0)

  await page.reload()
  await expect(savedAnswer).toHaveCount(0)
  await open('da06-r039-a-product-factor')
  await expect(page.getByTestId('textbook-hint-da06-r039-a-product-factor')).toContainText('元の座標と、平均との差を区別しましょう。')
  await choose('da06-r039-a-product-factor', 'd_{Ay}')
  const block = page.getByTestId('textbook-formula-da06-01-product')
  await expect(block.locator('[data-axis-row]')).toHaveCount(3)
  const spacer = block.locator('.axis-frame math annotation').filter({ hasText: /^\\quad$/ })
  await expect(spacer).toHaveCount(1)
  expect(await spacer.evaluate(element => Boolean(element.closest('[aria-hidden="true"]')))).toBe(true)
  await expect(savedAnswer.locator('math annotation')).toHaveText('1')
  await expect(page.getByTestId('textbook-item-da06-01')).toHaveCount(0)
  await expect(page.getByTestId('textbook-item-da06-r039-zero-axes')).toBeVisible()
  await page.reload()
  await expect(savedAnswer).toBeVisible()
  await block.scrollIntoViewIfNeeded()
  await page.screenshot({ path: testInfo.outputPath('r040-saved-original.png') })
})
