import { expect, test, type Page } from '@playwright/test'
import { appRoute } from './helpers'

const decisions: readonly (readonly (readonly [string, string])[])[][] = [
  [[['two-count', 'b']], [['nine-count', 'c']], [['common-step', 'a'], ['common-count', 'd']], [['union-count', 'b']]],
  [[['eight-count', 'd']], [['twelve-count', 'b']], [['non-eight-count', 'c']], [['common-step', 'a'], ['common-count', 'd'], ['eight-only-count', 'b']], [['union-region', 'c'], ['neither-count', 'a']], [['common-region', 'd'], ['not-both-count', 'b']]],
  [[['union-count', 'd']], [['neither-count', 'a']], [['a-only-count', 'c']]],
]

const stepB = [
  [[['neither-count', 'b']], [['a-only-count', 'c']], [['a-count', 'a']]],
  [[['range-total', 'd'], ['multiples-eleven', 'b'], ['non-eleven', 'c']], [['common-step', 'a'], ['multiples-both', 'd'], ['eleven-only', 'b']]],
  [[['union-count', 'c'], ['both-count', 'a']], [['math-only', 'd']]],
  [[['a-only-percent', 'c']], [['neither-percent', 'b'], ['household-total', 'a']]],
  [[['both-max', 'd'], ['both-min', 'b']], [['neither-expression', 'c'], ['neither-max', 'd'], ['neither-min', 'a']]],
] as const

async function openCounting(page: Page, language: 'ja' | 'zh') {
  const storageKey = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
  await page.addInitScript(({ lang, storageKey }) => {
    if (!localStorage.getItem(storageKey)) {
      localStorage.setItem(storageKey, JSON.stringify({ state: { settings: { language: lang } }, version: 1 }))
    }
  }, { lang: language, storageKey })
  await page.goto(appRoute('/learning/setup?mode=practice&subject=math-1a'))
  await page.getByTestId('math-exercise-basic').click()
  await page.getByTestId('math-topic-counting-foundation').click()
}

test('STEP B opens from a completed P-001 session without recreating its attempt', async ({ page }) => {
  const storageKey = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
  const sessionId = 'saved-step-a-14'
  const questionId = 'math-a-counting-014'
  const completedAt = 1_795_000_000_000
  const answers = Object.fromEntries([['union-count', 'd'], ['neither-count', 'a'], ['a-only-count', 'c']].map(([id, answer]) => {
    const blankId = `${questionId}-${id}`
    return [blankId, {
      blankId, firstSelectedOptionIds: [`${blankId}-${answer}`], lastSelectedOptionIds: [`${blankId}-${answer}`],
      isFirstCorrect: true, resolved: true, attemptCount: 1, answeredAt: completedAt,
      responseMs: 100, explanationOpened: false, explanationReadMs: 0, revisitCount: 0,
    }]
  }))
  const session = {
    sessionId, questionId, questionRevision: 1, questionTitle: '14｜クイズの正解者', subject: 'math-1a',
    variant: 'detailed', startedAt: completedAt - 1000, completedAt, activeBlankId: null, countingSubproblemIndex: 2, answers,
  }
  await page.addInitScript(({ storageKey, session }) => {
    if (localStorage.getItem(storageKey)) return
    localStorage.setItem(storageKey, JSON.stringify({
      state: { learningSessions: { [session.sessionId]: session }, learningAttempts: [session] }, version: 1,
    }))
  }, { storageKey, session })
  await page.goto(appRoute(`/learning/session/${sessionId}`))
  await expect(page.getByTestId('math-practice-complete')).toBeVisible()
  await page.getByTestId('math-practice-next-question').click()
  await expect(page.getByRole('heading', { name: /^15｜/ })).toBeVisible()
  const stored = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).state, storageKey)
  expect(stored.learningSessions[sessionId]).toEqual(session)
  expect(stored.learningAttempts).toEqual([session])
})

async function choose(page: Page, question: number, blank: string, choice: string) {
  const id = `math-a-counting-0${question}-${blank}`
  await page.getByTestId(`blank-${id}`).click()
  await page.getByTestId(`option-${id}-${choice}`).click()
  return id
}

