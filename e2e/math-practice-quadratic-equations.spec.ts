import { expect, test } from '@playwright/test'
import { mathPracticeQuadraticEquationQuestions } from '../src/data/mathPractice/adapter'
import { quadraticEquationTargets } from '../src/data/mathPractice/quadraticEquations'
import { appRoute, clearStoredState, gotoReady, reloadReady } from './helpers'

for (const width of [320,390,430,1440]) {
  test('quadratic equations P-005 runs all 38 parts at ' + width + 'px', async ({ page }) => {
    test.setTimeout(200_000)
    await page.setViewportSize({ width, height: 900 })
    await clearStoredState(page)
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic'))
    await page.getByTestId('math-topic-quadratic-equations').click()
    const counts = mathPracticeQuadraticEquationQuestions.map(q => quadraticEquationTargets[q.questionId].length)
    expect(counts).toEqual([6,3,6,6,2,6,3,3,2,1])
    for (const [index, question] of mathPracticeQuadraticEquationQuestions.entries()) {
      const number = 174 + index
      await expect(page.getByRole('heading', { name: question.title })).toBeVisible()
      const targets = quadraticEquationTargets[question.questionId]
      for (const [partIndex, target] of targets.entries()) {
        for (const [step, local] of target.blankIds.entries()) {
          const id = question.questionId + '-' + local
          const blank = question.learning.blanks[id]
          const control = page.getByTestId('blank-' + id)
          await control.click()
          const returnToDegree = number === 181 && partIndex === 2 && local.endsWith('degree')
          if (step === 0 || returnToDegree || (number === 174 && partIndex === 0) || number === 182) {
            const wrong = blank.options.find(option => !blank.correctOptionIds.includes(option.id))!
            await page.getByTestId('option-' + wrong.id).click()
            if (returnToDegree) await reloadReady(page)
            if (number === 179) await expect(page.getByTestId('quadratic-equation-curve')).toHaveCount(0)
            await control.click()
            await expect(page.getByTestId('math-practice-hint-' + id)).toBeVisible()
          }
          await page.getByTestId('option-' + blank.correctOptionIds[0]).click()
          await expect(page.getByTestId('answer-' + id)).toBeVisible()
        }
        if (number === 179) {
          await expect(page.getByTestId('quadratic-equation-curve')).toBeVisible()
          await expect(page.getByTestId('quadratic-closed-point')).toHaveCount([2,1,0,1,2,0][partIndex])
        }
        await expect(page.locator('.katex-error')).toHaveCount(0)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1)
        if (partIndex < targets.length - 1) await page.getByTestId('quadratic-next-subproblem').click()
      }
      if (index < mathPracticeQuadraticEquationQuestions.length - 1) {
        await page.getByTestId('math-topic-question-' + (index + 2)).click()
      }
    }
  })
}
