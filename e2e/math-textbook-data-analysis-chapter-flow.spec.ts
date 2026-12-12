import { textbookChoiceAccessibleName } from '../src/domain/textbookDisplayLines'
import { answerTextbookItem, getTextbookChoices, isDataAnalysisGuidedItem, type TextbookUnitProgress } from '../src/domain/textbook'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { mathDataAnalysisDa01Unit } from '../src/data/textbook/math/data-analysis/da01Lesson'
import { mathDataAnalysisDa02Unit } from '../src/data/textbook/math/data-analysis/da02Lesson'
import { mathDataAnalysisDa03Unit } from '../src/data/textbook/math/data-analysis/da03Lesson'
import { mathDataAnalysisDa04Unit } from '../src/data/textbook/math/data-analysis/da04Lesson'
import { mathDataAnalysisDa05Unit } from '../src/data/textbook/math/data-analysis/da05Lesson'
import { mathDataAnalysisDa06Unit } from '../src/data/textbook/math/data-analysis/da06Lesson'
import { mathDataAnalysisDa07Unit } from '../src/data/textbook/math/data-analysis/da07Lesson'
import { mathDataAnalysisDa08Unit } from '../src/data/textbook/math/data-analysis/da08Lesson'
import { mathDataAnalysisDa09Unit } from '../src/data/textbook/math/data-analysis/da09Lesson'
import { mathDataAnalysisDa10Unit } from '../src/data/textbook/math/data-analysis/da10Lesson'
import { mathDataAnalysisDa11Unit } from '../src/data/textbook/math/data-analysis/da11Lesson'
import { mathDataAnalysisDa12Unit } from '../src/data/textbook/math/data-analysis/da12Lesson'
import { mathDataAnalysisDa13Unit } from '../src/data/textbook/math/data-analysis/da13Lesson'

const units = [
  mathDataAnalysisDa01Unit, mathDataAnalysisDa02Unit, mathDataAnalysisDa03Unit, mathDataAnalysisDa04Unit,
  mathDataAnalysisDa05Unit, mathDataAnalysisDa06Unit, mathDataAnalysisDa07Unit, mathDataAnalysisDa08Unit,
  mathDataAnalysisDa09Unit, mathDataAnalysisDa10Unit, mathDataAnalysisDa11Unit, mathDataAnalysisDa12Unit,
  mathDataAnalysisDa13Unit,
]
const root = '/kyotsu-step-web/#/learning'
const setup = `${root}/setup?subject=math-1a`
const lesson = (unitId: string) => `${root}/textbook/${unitId}`
const reviewBuild = process.env.E2E_DATA_ANALYSIS_CHAPTER_REVIEW === 'true'
const akitaLossGuide = 'da10-r053-akita-loss'
const da08RetiredTotal = 'da08-r035-allocation-total'
const squaredSumGuide = 'da12-r035-squared-sum'

const graphCues: Record<string, { figure: string; ja: string; zh: string; revealLayer?: string; existingLayer?: string }> = {
  'da01-04': { figure: 'histogram-a-start', existingLayer: 'da01-histogram-a-bars', ja: '横軸の階級と棒の高さを対応させよう。', zh: '把横轴上的组与柱子的高度对应起来。' },
  'da02-08': { figure: 'class-mean-subtotals', revealLayer: 'largest-class-layer', ja: '同じ行の度数と階級値に目を向けよう。', zh: '观察同一行的频数和组中值。' },
  'da05-03': { figure: 'original-scatter', ja: '散布図の左から右へ、点の高さの変化を見よう。', zh: '从左到右观察散点图中点的高度变化。' },
  'da05-05': { figure: 'reordered-scatter', ja: '並べ替え後の散布図で、横軸に沿って点を左からたどろう。', zh: '在重新排序后的散点图上，沿横轴从左到右观察各点。' },
  'da05-06': { figure: 'strength-before', revealLayer: 'plot-strength-guide', ja: '図Aと図Bの中央付近も見比べよう。', zh: '也比较一下图A和图B中央附近的点。' },
  'da05-07': { figure: 'curved-before', revealLayer: 'plot-curved-guide', ja: '散布図の端から端まで、点の並びを見渡そう。', zh: '从一端看到另一端，观察散点图中点的整体排列。' },
  'da06-05': { figure: 'compare-strength', ja: '相関係数が表す向きと強さを分けて考えよう。', zh: '分别思考相关系数表示的方向和强度。' },
}

const existingGraphCues: Record<string, string> = {
  'da01-r004-b-first': '横軸の階級と縦軸の人数を対応させよう。',
  'da01-r004-b-second': '横軸の階級と縦軸の人数を対応させよう。',
  'da02-r005-first-frequency': '度数分布表で、階級値12.5分と同じ行の人数を読もう。',
}

async function expectGraphCue(panel: Locator, cue: string) {
  await expect(panel.locator('.reading-inline-choice-panel__head')).toHaveText(cue)
  await expect(panel.getByRole('group', { name: cue, exact: true })).toBeVisible()
}

async function completeResumedChoice(page: Page, item: { id: string; answer: string }) {
  const slot = page.getByTestId('textbook-item-' + item.id)
  const choice = slot.and(page.getByRole('button')).or(slot.getByRole('button'))
  await expect(choice).toBeFocused()
  await choice.click()
  await page.getByTestId('inline-choice-panel-' + item.id).getByRole('button', { name: textbookChoiceAccessibleName(item.id, item.answer), exact: true }).click()
  await page.reload()
}

const retryCases = [
  { unit: mathDataAnalysisDa01Unit, itemId: 'da01-01' },
  { unit: mathDataAnalysisDa02Unit, itemId: 'da02-07' },
  { unit: mathDataAnalysisDa06Unit, itemId: 'da06-r027-negative-sd-factor' },
  { unit: mathDataAnalysisDa08Unit, itemId: 'da08-r060-four-threshold' },
  { unit: mathDataAnalysisDa08Unit, itemId: 'da08-r060-five-probability' },
  { unit: mathDataAnalysisDa13Unit, itemId: 'da13-03' },
]

for (const key of ['Enter', 'Space']) {
  test('chapter five keeps keyboard retries in the same choice with ' + key, async ({ page, isMobile }) => {
    test.skip(!reviewBuild, 'Uses the chapter review build')
    const control = (id: string) => {
      const slot = page.getByTestId('textbook-item-' + id)
      return slot.and(page.getByRole('button')).or(slot.getByRole('button'))
    }
    for (const { unit, itemId } of retryCases) {
      const items = unit.sections[0].items
      const index = items.findIndex(item => item.id === itemId)
      const item = items[index]
      const saved = items.slice(0, index).reduce<TextbookUnitProgress | undefined>((progress, previous, attempt) =>
        answerTextbookItem(progress, unit, previous, previous.answer, attempt + 1), undefined)
      await page.goto(lesson(unit.unitId))
      await page.evaluate(({ unitId, saved }) => {
        localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [unitId]: saved } }, version: 1 }))
      }, { unitId: unit.unitId, saved })
      await page.reload()
      const slot = control(itemId)
      const panel = page.getByTestId('inline-choice-panel-' + itemId)
      const hint = page.getByTestId('textbook-hint-' + itemId)
      const correctName = textbookChoiceAccessibleName(itemId, item.answer)
      const correct = panel.getByRole('button', { name: correctName, exact: true })
      const wrongValue = getTextbookChoices(unit, item).find(choice => choice !== item.answer)!
      const wrong = panel.getByRole('button', { name: textbookChoiceAccessibleName(itemId, wrongValue), exact: true })
      await slot.press(key)
      await wrong.press(key)
      await expect(panel).toHaveCount(0)
      await expect(slot).toBeFocused()
      await page.keyboard.press(key)
      await expect(hint).toBeVisible()
      await wrong.press(key)
      await expect(slot).toBeFocused()
      await page.keyboard.press(key)
      await expect(hint).toContainText(item.hints[Math.min(1, item.hints.length - 1)])
      if (isMobile) await wrong.tap()
      else await wrong.click()
      await expect(panel).toHaveCount(0)
      await expect(slot).not.toBeFocused()
      await slot.press(key)
      await correct.press(key)
      await expect(page.getByTestId('resolved-' + itemId)).toBeVisible()
      await page.keyboard.press('Tab')
      await expect(control(items[index + 1].id)).toBeFocused()
    }
  })
}

test('chapter five stays out of ordinary setup and remains directly reviewable', async ({ page }) => {
  test.skip(reviewBuild, 'This assertion uses the ordinary build')
  await page.goto(setup)
  await expect(page.getByTestId('math-textbook-chapter-3')).toBeVisible()
  await expect(page.getByTestId('math-textbook-chapter-5')).toHaveCount(0)
  for (const unit of units) {
    await page.goto(lesson(unit.unitId))
    await expect(page.getByRole('heading', { name: unit.title, exact: true })).toBeVisible()
  }
})

