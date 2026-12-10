import { expect, test, type Page } from '@playwright/test'
import { appRoute, gotoReady, reloadReady } from './helpers'

const questions = [
  [[['exponent-zero', 'b'], ['count-one', 'd'], ['sum-one', 'a']],
    [['factor-two', 'c'], ['count-two', 'b'], ['sum-two', 'd']],
    [['factor-three', 'a'], ['count-three', 'c'], ['sum-three', 'b']]],
  [[['odd-complement', 'd'], ['even-product', 'a']]],
  [[['distinct-rolls', 'c']], [['repeat-complement', 'a'], ['repeated-rolls', 'b']],
    [['product-complement', 'c'], ['product-three', 'd']], [['odd-sum-patterns', 'a'], ['odd-sum-total', 'b']]],
  [[['next-edges', 'c'], ['rolling-paths', 'a']], [['position-unit', 'b'], ['position-total', 'd']]],
  [[['fruit-complement', 'c'], ['fruit-total', 'd']]],
  [[['loop-junction', 'a'], ['loop-order', 'b'], ['loop-total', 'd']]],
  [[['amount-unit', 'b'], ['amount-one', 'c']], [['fifty-exchange', 'd'], ['amount-two', 'a']],
    [['overlap-example', 'b'], ['amount-three', 'c']]],
  [[['coin-equation', 'd'], ['hundred-choices', 'a'], ['payment-combinations', 'b']]],
] as const

const theme = '/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-sum-product'

async function openQuestion(page: Page, number: number) {
  await page.getByTestId(`math-topic-question-${number - 21}`).click()
  await expect(page.getByRole('heading', { name: new RegExp(`^${number}｜`) })).toBeVisible()
}

async function returnToStage(page: Page, number: number) {
  const url = page.url()
  await openQuestion(page, number === 35 ? 28 : 35)
  await openQuestion(page, number)
  expect(page.url()).toBe(url)
  await reloadReady(page)
}

