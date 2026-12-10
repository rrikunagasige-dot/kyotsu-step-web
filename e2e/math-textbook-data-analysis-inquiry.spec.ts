import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa10Unit } from '../src/data/textbook/math/data-analysis/da10Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da10'
const previousRoute = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da09'
const section = mathDataAnalysisDa10Unit.sections[0]
const populationChoice = 'da10-r011-hokkaido-2020'
const akitaLossChoice = 'da10-r053-akita-loss'
const stagedFigures = new Map([
  ['da10-02', ['census-population']],
  ['da10-03', ['population-loss']],
  ['da10-04', ['population-loss-rate']],
  ['da10-05', ['inquiry-summary']],
])
const lateFigures = Array.from(stagedFigures.values()).flat()

async function expectRegionalFormula(formula: Locator, operators: string[], trace: string) {
  await expect(formula).toBeVisible()
  await expect(formula.locator('math annotation')).toContainText(trace)
  await expect(formula.locator('math mtable > mtr')).toHaveCount(operators.length)
  const rowOperators = await formula.locator('math mtable > mtr').evaluateAll(rows =>
    rows.map(row => row.lastElementChild?.querySelector('mo')?.textContent))
  expect(rowOperators).toEqual(operators)
  await expect(formula.locator('.katex-error')).toHaveCount(0)
  const fit = await formula.evaluate(async element => {
    await document.fonts.ready
    const box = element.getBoundingClientRect()
    const ink = element.querySelector('.katex-html')!.getBoundingClientRect()
    return { overflow: element.scrollWidth - element.clientWidth, left: box.left - ink.left, right: ink.right - box.right }
  })
  expect(Math.max(fit.overflow, fit.left, fit.right)).toBeLessThanOrEqual(1)
}