test('chapter five walks through all ninety decisions and restores independent progress', async ({ page, isMobile }, testInfo) => {
  test.skip(!reviewBuild, 'This walkthrough uses the chapter review build')
  test.setTimeout(360_000)
  const pageErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))
  const open = async (target: Locator) => {
    if (isMobile) await target.tap()
    else await target.click()
  }
  const main = page.getByTestId('math-textbook-topic-data-analysis-organize')
  const relationships = page.getByTestId('math-textbook-topic-data-analysis-relationships')
  const judgment = page.getByTestId('math-textbook-topic-data-analysis-judgment')
  const inquiry = (id: string) => page.getByTestId(`math-textbook-topic-data-analysis-${id}-inquiry`)
  const unitAnswer = (id: string) => page.getByTestId(`resolved-${id}`)
  const question = (id: string) => {
    const container = page.getByTestId(`textbook-item-${id}`)
    return container.and(page.getByRole('button')).or(container.getByRole('button'))
  }
  const panel = (id: string) => page.getByTestId(`inline-choice-panel-${id}`)
  const reduced = async () => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
  }
  const formula = (id: string) => page.getByTestId('textbook-formula-' + id)
  const capture = async (anchor: Locator, name: string) => {
    await anchor.scrollIntoViewIfNeeded()
    await page.screenshot({ path: testInfo.outputPath(name) })
  }
  await page.goto(setup)
  await expect(page.getByTestId('math-textbook-chapter-5')).toContainText('データの分析')
  await expect(main).toContainText('0%')
  await expect(inquiry('spread')).toHaveCSS('box-shadow', 'none')
  await expect(inquiry('city').locator('strong')).toHaveCSS('text-decoration-line', 'underline')
  await expect(inquiry('spread')).toContainText('0%')
  await expect(inquiry('city')).toContainText('0%')
  await expect(main).toContainText('データを整理する')
  await expect(main).toContainText('0/37 完了')
  await expect(relationships).toContainText('データの関係を読む')
  await expect(relationships).toContainText('0/24 完了')
  await expect(judgment).toContainText('データから判断する')
  await expect(judgment).toContainText('0/20 完了')
  await expect(page.getByRole('group', { name: '探究', exact: true }).getByRole('link')).toHaveCount(2)
  await expect(inquiry('spread')).toContainText('散らばりの指標を比べる')
  await expect(inquiry('city')).toContainText('気温と支出の関係を調べる')
  await open(page.getByRole('button', { name: '中文', exact: true }))
  await expect(page.getByTestId('math-textbook-chapter-5')).toContainText('数据分析')
  await expect(inquiry('city')).toContainText('探究气温与支出的关系')
  await open(page.getByRole('button', { name: '日本語', exact: true }))
  await capture(main, 'chapter-entry.png')
  await open(main)

  let answers = 0
  let guidedAnswers = 0
  for (const [index, unit] of units.entries()) {
    await expect(page).toHaveURL(url => url.hash.endsWith(`/textbook/${unit.unitId}`))
    const items = unit.sections.flatMap(section => section.items)
    for (const [itemIndex, item] of items.entries()) {
      const graph = graphCues[item.id]
      const existingCue = existingGraphCues[item.id]
      const options = panel(item.id)
      const hint = page.getByTestId(`textbook-hint-${item.id}`)
      const figure = graph ? page.getByTestId(`textbook-figure-${graph.figure}`) : undefined
      const result = graph?.revealLayer ? page.getByTestId(`textbook-figure-layer-${graph.revealLayer}`) : undefined
      if (item.id === 'da06-r007-denominator') {
        const example = page.getByTestId('da06-example-correlation')
        const definition = example.getByTestId('textbook-formula-r-definition')
        const firstVariance = example.getByTestId('textbook-formula-da06-04-x-variance')
        await expect(definition.locator('[data-equation-number="4"]')).toHaveText('(4)')
        await expect(firstVariance).toBeVisible()
        const varianceFollowsDefinition = await definition.evaluate(element => {
          const variance = document.querySelector('[data-testid="textbook-formula-da06-04-x-variance"]')
          return variance !== null && Boolean(element.compareDocumentPosition(variance) & Node.DOCUMENT_POSITION_FOLLOWING)
        })
        expect(varianceFollowsDefinition).toBe(true)
        await capture(definition, 'da06-correlation-rule-before-calculation.png')
      }
      if (item.id === 'da08-redesign-two-toss-product') {
        const product = formula('da08-redesign-two-toss-operation')
        await expect(product.getByRole('button')).toBeVisible()
        await expect(product.locator('[data-axis-row]:visible')).toHaveCount(1)
        await expect(product.locator('[data-axis-row]:visible math annotation').filter({ hasText: /^\\frac\{1\}\{4\}$/ })).toHaveCount(0)
      }
      await open(question(item.id))
      if (item.id === 'da08-redesign-two-toss-product') {
        await capture(options, 'da08-first-product-before-choice.png')
      }
      if (existingCue) await expectGraphCue(options, existingCue)
      if (graph) {
        await expect(figure!).toBeVisible()
        if (graph.existingLayer) await expect(page.getByTestId(`textbook-figure-layer-${graph.existingLayer}`)).toBeVisible()
        await expect(hint).toHaveCount(0)
        if (result) await expect(result).toHaveCount(0)
        await expectGraphCue(options, graph.ja)
        await open(page.getByRole('button', { name: '中文', exact: true }))
        await expectGraphCue(options, graph.zh)
        await open(page.getByRole('button', { name: '日本語', exact: true }))
        await expectGraphCue(options, graph.ja)
        await options.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`graph-cue-${item.id}.png`) })
      }
      const correct = options.getByRole('button', { name: textbookChoiceAccessibleName(item.id, item.answer), exact: true })
      if (itemIndex === 0 || isDataAnalysisGuidedItem(unit, item.id) || graph) {
        const choices = options.getByRole('button')
        await expect(correct).toBeVisible()
        const firstIsCorrect = await choices.first().and(correct).count() === 1
        const wrong = choices.nth(firstIsCorrect ? 1 : 0)
        const value = await wrong.getAttribute('aria-label')
        await open(wrong)
        await open(question(item.id))
        await expect(hint).toBeVisible()
        if (graph) {
          await expect(hint).toContainText(item.wrongChoiceHints?.[value ?? ''] ?? item.hints[0])
          await expectGraphCue(options, graph.ja)
          await expect(figure!).toBeVisible()
          if (result) await expect(result).toHaveCount(0)
        }
      }
      await open(correct)
      await expect(unitAnswer(item.id)).toBeVisible()
      await expect(page.locator('.katex-error')).toHaveCount(0)
      if (item.id === 'da08-redesign-two-toss-product') {
        await expect(formula('da08-redesign-two-toss-operation').locator('[data-axis-row]:visible')).toHaveCount(2)
      }
      if (graph) {
        if (result) {
          await expect(figure!).toBeVisible()
          await expect(result).toBeVisible()
        }
        await page.reload()
        await expect(unitAnswer(item.id)).toBeVisible()
        if (result) await expect(result).toBeVisible()
      }
      if (isDataAnalysisGuidedItem(unit, item.id)) guidedAnswers += 1
      else answers += 1

      if (itemIndex === 0 && !graph) {
        await page.reload()
        await expect(unitAnswer(item.id)).toBeVisible()
      }
      if (index === 2 && itemIndex === 0) {
        await page.goto(setup)
        await expect(main).toHaveAttribute('href', `#/learning/textbook/${unit.unitId}`)
        await open(main)
        await expect(unitAnswer(item.id)).toBeVisible()
      }
    }
    await reduced()
    const complete = page.getByTestId('textbook-unit-complete')
    await expect(complete).toBeVisible()
    if (unit.unitId === mathDataAnalysisDa12Unit.unitId) {
      await expect(page.getByTestId('da01-guided-progress')).toContainText('5/5')
    }
    if (index === 3) await expect(complete).toContainText('同じ人やものから得た二つの値を組にして見ます。')
    if (index === 6) await expect(complete).toContainText('観測した結果をどのように判断するか考えます。')
    if (index === 10) await expect(complete).toContainText('学習設定の「探究」')
    if (index < 10) {
      await open(complete.getByTestId('textbook-next-unit'))
    } else {
      await expect(complete.getByTestId('textbook-next-unit')).toHaveCount(0)
      await open(complete.getByTestId('textbook-return-to-setup'))
      await expect(main).toContainText('100%')
      await expect(main).toHaveAttribute('href', '#/learning/textbook/math-data-analysis-da01')
      if (index === 10) {
        await expect(inquiry('spread')).toContainText('0%')
        await expect(inquiry('city')).toContainText('0%')
        await open(inquiry('spread'))
      } else if (index === 11) {
        await expect(inquiry('spread')).toContainText('100%')
        await expect(inquiry('city')).toContainText('0%')
        await open(inquiry('city'))
      }
    }
  }

  expect(answers).toBe(90)
  expect(guidedAnswers).toBe(116)
  expect(pageErrors).toEqual([])
  await expect(main.getByTestId('data-analysis-guided-progress')).toContainText('50/50')
  await expect(relationships.getByTestId('data-analysis-guided-progress')).toContainText('15/15')
  await expect(judgment.getByTestId('data-analysis-guided-progress')).toContainText('43/43')
  await expect(relationships).toHaveAttribute('href', '#/learning/textbook/math-data-analysis-da05')
  await expect(judgment).toHaveAttribute('href', '#/learning/textbook/math-data-analysis-da08')
  await expect(inquiry('spread')).toContainText('100%')
  await expect(inquiry('city')).toContainText('100%')
  await capture(main, 'chapter-complete.png')
  await page.goto(lesson('math-data-analysis-da03'))
  page.once('dialog', dialog => dialog.accept())
  await open(page.getByRole('button', { name: 'この単元を最初から' }))
  await expect(question(mathDataAnalysisDa03Unit.sections[0].items[0].id)).toBeVisible()
  await page.goto(setup)
  await expect(main).toHaveAttribute('href', '#/learning/textbook/math-data-analysis-da03')
  await expect(main).not.toContainText('100%')
  await expect(inquiry('spread')).toContainText('100%')
  await expect(inquiry('city')).toContainText('100%')
  await page.goto(lesson('math-data-analysis-da11'))
  await expect(unitAnswer('da11-04')).toBeVisible()
})

