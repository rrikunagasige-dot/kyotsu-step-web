import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa12Unit } from '../src/data/textbook/math/data-analysis/da12Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da12'
const previousRoute = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da11'
const section = mathDataAnalysisDa12Unit.sections[0]
const stagedFigures = new Map([
  ['da12-01', ['distance-from-three']],
  ['da12-02', ['distance-from-one']],
  ['da12-03', ['mean-comparison']],
])
const initialFigures = ['points-and-center']
const lateFigures = Array.from(stagedFigures.values()).flat()

for (const distractor of [0, 1, 2]) {
  test(`DA12 choosing a measure of spread, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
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
      await activate(item('da11-01'))
      await activate(page.getByTestId('inline-choice-panel-da11-01').getByRole('button', { name: '集団A', exact: true }))
      await expect(page.getByTestId('resolved-da11-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '散らばりの指標を選ぶ', exact: true })).toBeVisible()
    for (const name of initialFigures) await expectLoaded(figure(name))
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    if (distractor === 0) await screenshot(figure('points-and-center'), 'before-points-and-center')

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
      if (question.id === 'da12-01') await expect(figure('points-and-center')).toHaveCount(0)
      if (question.id === 'da12-04' && distractor === 0) await screenshot(explanationText, 'after-choose-measure')
      for (const name of after) {
        const image = figure(name)
        await expectLoaded(image)
        if (distractor === 0) await screenshot(image, `after-${name}`)
      }
    }
    await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
    await page.reload()
    await expect(page.getByTestId('resolved-da12-04')).toBeVisible()
    await expectLoaded(figure('mean-comparison'))
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da12-01')).toBeVisible()
    await expect(item('da12-02')).toHaveCount(0)
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    if (distractor === 0) {
      await page.goto(previousRoute)
      await expect(page.getByTestId('resolved-da11-01')).toBeVisible()
    }
  })
}
