import { expect, test } from '@playwright/test'
import { mathPracticeQuadraticAbsoluteValueQuestions } from '../src/data/mathPractice/adapter'
import { absoluteValueFigures, quadraticAbsoluteValueTargets } from '../src/data/mathPractice/quadraticAbsoluteValues'
import { appRoute, clearStoredState, gotoReady, reloadReady } from './helpers'

for (const width of [320,390,430,1440]) {
  test('quadratic absolute values P-009 runs all 12 parts at ' + width + 'px', async ({ page }) => {
    test.setTimeout(150_000)
    await page.setViewportSize({ width, height: 900 })
    await clearStoredState(page)
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic'))
    await page.getByTestId('math-topic-quadratic-absolute-values').click()
    const counts = mathPracticeQuadraticAbsoluteValueQuestions.map(q => quadraticAbsoluteValueTargets[q.questionId].length)
    expect(counts).toEqual([3,2,2,2,2,1])
    for (const [index, question] of mathPracticeQuadraticAbsoluteValueQuestions.entries()) {
      const number = 232 + index
      await expect(page.getByRole('heading', { name: question.title })).toBeVisible()
      const targets = quadraticAbsoluteValueTargets[question.questionId]
      for (const [i,target] of targets.entries()) {
        const branches=page.getByTestId('quadratic-absolute-branch')
        await expect(branches).toHaveCount(0)
        for (const [step,local] of target.blankIds.entries()) {
          const id=question.questionId+'-'+local
          const blank=question.learning.blanks[id]
          const control=page.getByTestId('blank-'+id)
          await control.click()
          const resume=number===236&&i===1&&local.endsWith('result')
          if (step===0 || resume || (number===237&&local.endsWith('result'))) {
            const wrong=blank.options.find(option=>!blank.correctOptionIds.includes(option.id))!
            await page.getByTestId('option-'+wrong.id).click()
            if (step===0) await expect(branches).toHaveCount(0)
            if (resume) await reloadReady(page)
            await control.click()
            await expect(page.getByTestId('math-practice-hint-'+id)).toBeVisible()
          }
          await page.getByTestId('option-'+blank.correctOptionIds[0]).click()
          await expect(page.getByTestId('answer-'+id)).toBeVisible()
        }
        await expect(branches).toHaveCount(absoluteValueFigures[number]?.[i]?.branches.length ?? 1)
        if (number===236&&i===1) await expect(page.getByTestId('quadratic-closed-point')).toHaveCount(3)
        if (number===237) await expect(page.getByTestId('quadratic-closed-point')).toHaveCount(2)
        await expect(page.locator('.katex-error')).toHaveCount(0)
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1)
        if (i<targets.length-1) await page.getByTestId('quadratic-next-subproblem').click()
      }
      if (index<mathPracticeQuadraticAbsoluteValueQuestions.length-1) {
        await page.getByTestId('math-topic-question-'+(index+2)).click()
      }
    }
  })
}