const completedRevisionCases = [
  { unit: mathDataAnalysisDa09Unit, resultId: 'da09-01-factored', followupFigure: 'variance-check' },
  {
    unit: mathDataAnalysisDa11Unit, resultId: 'da11-02-deviations',
    followupGuide: { id: 'da11-r021-changed-factor', answer: '縦の標準偏差だけ', resultId: 'da11-02-r-after', figure: 'scatter-after-answer' },
  },
  { unit: mathDataAnalysisDa03Unit, figure: 'full-box', resultId: 'da03-06-fences', followupFigure: 'outlier-fences' },
  { unit: mathDataAnalysisDa10Unit, figure: 'census-population', resultId: 'da10-03-hokkaido', followupFigure: 'population-loss' },
  {
    unit: mathDataAnalysisDa12Unit, figure: 'points-and-center', resultId: 'da12-01-average',
    followupFigure: 'distance-from-three',
    followupGuide: { id: 'da12-r012-six-squared', answer: '36', resultId: 'da12-03-compare', figure: 'mean-comparison' },
  },
]

for (const { unit, figure, resultId, followupFigure, followupGuide } of completedRevisionCases) {
  test(`chapter five resumes the new stage from completed v1 history in ${unit.unitId}`, async ({ page }) => {
    test.skip(!reviewBuild, 'Uses the chapter review build')
    const section = unit.sections[0]
    const original = section.items.filter(item => !isDataAnalysisGuidedItem(unit, item.id))
    const guided = section.items.find(item => isDataAnalysisGuidedItem(unit, item.id) && !item.id.includes('-r042-') && !item.id.includes('-r053-'))!
    const guidedIndex = section.items.indexOf(guided)
    const comparisonBefore = section.items.slice(0, guidedIndex).filter(item => item.id.includes('-r042-') || item.id.includes('-r053-'))
    const comparisonAfter = section.items.slice(guidedIndex + 1).filter(item => item.id.includes('-r042-'))
    const priorUnit = { ...unit, revision: 1, sections: [{ ...section, items: original }] }
    const saved = original.reduce<TextbookUnitProgress | undefined>((progress, item, index) =>
      answerTextbookItem(progress, priorUnit, item, item.answer, index + 1), undefined)
    await page.addInitScript(({ unitId, saved }) => {
      if (sessionStorage.getItem('r005-progress-seeded')) return
      sessionStorage.setItem('r005-progress-seeded', 'yes')
      localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [unitId]: saved } }, version: 1 }))
    }, { unitId: unit.unitId, saved })
    await page.goto(lesson(unit.unitId))
    for (const comparison of comparisonBefore) await completeResumedChoice(page, comparison)
    const choice = page.getByTestId(`textbook-item-${guided.id}`)
    const originFigure = figure ? page.getByTestId('textbook-figure-' + figure) : undefined
    const completed = page.getByTestId('textbook-unit-complete')
    const result = page.getByTestId('textbook-formula-' + resultId)
    await expect(choice).toBeFocused()
    if (originFigure) await expect(originFigure).toBeVisible()
    await expect(completed).toHaveCount(0)
    await expect(result).toHaveCount(0)
    const panel = page.getByTestId(`inline-choice-panel-${guided.id}`)
    const wrong = guided.choices!.find(value => value !== guided.answer)!
    await choice.click()
    await panel.getByRole('button', { name: wrong, exact: true }).click()
    await page.reload()
    await expect(choice).toBeFocused()
    if (originFigure) await expect(originFigure).toBeVisible()
    await expect(result).toHaveCount(0)
    await choice.click()
    await expect(page.getByTestId(`textbook-hint-${guided.id}`)).toBeVisible()
    await panel.getByRole('button', { name: guided.answer, exact: true }).click()
    await expect(result).toBeVisible()
    if (followupGuide) {
      const nextChoice = page.getByTestId('textbook-item-' + followupGuide.id)
      const nextResult = page.getByTestId('textbook-formula-' + followupGuide.resultId)
      const nextFigure = page.getByTestId('textbook-figure-' + followupGuide.figure)
      if (originFigure) await expect(originFigure).toHaveCount(0)
      await expect(completed).toHaveCount(0)
      await expect(nextResult).toHaveCount(0)
      await expect(nextFigure).toHaveCount(0)
      await page.reload()
      await expect(nextChoice).toBeFocused()
      await nextChoice.click()
      await page.getByTestId('inline-choice-panel-' + followupGuide.id).getByRole('button', { name: followupGuide.answer, exact: true }).click()
      if (unit === mathDataAnalysisDa12Unit) {
        const sum = section.items.find(item => item.id === squaredSumGuide)!
        await expect(nextResult).toHaveCount(0)
        await expect(nextFigure).toHaveCount(0)
        await page.reload()
        const choice = page.getByTestId('textbook-item-' + sum.id)
        await expect(choice).toBeFocused()
        await choice.click()
        await page.getByTestId('inline-choice-panel-' + sum.id).getByRole('button', { name: sum.answer, exact: true }).click()
      }
      await expect(nextResult).toBeVisible()
      await expect(nextFigure).toBeVisible()
    }
    if (unit === mathDataAnalysisDa10Unit) {
      await expect(page.getByTestId('textbook-figure-population-loss')).toHaveCount(0)
      await page.reload()
      await completeResumedChoice(page, section.items.find(item => item.id === akitaLossGuide)!)
      await expect(page.getByTestId('textbook-figure-population-loss')).toBeVisible()
    }
    if (comparisonAfter.length > 0) await page.reload()
    for (const comparison of comparisonAfter) await completeResumedChoice(page, comparison)
    await expect(completed).toBeVisible()
    if (followupFigure) await expect(page.getByTestId('textbook-figure-' + followupFigure)).toBeVisible()
    await page.reload()
    await expect(page.getByTestId(`resolved-${guided.id}`)).toBeVisible()
    if (followupFigure) await expect(page.getByTestId('textbook-figure-' + followupFigure)).toBeVisible()
  })
}

const migratedLayerCases = [
  {
    unit: mathDataAnalysisDa01Unit, revision: 3, target: 'da01-r062-count-boundary',
    figure: 'class-a-observations', hidden: ['class-a-selected-observations', 'da01-table-a-frequency'],
  },
  {
    unit: mathDataAnalysisDa01Unit, revision: 3, target: 'da01-r062-cumulative-start',
    figure: 'table-a-cumulative', hidden: ['da01-cumulative-count', 'da01-cumulative-result'],
  },
  {
    unit: mathDataAnalysisDa02Unit, revision: 7, target: 'da02-r062-mean-increase',
    figure: 'extreme-comparison', hidden: ['extreme-paired-median', 'extreme-paired-result'],
  },
  {
    unit: mathDataAnalysisDa02Unit, revision: 7, target: 'da02-r062-first-subtotal',
    figure: 'class-mean-subtotals', hidden: ['first-subtotal-layer', 'other-subtotals-layer'], subsequent: 'da02-r062-first-meaning',
  },
  {
    unit: mathDataAnalysisDa03Unit, revision: 4, target: 'da03-r062-fence-direction',
    figure: 'outlier-fences', hidden: ['outlier-fences-reveal-layer', 'outlier-point-layer'],
  },
] as const

