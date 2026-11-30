import { answerTextbookItem, isDataAnalysisGuidedItem, type TextbookUnitProgress } from '../src/domain/textbook'
import { expect, test, type Locator } from '@playwright/test'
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
  test.setTimeout(180_000)
  const open = async (target: Locator) => {
    if (isMobile) await target.tap()
    else await target.click()
  }
  const main = page.getByTestId('math-textbook-topic-data-analysis-main')
  const inquiry = (id: string) => page.getByTestId(`math-textbook-topic-data-analysis-${id}-inquiry`)
  const unitAnswer = (id: string) => page.getByTestId(`resolved-${id}`)
  const question = (id: string) => {
    const container = page.getByTestId(`textbook-item-${id}`)
    return id === 'da01-r004-b-total' ? container.getByRole('button') : container
  }
  const panel = (id: string) => page.getByTestId(`inline-choice-panel-${id}`)
  const reduced = async () => {
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
  }
  await page.goto(setup)
  await expect(page.getByTestId('math-textbook-chapter-5')).toContainText('データの分析')
  await expect(main).toContainText('0%')
  await expect(inquiry('spread')).toContainText('0%')
  await expect(inquiry('city')).toContainText('0%')
  await expect(main).toContainText('データの分析を学ぶ')
  await expect(inquiry('spread')).toContainText('データの散らばりを比べる')
  await expect(inquiry('city')).toContainText('札幌と名古屋の気温と支出を比べる')
  await open(page.getByRole('button', { name: '中文', exact: true }))
  await expect(page.getByTestId('math-textbook-chapter-5')).toContainText('数据分析')
  await expect(inquiry('city')).toContainText('比较札幌与名古屋的气温和支出')
  await open(page.getByRole('button', { name: '日本語', exact: true }))
  await page.screenshot({ path: testInfo.outputPath('chapter-entry.png') })
  await open(main)

  let answers = 0
  let guidedAnswers = 0
  for (const [index, unit] of units.entries()) {
    await expect(page).toHaveURL(url => url.hash.endsWith(`/textbook/${unit.unitId}`))
    const items = unit.sections.flatMap(section => section.items)
    for (const [itemIndex, item] of items.entries()) {
      if (itemIndex === 0 || isDataAnalysisGuidedItem(unit, item.id)) {
        await open(question(item.id))
        const choices = panel(item.id).getByRole('button')
        const correct = panel(item.id).getByRole('button', { name: item.answer, exact: true })
        await expect(correct).toBeVisible()
        const firstChoice = choices.first()
        const firstIsCorrect = await firstChoice.and(correct).count() === 1
        await open(choices.nth(firstIsCorrect ? 1 : 0))
        await open(question(item.id))
        await expect(page.getByTestId(`textbook-hint-${item.id}`)).toBeVisible()
      } else {
        await open(question(item.id))
      }
      await open(panel(item.id).getByRole('button', { name: item.answer, exact: true }))
      await expect(unitAnswer(item.id)).toBeVisible()
      if (isDataAnalysisGuidedItem(unit, item.id)) guidedAnswers += 1
      else answers += 1

      if (index === 2 && itemIndex === 0) {
        await page.reload()
        await expect(unitAnswer(item.id)).toBeVisible()
        await page.goto(setup)
        await expect(main).toHaveAttribute('href', `#/learning/textbook/${unit.unitId}`)
        await open(main)
        await expect(unitAnswer(item.id)).toBeVisible()
      }
    }
    await reduced()
    const complete = page.getByTestId('textbook-unit-complete')
    await expect(complete).toBeVisible()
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
  expect(guidedAnswers).toBe(9)
  await expect(main.getByTestId('data-analysis-guided-progress')).toContainText('9/9')
  await expect(inquiry('spread')).toContainText('100%')
  await expect(inquiry('city')).toContainText('100%')
  await page.screenshot({ path: testInfo.outputPath('chapter-complete.png') })
  await page.goto(lesson('math-data-analysis-da03'))
  page.once('dialog', dialog => dialog.accept())
  await open(page.getByRole('button', { name: 'この単元を最初から' }))
  await expect(question('da03-01')).toBeVisible()
  await page.goto(setup)
  await expect(main).toHaveAttribute('href', '#/learning/textbook/math-data-analysis-da03')
  await expect(main).not.toContainText('100%')
  await expect(inquiry('spread')).toContainText('100%')
  await expect(inquiry('city')).toContainText('100%')
  await page.goto(lesson('math-data-analysis-da11'))
  await expect(unitAnswer('da11-04')).toBeVisible()
})

for (const unit of [mathDataAnalysisDa02Unit, mathDataAnalysisDa03Unit]) {
  test(`chapter five resumes the new stage from completed v1 history in ${unit.unitId}`, async ({ page }) => {
    test.skip(!reviewBuild, 'Uses the chapter review build')
    const section = unit.sections[0]
    const original = section.items.filter(item => !isDataAnalysisGuidedItem(unit, item.id))
    const guided = section.items.find(item => isDataAnalysisGuidedItem(unit, item.id))!
    const priorUnit = { ...unit, revision: 1, sections: [{ ...section, items: original }] }
    const saved = original.reduce<TextbookUnitProgress | undefined>((progress, item, index) =>
      answerTextbookItem(progress, priorUnit, item, item.answer, index + 1), undefined)
    await page.addInitScript(({ unitId, saved }) => {
      if (sessionStorage.getItem('r005-progress-seeded')) return
      sessionStorage.setItem('r005-progress-seeded', 'yes')
      localStorage.setItem('kyotsu-step-store', JSON.stringify({ state: { textbookProgress: { [unitId]: saved } }, version: 1 }))
    }, { unitId: unit.unitId, saved })
    await page.goto(lesson(unit.unitId))
    const choice = page.getByTestId(`textbook-item-${guided.id}`)
    const meanExample = unit.unitId === mathDataAnalysisDa02Unit.unitId
    const originFigure = page.locator(meanExample ? 'img[src$="/class-values-filled.svg"]' : 'img[src$="/full-box.svg"]')
    const result = page.getByTestId(meanExample ? 'textbook-formula-da02-07-mean' : 'textbook-formula-da03-06-fences')
    await expect(choice).toBeFocused()
    await expect(originFigure).toBeVisible()
    await expect(result).toHaveCount(0)
    const panel = page.getByTestId(`inline-choice-panel-${guided.id}`)
    const wrong = guided.choices!.find(value => value !== guided.answer)!
    await choice.click()
    await panel.getByRole('button', { name: wrong, exact: true }).click()
    await page.reload()
    await expect(choice).toBeFocused()
    await expect(originFigure).toBeVisible()
    await expect(result).toHaveCount(0)
    await choice.click()
    await expect(page.getByTestId(`textbook-hint-${guided.id}`)).toBeVisible()
    await panel.getByRole('button', { name: guided.answer, exact: true }).click()
    await expect(result).toBeVisible()
    if (!meanExample) await expect(page.locator('img[src$="/outlier-fences.svg"]')).toBeVisible()
    await page.reload()
    await expect(page.getByTestId(`resolved-${guided.id}`)).toBeVisible()
    if (!meanExample) await expect(page.locator('img[src$="/outlier-fences.svg"]')).toBeVisible()
  })
}
