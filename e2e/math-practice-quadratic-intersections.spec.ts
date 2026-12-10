import { expect, test } from '@playwright/test'
import { mathPracticeQuadraticIntersectionQuestions } from '../src/data/mathPractice/adapter'
import { quadraticIntersectionTargets } from '../src/data/mathPractice/quadraticIntersections'
import { appRoute, clearStoredState, gotoReady, reloadReady } from './helpers'

for (const width of [320,390,430,1440]) {
  test('quadratic intersections P-006 runs all 31 parts at ' + width + 'px', async ({ page }) => {
    test.setTimeout(210_000)
    await page.setViewportSize({ width, height: 900 })
    await clearStoredState(page)
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic'))
    await page.getByTestId('math-topic-quadratic-intersections').click()
    const counts = mathPracticeQuadraticIntersectionQuestions.map(q => quadraticIntersectionTargets[q.questionId].length)
    expect(counts).toEqual([4,6,3,2,2,1,2,2,1,4,2,1,1])
    for (const [index, question] of mathPracticeQuadraticIntersectionQuestions.entries()) {
      const number = 184 + index
      await expect(page.getByRole('heading', { name: question.title })).toBeVisible()
      const targets = quadraticIntersectionTargets[question.questionId]
      const curves = page.getByTestId('quadratic-intersection-curve')
      for (const [partIndex, target] of targets.entries()) {
        await expect(curves).toHaveCount(number === 191 || number === 192 ? 1 : 0)
        for (const [step, local] of target.blankIds.entries()) {
          const id = question.questionId + '-' + local
          const blank = question.learning.blanks[id]
          const control = page.getByTestId('blank-' + id)
          await control.click()
          const returnToContact = number === 196 && local.endsWith('result')
          if (step === 0 || returnToContact || (number === 193 && local.endsWith('result'))) {
            const wrong = blank.options.find(option => !blank.correctOptionIds.includes(option.id))!
            await page.getByTestId('option-' + wrong.id).click()
            if (number >= 193) await expect(curves).toHaveCount(0)
            if (returnToContact) await reloadReady(page)
            await control.click()
            await expect(page.getByTestId('math-practice-hint-' + id)).toBeVisible()
          }
          await page.getByTestId('option-' + blank.correctOptionIds[0]).click()
          await expect(page.getByTestId('answer-' + id)).toBeVisible()
        }
        if (number === 193 || number === 194 || number === 196) {
          const pointCount = number === 193 ? [2,1,2,0][partIndex] : number === 194 ? [2,1][partIndex] : 1
          await expect(curves).toHaveCount(2)
          await expect(page.getByTestId('quadratic-closed-point')).toHaveCount(pointCount)
        }
        await expect(page.locator('.katex-error')).toHaveCount(0)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1)
        if (partIndex < targets.length - 1) await page.getByTestId('quadratic-next-subproblem').click()
      }
      if (index < mathPracticeQuadraticIntersectionQuestions.length - 1) {
        await page.getByTestId('math-topic-question-' + (index + 2)).click()
      }
    }
  })
}