for (const testCase of migratedLayerCases) {
  const { unit, revision, target, figure, hidden } = testCase
  test('chapter five gates old answer layers at ' + target, async ({ page }) => {
    test.skip(!reviewBuild, 'Uses the chapter review build')
    const section = unit.sections[0]
    const active = section.items.find(item => item.id === target)!
    const oldItems = section.items.filter(item => !item.id.includes('-r062-'))
    const oldUnit = { ...unit, revision, sections: [{ ...section, items: oldItems }] }
    const saved = oldItems.reduce<TextbookUnitProgress | undefined>((progress, item, index) =>
      answerTextbookItem(progress, oldUnit, item, item.answer, index + 1), undefined)
    await page.addInitScript(({ unitId, saved }) => {
      if (sessionStorage.getItem('chapter-reasoning-legacy-seeded')) return
      sessionStorage.setItem('chapter-reasoning-legacy-seeded', 'yes')
      localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [unitId]: saved } }, version: 1 }))
    }, { unitId: unit.unitId, saved })
    await page.goto(lesson(unit.unitId))
    for (const predecessor of section.items.slice(0, section.items.indexOf(active)).filter(item => item.id.includes('-r062-'))) {
      await completeResumedChoice(page, predecessor)
    }

    const drawing = page.getByTestId('textbook-figure-' + figure)
    const layer = (id: string) => page.getByTestId('textbook-figure-layer-' + id)
    const slot = page.getByTestId('textbook-item-' + target)
    const control = slot.and(page.getByRole('button')).or(slot.getByRole('button'))
    const panel = page.getByTestId('inline-choice-panel-' + target)
    const expectHidden = async () => {
      await expect(drawing).toBeVisible()
      await expect(control).toBeVisible()
      for (const id of hidden) await expect(layer(id)).toHaveCount(0)
    }
    await expectHidden()
    const wrong = getTextbookChoices(unit, active).find(value => value !== active.answer)!
    await control.click()
    await panel.getByRole('button', { name: textbookChoiceAccessibleName(target, wrong), exact: true }).click()
    await expectHidden()
    await page.reload()
    await expectHidden()
    await completeResumedChoice(page, active)
    if ('subsequent' in testCase) {
      await expect(layer('first-subtotal-layer')).toBeVisible()
      await expect(layer('other-subtotals-layer')).toHaveCount(0)
      await completeResumedChoice(page, section.items.find(item => item.id === testCase.subsequent)!)
    }
    for (const id of hidden) await expect(layer(id)).toBeVisible()
    await page.reload()
    for (const id of hidden) await expect(layer(id)).toBeVisible()
  })
}

const comparisonRevisionCases = [
  { unit: mathDataAnalysisDa03Unit, original: 'da03-09', figure: 'compare-boxes' },
  { unit: mathDataAnalysisDa04Unit, original: 'da04-07', figure: 'scaled-number-line' },
  { unit: mathDataAnalysisDa09Unit, original: 'da09-03', figure: 'linear-transform' },
]

for (const { unit, original, figure } of comparisonRevisionCases) {
  test(`chapter five resumes revision 2 at the new comparison judgments in ${unit.unitId}`, async ({ page }) => {
    test.skip(!reviewBuild, 'Uses the chapter review build')
    if (unit === mathDataAnalysisDa04Unit) test.setTimeout(120_000)
    const section = unit.sections[0]
    const added = section.items.filter(item => item.id.includes('-r042-') || item.id.includes('-r053-')
      || (unit === mathDataAnalysisDa04Unit && item.id.includes('-r062-')))
    const previous = section.items.filter(item => !added.includes(item))
    const priorUnit = { ...unit, revision: 2, sections: [{ ...section, items: previous }] }
    const saved = previous.reduce<TextbookUnitProgress | undefined>((progress, item, index) =>
      answerTextbookItem(progress, priorUnit, item, item.answer, index + 1), undefined)
    await page.addInitScript(({ unitId, saved }) => {
      if (sessionStorage.getItem('r042-progress-seeded')) return
      sessionStorage.setItem('r042-progress-seeded', 'true')
      localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [unitId]: saved } }, version: 1 }))
    }, { unitId: unit.unitId, saved })
    await page.goto(lesson(unit.unitId))
    const savedAnswer = page.getByTestId('resolved-' + original)
    const result = page.getByTestId('textbook-figure-' + figure)
    const complete = page.getByTestId('textbook-unit-complete')
    const originalIndex = section.items.findIndex(item => item.id === original)
    for (const item of added) {
      if (section.items.indexOf(item) < originalIndex) {
        await expect(savedAnswer).toHaveCount(0)
        await expect(result).toHaveCount(0)
      }
      await expect(complete).toHaveCount(0)
      await completeResumedChoice(page, item)
    }
    await expect(savedAnswer).toBeVisible()
    await expect(result).toBeVisible()
    await expect(complete).toBeVisible()
  })
}

for (const revision of [1, 2, 3, 4, 5, 6]) {
  test('DA02 resumes completed revision ' + revision + ' at the added mean judgments', async ({ page }) => {
    test.skip(!reviewBuild, 'Uses the chapter review build')
    const unit = mathDataAnalysisDa02Unit
    const section = unit.sections[0]
    const missing = section.items.filter(item => item.id === 'da02-r045-middle-values'
      || (revision <= 5 && item.id === 'da02-r044-new-mean')
      || (revision <= 4 && item.id.startsWith('da02-r041-'))
      || (revision <= 3 && item.id === 'da02-r037-subtotal-meaning')
      || (revision <= 2 && item.id === 'da02-r020-five-records')
      || (revision === 1 && item.id === 'da02-r005-first-frequency'))
    const oldItems = section.items.filter(item => !missing.includes(item))
    const old = { ...unit, revision, sections: [{ ...section, items: oldItems }] }
    const saved = oldItems.reduce<TextbookUnitProgress | undefined>(
      (progress, item, index) => answerTextbookItem(progress, old, item, item.answer, index + 1),
      undefined,
    )
    await page.addInitScript(({ unitId, saved }) => {
      if (sessionStorage.getItem('da02-r020-seeded')) return
      sessionStorage.setItem('da02-r020-seeded', 'true')
      localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [unitId]: saved } }, version: 1 }))
    }, { unitId: unit.unitId, saved })
    await page.goto(lesson(unit.unitId))
    const savedAnswer = page.getByTestId('resolved-da02-07')
    const comparisonFigure = page.getByTestId('textbook-figure-extreme-comparison')
    const complete = page.getByTestId('textbook-unit-complete')
    for (const guide of missing) {
      const slot = page.getByTestId('textbook-item-' + guide.id)
      const choice = slot.and(page.getByRole('button')).or(slot.getByRole('button'))
      const panel = page.getByTestId('inline-choice-panel-' + guide.id)
      await expect(complete).toHaveCount(0)
      await expect(savedAnswer).toHaveCount(0)
      if (guide.id === 'da02-r045-middle-values' && revision === 6) await expect(comparisonFigure).toHaveCount(0)
      await expect(choice).toBeFocused()
      await choice.click()
      if (guide.id === 'da02-r045-middle-values' && revision === 6) {
        await panel.getByRole('button', { name: '(3,3)', exact: true }).click()
        await page.reload()
        await expect(comparisonFigure).toHaveCount(0)
        await choice.click()
        await expect(page.getByTestId('textbook-hint-' + guide.id)).toContainText('3は位置です')
      }
      await panel.getByRole('button', { name: guide.answer, exact: true }).click()
      await page.reload()
      if (guide.id === 'da02-r045-middle-values' && revision === 6) {
        await expect(page.getByTestId('resolved-da02-05')).toBeVisible()
        await expect(comparisonFigure).toBeVisible()
      }
    }
    await expect(savedAnswer).toBeVisible()
    await expect(complete).toBeVisible()
  })
}

