import { expect, test } from '@playwright/test'
import { mathPracticeQuadraticInequalityQuestions } from '../src/data/mathPractice/adapter'
import { inequalityRanges, quadraticInequalityTargets } from '../src/data/mathPractice/quadraticInequalities'
import { appRoute, clearStoredState, gotoReady, reloadReady } from './helpers'

for (const width of [320,390,430,1440]) {
  test('quadratic inequalities P-007 runs all 60 parts at ' + width + 'px', async ({ page }) => {
    test.setTimeout(300_000)
    await page.setViewportSize({ width, height: 900 })
    await clearStoredState(page)
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic'))
    await page.getByTestId('math-topic-quadratic-inequalities').click()
    const counts = mathPracticeQuadraticInequalityQuestions.map(q => quadraticInequalityTargets[q.questionId].length)
    expect(counts).toEqual([4,3,3,9,3,8,4,6,2,1,2,2,2,1,2,3,1,1,1,2])
    for (const [index, question] of mathPracticeQuadraticInequalityQuestions.entries()) {
      const number = 197 + index
      await expect(page.getByRole('heading', { name: question.title })).toBeVisible()
      const targets = quadraticInequalityTargets[question.questionId]
      for (const [i, target] of targets.entries()) {
        await expect(page.getByTestId('quadratic-inequality-range')).toHaveCount(0)
        if (number === 206) await expect(page.getByTestId('quadratic-inequality-rectangle')).toBeVisible()
        for (const [step, local] of target.blankIds.entries()) {
          const id = question.questionId + '-' + local
          const blank = question.learning.blanks[id]
          const control = page.getByTestId('blank-' + id)
          await control.click()
          const resume = number === 204 && i === 3 && local.endsWith('result')
          if (step === 0 || resume || (number === 200 && i === 5 && local.endsWith('result'))) {
            const wrong = blank.options.find(option => !blank.correctOptionIds.includes(option.id))!
            await page.getByTestId('option-' + wrong.id).click()
            await expect(page.getByTestId('quadratic-inequality-range')).toHaveCount(0)
            if (resume) await reloadReady(page)
            await control.click()
            await expect(page.getByTestId('math-practice-hint-' + id)).toBeVisible()
          }
          await page.getByTestId('option-' + blank.correctOptionIds[0]).click()
          await expect(page.getByTestId('answer-' + id)).toBeVisible()
        }
        const range = inequalityRanges[number]?.[i]
        if (range) {
          await expect(page.getByTestId('quadratic-inequality-range')).toHaveCount(range.region === 'outside' ? 2 : 1)
          const endpoint = range.closed ? 'quadratic-inequality-closed' : 'quadratic-inequality-open'
          await expect(page.getByTestId(endpoint)).toHaveCount(range.roots.length)
        }
        if (number === 204 || number === 205) await expect(page.getByTestId('quadratic-inequality-overlap-row')).toHaveCount(3)
        await expect(page.locator('.katex-error')).toHaveCount(0)
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1)
        if (i < targets.length - 1) await page.getByTestId('quadratic-next-subproblem').click()
      }
      if (index < mathPracticeQuadraticInequalityQuestions.length - 1) {
        await page.getByTestId('math-topic-question-' + (index + 2)).click()
      }
    }
  })
}