for (const width of [320, 390, 430, 1440]) {
  test(`case counting STEP B preserves 36 decisions and staged results at ${width}px`, async ({ page }) => {
    test.setTimeout(180_000)
    await page.setViewportSize({ width, height: 920 })
    const storageKey = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
    await page.addInitScript(({ key, language }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify({ state: { settings: { language } }, version: 1 }))
      }
    }, { key: storageKey, language: width === 390 ? 'zh' : 'ja' })
    await gotoReady(page, appRoute(theme))
    await expect(page.getByRole('heading', { name: /^22｜/ })).toBeVisible()
    await expect(page.getByTestId('math-topic-question-nav').locator('button')).toHaveCount(14)
    const priorSessionUrl = page.url()
    await page.getByTestId('blank-math-a-counting-022-prefix-aa').press('Enter')
    await page.getByTestId('option-math-a-counting-022-prefix-aa-c').click()
    await expect(page.getByTestId('answer-math-a-counting-022-prefix-aa')).toBeVisible()
    await openQuestion(page, 35)
    await openQuestion(page, 28)

    const figure = page.getByTestId('counting-step-b-figure')
    const references = page.getByTestId('math-practice-dependency-links')
    for (const [questionIndex, subproblems] of questions.entries()) {
      const number = questionIndex + 28
      await expect(page.getByRole('heading', { name: new RegExp(`^${number}｜`) })).toBeVisible()
      for (const [subproblemIndex, decisions] of subproblems.entries()) {
        await expect(figure).toBeVisible()
        await expect(references).toHaveCount(0)
        const paper = page.getByTestId('standard-problem').locator('.question-paper')
        if (subproblems.length > 1) {
          await expect(paper).toContainText(`(${subproblemIndex + 1})`)
          await expect(paper).not.toContainText(`(${subproblemIndex + 2})`)
        }
        if (number === 28) {
          await expect(figure.getByTestId('counting-divisor-exponents')).toHaveCount(0)
          await expect(figure.getByTestId('counting-divisor-sum')).toHaveCount(0)
        }
        if (number === 31) {
          await expect(figure.locator('[data-roll-path]')).toHaveCount(0)
          await expect(figure.locator('[data-endpoint]')).toHaveCount(0)
        }
        if (number === 33) await expect(figure.getByTestId('counting-loop-directions')).toHaveCount(0)
        if (number === 34) await expect(figure.getByTestId('counting-coin-amounts')).toHaveCount(0)
        if (number === 35) {
          await expect(figure.getByTestId('counting-coin-amounts')).toHaveCount(0)
          await expect(figure.getByTestId('counting-payment-rows')).toHaveCount(0)
        }
        for (const [decisionIndex, [blank, correct]] of decisions.entries()) {
          const id = `math-a-counting-0${number}-${blank}`
          const target = page.getByTestId(`blank-${id}`)
          const option = (letter: string) => page.getByTestId(`option-${id}-${letter}`)
          const answer = page.getByTestId(`answer-${id}`)
          const next = decisions[decisionIndex + 1]?.[0]
          if (next) await expect(page.getByTestId(`blank-math-a-counting-0${number}-${next}`)).toHaveCount(0)
          const snapshot = await figure.innerHTML()
          await target.press('Enter')
          const errors = ['a', 'b', 'c', 'd'].filter(letter => letter !== correct)
          const hint = page.getByTestId(`math-practice-hint-${id}`)
          for (const wrong of width === 1440 ? errors : errors.slice(0, 1)) {
            await option(wrong).click()
            await expect(hint.locator('p')).toContainText(/\S/)
            await expect(answer).toHaveCount(0)
            expect(await figure.innerHTML()).toBe(snapshot)
          }
          if (blank === 'repeat-complement' || blank === 'position-unit') await expect(references).toHaveCount(0)
          if (width === 390 && ['repeat-complement', 'position-unit', 'fifty-exchange'].includes(blank)) {
            await returnToStage(page, number)
            await target.press('Enter')
            await expect(hint).toBeVisible()
          }
          await option(correct).click()
          await expect(answer).toBeVisible()

          if (['count-one', 'count-two', 'count-three'].includes(blank)) {
            await expect(figure.getByTestId('counting-divisor-exponents')).toBeVisible()
            await expect(figure.getByTestId('counting-divisor-sum')).toHaveCount(0)
          }
          if (width === 390 && ['repeat-complement', 'position-unit', 'fifty-exchange'].includes(blank)) {
            await returnToStage(page, number)
            await expect(answer).toBeVisible()
          }
          if (blank === 'repeat-complement' || blank === 'position-unit') {
            const source = blank === 'repeat-complement' ? '030-distinct-rolls' : '031-rolling-paths'
            const value = blank === 'repeat-complement' ? '120' : '12'
            await expect(references.locator('button')).toHaveCount(1)
            await expect(references).toContainText(value)
            await references.getByTestId(`counting-dependency-math-a-counting-${source}`).click()
            await expect(references.getByTestId(`counting-detail-math-a-counting-${source}`)).toContainText(value)
          }
          if (blank === 'position-unit') {
            await expect(figure.getByTestId('counting-roll-example')).toBeVisible()
            await expect(figure.locator('[data-roll-path]')).toHaveCount(2)
            await expect(figure.locator('[data-endpoint]')).toHaveCount(1)
          }
          if (blank === 'position-total') {
            await expect(figure.getByTestId('counting-roll-overview')).toBeVisible()
            await expect(figure.locator('[data-roll-path]')).toHaveCount(12)
            await expect(figure.locator('[data-endpoint][data-route-count="1"]')).toHaveCount(6)
            await expect(figure.locator('[data-endpoint][data-route-count="2"]')).toHaveCount(3)
          }
          if (blank === 'loop-order') await expect(figure.getByTestId('counting-loop-directions')).toHaveCount(0)
          if (blank === 'loop-total') await expect(figure.getByTestId('counting-loop-directions')).toBeAttached()
          if (blank === 'fifty-exchange') {
            await expect(figure.getByTestId('counting-coin-bases')).toBeVisible()
            await expect(figure.getByTestId('counting-coin-amounts')).toHaveCount(0)
          }
          if (blank === 'hundred-choices') {
            await expect(figure.getByTestId('counting-payment-rows').locator('tbody th')).toHaveText(['0', '1', '2'])
            await expect(figure.getByTestId('counting-payment-rows').locator('tbody td')).toHaveCount(0)
          }
          if (blank === 'payment-combinations') {
            await expect(figure.getByTestId('counting-payment-breakdown')).toContainText('6＋4＋2＝12')
          }
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
        }
        if (subproblemIndex < subproblems.length - 1) await page.getByTestId('counting-next-subproblem').click()
      }
      await expect(page.getByTestId('math-practice-complete')).toBeVisible()
      if (number < 35) await page.getByTestId('math-practice-next-question').click()
    }
    await page.getByTestId('math-practice-back-to-themes').click()
    await expect(page.getByTestId('math-topic-counting-sum-product')).toContainText('14')
    await expect(page.getByTestId('math-topic-counting-foundation')).toContainText('8')
    await expect(page.getByTestId('math-topic-counting-research')).toContainText('2')
    await page.getByTestId('math-topic-counting-sum-product').click()
    await expect(page.getByRole('heading', { name: /^22｜/ })).toBeVisible()
    expect(page.url()).toBe(priorSessionUrl)
    await expect(page.getByTestId('answer-math-a-counting-022-prefix-aa')).toBeVisible()
  })
}