for (const oldWrong of [false, true]) {
  test(oldWrong ? 'chapter five resumes a partly answered DA04 v1 at the new sign and factor choices'
    : 'chapter five resumes the new stage from completed v1 history in math-data-analysis-da04', async ({ page }) => {
    test.skip(!reviewBuild, 'Uses the chapter review build')
    test.setTimeout(120_000)
    const unit = mathDataAnalysisDa04Unit
    const section = unit.sections[0]
    const original = section.items.filter(item => !isDataAnalysisGuidedItem(unit, item.id))
    const priorUnit = { ...unit, revision: 1, sections: [{ ...section, items: original }] }
    const target = original.find(item => item.id === 'da04-09')!
    const sign = section.items.find(item => item.id === 'da04-r006-shift-sign')!
    const factor = section.items.find(item => item.id === 'da04-r062-factor-deviation')!
    const wrong = target.choices!.find(value => value !== target.answer)!
    const previous = oldWrong ? original.slice(0, original.indexOf(target)) : original
    const solved = previous.reduce<TextbookUnitProgress | undefined>((progress, item, index) =>
      answerTextbookItem(progress, priorUnit, item, item.answer, index + 1), undefined)
    const saved = oldWrong ? answerTextbookItem(solved, priorUnit, target, wrong, previous.length + 1) : solved

    await page.addInitScript(({ unitId, saved }) => {
      if (sessionStorage.getItem('r006-progress-seeded')) return
      sessionStorage.setItem('r006-progress-seeded', 'yes')
      localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [unitId]: saved } }, version: 1 }))
    }, { unitId: unit.unitId, saved })
    await page.goto(lesson(unit.unitId))
    const beforeSign = section.items.slice(0, section.items.indexOf(sign)).filter(item => isDataAnalysisGuidedItem(unit, item.id))
    const answerStage = async (item: { id: string; answer: string }) => {
      const slot = page.getByTestId('textbook-item-' + item.id)
      await slot.and(page.getByRole('button')).or(slot.getByRole('button')).click()
      await page.getByTestId('inline-choice-panel-' + item.id).getByRole('button', {
        name: textbookChoiceAccessibleName(item.id, item.answer), exact: true,
      }).click()
      await expect(page.getByTestId('resolved-' + item.id)).toBeVisible()
    }
    for (const item of beforeSign) await answerStage(item)

    const affine = page.getByTestId('textbook-formula-da04-09-shift-sign')
    const equationNumber = affine.locator('[data-equation-number="4"]')
    const factorChoice = affine.getByTestId('textbook-item-' + factor.id)
    const originalChoice = page.getByTestId('textbook-item-' + target.id)
    const originalResult = page.getByTestId('resolved-' + target.id)
    await expect(page.getByTestId('resolved-da04-08')).toBeVisible()
    await expect(factorChoice).toHaveCount(0)
    await expect(equationNumber).toHaveCount(0)
    await expect(originalChoice.or(originalResult)).toHaveCount(0)

    await answerStage(sign)
    await page.reload()
    await expect(factorChoice).toBeVisible()
    await expect(equationNumber).toHaveCount(0)
    await expect(originalChoice.or(originalResult)).toHaveCount(0)
    await answerStage(factor)
    await page.reload()
    await expect(equationNumber).toHaveText('(4)')
    await expect(affine.getByTestId('resolved-' + factor.id).locator('math annotation')).toHaveText('a(x-m)')

    if (oldWrong) {
      await expect(originalChoice).toBeVisible()
      await originalChoice.click()
      await expect(page.getByTestId('textbook-hint-da04-09')).toContainText(target.wrongChoiceHints![wrong])
      await page.getByTestId('inline-choice-panel-da04-09').getByRole('button', { name: target.answer, exact: true }).click()
    }
    await expect(originalResult).toBeVisible()
    const next = section.items.find(item => item.id === 'da04-r062-variance-factor')!
    await expect(page.getByTestId('textbook-item-' + next.id)).toBeVisible()
    if (!oldWrong) {
      const tail = section.items.slice(section.items.indexOf(target) + 1).filter(item => isDataAnalysisGuidedItem(unit, item.id))
      for (const item of tail) await answerStage(item)
      await page.reload()
      await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    }
  })
}

for (const { revision, partial } of [
  { revision: 1, partial: false },
  { revision: 2, partial: false },
  { revision: 3, partial: false },
  { revision: 4, partial: false },
  { revision: 5, partial: false },
  { revision: 5, partial: true },
]) {
  test('DA06 resumes revision ' + revision + (partial ? ' with an original wrong attempt' : ' with its original decisions solved'), async ({ page }) => {
    test.skip(!reviewBuild, 'Uses the chapter review build')
    const unit = mathDataAnalysisDa06Unit
    const section = unit.sections[0]
    const firstNewId = 'da06-r039-a-x-mean'
    const guideIntroducedAt: Record<string, number> = {
      'da06-r007-denominator': 2,
      'da06-r025-pair-count': 3,
      'da06-r027-positive-mean': 4,
      'da06-r027-negative-mean-sign': 4,
      'da06-r027-negative-sd-factor': 4,
      'da06-r038-square-mean-comparison': 5,
    }
    const retiredItems = [
      { id: 'da06-r025-a-x-coordinate', answer: '1', choices: ['1', '2'] },
      { id: 'da06-r025-a-x-deviation', answer: '−1', choices: ['−1', '1', '0'] },
      { id: 'da06-r025-b-y-coordinate', answer: '3', choices: ['3', '2', '1'] },
    ].map(item => ({ ...section.items[0], ...item }))
    const oldItems = section.items.filter(item => !isDataAnalysisGuidedItem(unit, item.id)
      || (guideIntroducedAt[item.id] ?? 6) <= revision)
    if (revision >= 3) oldItems.push(...retiredItems)
    const oldUnit = { ...unit, revision, sections: [{ ...section, items: oldItems }] }
    const target = oldItems.find(item => item.id === 'da06-01')!
    const previous = partial ? retiredItems.slice(0, 2) : oldItems
    const prior = previous.reduce<TextbookUnitProgress | undefined>((progress, item, index) =>
      answerTextbookItem(progress, oldUnit, item, item.answer, index + 1), undefined)
    const saved = partial ? answerTextbookItem(prior, oldUnit, target, '−1', 5) : prior!
    await page.addInitScript(({ unitId, saved }) => {
      if (sessionStorage.getItem('da06-old-revision-seeded')) return
      sessionStorage.setItem('da06-old-revision-seeded', 'yes')
      localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [unitId]: saved } }, version: 1 }))
    }, { unitId: unit.unitId, saved })
    await page.goto(lesson(unit.unitId))

    const completed = page.getByTestId('textbook-unit-complete')
    const savedUpperBound = page.getByTestId('resolved-da06-09')
    await expect(completed).toHaveCount(0)
    await expect(page.getByTestId('resolved-da06-01')).toHaveCount(0)
    await expect(savedUpperBound).toHaveCount(0)
    const openChoice = (id: string) => {
      const slot = page.getByTestId('textbook-item-' + id)
      return slot.and(page.getByRole('button')).or(slot.getByRole('button'))
    }
    await expect(openChoice(firstNewId)).toBeFocused()
    const unanswered = section.items.filter(item => !saved.answers[item.id]?.resolved)
    for (const [index, step] of unanswered.entries()) {
      if (partial && index > 2) break
      const button = openChoice(step.id)
      await expect(button).toBeVisible()
      const panel = page.getByTestId('inline-choice-panel-' + step.id)
      await button.click()
      if (index === 0) {
        await expect(page.getByTestId('textbook-hint-' + step.id)).toHaveCount(0)
        const wrong = step.choices!.find(value => value !== step.answer)!
        await panel.getByRole('button', { name: wrong, exact: true }).click()
        await page.reload()
        await expect(button).toBeFocused()
        await button.click()
        await expect(page.getByTestId('textbook-hint-' + step.id)).toContainText(step.wrongChoiceHints![wrong])
      }
      if (partial && step.id === target.id) {
        await expect(page.getByTestId('textbook-hint-' + target.id)).toContainText(target.wrongChoiceHints!['−1'])
        break
      }
      if (step.id === 'da06-r038-square-mean-comparison') await expect(savedUpperBound).toHaveCount(0)
      await panel.getByRole('button', { name: step.answer, exact: true }).click()
    }
    if (!partial) {
      await expect(completed).toBeVisible()
      await expect(savedUpperBound).toBeVisible()
      await page.reload()
      await expect(completed).toBeVisible()
    }
    const progress = await page.evaluate(unitId => {
      const stored = JSON.parse(localStorage.getItem('kyotsu-step-store') ?? '{}')
      return stored.state.textbookProgress[unitId] as TextbookUnitProgress
    }, unit.unitId)
    expect(progress.unitRevision).toBe(6)
    expect(progress.answers[target.id]).toEqual(saved.answers[target.id])
    expect(progress.archivedRevisions?.[String(revision)]).toEqual(saved)
    for (const retired of retiredItems) expect(progress.answers[retired.id]).toBeUndefined()
  })
}
test('DA11 only reopens the previous mean from completed revision 2', async ({ page }) => {
  test.skip(!reviewBuild, 'Uses the chapter review build')
  const unit = mathDataAnalysisDa11Unit
  const section = unit.sections[0]
  const newGuide = section.items.find(item => item.id === 'da11-r028-previous-y-mean')!
  const oldItems = section.items.filter(item => item !== newGuide)
  const priorUnit = { ...unit, revision: 2, sections: [{ ...section, items: oldItems }] }
  const saved = oldItems.reduce<TextbookUnitProgress | undefined>((progress, item, index) =>
    answerTextbookItem(progress, priorUnit, item, item.answer, index + 1), undefined)
  await page.addInitScript(({ unitId, saved }) => {
    if (sessionStorage.getItem('da11-v2-seeded')) return
    sessionStorage.setItem('da11-v2-seeded', 'yes')
    localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [unitId]: saved } }, version: 1 }))
  }, { unitId: unit.unitId, saved })
  await page.goto(lesson(unit.unitId))
  const comparison = page.getByTestId('textbook-figure-scatter-before-answer')
  const result = page.getByTestId('textbook-figure-scatter-after-answer')
  const choice = page.getByTestId('textbook-item-' + newGuide.id)
  await expect(choice).toBeFocused()
  await expect(comparison).toBeVisible()
  await expect(result).toHaveCount(0)
  await choice.click()
  await page.getByTestId('inline-choice-panel-' + newGuide.id).getByRole('button', { name: newGuide.answer, exact: true }).click()
  await expect(page.getByTestId('resolved-da11-r021-changed-factor')).toBeVisible()
  await expect(comparison).toBeVisible()
  await expect(result).toBeVisible()
  await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
})

const laterGuidanceCases = [
  { unit: mathDataAnalysisDa12Unit, originalId: 'da12-03', guides: [squaredSumGuide], figure: 'mean-comparison' },
]

