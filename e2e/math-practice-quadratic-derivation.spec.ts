import { expect, test } from '@playwright/test'
import { mathPracticeQuadraticQuestions } from '../src/data/mathPractice/adapter'
import { quadraticPracticeTargets } from '../src/data/mathPractice/quadraticFoundation'
import { answerLearningBlank, createLearningSession } from '../src/domain/learning'
import { appRoute, clearStoredState, gotoReady, reloadReady } from './helpers'

test.describe.configure({ timeout: 60_000 })

for (const width of [320, 390, 430, 1440]) {
  test('square completion fills the formula in place and resumes at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await clearStoredState(page)
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic'))
    await page.getByTestId('math-topic-quadratic-extrema').click()

    const id = 'math-practice-144-p1-square-constant'
    const control = page.getByTestId('blank-' + id)
    const equation = page.locator('.math-practice-derivation-equation').filter({ has: control })
    await expect(equation).toBeVisible()
    const box = await control.boundingBox()
    expect(box?.width).toBeGreaterThanOrEqual(44)
    expect(box?.height).toBeGreaterThanOrEqual(44)
    await expect(page.getByTestId('blank-math-practice-144-p1-axis')).toHaveCount(0)

    await control.click()
    await page.getByTestId('option-' + id + '-c2').click()
    await reloadReady(page)
    await control.click()
    await expect(page.getByTestId('math-practice-hint-' + id)).toContainText('二乗')
    await page.getByTestId('option-' + id + '-c1').click()

    const answer = page.getByTestId('answer-' + id)
    await expect(answer.locator('[data-axis-status="VERIFIED"]')).toBeVisible()
    await expect(answer.locator('[data-axis-row]')).toHaveCount(3)
    const relationPositions = await answer.locator('[data-axis-cell="relation"]').evaluateAll(cells =>
      cells.map(cell => cell.getBoundingClientRect().left),
    )
    expect(Math.max(...relationPositions) - Math.min(...relationPositions)).toBeLessThanOrEqual(1)
    await expect(page.getByTestId('blank-math-practice-144-p1-axis')).toBeVisible()
    await expect(page.locator('.katex-error')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1)
  })
}

test('a saved range answer does not reveal the graph before the new boundary decision', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 })
  await clearStoredState(page)
  const question = mathPracticeQuadraticQuestions.find(item => item.questionId === 'math-practice-126')!
  const targets = quadraticPracticeTargets[question.questionId]
  const now = Date.now()
  const sessionId = 'learn-quadratic-r002-prior-range'
  const addedBlankId = 'math-practice-126-p3-range-upper'
  const fullIds = targets.slice(0, 3).flatMap((target, index) =>
    target.blankIds
      .filter(local => index < 2 || !local.endsWith('range-upper') && !local.endsWith('extrema'))
      .map(local => question.questionId + '-' + local),
  )
  const previous = fullIds.reduce((session, id) =>
    answerLearningBlank(session, question, id, question.learning.blanks[id].correctOptionIds, now + 1),
  createLearningSession(question, 'detailed', now, sessionId))
  const storageKey = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
  await page.evaluate(({ key, saved }) => {
    localStorage.setItem(key, JSON.stringify({ version: 1, state: { learningSessions: { [saved.sessionId]: saved } } }))
  }, { key: storageKey, saved: { ...previous, activeBlankId: 'math-practice-126-p3-extrema' } })

  await gotoReady(page, appRoute('/learning/session/' + sessionId))
  await expect(page.getByTestId('quadratic-finished-curve')).toHaveCount(0)
  await page.getByTestId('blank-' + addedBlankId).click()
  await page.getByTestId('option-' + question.learning.blanks[addedBlankId].correctOptionIds[0]).click()
  await expect(page.getByTestId('quadratic-finished-curve')).toBeVisible()
  await expect(page.getByTestId('blank-math-practice-126-p3-extrema')).toBeVisible()
})
