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
      await activate(item('da12-01'))
      await activate(page.getByTestId('inline-choice-panel-da12-01').getByRole('button', { name: '8/3', exact: true }))
      await expect(page.getByTestId('resolved-da12-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '都市を変えて同じ問いを調べる', exact: true })).toBeVisible()
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    const coefficients = page.getByText(/相関係数は札幌市が約0.706/)
    await expect(coefficients).toHaveCount(0)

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
      await activate(wrongButton)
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
      if (question.id === 'da13-03') await expect(coefficients).toHaveCount(0)
      if (question.id === 'da13-04') {
        await expect(figure('city-plots')).toHaveCount(0)
        await expect(coefficients).toBeVisible()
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
    await expect(page.getByTestId('resolved-da13-05')).toBeVisible()
    await expectLoaded(figure('city-correlations'))
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da13-01')).toBeVisible()
    await expect(item('da13-02')).toHaveCount(0)
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    if (distractor === 0) {
      await page.goto(previousRoute)
      await expect(page.getByTestId('resolved-da12-01')).toBeVisible()
    }
  })
}
