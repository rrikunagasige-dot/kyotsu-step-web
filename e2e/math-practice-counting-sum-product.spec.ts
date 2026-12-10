import { expect, test, type Page } from '@playwright/test'
import { appRoute, gotoReady, reloadReady } from './helpers'

const problems = [
  [[['prefix-aa', 'c'], ['prefix-ab', 'a'], ['prefix-ac', 'b'], ['prefix-ba', 'd'],
    ['prefix-bb', 'a'], ['prefix-bc', 'c'], ['prefix-ca', 'b'], ['prefix-cb', 'd']]],
  [[['stop-length', 'b'], ['four-throws', 'd'], ['five-throws', 'a'], ['stop-total', 'c']]],
  [[['two-total', 'd']], [['remaining-sum', 'b'], ['three-total', 'a']]],
  [[['sum-five-six', 'c']], [['sum-multiples', 'b'], ['sum-multiples-total', 'd']],
    [['sum-at-most', 'a']], [['product-at-least', 'c']]],
  [[['route-repeat', 'b']], [['route-distinct', 'd']]],
  [[['book-pairs', 'a']], [['expand-selection', 'c'], ['expand-terms', 'b']]],
] as const

const theme = '/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-sum-product'
const stepB = process.env.VITE_COUNTING_SUM_PRODUCT_STEP_B !== 'false'
const originalWords = [
  'aaa', 'aab', 'aac', 'aba', 'abb', 'abc', 'aca', 'acb', 'baa', 'bab',
  'bac', 'bba', 'bbc', 'bca', 'bcb', 'caa', 'cab', 'cba', 'cbb',
]

async function openQuestion(page: Page, number: number) {
  await page.getByTestId(`math-topic-question-${number - 21}`).click()
  await expect(page.getByRole('heading', { name: new RegExp(`^${number}｜`) })).toBeVisible()
}

async function returnToStage(page: Page, number: number) {
  const url = page.url()
  await openQuestion(page, number === 27 ? 22 : 27)
  await openQuestion(page, number)
  expect(page.url()).toBe(url)
  await reloadReady(page)
}

