import { expect, test, type Page } from '@playwright/test'
import { appRoute, gotoReady, reloadReady } from './helpers'

const questions = [
  [[['threshold-prefix', 'b'], ['threshold-total', 'd']], [['even-endings', 'a'], ['even-threshold-total', 'c']]],
  [[['adult-block', 'a'], ['adult-block-total', 'b']], [['two-blocks', 'd'], ['two-blocks-total', 'c']],
    [['children-at-ends', 'b'], ['ends-total', 'd']], [['child-gaps', 'a'], ['nonadjacent-children', 'c']]],
  [[['alternate-start', 'b'], ['alternate-total', 'd']]],
  [[['consonant-complement', 'a'], ['consonant-ends-total', 'c']], [['two-between-span', 'd'], ['two-between-total', 'b']]],
  [[['first-letter-block', 'a'], ['second-letter-block', 'c'], ['third-letter-block', 'b'], ['lex-row', 'd']],
    [['lex-before', 'a'], ['lex-rank', 'c']]],
] as const

async function openQuestion(page: Page, number: number) {
  await page.getByTestId(`math-topic-question-${number - 35}`).click()
  await expect(page.getByRole('heading', { name: new RegExp(`^${number}｜`) })).toBeVisible()
}

for (const width of [320, 390, 430, 1440]) {
  test(`permutations continued preserves 24 decisions and stages at ${width}px`, async ({ page }) => {
    test.setTimeout(180_000)
    await page.setViewportSize({ width, height: 920 })
    const zh = width === 390
    await page.addInitScript(({ key, language }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify({ state: { settings: { language } }, version: 1 }))
      }
    }, { key: process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store', language: zh ? 'zh' : 'ja' })
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-permutations'))
    await expect(page.getByRole('heading', { name: /^36｜/ })).toBeVisible()
    await expect(page.getByTestId('math-topic-question-nav').locator('button')).toHaveCount(11)
    await openQuestion(page, 46)
    await openQuestion(page, 42)
    const figure = page.getByTestId('counting-permutations-step-b-figure')
    const stage = (name: string) => figure.getByTestId(`counting-permutation-step-b-${name}`)

    for (const [question, subproblems] of questions.entries()) {
      const number = 42 + question
      await expect(page.getByRole('heading', { name: new RegExp(`^${number}｜`) })).toBeVisible()
      for (const [subproblem, decisions] of subproblems.entries()) {
        await expect(figure).toBeVisible()
        const paper = page.getByTestId('standard-problem').locator('.question-paper')
        if (subproblems.length > 1) {
          await expect(paper).toContainText(`(${subproblem + 1})`)
          await expect(paper).not.toContainText(`(${subproblem + 2})`)
        }
        if (number === 43 && subproblem === 3) {
          await expect(stage('neutral-slots').locator('li')).toHaveCount(8)
          await expect(stage('child-gaps')).toHaveCount(0)
        }
        if (number === 42) {
          await expect(stage('threshold-prefix')).toHaveCount(0)
          await expect(stage('even-endings')).toHaveCount(0)
        }
        if (number === 44 || number === 45) {
          await expect(stage('neutral-slots').locator('li')).toHaveCount(number === 44 ? 8 : 9)
        }
        if (number === 46 && subproblem === 1) {
          await expect(stage('lex-prefix')).toHaveCount(0)
          await expect(stage('lex-before')).toHaveCount(0)
          await expect(stage('lex-rank')).toHaveCount(0)
        }
        for (const [index, [key, correct]] of decisions.entries()) {
          const id = `math-a-counting-0${number}-${key}`
          const target = page.getByTestId(`blank-${id}`)
          const answer = page.getByTestId(`answer-${id}`)
          const option = (label: string) => page.getByTestId(`option-${id}-${label}`)
          if (decisions[index + 1]) {
            await expect(page.getByTestId(`blank-math-a-counting-0${number}-${decisions[index + 1][0]}`)).toHaveCount(0)
          }
          const before = await figure.innerHTML()
          await target.press('Enter')
          if (key === 'lex-row') {
            for (const [index, sequence] of ['BAFCDE', 'BAFDCE', 'BAFDEC', 'BAFCED'].entries()) {
              const letter = 'ABCD'[index]
              await expect(option(letter.toLowerCase())).toHaveAccessibleName(`${letter}。${[...sequence].join('、')}`)
            }
          }
          const errors = ['a', 'b', 'c', 'd'].filter(label => label !== correct)
          const hint = page.getByTestId(`math-practice-hint-${id}`)
          for (const wrong of width === 1440 ? errors : errors.slice(0, 1)) {
            await option(wrong).click()
            await expect(hint.locator('p')).toContainText(/\S/)
            expect(await figure.innerHTML()).toBe(before)
            await expect(answer).toHaveCount(0)
          }
          const resume = zh && ['even-endings', 'child-gaps', 'third-letter-block', 'lex-before'].includes(key)
          if (resume) {
            const url = page.url()
            await openQuestion(page, 36)
            await openQuestion(page, number)
            expect(page.url()).toBe(url)
            await reloadReady(page)
            await target.press('Enter')
            await expect(hint.locator('p')).toContainText(/\S/)
          }
          await option(correct).click()
          await expect(answer).toBeVisible()
          if (resume) {
            await reloadReady(page)
            await expect(answer).toBeVisible()
          }
          if (key === 'threshold-prefix') {
            await expect(stage('threshold-prefix')).toContainText('3・5・6')
            await expect(stage('threshold-total')).toHaveCount(0)
          }
          if (key === 'even-endings') {
            await expect(stage('even-endings').locator('[data-thousands]')).toHaveCount(2)
            await expect(stage('even-total')).toHaveCount(0)
          }
          if (key === 'child-gaps') {
            await expect(stage('child-gaps').locator('[data-gap]')).toHaveCount(6)
            await expect(stage('row-total')).toHaveCount(0)
          }
          if (key === 'two-between-span') {
            await expect(stage('two-between-span')).toBeVisible()
            await expect(stage('two-between-total')).toHaveCount(0)
          }
          if (key === 'third-letter-block') {
            await expect(stage('lex-prefix')).toHaveAttribute('data-prefix', 'BAF')
            await expect(stage('lex-prefix')).toHaveAttribute('data-remaining-rank', '2')
            await expect(stage('lex-row')).toHaveCount(0)
          }
          if (key === 'first-letter-block' || key === 'second-letter-block') {
            const prefix = key === 'first-letter-block' ? 'B' : 'BA'
            await expect(stage('lex-prefix')).toHaveAttribute('data-prefix', prefix)
            await expect(stage('lex-prefix')).toHaveAttribute('data-remaining-rank', '20')
            await expect(figure.getByRole('img', { name: 'B、A、F、C、E、D' })).toHaveCount(0)
          }
          if (key === 'lex-row') {
            await expect(stage('lex-row')).toContainText('BAFCED')
            await expect(answer.getByRole('group', { name: 'B、A、F、C、E、D' })).toBeVisible()
          }
          if (key === 'lex-before') {
            await expect(stage('lex-before')).toContainText('632')
            await expect(stage('lex-rank')).toHaveCount(0)
          }
          if (key === 'lex-rank') await expect(stage('lex-rank')).toContainText('633')
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
        }
        if (subproblem < subproblems.length - 1) await page.getByTestId('counting-next-subproblem').click()
      }
      await expect(page.getByTestId('math-practice-complete')).toBeVisible()
      if (number < 46) await page.getByTestId('math-practice-next-question').click()
    }
    await page.getByTestId('math-practice-back-to-themes').click()
    await expect(page.getByTestId('math-topic-counting-permutations')).toContainText('11')
    await expect(page.getByTestId('math-topic-counting-sum-product')).toContainText('14')
    await expect(page.getByTestId('math-topic-counting-research')).toContainText('2')
    await expect(page.getByTestId('math-topic-counting-foundation')).toContainText('8')
  })
}
