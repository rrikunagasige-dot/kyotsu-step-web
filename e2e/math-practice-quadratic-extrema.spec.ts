import { expect, test } from '@playwright/test'
import { mathPracticeQuadraticExtremaQuestions } from '../src/data/mathPractice/adapter'
import { quadraticExtremaTargets } from '../src/data/mathPractice/quadraticExtrema'
import { appRoute, clearStoredState, gotoReady, reloadReady } from './helpers'

test.describe.configure({ timeout: 240_000 })

for (const width of [320, 390, 430, 1440]) {
  test('quadratic extrema P-003 runs all 42 parts at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await clearStoredState(page)
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic'))
    const topic = page.getByTestId('math-topic-quadratic-extrema')
    await expect(topic).toContainText('21 問')
    await topic.click()
    const counts = mathPracticeQuadraticExtremaQuestions.map(question => quadraticExtremaTargets[question.questionId].length)
    expect(counts).toEqual([6,4,4,1,2,2,2,2,1,1,1,2,1,2,2,2,1,1,2,1,2])
    for (const [index, question] of mathPracticeQuadraticExtremaQuestions.entries()) {
      const number = index + 144
      await expect(page.getByRole('heading', { name: question.title })).toBeVisible()
      const targets = quadraticExtremaTargets[question.questionId]
      for (const [partIndex, target] of targets.entries()) {
        for (const [step, local] of target.blankIds.entries()) {
          const id = question.questionId + '-' + local
          const blank = question.learning.blanks[id]
          const control = page.getByTestId('blank-' + id)
          await control.click()
          const returnToOpenEnd = number === 146 && partIndex === 0 && local.endsWith('result')
          if (step === 0 || returnToOpenEnd || (number === 161 && local.endsWith('result'))) {
            const wrong = blank.options.find(option => !blank.correctOptionIds.includes(option.id))!
            await page.getByTestId('option-' + wrong.id).click()
            if (returnToOpenEnd) {
              await expect(page.getByTestId('quadratic-extrema-curve')).toHaveCount(0)
              await reloadReady(page)
            }
            await control.click()
            await expect(page.getByTestId('math-practice-hint-' + id)).toBeVisible()
          }
          await page.getByTestId('option-' + blank.correctOptionIds[0]).click()
          await expect(page.getByTestId('answer-' + id)).toBeVisible()
        }
        if (number === 146) {
          await expect(page.getByTestId('quadratic-extrema-curve')).toBeVisible()
          await expect(page.getByTestId('quadratic-open-endpoint')).toHaveCount(partIndex === 3 ? 4 : 2)
        }
        if ((number === 151 && partIndex === 1) || number === 158) {
          await expect(page.getByTestId('quadratic-extrema-branch')).toHaveCount(number === 158 && partIndex === 1 ? 2 : 3)
        }
        if (number === 160) await expect(page.getByTestId('quadratic-extrema-height')).toHaveAttribute('stroke-dasharray', '4 3')
        if (number === 161) await expect(page.getByTestId('quadratic-extrema-distance')).toBeVisible()
        await expect(page.locator('.katex-error')).toHaveCount(0)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1)
        if (partIndex < targets.length - 1) await page.getByTestId('quadratic-next-subproblem').click()
      }
      if (index < mathPracticeQuadraticExtremaQuestions.length - 1) {
        await page.getByTestId('math-topic-question-' + (index + 2)).click()
      }
    }
  })
}