for (const revision of [1, 2, 3, 4, 5]) {
  for (const wasComplete of [false, true]) {
    test('DA08 resumes ' + (wasComplete ? 'completed' : 'partly answered') + ' v' + revision + ' at the new reasoning', async ({ page }) => {
      test.skip(!reviewBuild, 'Uses the chapter review build')
      test.setTimeout(180_000)
      const unit = mathDataAnalysisDa08Unit
      const section = unit.sections[0]
      const introducedAt: Record<string, number> = {
        'da08-r008-coin-exponent': 2,
        'da08-r035-test-decision': 3,
        'da08-r043-card-rate-difference-expression': 4,
        'da08-r047-allocation-count': 5,
      }
      const oldItems = section.items.filter(item => !item.id.startsWith('da08-r060-') && (introducedAt[item.id] ?? 1) <= revision)
        .map(item => item.id === 'da08-05' ? { ...item, answer: '1/32なので棄却する' } : item)
      const original = oldItems.find(item => item.id === 'da08-07')!
      if (revision === 3 || revision === 4) {
        const newAllocation = section.items.find(item => item.id === 'da08-r047-allocation-count')!
        oldItems.splice(oldItems.indexOf(original) + 1, 0, { ...newAllocation, id: da08RetiredTotal })
      }
      const oldUnit = { ...unit, revision, sections: [{ ...section, items: oldItems }] }
      const answered = wasComplete ? oldItems : oldItems.slice(0, oldItems.indexOf(original))
      const initial = answered.reduce<TextbookUnitProgress | undefined>((progress, item, index) =>
        answerTextbookItem(progress, oldUnit, item, item.answer, index + 1), undefined)
      const wrong = '2通り'
      const saved = wasComplete ? initial! : answerTextbookItem(initial, oldUnit, original, wrong, answered.length + 1)

      await page.addInitScript(({ id, saved }) => {
        if (sessionStorage.getItem('r060-da08-seeded')) return
        sessionStorage.setItem('r060-da08-seeded', 'yes')
        localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [id]: saved } }, version: 1 }))
      }, { id: unit.unitId, saved })
      await page.goto(lesson(unit.unitId))

      const first = section.items.find(item => item.id === 'da08-r060-four-tail')!
      const firstButton = page.getByTestId('textbook-item-' + first.id)
      const firstPanel = page.getByTestId('inline-choice-panel-' + first.id)
      const done = page.getByTestId('textbook-unit-complete')
      const completeCoin = page.getByTestId('textbook-figure-layer-all-heads')
      await expect(firstButton).toBeFocused()
      await expect(done.or(completeCoin).or(page.getByTestId('resolved-da08-05'))).toHaveCount(0)
      await firstButton.click()
      const incorrect = first.choices!.find(value => value !== first.answer)!
      await firstPanel.getByRole('button', { name: incorrect, exact: true }).click()
      await page.reload()
      await expect(firstButton).toBeFocused()
      await expect(done.or(completeCoin)).toHaveCount(0)
      await firstButton.click()
      await expect(page.getByTestId('textbook-hint-' + first.id)).toContainText(first.wrongChoiceHints![incorrect])
      await firstPanel.getByRole('button', { name: first.answer, exact: true }).click()

      for (const item of section.items.slice(section.items.indexOf(first) + 1)) {
        if (saved.answers[item.id]?.resolved && item.id !== 'da08-05') {
          await expect(page.getByTestId('resolved-' + item.id)).toBeVisible()
          continue
        }
        const slot = page.getByTestId('textbook-item-' + item.id)
        const choice = slot.and(page.getByRole('button')).or(slot.getByRole('button'))
        await choice.click()
        if (!wasComplete && item.id === original.id) {
          await expect(page.getByTestId('textbook-hint-' + item.id)).toContainText(item.wrongChoiceHints![wrong])
        }
        await page.getByTestId('inline-choice-panel-' + item.id).getByRole('button', {
          name: textbookChoiceAccessibleName(item.id, item.answer), exact: true,
        }).click()
      }
      await expect(done).toBeVisible()
      await expect(completeCoin).toBeVisible()
      await page.reload()
      await expect(done).toBeVisible()
      const current = await page.evaluate(unitId => {
        const { state } = JSON.parse(localStorage.getItem('kyotsu-step-store')!)
        return state.textbookProgress[unitId] as TextbookUnitProgress
      }, unit.unitId)
      expect(current.unitRevision).toBe(6)
      expect(current.archivedRevisions?.[String(revision)]).toEqual(saved)
      expect(current.answers[da08RetiredTotal]).toBeUndefined()
      expect(current.archivedRevisions?.[String(revision)]?.answers['da08-05'].value).toBe('1/32なので棄却する')
      expect(current.answers['da08-05'].value).toBe('棄却します')
      expect(current.answers[first.id].attemptCount).toBe(2)
      expect(current.answers[original.id].attemptCount).toBe(wasComplete ? 1 : 2)
    })
  }
}

for (const { unit, originalId, guides, figure } of laterGuidanceCases) {
  for (const completedV2 of [false, true]) {
    test(`${unit.unitId} preserves ${completedV2 ? 'completed' : 'partly answered'} v2 history around new guidance`, async ({ page }) => {
      test.skip(!reviewBuild, 'Uses the chapter review build')
      const section = unit.sections[0]
      const oldItems = section.items.filter(item => !guides.includes(item.id))
      const oldUnit = { ...unit, revision: 2, sections: [{ ...section, items: oldItems }] }
      const original = oldItems.find(item => item.id === originalId)!
      const preserved = completedV2 ? oldItems : oldItems.slice(0, oldItems.indexOf(original))
      const preliminary = preserved.reduce<TextbookUnitProgress | undefined>((progress, item, index) =>
        answerTextbookItem(progress, oldUnit, item, item.answer, index + 1), undefined)
      const wrongOriginal = original.choices!.find(value => value !== original.answer)!
      const saved = completedV2 ? preliminary! :
        answerTextbookItem(preliminary, oldUnit, original, wrongOriginal, preserved.length + 1)
      await page.addInitScript(({ unitId, saved }) => {
        if (sessionStorage.getItem('r035-v2-history-seeded')) return
        sessionStorage.setItem('r035-v2-history-seeded', 'yes')
        localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [unitId]: saved } }, version: 1 }))
      }, { unitId: unit.unitId, saved })
      await page.goto(lesson(unit.unitId))

      const resultFigure = page.getByTestId('textbook-figure-' + figure)
      const originalChoice = page.getByTestId('textbook-item-' + originalId)
      const completed = page.getByTestId('textbook-unit-complete')
      const answerOriginal = async () => {
        await originalChoice.click()
        await expect(page.getByTestId('textbook-hint-' + originalId)).toHaveText(
          'ヒント' + original.wrongChoiceHints![wrongOriginal],
        )
        await page.getByTestId('inline-choice-panel-' + originalId)
          .getByRole('button', { name: original.answer, exact: true }).click()
      }
      for (const id of guides) {
        const item = section.items.find(candidate => candidate.id === id)!
        const slot = page.getByTestId('textbook-item-' + id)
        const choice = slot.and(page.getByRole('button')).or(slot.getByRole('button'))
        const panel = page.getByTestId('inline-choice-panel-' + id)
        await expect(completed).toHaveCount(0)
        await expect(resultFigure).toHaveCount(0)
        await page.reload()
        await expect(choice).toBeFocused()
        await choice.click()
        const wrong = item.choices!.find(value => value !== item.answer)!
        await panel.getByRole('button', { name: wrong, exact: true }).click()
        await page.reload()
        await expect(choice).toBeFocused()
        await expect(resultFigure).toHaveCount(0)
        await choice.click()
        await expect(page.getByTestId('textbook-hint-' + id)).toContainText(item.wrongChoiceHints![wrong])
        await panel.getByRole('button', { name: textbookChoiceAccessibleName(item.id, item.answer), exact: true }).click()
      }
      if (!completedV2 && unit === mathDataAnalysisDa12Unit) {
        await expect(resultFigure).toHaveCount(0)
        await answerOriginal()
        const finalItem = section.items.find(item => item.id === 'da12-04')!
        await page.getByTestId('textbook-item-' + finalItem.id).click()
        await page.getByTestId('inline-choice-panel-' + finalItem.id)
          .getByRole('button', { name: finalItem.answer, exact: true }).click()
      }
      await expect(resultFigure).toBeVisible()
      await expect(completed).toBeVisible()
      await page.reload()
      for (const id of guides) await expect(page.getByTestId('resolved-' + id)).toBeVisible()
      const current = await page.evaluate(unitId => {
        const { state } = JSON.parse(localStorage.getItem('kyotsu-step-store')!)
        return state.textbookProgress[unitId] as TextbookUnitProgress
      }, unit.unitId)
      expect(current.unitRevision).toBe(unit.revision)
      expect(current.archivedRevisions?.['2']).toEqual(saved)
      expect(current.previousRevisionCompletedAt).toBe(saved.completedAt)
      for (const item of preserved) expect(current.answers[item.id]).toEqual(saved.answers[item.id])
      if (!completedV2) {
        expect(current.answers[originalId]).toMatchObject({
          firstValue: saved.answers[originalId].firstValue,
          firstAnsweredAt: saved.answers[originalId].firstAnsweredAt,
          attemptCount: saved.answers[originalId].attemptCount + 1,
          resolved: true,
        })
      }
    })
  }
}

