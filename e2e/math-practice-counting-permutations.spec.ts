import { expect, test, type Page } from '@playwright/test'
import { appRoute, gotoReady, reloadReady } from './helpers'

const questions = [
  [[['permutation-meaning', 'b'], ['permutation-five-three', 'd']], [['permutation-one', 'a']],
    [['permutation-all', 'c']], [['factorial-five', 'b']], [['permutation-variable', 'd']]],
  [[['number-slots', 'a'], ['number-order-total', 'c']], [['word-total', 'd']]],
  [[['role-order', 'b'], ['role-total', 'c']], [['seat-unit', 'a'], ['seat-total', 'd']]],
  [[['driver-all', 'a']], [['driver-restricted', 'c'], ['driver-restricted-total', 'b']]],
  [[['leading-digit', 'd'], ['six-digit-total', 'a']], [['last-digit-five', 'c'], ['six-digit-multiples', 'b']]],
  [[['parity-last', 'a'], ['three-digit-evens', 'c']],
    [['multiple-three-rule', 'b'], ['multiple-three-groups', 'd'], ['three-digit-multiples', 'a']]],
] as const
const stepB = process.env.VITE_COUNTING_PERMUTATIONS_STEP_B !== 'false'

async function openQuestion(page: Page, number: number) {
  await page.getByTestId(`math-topic-question-${number - 35}`).click()
  await expect(page.getByRole('heading', { name: new RegExp(`^${number}｜`) })).toBeVisible()
}

async function resumeQuestion(page: Page, number: number) {
  const saved = page.url()
  await openQuestion(page, 37)
  await openQuestion(page, number)
  expect(page.url()).toBe(saved)
  await reloadReady(page)
}

