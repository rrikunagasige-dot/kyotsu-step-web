import { expect, test } from '@playwright/test'
import { mathPracticeQuadraticGraphQuestions } from '../src/data/mathPractice/adapter'
import { quadraticGraphTargets } from '../src/data/mathPractice/quadraticGraphs'
import { appRoute, clearStoredState, gotoReady, reloadReady } from './helpers'

test.describe.configure({ timeout: 240_000 })

for (const width of [320, 390, 430, 1440]) {
  test('quadratic graphs P-002 runs all 42 parts at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await clearStoredState(page)
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a'))
    await page.getByTestId('math-exercise-basic').click()
    await expect(page.getByTestId('math-topic-quadratic-foundation')).toContainText('5 問')
    await page.getByTestId('math-topic-quadratic-graphs').click()
    for (const [questionIndex, question] of mathPracticeQuadraticGraphQuestions.entries()) {
      await expect(page.getByRole('heading', { name: question.title })).toBeVisible()
      const targets = quadraticGraphTargets[question.questionId]
      for (const [targetIndex, target] of targets.entries()) {
        for (const [step, local] of target.blankIds.entries()) {
          const id = question.questionId + '-' + local
          const blank = question.learning.blanks[id]
          const control = page.getByTestId('blank-' + id)
          await control.click()
          const shouldMisanswer = step === 0 ||
            (questionIndex === 5 && targetIndex === 5 && local.endsWith('adjust')) ||
            (questionIndex === 10 && targetIndex === 1 && local.endsWith('result')) ||
            (questionIndex === 14 && targetIndex === 2 && local.endsWith('piece-2'))
          if (shouldMisanswer) {
            const wrong = blank.options.find((option) => !blank.correctOptionIds.includes(option.id))!
            await page.getByTestId('option-' + wrong.id).click()
            if (questionIndex === 0) await expect(page.getByTestId('quadratic-finished-curve')).toHaveCount(0)
            if (questionIndex === 5 && targetIndex === 5 && local.endsWith('adjust')) await reloadReady(page)
            await control.click()
            await expect(page.getByTestId('math-practice-hint-' + id)).toBeVisible()
          }
          await page.getByTestId('option-' + blank.correctOptionIds[0]).click()
          await expect(page.getByTestId('answer-' + id)).toBeVisible()
        }
        if ([0, 2, 3, 4, 6].includes(questionIndex)) await expect(page.getByTestId('quadratic-finished-curve')).toBeVisible()
        if (questionIndex === 14) {
          const count = targetIndex === 2 ? 3 : 2
          await expect(page.getByTestId('quadratic-piecewise-branch')).toHaveCount(count)
          await expect(page.getByTestId('quadratic-open-endpoint')).toHaveCount(0)
          await expect(page.getByTestId('quadratic-closed-point')).toHaveCount(count - 1)
        }
        const pageOverflow = await page.evaluate(() => ({
          width: document.documentElement.scrollWidth,
          elements: Array.from(document.querySelectorAll('main *')).flatMap(element => {
            const right = element.getBoundingClientRect().right
            return right > window.innerWidth + 1
              ? [{ className: element.getAttribute('class'), right: Math.round(right), text: element.textContent?.slice(0, 80) }]
              : []
          }).slice(0, 10),
        }))
        expect(pageOverflow.width, JSON.stringify(pageOverflow.elements)).toBeLessThanOrEqual(width+1)
        if (targetIndex < targets.length - 1) await page.getByTestId('quadratic-next-subproblem').click()
      }
      if (questionIndex < mathPracticeQuadraticGraphQuestions.length - 1) await page.getByTestId('math-topic-question-' + (questionIndex + 2)).click()
    }
  })
}