for (const width of [320, 390, 430, 1440]) {
  test(`Math A counting runs all 13 subproblems at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 920 })
    const language = width === 390 ? 'zh' : 'ja'
    await openCounting(page, language)
    const figure = page.getByTestId('counting-practice-figure')
    for (const [questionIndex, subproblems] of decisions.entries()) {
      const question = questionIndex + 12
      await expect(page.getByRole('heading', { name: new RegExp(`^${question}｜`) })).toBeVisible()
      for (const [subproblemIndex, blanks] of subproblems.entries()) {
        const paper = page.getByTestId('standard-problem').locator('.question-paper')
        await expect(paper).toContainText(`(${subproblemIndex + 1})`)
        await expect(paper).not.toContainText(`(${subproblemIndex + 2})`)
        if (question === 13 && subproblemIndex === 4) {
          await expect(figure).toHaveAttribute('data-variant', 'neutral')
          await expect(page.getByTestId('blank-math-a-counting-013-neither-count')).toHaveCount(0)
          await choose(page, 13, 'union-region', 'a')
          await expect(figure).toHaveAttribute('data-variant', 'neutral')
          await expect(page.getByTestId('math-practice-hint-math-a-counting-013-union-region')).toBeVisible()
          await page.reload()
          await expect(figure).toHaveAttribute('data-variant', 'neutral')
        }
        for (const [blank, answer] of blanks) {
          const id = await choose(page, question, blank, answer)
          await expect(page.getByTestId(`answer-${id}`)).toBeVisible()
          if (question === 13 && blank === 'union-region') {
            await expect(figure).toHaveAttribute('data-variant', 'union')
            await page.reload()
            await expect(figure).toHaveAttribute('data-variant', 'union')
            await page.getByTestId('counting-dependency-math-a-counting-013-common-count').click()
            await expect(page.getByTestId('counting-detail-math-a-counting-013-common-count')).toContainText('120')
            await expect(page.getByTestId('counting-dependency-math-a-counting-013-eight-only-count')).toHaveCount(0)
          }
        }
        if (question === 13 && subproblemIndex === 4) await expect(figure).toHaveAttribute('data-variant', 'outside')
        if (question === 13 && subproblemIndex === 5) await expect(figure).toHaveAttribute('data-variant', 'except-overlap')
        const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)
        expect(hasOverflow).toBe(false)
        if (subproblemIndex < subproblems.length - 1) await page.getByTestId('counting-next-subproblem').click()
      }
      await expect(page.getByTestId('math-practice-complete')).toBeVisible()
      if (question < 14) await page.getByTestId('math-practice-next-question').click()
    }
    if (await page.getByTestId('math-topic-question-4').isVisible()) {
      await page.getByTestId('math-practice-next-question').click()
      await expect(page.getByRole('heading', { name: /^15｜/ })).toBeVisible()
    } else {
      await page.getByTestId('math-practice-back-to-themes').click()
      await expect(page.getByTestId('math-topic-counting-foundation')).toBeVisible()
    }
  })

  test(`Math A counting STEP B runs all 20 decisions at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 920 })
    await openCounting(page, width === 390 ? 'zh' : 'ja')
    await page.getByTestId('math-topic-question-4').click()
    const figure = page.getByTestId('counting-practice-figure')
    for (const [questionIndex, subproblems] of stepB.entries()) {
      const question = questionIndex + 15
      await expect(page.getByRole('heading', { name: new RegExp(`^${question}｜`) })).toBeVisible()
      for (const [subproblemIndex, blanks] of subproblems.entries()) {
        if (question === 18 && subproblemIndex === 1) {
          await page.reload()
          await expect(figure).toHaveAttribute('data-variant', 'neutral')
          await expect(page.getByTestId('math-practice-dependency-links')).toHaveCount(0)
          await expect(page.getByTestId('answer-math-a-counting-018-a-only-percent')).toHaveCount(0)
        }
        if (question === 19) await expect(figure).toHaveAttribute('data-variant', 'neutral')
        if (question === 19 && subproblemIndex === 1) {
          await expect(page.getByTestId('math-practice-dependency-links')).toHaveCount(0)
        }
        const [first, firstCorrect] = blanks[0]
        const wrong = firstCorrect === 'a' ? 'b' : 'a'
        const wrongId = await choose(page, question, first, wrong)
        await expect(page.getByTestId(`math-practice-hint-${wrongId}`)).toBeVisible()
        await page.getByTestId(`option-${wrongId}-${firstCorrect}`).click()
        await expect(page.getByTestId(`answer-${wrongId}`)).toBeVisible()
        if (question === 19 && subproblemIndex === 0) {
          await expect(figure).toHaveAttribute('data-variant', 'nested')
          await expect(figure).not.toContainText('20')
        }
        for (const [blank, answer] of blanks.slice(1)) {
          if (question === 16 && blank === 'eleven-only') {
            await page.getByTestId('counting-dependency-math-a-counting-016-multiples-eleven').click()
            const detail = page.getByTestId('counting-detail-math-a-counting-016-multiples-eleven')
            await expect(detail).toContainText('45')
            await expect(detail).not.toContainText('456')
          }
          if (question === 19 && blank === 'neither-max') {
            await expect(page.getByTestId('counting-dependency-math-a-counting-019-both-max')).toBeVisible()
            await expect(page.getByTestId('counting-dependency-math-a-counting-019-both-min')).toHaveCount(0)
          }
          const id = await choose(page, question, blank, answer)
          await expect(page.getByTestId(`answer-${id}`)).toBeVisible()
          if (question === 19 && blank === 'neither-max') {
            await expect(figure).toHaveAttribute('data-variant', 'nested-outside')
            await page.reload()
            await expect(figure).toHaveAttribute('data-variant', 'nested-outside')
            await expect(page.getByTestId('counting-dependency-math-a-counting-019-both-max')).toHaveCount(0)
            await page.getByTestId('counting-dependency-math-a-counting-019-both-min').click()
            await expect(page.getByTestId('counting-detail-math-a-counting-019-both-min')).toContainText('55')
          }
        }
        if (question === 19) await expect(figure).toHaveAttribute('data-variant', subproblemIndex ? 'covered-zero' : 'covered')
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
        if (subproblemIndex < subproblems.length - 1) await page.getByTestId('counting-next-subproblem').click()
      }
      await expect(page.getByTestId('math-practice-complete')).toBeVisible()
      if (question < 19) await page.getByTestId('math-practice-next-question').click()
    }
    await page.getByTestId('math-practice-back-to-themes').click()
    await expect(page.getByTestId('math-topic-counting-foundation')).toContainText('8')
  })
}
