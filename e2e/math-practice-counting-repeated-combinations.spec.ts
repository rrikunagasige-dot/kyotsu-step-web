import { expect, test, type Page } from '@playwright/test'
import type { LearningAttempt } from '../src/domain/attempts'
import { appRoute, gotoReady, reloadReady } from './helpers'

const questions = [
  [[['apple-separators', 'd'], ['zero-share-example', 'b'], ['apple-empty-total', 'a']],
    [['apple-remaining', 'c'], ['apple-positive-total', 'b']]],
  [[['ballot-unit', 'c'], ['vote-model', 'd'], ['vote-total', 'a']]],
  [[['nonnegative-model', 'a'], ['nonnegative-solutions', 'c']], [['positive-transform', 'd'], ['positive-solutions', 'b']]],
  [[['strict-order-unique', 'd'], ['strict-die-total', 'a']],
    [['repeated-die-case', 'b'], ['die-separators', 'c'], ['weak-die-total', 'd']]],
] as const

async function openQuestion(page: Page, number: number) {
  await page.getByTestId('math-topic-question-' + (number - 77)).click()
  await expect(page.getByRole('heading', { name: new RegExp('^' + number + '｜') })).toBeVisible()
}

function savedAttempts(page: Page, storage: string): Promise<LearningAttempt[]> {
  return page.evaluate(key => {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved).state.learningAttempts : []
  }, storage)
}

const staged = new Set([
  'apple-separators', 'zero-share-example', 'apple-remaining', 'ballot-unit', 'vote-model',
  'nonnegative-model', 'positive-transform', 'repeated-die-case', 'die-separators',
])

