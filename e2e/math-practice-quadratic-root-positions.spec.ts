import { expect, test } from '@playwright/test'
import { mathPracticeQuadraticRootPositionQuestions } from '../src/data/mathPractice/adapter'
import { quadraticRootPositionTargets } from '../src/data/mathPractice/quadraticRootPositions'
import { appRoute, clearStoredState, gotoReady, reloadReady } from './helpers'

for (const width of [320,390,430,1440]) {
  test('quadratic root positions P-008 runs all 27 parts at ' + width + 'px', async ({ page }) => {
    test.setTimeout(240_000)
    await page.setViewportSize({ width, height: 900 })
    await clearStoredState(page)
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic'))
    await page.getByTestId('math-topic-quadratic-root-positions').click()
    const counts = mathPracticeQuadraticRootPositionQuestions.map(q => quadraticRootPositionTargets[q.questionId].length)
    expect(counts).toEqual([1,1,1,4,3,1,2,1,2,2,1,2,2,1,3])
    for (const [index, question] of mathPracticeQuadraticRootPositionQuestions.entries()) {
      const number = 217 + index
      await expect(page.getByRole('heading', { name: question.title })).toBeVisible()
      const targets = quadraticRootPositionTargets[question.questionId]
      for (const [i, target] of targets.entries()) {
        for (const [step, local] of target.blankIds.entries()) {
          const id = question.questionId + '-' + local
          const blank = question.learning.blanks[id]
          const control = page.getByTestId('blank-' + id)
          await control.click()
          const resume = number === 228 && i === 1 && local.endsWith('result')
          if (step === 0 || resume || (number === 227 && local.endsWith('result'))) {
            const wrong = blank.options.find(option => !blank.correctOptionIds.includes(option.id))!
            await page.getByTestId('option-' + wrong.id).click()
            if (resume) {
              await expect(page.getByTestId('quadratic-contained-intervals')).toHaveCount(0)
              await reloadReady(page)
            }
            await control.click()
            await expect(page.getByTestId('math-practice-hint-' + id)).toBeVisible()
          }
          await page.getByTestId('option-' + blank.correctOptionIds[0]).click()
          await expect(page.getByTestId('answer-' + id)).toBeVisible()
        }
        if (number === 227) await expect(page.getByTestId('quadratic-closed-point')).toHaveCount(5)
        if (number === 228 && i === 1) await expect(page.getByTestId('quadratic-contained-intervals')).toBeVisible()
        await expect(page.locator('.katex-error')).toHaveCount(0)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1)
        if (i < targets.length - 1) await page.getByTestId('quadratic-next-subproblem').click()
      }
      if (index < mathPracticeQuadraticRootPositionQuestions.length - 1) {
        await page.getByTestId('math-topic-question-' + (index + 2)).click()
      }
    }
  })
}
