import { expect, test } from '@playwright/test'
import { mathPracticeQuadraticDeterminationQuestions } from '../src/data/mathPractice/adapter'
import { quadraticDeterminationTargets } from '../src/data/mathPractice/quadraticDetermination'
import { appRoute, clearStoredState, gotoReady, reloadReady } from './helpers'

for (const width of [320, 390, 430, 1440]) {
  test('quadratic determination P-004 runs all 18 parts at ' + width + 'px', async ({ page }) => {
    test.setTimeout(160_000)
    await page.setViewportSize({ width, height: 900 })
    await clearStoredState(page)
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic'))
    const topic = page.getByTestId('math-topic-quadratic-determination')
    await expect(topic).toContainText('9 問')
    await topic.click()
    const counts = mathPracticeQuadraticDeterminationQuestions.map(q => quadraticDeterminationTargets[q.questionId].length)
    expect(counts).toEqual([2,2,2,2,3,2,2,1,2])
    for (const [index, question] of mathPracticeQuadraticDeterminationQuestions.entries()) {
      const number = 165 + index
      await expect(page.getByRole('heading', { name: question.title })).toBeVisible()
      const targets = quadraticDeterminationTargets[question.questionId]
      for (const [partIndex, target] of targets.entries()) {
        const finalCurves = page.getByTestId('quadratic-determination-curve')
        await expect(finalCurves).toHaveCount(0)
        for (const [step, local] of target.blankIds.entries()) {
          const id = question.questionId + '-' + local
          const blank = question.learning.blanks[id]
          const control = page.getByTestId('blank-' + id)
          await control.click()
          const returnToAxis = number === 167 && partIndex === 1 && local.endsWith('substitute')
          if (step === 0 || returnToAxis || (number === 173 && partIndex === 1 && local.endsWith('result'))) {
            const wrong = blank.options.find(option => !blank.correctOptionIds.includes(option.id))!
            await page.getByTestId('option-' + wrong.id).click()
            await expect(finalCurves).toHaveCount(0)
            if (returnToAxis) await reloadReady(page)
            await control.click()
            await expect(page.getByTestId('math-practice-hint-' + id)).toBeVisible()
          }
          await page.getByTestId('option-' + blank.correctOptionIds[0]).click()
          await expect(page.getByTestId('answer-' + id)).toBeVisible()
        }
        if (number === 172) {
          await expect(finalCurves).toHaveCount(2)
          await expect(page.getByTestId('quadratic-closed-point')).toHaveCount(1)
        } else if (number !== 169) {
          await expect(finalCurves).toHaveCount(number === 173 && partIndex === 1 ? 2 : 1)
        }
        await expect(page.locator('.katex-error')).toHaveCount(0)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1)
        if (partIndex < targets.length - 1) await page.getByTestId('quadratic-next-subproblem').click()
      }
      if (index < mathPracticeQuadraticDeterminationQuestions.length - 1) {
        await page.getByTestId('math-topic-question-' + (index + 2)).click()
      }
    }
  })
}
