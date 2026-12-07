import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa04Unit } from '../src/data/textbook/math/data-analysis/da04Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da04'
const items = mathDataAnalysisDa04Unit.sections[0].items
const figureChanges = [
  { id: 'da04-01', before: [], after: 'deviations-table' },
  { id: 'da04-03', before: ['squared-deviations-table'], after: 'variance-table' },
  { id: 'da04-06', before: [], after: 'variance-identity-comparison' },
  { id: 'da04-10', before: [], after: 'negative-scale' },
]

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
    "41/3−9＝14/3": ["\\dfrac{41}{3}-9=\\dfrac{14}{3}"],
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
    const activate = async (target: Locator) => {
      if (isMobile) await target.tap()
      else if (distractor === 0) await target.press('Enter')
      else await target.click()
    }
    const figure = (name: string) => page.locator(`img[src$="/${name}.svg"]`)
    const formula = (id: string) => page.getByTestId(`textbook-formula-${id}`)
    const expectReadableFormula = async (id: string) => {
      const line = formula(id)
      await expect(line).toBeVisible()
      expect(await line.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
    }
    const example = page.getByTestId('da04-example-affine-deviation')
    const zeroDeviation = example.getByText('この式の形は、元の偏差が0のときも、偏差どうしを割らずに比べられます。', { exact: true })
    const item = (id: string) => page.getByTestId(`textbook-item-${id}`)

    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da03')
      await activate(item('da03-01'))
      await activate(page.getByTestId('inline-choice-panel-da03-01').getByRole('button', { name: '12回', exact: true }))
      await expect(page.getByTestId('resolved-da03-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '分散と標準偏差', exact: true })).toBeVisible()
    for (const [index, question] of items.entries()) {
      const next = items[index + 1]
      const transition = figureChanges.find(change => change.id === question.id)
      const panel = page.getByTestId(`inline-choice-panel-${question.id}`)
      const hint = page.getByTestId(`textbook-hint-${question.id}`)
      const wrongChoices = Object.entries(question.wrongChoiceHints ?? {})
      const [wrong, hintText] = wrongChoices[distractor % wrongChoices.length]
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (transition) {
        for (const name of transition.before) await expect(figure(name)).toBeVisible()
        await expect(figure(transition.after)).toHaveCount(0)
      }
      if (question.id === 'da04-02') await expect(figure('deviations-table')).toBeVisible()
      if (question.id === 'da04-r006-shift-sign') {
        await expect(example.getByRole('heading')).toHaveText('例題5　値を変換すると偏差はどうなるか')
        await expect(figure('scaled-number-line')).toBeVisible()
        await expect(formula('da04-09-new-mean').locator('math mfrac')).toHaveCount(2)
        const signLine = formula('da04-09-shift-sign')
        await expect(signLine.locator('.reading-formula-math').last()).toContainText('b')
        await expectReadableFormula('da04-09-numeric-deviation')
        await expectReadableFormula('da04-09-shift-sign')
        await expect(formula('da04-09-after-shift')).toHaveCount(0)
        await expect(formula('da04-09-coefficient-model')).toHaveCount(0)
        if (distractor === 0) {
          await example.screenshot({ path: testInfo.outputPath('da04-example-frame.png') })
          await formula('da04-09-numeric-deviation').screenshot({ path: testInfo.outputPath('da04-numeric-derivation.png') })
        }
      }
      if (question.id === 'da04-09') {
        await expectReadableFormula('da04-09-after-shift')
        await expectReadableFormula('da04-09-coefficient-model')
        await expect(example.getByTestId('textbook-formula-da04-09-coefficient-model').locator('math annotation'))
          .toHaveText('\\begin{aligned}c(x_i-m)&=cx_i-cm\\end{aligned}')
        if (distractor === 0) await formula('da04-09-after-shift').screenshot({ path: testInfo.outputPath('da04-cancel-shift.png') })
        await expect(formula('transformed-deviation')).toHaveCount(0)
        await expect(formula('transformed-spread')).toHaveCount(0)
        await expect(zeroDeviation).toHaveCount(0)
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
      if (distractor === 0 && ['da04-03', 'da04-05', 'da04-10', 'da04-r006-shift-sign', 'da04-09'].includes(question.id)) {
        const anchor = question.id === 'da04-03' ? figure('squared-deviations-table') : panel
        await anchor.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`before-${question.id}.png`) })
      }
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (transition) await expect(figure(transition.after)).toHaveCount(0)
      await activate(item(question.id))
      await expect(hint).toContainText(hintText)
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      if (question.id === 'da04-09') {
        await expect(formula('transformed-deviation')).toHaveCount(0)
        await expect(formula('transformed-spread')).toHaveCount(0)
        await expect(zeroDeviation).toHaveCount(0)
      }
      await activate(panel.getByRole('button', { name: question.answer, exact: true }))
      await expect(page.getByTestId(`resolved-${question.id}`)).toBeVisible()
      if (display) {
        const resolved = page.getByTestId('resolved-' + question.id)
        await expectApprovedDisplay(resolved, display[question.answer])
        if (distractor === 0) await resolved.locator('..').screenshot({ path: testInfo.outputPath('r014-resolved-' + question.id + '.png') })
      }
      if (question.id === 'da04-02') await expect(figure('deviations-table')).toHaveCount(0)
      if (question.id === 'da04-09') {
        await expect(zeroDeviation).toBeVisible()
        await expect(example.getByTestId('textbook-item-da04-10')).toHaveCount(0)
        for (const id of ['transformed-deviation', 'transformed-spread', 'da04-09-standard-deviation']) {
          await expectReadableFormula(id)
        }
        if (distractor === 0) {
          const result = formula('transformed-spread')
          await result.scrollIntoViewIfNeeded()
          await page.screenshot({ path: testInfo.outputPath('after-da04-09.png') })
          await formula('da04-09-standard-deviation').screenshot({ path: testInfo.outputPath('da04-standard-deviation.png') })
        }
      }
      if (distractor === 0 && question.id === 'da04-05') {
        const result = page.getByText('二乗の平均−平均の二乗', { exact: true })
        await result.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath('after-da04-05.png') })
      }

      if (transition) {
        for (const name of transition.before) await expect(figure(name)).toHaveCount(0)
        const anchor = figure(transition.after)
        await expect(anchor).toBeVisible()
        await expect(anchor).toHaveJSProperty('complete', true)
        expect(await anchor.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
        if (question.id === 'da04-10') await expect(example.locator('img[src$="/negative-scale.svg"]')).toHaveCount(0)
        if (distractor === 0) {
          await anchor.scrollIntoViewIfNeeded()
          await page.screenshot({ path: testInfo.outputPath(`after-${question.id}.png`) })
        }
      }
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
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da04-01')).toBeVisible()
    await expect(item('da04-02')).toHaveCount(0)
    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da03')
      await expect(page.getByTestId('resolved-da03-01')).toBeVisible()
    }
  })
}