for (const { unit, targetId, resultFigure, guides } of [
  {
    unit: mathDataAnalysisDa03Unit, targetId: 'da03-02', resultFigure: 'central-pair',
    guides: ['da03-r053-lower-middle-pair', 'da03-r053-upper-middle-pair'],
  },
  {
    unit: mathDataAnalysisDa10Unit, targetId: 'da10-03', resultFigure: 'population-loss',
    guides: [akitaLossGuide],
  },
]) {
  for (const solved of [false, true]) {
    test(unit.unitId + ' resumes prior history at the new judgment (' + (solved ? 'completed' : 'unfinished') + ')', async ({ page }) => {
      test.skip(!reviewBuild, 'Uses the chapter review build')
      const section = unit.sections[0]
      const previousItems = section.items.filter(item => !guides.includes(item.id))
      const previousUnit = { ...unit, revision: unit.revision - 1, sections: [{ ...section, items: previousItems }] }
      const original = previousItems.find(item => item.id === targetId)!
      const wrong = original.choices!.find(choice => choice !== original.answer)!
      const prefix = solved ? previousItems : previousItems.slice(0, previousItems.indexOf(original))
      const prior = prefix.reduce<TextbookUnitProgress | undefined>((saved, item, index) =>
        answerTextbookItem(saved, previousUnit, item, item.answer, index + 1), undefined)
      const saved = solved ? prior! : answerTextbookItem(prior, previousUnit, original, wrong, prefix.length + 1)
      await page.addInitScript(({ unitId, saved }) => {
        if (sessionStorage.getItem('r053-old-revision-seeded')) return
        sessionStorage.setItem('r053-old-revision-seeded', 'yes')
        localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [unitId]: saved } }, version: 1 }))
      }, { unitId: unit.unitId, saved })
      await page.goto(lesson(unit.unitId))
      const choice = page.getByTestId('textbook-item-' + targetId)
      const resolved = page.getByTestId('resolved-' + targetId)
      const figure = page.getByTestId('textbook-figure-' + resultFigure)
      await expect(choice.or(resolved).or(figure)).toHaveCount(0)
      await completeResumedChoice(page, section.items.find(item => item.id === guides[0])!)
      if (!solved) {
        await choice.click()
        await expect(page.getByTestId('textbook-hint-' + original.id)).toContainText(original.wrongChoiceHints![wrong])
        await expect(figure).toHaveCount(0)
        await page.getByTestId('inline-choice-panel-' + original.id)
          .getByRole('button', { name: original.answer, exact: true }).click()
      }
      await expect(resolved).toBeVisible()
      await expect(figure).toBeVisible()
      if (solved) {
        for (const id of guides.slice(1)) await completeResumedChoice(page, section.items.find(item => item.id === id)!)
        await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
      }
      const restored = await page.evaluate(unitId => {
        const { state } = JSON.parse(localStorage.getItem('kyotsu-step-store')!)
        return state.textbookProgress[unitId] as TextbookUnitProgress
      }, unit.unitId)
      expect(restored.archivedRevisions?.[String(previousUnit.revision)]).toEqual(saved)
      expect(restored.answers[targetId].firstValue).toBe(saved.answers[targetId].firstValue)
      expect(restored.answers[targetId].attemptCount).toBe(saved.answers[targetId].attemptCount + (solved ? 0 : 1))
    })
  }
}

const partialHistoryCases = [
  {
    unit: mathDataAnalysisDa10Unit, label: 'DA10', targetId: 'da10-03',
    guidedId: 'da10-r011-hokkaido-2020', guidedAnswer: '5,224,614', wrong: '秋田県',
    resultId: 'da10-03-hokkaido', resultFigureId: 'population-loss', nextId: 'da10-04',
    sourceId: 'census-population',
  },
  {
    unit: mathDataAnalysisDa12Unit, label: 'DA12 first distance', targetId: 'da12-01',
    guidedId: 'da12-r012-distance-from-one', guidedAnswer: '2', wrong: '0',
    resultId: 'da12-01-average', resultFigureId: 'distance-from-three', nextId: 'da12-02',
    sourceId: 'points-and-center',
  },
  {
    unit: mathDataAnalysisDa12Unit, label: 'DA12 squared distance', targetId: 'da12-03',
    guidedId: 'da12-r012-six-squared', guidedAnswer: '36', wrong: '二つとも同じ',
    resultId: 'da12-03-compare', resultFigureId: 'mean-comparison', nextId: 'da12-04',
    prerequisite: { id: 'da12-r012-distance-from-one', answer: '2' },
  },
]

for (const { unit, label, targetId, guidedId, guidedAnswer, wrong, resultId, resultFigureId, nextId, sourceId, prerequisite } of partialHistoryCases) {
  for (const answeredCorrectly of [false, true]) {
    test(`${label} restores a partly answered v1 with the original question ${answeredCorrectly ? 'solved' : 'wrong'}`, async ({ page }) => {
      test.skip(!reviewBuild, 'Uses the chapter review build')
      const section = unit.sections[0]
      const original = section.items.filter(item => !isDataAnalysisGuidedItem(unit, item.id))
      const priorUnit = { ...unit, revision: 1, sections: [{ ...section, items: original }] }
      const target = original.find(item => item.id === targetId)!
      const earlier = original.slice(0, original.indexOf(target))
      const earlierProgress = earlier.reduce<TextbookUnitProgress | undefined>((progress, item, index) =>
        answerTextbookItem(progress, priorUnit, item, item.answer, index + 1), undefined)
      const saved = answerTextbookItem(earlierProgress, priorUnit, target, answeredCorrectly ? target.answer : wrong, earlier.length + 1)

      await page.addInitScript(({ unitId, saved }) => {
        if (sessionStorage.getItem('guided-progress-seeded')) return
        sessionStorage.setItem('guided-progress-seeded', 'yes')
        localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [unitId]: saved } }, version: 1 }))
      }, { unitId: unit.unitId, saved })
      await page.goto(lesson(unit.unitId))
      if (prerequisite) {
        await page.getByTestId('textbook-item-' + prerequisite.id).click()
        await page.getByTestId('inline-choice-panel-' + prerequisite.id).getByRole('button', { name: prerequisite.answer, exact: true }).click()
        const savedPrerequisite = page.getByTestId('resolved-' + prerequisite.id)
        await expect(savedPrerequisite).toBeVisible()
        await page.reload()
        await expect(savedPrerequisite).toBeVisible()
      }
      const guided = page.getByTestId('textbook-item-' + guidedId)
      const originalChoice = page.getByTestId('textbook-item-' + targetId)
      const result = page.getByTestId('textbook-formula-' + resultId)
      const resultFigure = page.getByTestId('textbook-figure-' + resultFigureId)
      if (sourceId) await expect(page.getByTestId('textbook-figure-' + sourceId)).toBeVisible()
      await expect(resultFigure).toHaveCount(0)
      if (prerequisite) await expect(guided).toBeVisible()
      else await expect(guided).toBeFocused()
      await expect(originalChoice).toHaveCount(0)
      await expect(page.getByTestId('resolved-' + targetId)).toHaveCount(0)
      await expect(result).toHaveCount(0)
      await guided.click()
      await page.getByTestId('inline-choice-panel-' + guidedId).getByRole('button', { name: guidedAnswer, exact: true }).click()
      await page.reload()
      const storedAnswer = await page.evaluate(({ unitId, itemId }) => {
        const { state } = JSON.parse(localStorage.getItem('kyotsu-step-store')!)
        return state.textbookProgress[unitId].answers[itemId]
      }, { unitId: unit.unitId, itemId: target.id })
      expect(storedAnswer).toEqual(saved.answers[target.id])
      if (guidedId === 'da12-r012-six-squared') {
        const step = section.items.find(item => item.id === squaredSumGuide)!
        const choice = page.getByTestId('textbook-item-' + step.id)
        await expect(choice).toBeFocused()
        await expect(originalChoice.or(page.getByTestId('resolved-' + targetId))).toHaveCount(0)
        await expect(result.or(resultFigure)).toHaveCount(0)
        await choice.click()
        await page.getByTestId('inline-choice-panel-' + step.id).getByRole('button', { name: step.answer, exact: true }).click()
      }
      if (unit === mathDataAnalysisDa10Unit) {
        await expect(originalChoice.or(page.getByTestId('resolved-' + targetId))).toHaveCount(0)
        await expect(resultFigure).toHaveCount(0)
        await completeResumedChoice(page, section.items.find(item => item.id === akitaLossGuide)!)
      }
      if (answeredCorrectly) {
        await expect(originalChoice).toHaveCount(0)
        await expect(page.getByTestId('resolved-' + targetId)).toBeVisible()
      } else {
        await originalChoice.click()
        await expect(page.getByTestId('textbook-hint-' + targetId)).toContainText(target.wrongChoiceHints![wrong])
        if (unit !== mathDataAnalysisDa10Unit) await expect(result).toHaveCount(0)
        await expect(resultFigure).toHaveCount(0)
        await page.getByTestId('inline-choice-panel-' + targetId).getByRole('button', { name: target.answer, exact: true }).click()
      }
      await expect(result).toBeVisible()
      await expect(resultFigure).toBeVisible()
      if (sourceId === 'points-and-center') {
        await expect(page.getByTestId('textbook-figure-' + sourceId)).toHaveCount(0)
        await expect(page.getByTestId('resolved-' + targetId).locator('math mfrac')).toBeAttached()
      }
      await expect(page.getByTestId('textbook-item-' + nextId)).toBeVisible()
    })
  }
}

