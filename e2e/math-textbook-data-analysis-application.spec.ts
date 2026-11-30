import { expect, test, type Locator } from '@playwright/test'
import { answerTextbookItem } from '../src/domain/textbook'
import { mathDataAnalysisDa09Unit } from '../src/data/textbook/math/data-analysis/da09Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da09'
const previousRoute = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da08'
const section = mathDataAnalysisDa09Unit.sections[0]
const stagedFigures = new Map([
  ['da09-02', ['variance-check']],
  ['da09-03', ['linear-transform', 'rows-before']],
  ['da09-04', ['rows-sorted']],
])
const lateFigures = Array.from(stagedFigures.values()).flat()

const firstQuestion = section.items[0]

async function expectVarianceEquation(target: Locator) {
  const math = target.locator('math')
  await expect(math).toHaveCount(1)
  await expect(math.locator('mtable > mtr')).toHaveCount(2)
  await expect(math.locator('mfrac > :nth-child(2)')).toHaveText(['3', '3', '3'])
  await expect(math.locator('mtable > mtr').nth(1).locator('mo').first()).toHaveText('−')
  await expect(math.locator('mtable > mtr').nth(1).locator('msup')).toHaveCount(1)
  await expect(math.locator('annotation')).toContainText('\\dfrac{2+4+a}{3}')
  await expect(target.locator('.katex-error')).toHaveCount(0)
}

for (const distractor of [0, 1, 2]) {
  test(`DA09 section practice and spreadsheets, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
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
      await activate(item('da08-01'))
      await activate(page.getByTestId('inline-choice-panel-da08-01').getByRole('button', { name: '各回の表の確率は1/2で、互いに独立', exact: true }))
      await expect(page.getByTestId('resolved-da08-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '第1節の活用と表計算', exact: true })).toBeVisible()
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    const equation = page.getByTestId('textbook-formula-equation-steps').locator('.katex')
    const factored = page.getByTestId('textbook-formula-da09-01-factored').locator('.katex')
    const reference = page.getByText(/xの平均は AVERAGE/)
    await expect(equation).toHaveCount(0)
    await expect(factored).toHaveCount(0)
    await expect(reference).toHaveCount(0)
    const introduction = page.locator('p.reading-paragraph').filter({ hasText: '3人の得点は2、4、aです。' })
    await expect(introduction.locator('math mfrac > :nth-child(1)')).toHaveText('8')
    await expect(introduction.locator('math mfrac > :nth-child(2)')).toHaveText('3')
    await expect(item('da09-01')).toHaveAccessibleName(firstQuestion.prompt)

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
      await expect(explanationText).toHaveCount(0)
      for (const name of after) await expect(figure(name)).toHaveCount(0)
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(question.choices?.length ?? 0)
      if (question.id === 'da09-01') {
        await expect(panel.locator('.reading-choice-options--math-wide')).toBeVisible()
        const measured = await panel.getByRole('button').evaluateAll(buttons => buttons.map(button => {
          const row = button.querySelector('.reading-choice-formula-line') as HTMLElement
          return { numberLeft: button.firstElementChild!.getBoundingClientRect().left, overflow: row.scrollWidth - row.clientWidth }
        }))
        expect(new Set(measured.map(row => row.numberLeft)).size).toBe(1)
        expect(measured.every(row => row.overflow <= 1)).toBe(true)
        await expectVarianceEquation(panel.getByRole('button', { name: question.answer, exact: true }))
        for (const choice of Object.keys(question.wrongChoiceHints ?? {})) {
          const math = panel.getByRole('button', { name: choice, exact: true }).locator('math')
          await expect(math.locator('mfrac > :nth-child(2)')).toHaveText(['3', '3'])
          await expect(math.locator('mtable > mtr')).toHaveCount(0)
        }
        if (distractor === 0) await screenshot(panel, 'variance-options')
      }
      await activate(wrongButton)
      if (question.id === 'da09-01') {
        await expect(equation).toHaveCount(0)
        await expect(factored).toHaveCount(0)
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
      if (question.id === 'da09-01') {
        await expect(equation).toBeVisible()
        await expect(factored).toBeVisible()
        const settled = page.getByTestId('resolved-da09-01')
        await expectVarianceEquation(settled)
        const position = await settled.evaluate(el => {
          const prose = document.createRange()
          prose.setStart(el.parentElement!, 0)
          prose.setEndBefore(el)
          const expression = el.querySelector('.katex-html')!.getBoundingClientRect()
          return { proseEnd: prose.getBoundingClientRect().bottom, formulaTop: expression.top, width: expression.width, available: el.clientWidth }
        })
        expect(position.formulaTop).toBeGreaterThanOrEqual(position.proseEnd - 1)
        expect(position.width).toBeLessThanOrEqual(position.available + 1)
        if (distractor === 0) {
          await screenshot(settled, 'settled-variance')
          await screenshot(factored, 'after-equation')
        }
      }
      if (question.id === 'da09-02') {
        const check = page.locator('p.reading-paragraph').filter({ hasText: 'と一致するので、求める得点は6です。' })
        await expect(check.locator('math mfrac > :nth-child(2)')).toHaveText('3')
      }
      if (question.id === 'da09-04') {
        await expect(reference).toBeVisible()
        if (distractor === 0) await screenshot(reference, 'after-spreadsheet-reference')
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
    await expect(page.getByTestId('resolved-da09-04')).toBeVisible()
    await expectVarianceEquation(page.getByTestId('resolved-da09-01'))
    await expectLoaded(figure('rows-sorted'))
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da09-01')).toBeVisible()
    await expect(item('da09-02')).toHaveCount(0)
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    if (distractor === 0) {
      await page.goto(previousRoute)
      await expect(page.getByTestId('resolved-da08-01')).toBeVisible()
    }
  })
}

test('DA09 restores the canonical equation for an equivalent legacy answer', async ({ page }) => {
  const answer = firstQuestion.answer.replace('−', ' - ')
  const saved = answerTextbookItem(undefined, mathDataAnalysisDa09Unit, firstQuestion, answer, 8)
  expect(saved.answers[firstQuestion.id].resolved).toBe(true)
  await page.addInitScript(({ unitId, saved }) => {
    if (sessionStorage.getItem('da09-legacy-answer-seeded')) return
    sessionStorage.setItem('da09-legacy-answer-seeded', 'yes')
    localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [unitId]: saved } }, version: 1 }))
  }, { unitId: mathDataAnalysisDa09Unit.unitId, saved })
  await page.goto(route)
  await expectVarianceEquation(page.getByTestId('resolved-da09-01'))
  await expect(page.getByTestId('textbook-item-da09-02')).toBeVisible()
  await page.reload()
  await expectVarianceEquation(page.getByTestId('resolved-da09-01'))
  const stored = await page.evaluate(unitId => {
    const { state } = JSON.parse(localStorage.getItem('kyotsu-step-store')!)
    return state.textbookProgress[unitId].answers['da09-01']
  }, mathDataAnalysisDa09Unit.unitId)
  expect(stored).toEqual(saved.answers[firstQuestion.id])
})
