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
  const question = (id: string) => page.getByTestId(`textbook-item-${id}`)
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
  for (const [index, unit] of units.entries()) {
    await expect(page).toHaveURL(url => url.hash.endsWith(`/textbook/${unit.unitId}`))
    const items = unit.sections.flatMap(section => section.items)
    for (const [itemIndex, item] of items.entries()) {
      if (itemIndex === 0) {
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
      answers += 1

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