const initiallyVisibleFigures = [
  { unit: mathDataAnalysisDa03Unit, item: 'da03-01' },
  { unit: mathDataAnalysisDa04Unit, item: 'da04-01' },
  { unit: mathDataAnalysisDa05Unit, item: 'da05-01' },
  { unit: mathDataAnalysisDa06Unit, item: 'da06-r039-a-x-mean' },
  { unit: mathDataAnalysisDa07Unit, item: 'da07-01' },
  { unit: mathDataAnalysisDa11Unit, item: 'da11-01' },
  { unit: mathDataAnalysisDa12Unit, item: 'da12-r012-distance-from-one' },
]

test('keeps figures and initial choices in place while chapter images are loading', async ({ page, isMobile }) => {
  test.skip(!reviewBuild, 'This test uses the chapter review build')

  for (const { unit, item } of initiallyVisibleFigures) {
    const assetUnit = unit.unitId.slice(-4)
    const pattern = '**/assets/math/textbook/data-analysis/' + assetUnit + '/*.svg'
    let releaseImages!: () => void
    const imageLoad = new Promise<void>(resolve => { releaseImages = resolve })
    await page.route(pattern, async route => {
      await imageLoad
      await route.continue()
    })

    try {
      await page.goto(lesson(unit.unitId), { waitUntil: 'domcontentloaded' })
      const choice = page.getByTestId('textbook-item-' + item)
      const figures = page.locator('article figure[data-testid^="textbook-figure-"]')
      await choice.scrollIntoViewIfNeeded()
      await expect(figures.first()).toBeAttached()
      await page.evaluate(() => document.fonts.ready)
      const positionBefore = (await choice.boundingBox())!
      const figurePositions = await figures.evaluateAll(elements =>
        elements.map(element => element.getBoundingClientRect().height),
      )
      expect(figurePositions.every(height => height > 26)).toBe(true)

      releaseImages()
      await figures.locator('img').evaluateAll(images =>
        Promise.all(images.map(image => (image as HTMLImageElement).decode())),
      )
      const positionAfter = (await choice.boundingBox())!
      const loadedFigurePositions = await figures.evaluateAll(elements =>
        elements.map(element => element.getBoundingClientRect().height),
      )
      expect(Math.abs(positionAfter.y - positionBefore.y), item).toBeLessThanOrEqual(1)
      expect(loadedFigurePositions).toHaveLength(figurePositions.length)
      for (const [index, height] of loadedFigurePositions.entries()) {
        expect(Math.abs(height - figurePositions[index]), item).toBeLessThanOrEqual(1)
      }

      if (unit === mathDataAnalysisDa12Unit) {
        const x = positionBefore.x + positionBefore.width / 2
        const y = positionBefore.y + positionBefore.height / 2
        if (isMobile) await page.touchscreen.tap(x, y)
        else await page.mouse.click(x, y)
        const answer = page.getByTestId('inline-choice-panel-' + item).getByRole('button', { name: '2', exact: true })
        await answer.click()
        await expect(page.getByTestId('resolved-' + item)).toBeVisible()
        await expect(page.getByTestId('textbook-item-da12-01')).toBeVisible()
      }
    } finally {
      releaseImages()
      await page.unroute(pattern)
    }
  }
})

const continuousWorkedExamples = [
  { unit: mathDataAnalysisDa02Unit, frame: 'da02-example-class-mean', items: ['da02-r005-first-frequency', 'da02-r037-subtotal-meaning', 'da02-07'], next: 'da02-08' },
  { unit: mathDataAnalysisDa03Unit, frame: 'da03-example-outlier-fences', items: ['da03-r005-fence-distance', 'da03-06'], next: 'da03-07', resultFigure: 'outlier-fences' },
  { unit: mathDataAnalysisDa04Unit, frame: 'da04-example-affine-deviation', items: ['da04-r006-shift-sign', 'da04-09'], next: 'da04-10', resultFormula: 'transformed-spread' },
  {
    unit: mathDataAnalysisDa08Unit, frame: 'da08-example-four-tosses',
    items: ['da08-01', 'da08-02', 'da08-r060-four-tail', 'da08-r008-coin-exponent', 'da08-03', 'da08-r060-four-threshold', 'da08-04'],
    next: 'da08-r060-five-probability', resultFormula: 'da08-04-threshold',
  },
  { unit: mathDataAnalysisDa10Unit, frame: 'da10-example-population-loss', items: ['da10-r011-hokkaido-2020', akitaLossGuide, 'da10-03'], next: 'da10-04', resultFigure: 'population-loss' },
  { unit: mathDataAnalysisDa12Unit, frame: 'da12-example-mean-distance', items: ['da12-r012-distance-from-one', 'da12-01'], next: 'da12-02', resultFigure: 'distance-from-three' },
  { unit: mathDataAnalysisDa12Unit, frame: 'da12-example-squared-distance', items: ['da12-r012-six-squared', squaredSumGuide, 'da12-03'], next: 'da12-04', resultFigure: 'mean-comparison' },
]

for (const example of continuousWorkedExamples) {
  test('keeps the worked example inside its frame: ' + example.frame, async ({ page }) => {
    test.skip(!reviewBuild, 'This test uses the chapter review build')
    test.setTimeout(180_000)

    const expectNoHorizontalOverrun = async (frame: Locator) => {
      await page.evaluate(() => document.fonts.ready)
      const widths = await frame.locator('.reading-formula-line, .reading-inline-choice-panel').evaluateAll(elements =>
        elements.map(element => {
          const bounds = element.getBoundingClientRect()
          const visibleMath = Array.from(element.querySelectorAll('.katex-html .base'))
            .filter(part => part.getClientRects().length > 0 && !part.closest('.axis-probe, .axis-envelope-probe'))
            .map(part => {
              const ink = part.getBoundingClientRect()
              return Math.max(bounds.left - ink.left, ink.right - bounds.right)
            })
          return Math.max(element.scrollWidth - element.clientWidth, ...visibleMath)
        }),
      )
      expect(Math.max(0, ...widths)).toBeLessThanOrEqual(1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
        .toBeLessThanOrEqual(1)
    }

    await page.goto(lesson(example.unit.unitId))
    const frame = page.getByTestId(example.frame)
    const next = page.getByTestId('textbook-item-' + example.next)
    const [firstId, nextId] = example.items
    const lastId = example.items.at(-1)!
    let inExample = false

    for (const item of example.unit.sections[0].items) {
      const active = page.getByTestId('textbook-item-' + item.id)
      if (example.items.includes(item.id)) {
        inExample = true
        await expect(frame).toHaveCount(1)
        await expect(frame.getByTestId('textbook-item-' + item.id)).toBeVisible()
      }
      await active.click()
      const panel = page.getByTestId('inline-choice-panel-' + item.id)
      const correct = panel.getByRole('button', { name: textbookChoiceAccessibleName(item.id, item.answer), exact: true })

      if (inExample) {
        await expect(frame.getByTestId('inline-choice-panel-' + item.id)).toBeVisible()
        await expect(next).toHaveCount(0)
        await expectNoHorizontalOverrun(frame)
      }
      if (item.id === firstId) {
        const wrong = item.choices?.find(choice => choice !== item.answer)
        if (wrong === undefined) throw new Error('Missing distractor for ' + item.id)
        await panel.getByRole('button', { name: wrong, exact: true }).click()
        await active.click()
        await expect(frame.getByTestId('textbook-hint-' + item.id)).toBeVisible()
        await expect(frame.getByTestId('textbook-item-' + nextId)).toHaveCount(0)
        await expectNoHorizontalOverrun(frame)
      }
      await correct.click()

      if (item.id === firstId) {
        await page.reload()
        await expect(frame.getByTestId('resolved-' + firstId)).toBeVisible()
        await expect(frame.getByTestId('textbook-item-' + nextId)).toBeVisible()
      }
      if (item.id === lastId) {
        await expect(frame.getByTestId('resolved-' + lastId)).toBeVisible()
        if (example.resultFigure) {
          await expect(frame.getByTestId('textbook-figure-' + example.resultFigure)).toBeVisible()
        }
        if (example.resultFormula) {
          await expect(frame.getByTestId('textbook-formula-' + example.resultFormula)).toBeVisible()
        }
        await expect(next).toBeVisible()
        await expect(frame.getByTestId('textbook-item-' + example.next)).toHaveCount(0)
        await expectNoHorizontalOverrun(frame)
        break
      }
    }
  })
}
