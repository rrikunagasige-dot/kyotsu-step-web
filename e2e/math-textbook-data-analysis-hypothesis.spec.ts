import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa08Unit } from '../src/data/textbook/math/data-analysis/da08Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da08'
const previousRoute = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da07'
const section = mathDataAnalysisDa08Unit.sections[0]
const stagedFigures = new Map([
  ['da08-03', ['four-tosses']],
  ['da08-05', ['coin-comparison', 'card-counts']],
  ['da08-06', ['card-rates', 'allocation-example']],
  ['da08-07', ['allocation-result']],
])
const lateFigures = Array.from(stagedFigures.values()).flat()
const coinRule = 'ここでは『表が観測結果以上に多い確率が公平・独立のもとで5%以下』を事前の基準にします。'
const cardRule = 'カードの有無は各人の達成結果に影響しない、と仮定します。'


for (const distractor of [0, 1, 2]) {
  test(`DA08 hypothesis testing, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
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
      await activate(item('da07-01'))
      await activate(page.getByTestId('inline-choice-panel-da07-01').getByRole('button', { name: '飲み物が多く売れた日ほど、帽子も多く売れる傾向', exact: true }))
      await expect(page.getByTestId('resolved-da07-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: '仮説検定の考え方', exact: true })).toBeVisible()
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    const firstCoinResult = page.getByText(/4回投げると全て表でした。/)
    await expect(firstCoinResult).toHaveCount(0)
    await expect(page.getByText(coinRule)).toHaveCount(0)
    await expect(page.getByText(cardRule)).toHaveCount(0)

    for (const [index, question] of section.items.entries()) {
      const next = section.items[index + 1]
      const after = stagedFigures.get(question.id) ?? []
      if (question.id === 'da08-02') await expect(firstCoinResult).toHaveCount(0)
      if (question.id === 'da08-03') {
        await expect(page.getByText(coinRule)).toBeVisible()
        await expect(firstCoinResult).toBeVisible()
        if (distractor === 0) await screenshot(page.getByText(coinRule), 'before-four-tosses')
      }
      if (question.id === 'da08-06') {
        await expect(page.getByText(cardRule)).toBeVisible()
        await expectLoaded(figure('card-counts'))
      }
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
      if (question.id === 'da08-06') await expect(figure('card-counts')).toHaveCount(0)
      for (const name of after) {
        const image = figure(name)
        await expectLoaded(image)
        if (distractor === 0) await screenshot(image, `after-${name}`)
      }
    }
    await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
    await page.reload()
    await expect(page.getByTestId('resolved-da08-07')).toBeVisible()
    await expectLoaded(figure('allocation-result'))
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da08-01')).toBeVisible()
    await expect(item('da08-02')).toHaveCount(0)
    for (const name of lateFigures) await expect(figure(name)).toHaveCount(0)
    if (distractor === 0) {
      await page.goto(previousRoute)
      await expect(page.getByTestId('resolved-da07-01')).toBeVisible()
    }
  })
}