for (const distractor of [0, 1, 2]) {
  test(`DA10 statistical inquiry, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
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
    const expectLoaded = async (image: Locator) => {
      await expect(image).toBeVisible()
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0)
    }

    if (distractor === 0) {
      await page.goto(previousRoute)
      await activate(item('da09-01'))
      await activate(page.getByTestId('inline-choice-panel-da09-01').getByRole('button', { name: '(2²＋4²＋a²)/3−((2＋4＋a)/3)²＝8/3', exact: true }))
      await expect(page.getByTestId('resolved-da09-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '統計的探究', exact: true })).toBeVisible()
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    await expect(page.getByText(/157,119/)).toHaveCount(0)
    await expect(page.getByText(/約6.2%/)).toHaveCount(0)
    const example = page.getByTestId('da10-example-population-loss')
    const hole = page.getByTestId('textbook-formula-da10-03-hokkaido-hole')
    const hokkaido = page.getByTestId('textbook-formula-da10-03-hokkaido')
    const akita = page.getByTestId('textbook-formula-da10-03-akita')
    const hokkaidoRate = page.getByTestId('textbook-formula-da10-04-hokkaido-rate')
    const akitaRate = page.getByTestId('textbook-formula-da10-04-akita-rate')
    const expectRatesHidden = async () => {
      await expect(hokkaidoRate).toHaveCount(0)
      await expect(akitaRate).toHaveCount(0)
    }
    const expectLossFormulas = async () => {
      await expectRegionalFormula(hokkaido, ['=', '−', '='], 'D_H&=5{,}381{,}733')
      await expect(akita.locator('.axis-frame math annotation').filter({ hasText: '1{,}023{,}119' })).toHaveCount(1)
      await expect(hokkaido.locator('math mtable > mtr').last()).toContainText('157,119')
      await expect(akita.getByTestId('resolved-' + akitaLossChoice)).toContainText('63,617')
      await expect(example.getByTestId('textbook-formula-da10-03-hokkaido')).toBeVisible()
      await expect(example.getByTestId('textbook-formula-da10-03-akita')).toBeVisible()
      await expect(example.locator('img[src$="/population-loss.svg"]')).toBeVisible()
      await expect(example.getByRole('heading', { name: 'もとの人口に対する割合を比べる', exact: true })).toHaveCount(0)
      await expect(example.getByTestId('textbook-item-da10-04')).toHaveCount(0)
    }
    const expectRateFormulas = async () => {
      await expectRegionalFormula(hokkaidoRate, ['=', '≈', '=', '≈'], '&=2.92\\%')
      await expectRegionalFormula(akitaRate, ['=', '≈', '=', '≈'], '&=6.22\\%')
      await expect(hokkaidoRate.locator('math mfrac > *')).toHaveText(['157,119', '5,381,733'])
      await expect(akitaRate.locator('math mfrac > *')).toHaveText(['63,617', '1,023,119'])
      await expect(hokkaidoRate.locator('math mtable > mtr').last()).toContainText('2.9%')
      await expect(akitaRate.locator('math mtable > mtr').last()).toContainText('6.2%')
      const ordered = await akitaRate.evaluate(formula => {
        const graphic = document.querySelector('img[src$="/population-loss-rate.svg"]')!
        return Boolean(formula.compareDocumentPosition(graphic) & Node.DOCUMENT_POSITION_FOLLOWING)
      })
      expect(ordered).toBe(true)
    }
    await expect(example).toHaveCount(0)

    for (const [index, question] of section.items.entries()) {
      const next = section.items[index + 1]
      const after = stagedFigures.get(question.id) ?? []
      const panel = page.getByTestId(`inline-choice-panel-${question.id}`)
      const hint = page.getByTestId(`textbook-hint-${question.id}`)
      const explanation = section.readingFlow.find(block => block.id === `explain-${question.id}`)
      const firstPart = explanation?.type === 'paragraph' ? explanation.parts[0] : undefined
      if (question.id !== akitaLossChoice && firstPart?.type !== 'text') throw new Error('Missing explanatory text for ' + question.id)
      const explanationText = firstPart?.type === 'text' && explanation?.type === 'paragraph'
        ? page.getByText(firstPart.text, { exact: explanation.parts.length === 1 }) : undefined
      const wrongChoices = Object.entries(question.wrongChoiceHints ?? {})
      const [wrong, hintText] = wrongChoices[distractor % wrongChoices.length]
      if (question.id === populationChoice) {
        await expect(example.getByRole('heading', { name: '例題8 減少人数を比べる', exact: true })).toBeVisible()
        await expect(example.locator('img[src$="/census-population.svg"]')).toHaveAttribute('alt', /北海道.*5,381,733.*5,224,614.*秋田県.*1,023,119.*959,502/)
        await expect(hole.locator('math annotation')).toHaveText('5{,}381{,}733-')
        await expect(akita).toHaveCount(0)
        const positions = await hole.evaluate(element => {
          const formula = element.querySelector('.katex-html')!.getBoundingClientRect()
          const button = element.querySelector('button')!.getBoundingClientRect()
          return { formulaRight: formula.right, buttonLeft: button.left, sharedRow: formula.top < button.bottom && button.top < formula.bottom }
        })
        expect(positions.sharedRow).toBe(true)
        expect(positions.formulaRight).toBeLessThanOrEqual(positions.buttonLeft + 1)
        if (distractor === 0) await screenshot(example, 'population-example')
      }
      if (question.id === 'da10-03') {
        await expect(hole.getByTestId(`resolved-${populationChoice}`)).toHaveText('5,224,614')
        await expect(hokkaido).toBeVisible()
        await expect(akita.getByTestId('resolved-' + akitaLossChoice)).toContainText('63,617')
      }
      if (question.id === 'da10-04') {
        await expectLoaded(figure('population-loss'))
        await expect(page.getByText(/約6.2%/)).toHaveCount(0)
        await expectRatesHidden()
      }
      const wrongButton = panel.getByRole('button', { name: wrong, exact: true })
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (explanationText) await expect(explanationText).toHaveCount(0)
      for (const name of after) await expect(figure(name)).toHaveCount(0)
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(question.choices?.length ?? 0)
      if (question.id === populationChoice) {
        const optionRows = await panel.locator('button > strong').evaluateAll(labels => labels.map(label => {
          const range = document.createRange()
          range.selectNodeContents(label)
          return Array.from(range.getClientRects()).filter(rect => rect.width > 0).length
        }))
        expect(optionRows).toEqual([1, 1, 1])
        if (distractor === 0) await screenshot(panel, 'population-hole')
      }
      await activate(wrongButton)
      if (question.id === populationChoice) {
        await expect(hokkaido).toHaveCount(0)
        await expect(akita).toHaveCount(0)
      }
      if (question.id === akitaLossChoice) {
        await expect(hokkaido).toBeVisible()
        await expect(akita.getByTestId('resolved-' + akitaLossChoice)).toHaveCount(0)
        await expect(item('da10-03')).toHaveCount(0)
      }
      if ([populationChoice, akitaLossChoice, 'da10-03'].includes(question.id)) {
        await expect(figure('population-loss')).toHaveCount(0)
      }
      if (question.id === 'da10-04') await expectRatesHidden()
      if (next) await expect(item(next.id)).toHaveCount(0)
      for (const name of after) await expect(figure(name)).toHaveCount(0)
      await activate(item(question.id))
      await expect(hint).toContainText(hintText)
      await activate(wrongButton)
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      await activate(panel.getByRole('button', { name: question.answer, exact: true }))
      await expect(page.getByTestId(`resolved-${question.id}`)).toBeVisible()
      if (explanationText) await expect(explanationText).toBeVisible()
      if (question.id === populationChoice) {
        await expect(hole.getByTestId(`resolved-${populationChoice}`)).toHaveText('5,224,614')
        await expect(hole.getByRole('button')).toHaveCount(0)
        await expect(akita.getByTestId('textbook-item-' + akitaLossChoice)).toBeVisible()
        await expect(akita.locator('[data-axis-status="VERIFIED"]')).toBeVisible()
        expect(await akita.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
        if (distractor === 0) await screenshot(akita, 'population-setup')
      }
      if (question.id === 'da10-03') {
        await expectLossFormulas()
        await expectRatesHidden()
        await expect(figure('population-loss-rate')).toHaveCount(0)
        if (distractor === 0) await screenshot(hokkaido, 'population-results')
      }
      if (question.id === 'da10-04') {
        await expectRateFormulas()
        if (distractor === 0) await screenshot(hokkaidoRate, 'population-rates')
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
    await expect(page.getByTestId('resolved-da10-05')).toBeVisible()
    await expectLossFormulas()
    await expectRateFormulas()
    await expectLoaded(figure('population-loss'))
    await expectLoaded(figure('population-loss-rate'))
    await expectLoaded(figure('inquiry-summary'))
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da10-01')).toBeVisible()
    await expect(item('da10-02')).toHaveCount(0)
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    if (distractor === 0) {
      await page.goto(previousRoute)
      await expect(page.getByTestId('resolved-da09-01')).toBeVisible()
    }
  })
}
