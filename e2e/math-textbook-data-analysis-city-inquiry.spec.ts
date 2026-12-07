import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa13Unit } from '../src/data/textbook/math/data-analysis/da13Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da13'
const previousRoute = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da12'
const section = mathDataAnalysisDa13Unit.sections[0]
const stagedFigures = new Map([
  ['da13-02', ['sapporo-two-months']],
  ['da13-03', ['monthly-data', 'city-plots']],
  ['da13-04', ['city-correlations']],
])
const lateFigures = Array.from(stagedFigures.values()).flat()

for (const distractor of [0, 1, 2]) {
  test(`DA13 comparing city data, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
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
      await activate(item('da12-r012-distance-from-one'))
      await activate(page.getByTestId('inline-choice-panel-da12-r012-distance-from-one').getByRole('button', { name: '2', exact: true }))
      await activate(item('da12-01'))
      await activate(page.getByTestId('inline-choice-panel-da12-01').getByRole('button', { name: '8/3', exact: true }))
      await expect(page.getByTestId('resolved-da12-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '都市を変えて同じ問いを調べる', exact: true })).toBeVisible()
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    const scatterQuestion = '札幌市と名古屋市の散布図（各12点）と一致する説明はどれですか？'
    const measurementSources = [
      page.getByText('気象庁の月別観測値では、毎日の最高気温を、その月ごとに平均します。単位は℃です。', { exact: true }),
      page.getByText(/総務省統計局『家計調査』第4-1表では、二人以上の調査世帯について/),
    ]
    const spreadsheetSteps = [
      '1行目を見出し、A列を月とし、1月から12月までを2行目から13行目に並べます。',
      '札幌市はB列に気温、C列に支出を置きます。',
      '=CORREL(B2:B13,C2:C13)',
      '名古屋市はD列に気温、E列に支出を置きます。',
      '=CORREL(D2:D13,E2:E13)',
      '2024年の各都市の12組で、相関係数は札幌市が約0.706、名古屋市が約0.831です。',
    ]
    const coefficientFigureAlt = page.getByRole('img', { name: /相関係数は札幌市で約0.706、名古屋市で約0.831/ })
    const expectHiddenCalculation = async () => {
      for (const step of spreadsheetSteps) await expect(page.getByText(step, { exact: true })).toHaveCount(0)
      await expect(coefficientFigureAlt).toHaveCount(0)
    }
    await expectHiddenCalculation()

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
      if (question.id === 'da13-02') {
        for (const source of measurementSources) await expect(source).toBeVisible()
        await expect(item(question.id)).toHaveAccessibleName(question.prompt)
        const sourceAndQuestion = measurementSources[0].or(measurementSources[1])
          .or(page.getByText(question.prompt, { exact: true }))
        const order = await sourceAndQuestion.allTextContents()
        expect(order).toHaveLength(3)
        expect(order[0]).toContain('気象庁')
        expect(order[1]).toContain('家計調査')
        expect(order[2]).toBe(question.prompt)
        if (distractor === 0) await screenshot(measurementSources[0], 'da13-sources-before-selection')
      }
      if (question.id === 'da13-04') {
        await expect(page.getByText(scatterQuestion, { exact: true })).toBeVisible()
        await expect(item(question.id)).toHaveAccessibleName(scatterQuestion)
        await expectHiddenCalculation()
        if (distractor === 0) await screenshot(item(question.id), 'question-each-twelve')
      }
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(question.choices?.length ?? 0)
      await activate(wrongButton)
      if (question.id === 'da13-02') {
        for (const source of measurementSources) await expect(source).toBeVisible()
      }
      if (question.id === 'da13-04') await expectHiddenCalculation()
      if (next) await expect(item(next.id)).toHaveCount(0)
      for (const name of after) await expect(figure(name)).toHaveCount(0)
      await activate(item(question.id))
      await expect(hint).toContainText(hintText)
      await activate(wrongButton)
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      if (question.id === 'da13-04') await expectHiddenCalculation()
      await activate(panel.getByRole('button', { name: question.answer, exact: true }))
      await expect(page.getByTestId(`resolved-${question.id}`)).toBeVisible()
      await expect(explanationText).toBeVisible()
      if (question.id === 'da13-02') {
        for (const source of measurementSources) await expect(source).toBeVisible()
      }
      if (question.id === 'da13-03') await expectHiddenCalculation()
      if (question.id === 'da13-04') {
        await expect(figure('city-plots')).toHaveCount(0)
        let steps = page.getByText(spreadsheetSteps[0], { exact: true })
        for (const step of spreadsheetSteps.slice(1)) steps = steps.or(page.getByText(step, { exact: true }))
        await expect(steps).toHaveText(spreadsheetSteps)
        await expectLoaded(coefficientFigureAlt)
        expect(await steps.or(coefficientFigureAlt).evaluateAll(elements => elements.at(-1)?.tagName)).toBe('IMG')
        for (const formula of spreadsheetSteps.filter(step => step.startsWith('='))) {
          const line = page.getByText(formula, { exact: true })
          const fits = await line.evaluate(element => {
            const range = document.createRange()
            range.selectNodeContents(element)
            const rects = Array.from(range.getClientRects()).filter(rect => rect.width > 0)
            return rects.length === 1 && rects[0].left >= 0 && rects[0].right <= window.innerWidth
          })
          expect(fits).toBe(true)
        }
        if (distractor === 0) await screenshot(steps.nth(3), 'spreadsheet-calculation')
      }
      if (question.id === 'da13-05' && distractor === 0) await screenshot(explanationText, 'after-next-inquiry')
      for (const name of after) {
        const image = figure(name)
        await expectLoaded(image)
        if (distractor === 0) await screenshot(image, `after-${name}`)
      }
    }
    await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
    await page.reload()
    for (const source of measurementSources) await expect(source).toBeVisible()
    await expect(page.getByTestId('resolved-da13-05')).toBeVisible()
    await expectLoaded(figure('city-correlations'))
    await expect(page.getByText('=CORREL(B2:B13,C2:C13)', { exact: true })).toBeVisible()
    await expect(page.getByText('=CORREL(D2:D13,E2:E13)', { exact: true })).toBeVisible()
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da13-01')).toBeVisible()
    await expect(item('da13-02')).toHaveCount(0)
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    if (distractor === 0) {
      await page.goto(previousRoute)
      await expect(page.getByTestId('resolved-da12-r012-distance-from-one')).toBeVisible()
      await expect(page.getByTestId('resolved-da12-01')).toBeVisible()
    }
  })
}
