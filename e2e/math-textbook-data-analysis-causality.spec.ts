import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa06Unit } from '../src/data/textbook/math/data-analysis/da06Lesson'
import { mathDataAnalysisDa07Unit } from '../src/data/textbook/math/data-analysis/da07Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da07'
const previousRoute = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da06'
const section = mathDataAnalysisDa07Unit.sections[0]
const stagedFigures = new Map([
  ['da07-03', ['temperature-table', 'common-factor']],
  ['da07-04', ['multiple-factors']],
  ['da07-05', ['reverse-arrows']],
  ['da07-06', ['randomized-plan']],
])
const initialFigures = ['sales-table', 'sales-scatter']
const lateFigures = Array.from(stagedFigures.values()).flat()

for (const distractor of [0, 1, 2]) {
  test(`DA07 correlation and causation, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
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
      for (const id of ['da06-r039-a-x-mean', 'da06-r039-a-product-factor', 'da06-01']) {
        const { answer } = mathDataAnalysisDa06Unit.sections[0].items.find(question => question.id === id)!
        const slot = item(id)
        await activate(slot.and(page.getByRole('button')).or(slot.getByRole('button')))
        await activate(page.getByTestId('inline-choice-panel-' + id).getByRole('button', { name: answer, exact: true }))
      }
      await expect(page.getByTestId('resolved-da06-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '相関と因果関係', exact: true })).toBeVisible()
    for (const name of initialFigures) await expectLoaded(figure(name))
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    if (distractor === 0) await screenshot(figure('sales-scatter'), 'before-sales-scatter')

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
      if (question.id === 'da07-04') {
        await expect(item(question.id)).toHaveAccessibleName('気温と販売数の関係を調べるには、どんな日どうしを比べますか？')
      }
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
      if (question.id === 'da07-04') {
        await expect(explanationText).toHaveText(/曜日が同じで来店者数が近い日を選びます。.*気温が高い日と低い日を比べ、冷たい飲み物と日よけ帽子の販売数をそれぞれ確かめます。/)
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
    await expect(page.getByTestId('resolved-da07-06')).toBeVisible()
    await expectLoaded(figure('randomized-plan'))
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da07-01')).toBeVisible()
    await expect(item('da07-02')).toHaveCount(0)
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    if (distractor === 0) {
      await page.goto(previousRoute)
      await expect(page.getByTestId('resolved-da06-01')).toBeVisible()
    }
  })
}
