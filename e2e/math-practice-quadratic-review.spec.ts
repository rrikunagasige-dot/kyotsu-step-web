import { expect, test } from '@playwright/test'
import { mathPracticeQuadraticReviewQuestions } from '../src/data/mathPractice/adapter'
import { quadraticReviewTargets } from '../src/data/mathPractice/quadraticChapterReview'
import { appRoute, clearStoredState, gotoReady, reloadReady } from './helpers'

const setup = appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic')

for (const width of [320,390,430,1440]) {
  test('quadratic chapter review P-010 runs all 21 parts at ' + width + 'px', async ({ page }) => {
    test.setTimeout(225_000)
    await page.setViewportSize({ width, height: 900 })
    await clearStoredState(page)
    const groups = [
      { section:'a', counts:[2,1,2,2,1,2,1] },
      { section:'b', counts:[1,4,1,2,1,1] },
    ] as const
    for (const {section,counts} of groups) {
      await gotoReady(page,setup)
      await page.getByTestId('math-topic-quadratic-review-'+section).click()
      const questions=mathPracticeQuadraticReviewQuestions.filter(q=>q.questionId.startsWith('math-practice-quadratic-review-'+section+'-'))
      expect(questions.map(q=>quadraticReviewTargets[q.questionId].length)).toEqual([...counts])
      for (const [index,question] of questions.entries()) {
        const number=Number(question.questionId.split('-').at(-1))
        await expect(page.getByRole('heading',{name:question.title})).toBeVisible()
        const targets=quadraticReviewTargets[question.questionId]
        for (const [i,target] of targets.entries()) {
          const dependency=page.getByTestId('math-practice-dependency-p1')
          if (number===21) {
            await expect(dependency).toHaveCount(i>0?1:0)
            if (i===1) await expect(dependency).toContainText('小問1で求めた係数')
          }
          for (const [step,local] of target.blankIds.entries()) {
            const id=question.questionId+'-'+local
            const blank=question.learning.blanks[id]
            const control=page.getByTestId('blank-'+id)
            await control.click()
            const resume=number===21&&i===3&&local.endsWith('result')
            if (step===0 || resume || (number===25&&local.endsWith('result'))) {
              const wrong=blank.options.find(option=>!blank.correctOptionIds.includes(option.id))!
              await page.getByTestId('option-'+wrong.id).click()
              if (resume) {
                await reloadReady(page)
                await expect(dependency).toBeVisible()
              }
              await control.click()
              await expect(page.getByTestId('math-practice-hint-'+id)).toBeVisible()
            }
            await page.getByTestId('option-'+blank.correctOptionIds[0]).click()
            await expect(page.getByTestId('answer-'+id)).toBeVisible()
          }
          if (number===19) await expect(page.getByTestId('quadratic-review-folded-curve')).toHaveCount(1)
          if (number===25) {
            await expect(page.getByTestId('quadratic-review-folded-curve')).toHaveCount(2)
            await expect(page.getByTestId('quadratic-closed-point')).toHaveCount(3)
          }
          await expect(page.locator('.katex-error')).toHaveCount(0)
          expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1)
          if (i<targets.length-1) await page.getByTestId('quadratic-next-subproblem').click()
        }
        if (index<questions.length-1) await page.getByTestId('math-topic-question-'+(index+2)).click()
      }
    }
  })
}

test('quadratic chapter review has every theme and keeps old exercise numbers separate', async ({ page }) => {
  test.setTimeout(100_000)
  await clearStoredState(page)
  const topics = [
    ['quadratic-foundation',124,5],['quadratic-graphs',129,15],['quadratic-extrema',144,21],
    ['quadratic-determination',165,9],['quadratic-equations',174,10],['quadratic-intersections',184,13],
    ['quadratic-inequalities',197,20],['quadratic-root-positions',217,15],['quadratic-absolute-values',232,6],
    ['quadratic-review-a','A13',7],['quadratic-review-b','B20',6],['counting-foundation',12,8],
  ] as const
  for (const [topic,first,count] of topics) {
    await gotoReady(page,setup)
    const tile=page.getByTestId('math-topic-'+topic)
    await expect(tile).toContainText(count+' 問')
    await tile.click()
    await expect(page.getByRole('heading',{name:new RegExp('^'+first+'｜')})).toBeVisible()
  }
})