for (const width of [320, 390, 430, 1440]) {
  test(`permutations preserves 25 decisions, gated visuals and spoken digit groups at ${width}px`, async ({ page }) => {
    test.setTimeout(180_000)
    await page.setViewportSize({ width, height: 920 })
    const zh = width === 390
    const key = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
    const previous = {
      sessionId: 'counting-practice-accepted-q14',
      questionId: 'math-a-counting-014',
      questionRevision: 1,
      questionTitle: '14｜クイズで正解した人数',
      subject: 'math-1a',
      variant: 'detailed',
      startedAt: 1795000000000,
      completedAt: 1795000001000,
      activeBlankId: null,
      countingSubproblemIndex: 2,
      answers: Object.fromEntries([['union-count', 'd'], ['neither-count', 'a'], ['a-only-count', 'c']].map(([id, choice]) => {
        const blankId = `math-a-counting-014-${id}`
        const selected = [`${blankId}-${choice}`]
        return [blankId, {
          blankId, firstSelectedOptionIds: selected, lastSelectedOptionIds: selected, isFirstCorrect: true,
          resolved: true, attemptCount: 1, answeredAt: 1795000000500, responseMs: 500,
          explanationOpened: false, explanationReadMs: 0, revisitCount: 0,
        }]
      })),
    }
    await page.addInitScript(({ key, language, previous }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify({
          state: {
            settings: { language },
            ...(previous ? { learningSessions: { [previous.sessionId]: previous }, learningAttempts: [previous] } : {}),
          },
          version: 1,
        }))
      }
    }, { key, language: zh ? 'zh' : 'ja', previous: zh ? previous : null })
    const theme = appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-permutations')
    let previousPartialUrl = ''
    if (zh) {
      await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-sum-product'))
      await page.getByTestId('blank-math-a-counting-022-prefix-aa').press('Enter')
      await page.getByTestId('option-math-a-counting-022-prefix-aa-c').click()
      await expect(page.getByTestId('answer-math-a-counting-022-prefix-aa')).toBeVisible()
      previousPartialUrl = page.url()
    }
    await gotoReady(page, theme)
    await expect(page.getByRole('heading', { name: /^36｜/ })).toBeVisible()
    await expect(page.getByTestId('math-topic-question-nav').locator('button')).toHaveCount(stepB ? 11 : 6)
    if (zh) {
      await openQuestion(page, 41)
      await openQuestion(page, 36)
    }
    const figure = page.getByTestId('counting-permutations-figure')
    const stage = (name: string) => figure.getByTestId(`counting-permutation-${name}`)
    for (const [index, subproblems] of questions.entries()) {
      const number = 36 + index
      await expect(page.getByRole('heading', { name: new RegExp(`^${number}｜`) })).toBeVisible()
      for (const [subproblem, decisions] of subproblems.entries()) {
        await expect(figure).toBeVisible()
        const stem = page.getByTestId('standard-problem').locator('.question-paper')
        await expect(stem).toContainText(`(${subproblem + 1})`)
        await expect(stem).not.toContainText(`(${subproblem + 2})`)
        if (number === 39 && subproblem === 1) await expect(stage('driver-vacancies')).toHaveCount(0)
        if (number === 40 && subproblem === 1) await expect(stage('leading-options')).toHaveCount(0)
        for (const [index, [key, correct]] of decisions.entries()) {
          const id = `math-a-counting-0${number}-${key}`
          const target = page.getByTestId(`blank-${id}`)
          const answer = page.getByTestId(`answer-${id}`)
          const option = (label: string) => page.getByTestId(`option-${id}-${label}`)
          if (decisions[index + 1]) {
            await expect(page.getByTestId(`blank-math-a-counting-0${number}-${decisions[index + 1][0]}`)).toHaveCount(0)
          }
          if (key === 'permutation-meaning' || key === 'number-slots') await expect(stage('ordered-slots')).toHaveCount(0)
          if (key === 'multiple-three-groups') await expect(stage('digit-groups')).toHaveCount(0)
          const before = await figure.innerHTML()
          await target.press('Enter')
          if (key === 'permutation-meaning') {
            await expect(page.getByRole('group', { name: zh ? '左下标5，P，右下标3' : '左の添字5、P、右の添字3' })).toBeVisible()
          }
          if (key === 'multiple-three-groups') {
            await expect(option('a')).toHaveAccessibleName(
              zh ? 'A。0、1、2为一组。0、2、4为一组' : 'A。0、1、2の組。0、2、4の組',
            )
          }
          const errors = ['a', 'b', 'c', 'd'].filter(label => label !== correct)
          const hint = page.getByTestId(`math-practice-hint-${id}`)
          for (const wrong of width === 1440 ? errors : errors.slice(0, 1)) {
            await option(wrong).click()
            await expect(hint.locator('p')).toContainText(/\S/)
            expect(await figure.innerHTML()).toBe(before)
            await expect(answer).toHaveCount(0)
          }
          const resume = zh && ['last-digit-five', 'multiple-three-groups'].includes(key)
          if (resume) {
            await resumeQuestion(page, number)
            await target.press('Enter')
            await expect(hint.locator('p')).toContainText(/\S/)
          }
          await option(correct).click()
          await expect(answer).toBeVisible()
          if (resume) {
            await resumeQuestion(page, number)
            await expect(answer).toBeVisible()
          }
          if (key === 'permutation-meaning' || key === 'number-slots') await expect(stage('ordered-slots')).toBeVisible()
          if (key === 'driver-restricted') await expect(stage('driver-vacancies')).toBeVisible()
          if (key === 'last-digit-five' || key === 'parity-last') {
            await expect(stage('ending-branches')).toBeVisible()
            await expect(stage('branch-breakdown')).toHaveCount(0)
            await expect(stage('branch-detail')).toHaveCount(0)
          }
          if (key === 'multiple-three-groups') {
            await expect(stage('digit-groups').locator('[data-digit-group]')).toHaveCount(4)
            await expect(stage('group-breakdown')).toHaveCount(0)
            await expect(stage('group-detail')).toHaveCount(0)
            await expect(answer.getByRole('group', {
              name: zh ? '0、1、2为一组。0、2、4为一组。1、2、3为一组。2、3、4为一组'
                : '0、1、2の組。0、2、4の組。1、2、3の組。2、3、4の組',
            })).toBeVisible()
          }
          if (key === 'three-digit-multiples') await expect(stage('group-breakdown')).toContainText('20')
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
        }
        if (subproblem < subproblems.length - 1) await page.getByTestId('counting-next-subproblem').click()
      }
      await expect(page.getByTestId('math-practice-complete')).toBeVisible()
      if (number < 41) await page.getByTestId('math-practice-next-question').click()
    }
    if (stepB) {
      await page.getByTestId('math-practice-next-question').click()
      await expect(page.getByRole('heading', { name: /^42｜/ })).toBeVisible()
      await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic'))
    } else {
      await page.getByTestId('math-practice-back-to-themes').click()
    }
    await expect(page.getByTestId('math-topic-counting-permutations')).toContainText(stepB ? '11' : '6')
    await expect(page.getByTestId('math-topic-counting-sum-product')).toContainText('14')
    await expect(page.getByTestId('math-topic-counting-research')).toContainText('2')
    await expect(page.getByTestId('math-topic-counting-foundation')).toContainText('8')
    if (zh) {
      await page.getByTestId('math-topic-counting-sum-product').click()
      await expect(page.getByTestId('answer-math-a-counting-022-prefix-aa')).toBeVisible()
      expect(page.url()).toBe(previousPartialUrl)
      await gotoReady(page, appRoute(`/learning/session/${previous.sessionId}`))
      await expect(page.getByTestId('math-practice-complete')).toBeVisible()
      const state = await page.evaluate(storageKey => JSON.parse(localStorage.getItem(storageKey)!).state, key)
      expect(state.learningSessions[previous.sessionId]).toEqual(previous)
      expect(state.learningAttempts.filter((item: { sessionId: string }) => item.sessionId === previous.sessionId)).toEqual([previous])
    }
  })
}
