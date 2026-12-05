import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa06Unit } from '../src/data/textbook/math/data-analysis/da06Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da06'
const items = mathDataAnalysisDa06Unit.sections[0].items
const figureChanges = [
  { id: 'da06-01', before: ['partial-products'], after: 'complete-products' },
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
    const activate = async (target: Locator) => {
      if (isMobile) await target.tap()
      else if (distractor === 0) await target.press('Enter')
      else await target.click()
    }
    const figure = (name: string) => page.locator(`img[src$="/${name}.svg"]`)
    const item = (id: string) => page.getByTestId(`textbook-item-${id}`)
    const formula = (id: string) => page.getByTestId(`textbook-formula-${id}`)
    const assertFraction = async (choice: Locator, numerator: string, denominator: string) => {
      await expect(choice.locator('math mfrac > :nth-child(1)')).toHaveText(numerator)
      await expect(choice.locator('math mfrac > :nth-child(2)')).toHaveText(denominator)
    }
    const assertFits = async (id: string) => {
      const line = formula(id)
      await expect(line).toBeVisible()
      expect(await line.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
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
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (question.id === 'da06-09' || question.id === 'da06-10') {
        const prompt = item(question.id).locator('xpath=ancestor::p[1]')
        await expect(prompt.locator('math annotation').filter({ hasText: '\\mathord{(u-v)^2}' })).toHaveCount(1)
      }
      if (transition) {
        for (const name of transition.before) await expect(figure(name)).toBeVisible()
        await expect(figure(transition.after)).toHaveCount(0)
      }
      if (question.id === 'da06-r007-denominator') {
        const example = page.getByTestId('da06-example-correlation')
        const heading = example.getByRole('heading')
        await expect(heading).toHaveText('例題6　標準偏差から相関係数を求める')
        const phrase = heading.getByText('相関係数を求める', { exact: true })
        expect(await phrase.evaluate(element => element.getClientRects().length)).toBe(1)
        expect(await heading.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
        await assertFits('da06-04-standard-deviations')
        await assertFits('da06-04-denominator-hole')
        await expect(formula('da06-04-denominator')).toHaveCount(0)
        if (distractor === 0) await example.screenshot({ path: testInfo.outputPath('da06-example-frame.png') })
      }
      if (question.id === 'da06-04') {
        await assertFits('da06-04-denominator')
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
        if (distractor === 0) await panel.screenshot({ path: testInfo.outputPath('r014-choice-' + question.id + '.png') })
      }
      if (question.id === 'da06-r007-denominator') {
        await assertFraction(panel.getByRole('button', { name: '2/3', exact: true }), '2', '3')
        await assertFraction(panel.getByRole('button', { name: '4/9', exact: true }), '4', '9')
        const radical = panel.getByRole('button', { name: '√(2/3)', exact: true })
        await assertFraction(radical, '2', '3')
        await expect(radical.locator('math msqrt')).toHaveCount(1)
      }
      if (question.id === 'da06-04') {
        await assertFraction(panel.getByRole('button', { name: '1/2', exact: true }), '1', '2')
        await assertFraction(panel.getByRole('button', { name: '1/3', exact: true }), '1', '3')
        await assertFraction(panel.getByRole('button', { name: '3/4', exact: true }), '3', '4')
      }
      if (distractor === 0 && ['da06-01', 'da06-r007-denominator', 'da06-04', 'da06-08', 'da06-09'].includes(question.id)) {
        const anchor = question.id === 'da06-01' ? figure('partial-products') : panel
        await anchor.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`before-${question.id}.png`) })
      }
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (question.id === 'da06-r007-denominator') await expect(formula('da06-04-denominator')).toHaveCount(0)
      if (question.id === 'da06-04') await expect(formula('da06-04-ratio')).toHaveCount(0)
      if (transition) await expect(figure(transition.after)).toHaveCount(0)
      await activate(item(question.id))
      await expect(hint).toContainText(hintText)
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      await activate(panel.getByRole('button', { name: question.answer, exact: true }))
      const answer = page.getByTestId(`resolved-${question.id}`)
      await expect(answer).toBeVisible()
      if (display) {
        const resolved = page.getByTestId('resolved-' + question.id)
        await expectApprovedDisplay(resolved, display[question.answer])
        if (distractor === 0) await resolved.locator('..').screenshot({ path: testInfo.outputPath('r014-resolved-' + question.id + '.png') })
      }
      if (question.id === 'da06-r007-denominator') await assertFraction(answer, '2', '3')
      if (question.id === 'da06-04') {
        await assertFraction(answer, '1', '2')
        await assertFits('da06-04-ratio')
        await expect(figure('compare-strength')).toBeVisible()
        if (distractor === 0) await formula('da06-04-ratio').screenshot({ path: testInfo.outputPath('after-da06-04.png') })
      }
      if (distractor === 0 && question.id === 'da06-09') {
        const bound = page.getByTestId('textbook-formula-square-sum-and-bound')
        await expect(bound.locator('.katex')).toHaveCount(1)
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
    await expect(item('da06-01')).toBeVisible()
    await expect(item('da06-02')).toHaveCount(0)
    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da05')
      await expect(page.getByTestId('resolved-da05-01')).toBeVisible()
    }
  })
}
