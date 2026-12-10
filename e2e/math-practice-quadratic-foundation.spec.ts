import { expect, test } from '@playwright/test'
import { mathPracticeQuadraticQuestions, mathPracticeQuadraticQuestionsZh } from '../src/data/mathPractice/adapter'
import { quadraticPracticeTargets } from '../src/data/mathPractice/quadraticFoundation'
import { appRoute, clearStoredState, gotoReady, reloadReady } from './helpers'

test.describe.configure({ timeout: 180_000 })

for (const width of [320, 390, 430, 1440]) {
  test('quadratic practice runs all 18 parts at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await clearStoredState(page)
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a'))
    await page.getByTestId('math-exercise-basic').click()
    await expect(page.getByTestId('math-domain-sets-and-propositions')).toContainText('3 テーマ')
    await expect(page.getByTestId('math-topic-read-propositions')).toContainText('14 問')
    await page.getByTestId('math-topic-quadratic-foundation').click()

    for (const [questionIndex, question] of mathPracticeQuadraticQuestions.entries()) {
      const heading = page.getByRole('heading', { name: question.title })
      await expect(heading).toBeVisible()
      const targets = quadraticPracticeTargets[question.questionId]
      for (const [targetIndex, target] of targets.entries()) {
        for (const [stepIndex, localId] of target.blankIds.entries()) {
          const fullId = question.questionId + '-' + localId
          const blank = question.learning.blanks[fullId]
          const select = page.getByTestId('blank-' + fullId)
          await expect(select).toBeVisible()
          await select.click()
          if (stepIndex === 0) {
            const incorrect = blank.options.find((option) => !blank.correctOptionIds.includes(option.id))!
            await page.getByTestId('option-' + incorrect.id).click()
            if (questionIndex === 2 && targetIndex === 2) {
              await reloadReady(page)
              await expect(select).toBeVisible()
              await expect(page.getByTestId('quadratic-finished-curve')).toHaveCount(0)
            }
            await select.click()
            await expect(page.getByTestId('math-practice-hint-' + fullId)).toBeVisible()
          }
          await page.getByTestId('option-' + blank.correctOptionIds[0]).click()
          await expect(page.getByTestId('answer-' + fullId)).toBeVisible()
          if (localId.endsWith('-boundary-values')) {
            await expect(page.getByTestId('quadratic-finished-curve')).toHaveCount(0)
            await expect(page.getByTestId('quadratic-open-endpoint')).toHaveCount(targetIndex >= 2 && targetIndex <= 4 ? 1 : 0)
          }
        }
        if (questionIndex === 1 || questionIndex === 2) {
          await expect(page.getByTestId('quadratic-finished-curve')).toBeVisible()
        }
        if (questionIndex === 4 && targetIndex === 3) {
          await expect(page.getByTestId('quadratic-increasing-match')).toBeVisible()
          await expect(page.getByTestId('quadratic-decreasing-match')).toBeVisible()
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1)
        if (targetIndex < targets.length - 1) {
          await page.getByTestId('quadratic-next-subproblem').click()
        }
      }
      if (questionIndex < mathPracticeQuadraticQuestions.length - 1) {
        await page.getByTestId('math-topic-question-' + (questionIndex + 2)).click()
      }
    }
  })
}

test('Japanese and Chinese share question, grading, and choice identifiers', () => {
  for (const [index, japanese] of mathPracticeQuadraticQuestions.entries()) {
    const chinese = mathPracticeQuadraticQuestionsZh[index]
    expect(chinese.questionId).toBe(japanese.questionId)
    expect(chinese.learning.variants).toEqual(japanese.learning.variants)
    for (const [id, entry] of Object.entries(japanese.learning.blanks)) {
      expect(chinese.learning.blanks[id].correctOptionIds).toEqual(entry.correctOptionIds)
      expect(chinese.learning.blanks[id].options.map(({ id: optionId }) => optionId)).toEqual(entry.options.map(({ id: optionId }) => optionId))
    }
  }
})