for (const width of [320, 390, 430, 1440]) {
  test(`counting and sum/product completes 25 decisions without premature visual clues at ${width}px`, async ({ page }) => {
    test.setTimeout(180_000)
    await page.setViewportSize({ width, height: 920 })
    const storageKey = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
    await page.addInitScript(({ key, language }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify({ state: { settings: { language } }, version: 1 }))
      }
    }, { key: storageKey, language: width === 390 ? 'zh' : 'ja' })
    await gotoReady(page, appRoute(theme))

    const figure = page.getByTestId('counting-sum-product-figure')
    const highlighted = figure.locator('[data-highlighted="true"]')
    await expect(page.getByRole('heading', { name: /^22｜/ })).toBeVisible()
    const firstSession = page.url()
    await expect(page.getByTestId('math-topic-question-nav').locator('button')).toHaveCount(stepB ? 14 : 6)
    if (width === 390) {
      await openQuestion(page, 27)
      await openQuestion(page, 22)
    }
    for (const [problemIndex, subproblems] of problems.entries()) {
      const number = problemIndex + 22
      await expect(page.getByRole('heading', { name: new RegExp(`^${number}｜`) })).toBeVisible()
      for (const [subproblemIndex, decisions] of subproblems.entries()) {
        await expect(figure).toBeVisible()
        const paper = page.getByTestId('standard-problem').locator('.question-paper')
        if (subproblems.length > 1) {
          await expect(paper).toContainText(`(${subproblemIndex + 1})`)
          await expect(paper).not.toContainText(`(${subproblemIndex + 2})`)
        }
        if (number === 24 || number === 25) await expect(highlighted).toHaveCount(0)
        if (number === 26) await expect(figure.getByTestId('counting-choice-calculation')).toHaveCount(0)

        for (const [decisionIndex, [blank, correct]] of decisions.entries()) {
          const id = `math-a-counting-0${number}-${blank}`
          const trigger = page.getByTestId(`blank-${id}`)
          const answer = page.getByTestId(`answer-${id}`)
          const next = decisions[decisionIndex + 1]?.[0]
          const before = await figure.innerHTML()
          if (blank === 'stop-length') await expect(figure.getByTestId('counting-toss-lengths')).toHaveCount(0)
          if (blank === 'stop-total') await expect(figure.getByTestId('counting-toss-terminals')).toHaveCount(0)
          if (blank === 'expand-selection') await expect(figure.getByTestId('counting-expansion-example')).toHaveCount(0)
          if (blank === 'expand-terms' || blank === 'route-distinct') {
            await expect(figure.getByTestId('counting-choice-calculation')).toHaveCount(0)
          }
          if (blank === 'sum-multiples-total' || blank === 'three-total') {
            await expect(figure.getByTestId('counting-dice-breakdown')).toHaveCount(0)
          }
          if (next) await expect(page.getByTestId(`blank-math-a-counting-0${number}-${next}`)).toHaveCount(0)
          await trigger.focus()
          await trigger.press('Enter')
          const option = (letter: string) => page.getByTestId(`option-${id}-${letter}`)
          const errors = ['a', 'b', 'c', 'd'].filter(letter => letter !== correct)
          const hints = new Set<string>()
          for (const wrong of width === 1440 ? errors : errors.slice(0, 1)) {
            await option(wrong).click()
            const hint = page.getByTestId(`math-practice-hint-${id}`)
            await expect(hint).toBeVisible()
            hints.add((await hint.innerText()).trim())
            expect(await figure.innerHTML()).toBe(before)
            await expect(answer).toHaveCount(0)
          }
          if (width === 1440) expect(hints.size).toBe(3)
          if (width === 390 && ['prefix-aa', 'stop-length', 'sum-multiples'].includes(blank)) {
            await returnToStage(page, number)
            await expect(trigger).toBeVisible()
            await trigger.press('Enter')
            await expect(page.getByTestId(`math-practice-hint-${id}`)).toBeVisible()
          }
          await option(correct).click()
          await expect(answer).toBeVisible()

          if (blank === 'prefix-aa') await expect(figure.locator('[data-word]')).toHaveCount(3)
          if (blank === 'four-throws') await expect(figure.getByTestId('counting-toss-resolved-4')).toBeVisible()
          if (blank === 'five-throws') await expect(figure.getByTestId('counting-toss-resolved-5')).toBeVisible()
          if (blank === 'remaining-sum') {
            await expect(figure.getByTestId('counting-dice-condition')).toContainText('6')
            await expect(highlighted).toHaveCount(0)
          }
          if (blank === 'sum-multiples') await expect(highlighted).toHaveCount(12)
          if (blank === 'expand-selection') await expect(figure.getByTestId('counting-expansion-example')).toContainText('apx')

          if (width === 390 && ['prefix-aa', 'four-throws', 'sum-multiples'].includes(blank)) {
            await returnToStage(page, number)
            await expect(answer).toBeVisible()
            if (blank === 'prefix-aa') await expect(figure.locator('[data-word]')).toHaveCount(3)
            if (blank === 'four-throws') await expect(figure.getByTestId('counting-toss-resolved-4')).toBeVisible()
            if (blank === 'sum-multiples') await expect(highlighted).toHaveCount(12)
          }
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
        }
        if (subproblemIndex < subproblems.length - 1) await page.getByTestId('counting-next-subproblem').click()
      }
      if (number === 22) {
        expect(await figure.locator('[data-word]').evaluateAll(words => words.map(word => word.getAttribute('data-word')))).toEqual(originalWords)
      }
      if (number === 23) {
        for (const [length, count] of [[3, 2], [4, 6], [5, 12]]) {
          await expect(figure.locator(`[data-terminal][data-throws="${length}"]`)).toHaveCount(count)
        }
      }
      await expect(page.getByTestId('math-practice-complete')).toBeVisible()
      if (number < 27) await page.getByTestId('math-practice-next-question').click()
    }
    if (stepB) {
      await page.getByTestId('math-practice-next-question').click()
      await expect(page.getByRole('heading', { name: /^28｜/ })).toBeVisible()
      await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic'))
    } else {
      await page.getByTestId('math-practice-back-to-themes').click()
    }
    await expect(page.getByTestId('math-topic-counting-foundation')).toContainText('8')
    if (process.env.VITE_COUNTING_RESEARCH !== 'false') {
      await expect(page.getByTestId('math-topic-counting-research')).toContainText('2')
    } else {
      await expect(page.getByTestId('math-topic-counting-research')).toHaveCount(0)
    }
    await expect(page.getByTestId('math-topic-counting-sum-product')).toContainText(stepB ? '14' : '6')
    await page.getByTestId('math-topic-counting-sum-product').click()
    await expect(page.getByRole('heading', { name: /^22｜/ })).toBeVisible()
    await expect(figure.locator('[data-word]')).toHaveCount(0)
    await gotoReady(page, firstSession)
    await expect(figure.locator('[data-word]')).toHaveCount(19)
  })
}