for (const width of [320, 390, 430, 1440]) {
  test('repeated combinations stages all 17 research decisions at ' + width + 'px', async ({ page }) => {
    test.setTimeout(180_000)
    const zh = width === 390
    const storage = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
    await page.setViewportSize({ width, height: 920 })
    await page.addInitScript(({ key, language }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify({ state: { settings: { language } }, version: 1 }))
      }
    }, { key: storage, language: zh ? 'zh' : 'ja' })
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-foundation'))
    await page.getByTestId('math-topic-question-3').click()
    await expect(page.getByRole('heading', { name: /^14｜/ })).toBeVisible()
    for (const [index, [key, correct]] of [['union-count', 'd'], ['neither-count', 'a'], ['a-only-count', 'c']].entries()) {
      const id = 'math-a-counting-014-' + key
      await page.getByTestId('blank-' + id).press('Enter')
      await page.getByTestId('option-' + id + '-' + correct).click()
      if (index < 2) await page.getByTestId('counting-next-subproblem').click()
    }
    await expect(page.getByTestId('math-practice-complete')).toBeVisible()
    const ordinaryAttempts = await savedAttempts(page, storage)
    expect(ordinaryAttempts.map(attempt => attempt.questionId)).toEqual(['math-a-counting-014'])
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-combinations'))
    await expect(page.getByRole('heading', { name: /^64｜/ })).toBeVisible()
    const normalUrl = page.url()
    await page.getByTestId('blank-math-a-counting-064-order-equivalence').press('Enter')
    await page.getByTestId('option-math-a-counting-064-order-equivalence-b').click()
    await expect(page.getByTestId('answer-math-a-counting-064-order-equivalence')).toBeVisible()
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-repeated-combinations'))
    await expect(page.getByRole('heading', { name: /^78｜/ })).toBeVisible()
    await expect(page.getByTestId('math-topic-question-nav').locator('button')).toHaveCount(4)
    const figure = page.getByTestId('counting-repeated-combinations-figure')
    const stage = (name: string) => figure.getByTestId('counting-repeated-combinations-' + name)
    const references = page.getByTestId('math-practice-dependency-links')

    for (const [offset, subproblems] of questions.entries()) {
      const number = 78 + offset
      await expect(page.getByRole('heading', { name: new RegExp('^' + number + '｜') })).toBeVisible()
      for (const [subproblem, decisions] of subproblems.entries()) {
        await expect(figure).toBeVisible()
        await expect(references).toHaveCount(0)
        for (const [index, [key, correct]] of decisions.entries()) {
          const id = 'math-a-counting-0' + number + '-' + key
          const target = page.getByTestId('blank-' + id)
          const answer = page.getByTestId('answer-' + id)
          const option = (label: string) => page.getByTestId('option-' + id + '-' + label)
          const next = decisions[index + 1]?.[0]
          if (next) await expect(page.getByTestId('blank-math-a-counting-0' + number + '-' + next)).toHaveCount(0)
          if (staged.has(key)) await expect(stage(key)).toHaveCount(0)
          const before = await figure.innerHTML()
          const beforeSpeech = await figure.ariaSnapshot()
          await target.press('Enter')
          const errors = ['a', 'b', 'c', 'd'].filter(label => label !== correct)
          const hint = page.getByTestId('math-practice-hint-' + id)
          for (const wrong of width === 1440 ? errors : errors.slice(0, 1)) {
            await option(wrong).click()
            await expect(hint.locator('p')).toContainText(/\S/)
            expect(await figure.innerHTML()).toBe(before)
            expect(await figure.ariaSnapshot()).toBe(beforeSpeech)
            await expect(answer).toHaveCount(0)
          }
          const resume = zh && ['apple-remaining', 'positive-transform', 'die-separators'].includes(key)
          if (resume) {
            await openQuestion(page, number === 78 ? 79 : 78)
            await openQuestion(page, number)
            await expect(stage(key)).toHaveCount(0)
            await reloadReady(page)
            await expect(stage(key)).toHaveCount(0)
            await target.press('Enter')
            await expect(hint.locator('p')).toContainText(/\S/)
          }
          await option(correct).click()
          await expect(answer).toBeVisible()
          if (resume) {
            await openQuestion(page, number === 78 ? 79 : 78)
            await openQuestion(page, number)
            await expect(answer).toBeVisible()
            await expect(stage(key)).toBeVisible()
            await reloadReady(page)
            await expect(answer).toBeVisible()
          }
          if (staged.has(key)) await expect(stage(key)).toBeVisible()
          if (key === 'apple-separators') await expect(stage('zero-share-example')).toHaveCount(0)
          if (key === 'zero-share-example') {
            for (const [example, counts] of Object.entries({ middle: [1, 0, 4], edge: [0, 1, 4] })) {
              const diagram = stage(key).locator('[data-zero-example="' + example + '"]')
              for (const [i, count] of counts.entries()) {
                await expect(diagram.locator('[data-compartment="' + (i + 1) + '"]')).toContainText(count + (zh ? '个' : '個'))
              }
              const spoken = await diagram.ariaSnapshot()
              expect(spoken).toContain(zh ? '分到0个' : 'が0個')
              const tokens = await diagram.locator('[data-token]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-token')))
              expect(tokens.slice(0, 3)).toEqual(example === 'middle' ? ['dot', 'divider', 'divider'] : ['divider', 'dot', 'divider'])
            }
          }
          if (key === 'vote-model' || key === 'nonnegative-model') {
            await expect(stage(key).locator('[data-token="dot"]')).toHaveCount(key === 'vote-model' ? 8 : 7)
            await expect(stage(key).locator('[data-token="divider"]')).toHaveCount(2)
          }
          if (key === 'apple-remaining' || key === 'positive-transform') {
            await expect(stage(key).locator('[data-reserved] [data-token="dot"]')).toHaveCount(3)
            await expect(stage(key).locator('[data-remaining] [data-token="dot"]')).toHaveCount(key === 'apple-remaining' ? 2 : 6)
          }
          if (key === 'positive-transform') expect(await stage(key).ariaSnapshot()).toContain('9−(1＋1＋1)＝6')
          if (key === 'repeated-die-case') {
            await expect(stage('die-separators')).toHaveCount(0)
            expect(await stage(key).ariaSnapshot()).toContain('1→1→2')
          }
          if (key === 'die-separators') {
            await expect(stage(key).locator('[data-compartment]')).toHaveCount(6)
            await expect(stage(key).locator('[data-token="dot"]')).toHaveCount(3)
            await expect(stage(key).locator('[data-token="divider"]')).toHaveCount(5)
            for (const [index, count] of [2, 1, 0, 0, 0, 0].entries()) {
              const compartment = stage(key).locator('[data-compartment="' + (index + 1) + '"]')
              await expect(compartment).toContainText(count + (zh ? '次' : '回'))
              const spoken = await compartment.ariaSnapshot()
              expect(spoken).toContain(zh ? '点数' + (index + 1) : '目' + (index + 1))
              expect(spoken).toContain(count + (zh ? '次' : '回'))
            }
          }
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
        }
        if (subproblem < subproblems.length - 1) await page.getByTestId('counting-next-subproblem').click()
      }
      await expect(page.getByTestId('math-practice-complete')).toBeVisible()
      if (number < 81) await page.getByTestId('math-practice-next-question').click()
    }
    await page.getByTestId('math-practice-back-to-themes').click()
    await expect(page.getByTestId('math-topic-counting-repeated-combinations')).toContainText('4')
    await expect(page.getByTestId('math-topic-counting-combinations')).toContainText('14')
    await expect(page.getByTestId('math-topic-counting-research')).toContainText('2')
    const attempts = await savedAttempts(page, storage)
    expect(attempts.slice(0, 1)).toEqual(ordinaryAttempts)
    expect(attempts.slice(1).map(attempt => attempt.questionId)).toEqual([
      'math-a-counting-078', 'math-a-counting-079', 'math-a-counting-080', 'math-a-counting-081',
    ])
    await gotoReady(page, normalUrl)
    await expect(page.getByTestId('answer-math-a-counting-064-order-equivalence')).toBeVisible()
  })
}
