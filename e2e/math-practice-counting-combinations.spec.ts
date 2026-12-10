import { expect, test, type Page } from '@playwright/test'
import { appRoute, gotoReady, reloadReady } from './helpers'

const extended = process.env.VITE_COUNTING_COMBINATION_GROUPS_ROUTES !== 'false'
const strings = extended && process.env.VITE_COUNTING_COMBINATION_STRINGS_NECKLACES !== 'false'
const cardCount = strings ? 14 : extended ? 10 : 6

const questions = [
  [[['order-equivalence', 'b'], ['choose-six-three', 'd']], [['choose-all-seven', 'a']],
    [['choose-one-seven', 'c']], [['choose-zero-five', 'b']], [['choose-complement', 'd'], ['choose-large-value', 'a']],
    [['choose-symbolic', 'c']]],
  [[['postcards-total', 'b']], [['heads-positions', 'd'], ['heads-total', 'a']]],
  [[['heptagon-triangles', 'c']], [['heptagon-quadrilaterals', 'b']], [['diagonal-omit', 'd'], ['diagonal-total', 'a']]],
  [[['parallel-selection', 'c'], ['parallelogram-total', 'b']]],
  [[['letters-identical', 'd'], ['multiset-seven-total', 'a']], [['kumamoto-total', 'c']]],
  [[['all-four-total', 'b']], [['two-of-each-total', 'd']], [['at-least-one-complement', 'a'], ['at-least-one-total', 'c']],
    [['both-fixed-count', 'b'], ['both-fixed-total', 'd']], [['one-in-one-out', 'a'], ['one-in-one-out-total', 'c']]],
] as const

const dependentFigureStages: Record<string, string> = {
  'choose-all-seven': 'choose-all-example',
  'choose-zero-five': 'choose-empty-example',
  'choose-complement': 'choose-complement',
  'choose-symbolic': 'choose-symbolic',
  'heads-positions': 'heads-example',
  'heads-total': 'heads-total',
  'heptagon-triangles': 'heptagon-triangles',
  'heptagon-quadrilaterals': 'heptagon-quadrilaterals',
  'diagonal-omit': 'diagonal-examples',
  'diagonal-total': 'diagonal-total',
  'parallel-selection': 'parallel-selection',
  'parallelogram-total': 'parallelogram-total',
  'letters-identical': 'letters-identical',
  'kumamoto-total': 'kumamoto-repeats',
  'at-least-one-complement': 'at-least-one-complement',
  'both-fixed-count': 'both-fixed-count',
  'one-in-one-out': 'one-in-one-out',
}

async function openQuestion(page: Page, number: number) {
  await page.getByTestId('math-topic-question-' + (number - 63)).click()
  await expect(page.getByRole('heading', { name: new RegExp('^' + number + '｜') })).toBeVisible()
}

async function setLanguage(page: Page, language: 'ja' | 'zh') {
  await page.addInitScript(({ key, locale }) => {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({ state: { settings: { language: locale } }, version: 1 }))
    }
  }, { key: process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store', locale: language })
}

for (const width of [320, 390, 430, 1440]) {
  test('combinations stages all 28 decisions at ' + width + 'px', async ({ page }) => {
    test.setTimeout(180_000)
    const zh = width === 390
    await page.setViewportSize({ width, height: 920 })
    await setLanguage(page, zh ? 'zh' : 'ja')
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-combinations'))
    await expect(page.getByRole('heading', { name: /^64｜/ })).toBeVisible()
    await expect(page.getByTestId('math-topic-question-nav').locator('button')).toHaveCount(cardCount)
    const figure = page.getByTestId('counting-combinations-figure')
    const stage = (name: string) => figure.getByTestId('counting-combinations-' + name)
    const references = page.getByTestId('math-practice-dependency-links')
    const reference = references.getByTestId('counting-dependency-math-a-counting-069-all-four-total')

    for (const [question, subproblems] of questions.entries()) {
      const number = 64 + question
      await expect(page.getByRole('heading', { name: new RegExp('^' + number + '｜') })).toBeVisible()
      for (const [subproblem, decisions] of subproblems.entries()) {
        await expect(figure).toBeVisible()
        await expect(references).toHaveCount(0)
        if (number === 65 && subproblem === 1) {
          await expect(stage('coin-slots').locator('[data-toss]')).toHaveCount(10)
          await expect(stage('coin-slots').locator('[data-face]')).toHaveCount(0)
        }
        if (number === 66) await expect(stage('heptagon').locator('[data-vertex]')).toHaveCount(7)
        if (number === 68 && subproblem === 1) await expect(stage('letters-identical')).toHaveCount(0)
        if (number === 69 && subproblem > 2) {
          await expect(stage('people-slots').locator('[data-people-slot="open"]')).toHaveCount(4)
          await expect(stage('people-slots').locator('[data-people-slot="fixed"]')).toHaveCount(0)
        }

        for (const [index, [key, correct]] of decisions.entries()) {
          const id = 'math-a-counting-0' + number + '-' + key
          const target = page.getByTestId('blank-' + id)
          const answer = page.getByTestId('answer-' + id)
          const option = (label: string) => page.getByTestId('option-' + id + '-' + label)
          const next = decisions[index + 1]?.[0]
          if (next) await expect(page.getByTestId('blank-math-a-counting-0' + number + '-' + next)).toHaveCount(0)
          const shown = dependentFigureStages[key]
          if (shown) await expect(stage(shown)).toHaveCount(0)

          const before = await figure.innerHTML()
          await target.press('Enter')
          if (key === 'choose-symbolic') {
            const label = zh ? '左下标n＋1、C、右下标n−1' : '左の添字n＋1、C、右の添字n−1'
            await expect(figure.getByRole('img', { name: label })).toBeVisible()
            await expect(page.getByRole('group', { name: label })).toBeVisible()
          }
          const errors = ['a', 'b', 'c', 'd'].filter(label => label !== correct)
          const hint = page.getByTestId('math-practice-hint-' + id)
          const hints = new Set<string>()
          for (const wrong of width === 1440 ? errors : errors.slice(0, 1)) {
            await option(wrong).click()
            await expect(hint.locator('p')).toContainText(/\S/)
            hints.add(await hint.locator('p').innerText())
            expect(await figure.innerHTML()).toBe(before)
            await expect(answer).toHaveCount(0)
          }
          if (width === 1440) expect(hints.size).toBe(3)
          if (key === 'at-least-one-complement') await expect(references).toHaveCount(0)

          const resume = zh && ['heads-positions', 'kumamoto-total', 'at-least-one-complement'].includes(key)
          if (resume) {
            await openQuestion(page, 64)
            await openQuestion(page, number)
            await reloadReady(page)
            if (shown) await expect(stage(shown)).toHaveCount(0)
            await expect(references).toHaveCount(0)
            await target.press('Enter')
            await expect(hint.locator('p')).toContainText(/\S/)
          }
          await option(correct).click()
          await expect(answer).toBeVisible()
          if (resume) await reloadReady(page)
          if (shown) await expect(stage(shown)).toBeVisible()

          if (key === 'heads-positions') {
            const heads = stage('coin-slots').locator('[data-toss][data-face="heads"]')
            expect(await heads.evaluateAll(nodes => nodes.map(node => node.getAttribute('data-toss')))).toEqual(['2', '5', '9'])
            await expect(stage('heads-total')).toHaveCount(0)
          }
          if (key === 'diagonal-omit') {
            await expect(stage('heptagon').locator('[data-edge-example="AB"]')).toHaveCount(1)
            await expect(stage('heptagon').locator('[data-diagonal-example="AD"]')).toHaveCount(1)
            await expect(stage('heptagon').locator('[data-diagonal]')).toHaveCount(0)
          }
          if (key === 'diagonal-total') await expect(stage('heptagon').locator('[data-diagonal]')).toHaveCount(14)
          if (key === 'parallel-selection') {
            for (const direction of ['horizontal', 'oblique']) {
              await expect(stage('parallel-grid').locator('[data-parallel-direction="' + direction + '"][data-selected="true"]')).toHaveCount(2)
            }
          }
          if (key === 'at-least-one-complement') {
            await expect(references.getByRole('button')).toHaveCount(1)
            await expect(reference).toHaveAttribute('aria-expanded', 'false')
            await expect(references).not.toContainText('210')
            await expect(figure).not.toContainText('210')
            await reference.click()
            const detail = references.getByTestId('counting-detail-math-a-counting-069-all-four-total')
            await expect(detail).toContainText('210')
            await reference.click()
            await expect(detail).toHaveCount(0)
            expect(await references.ariaSnapshot()).not.toContain('210')
            expect(await figure.ariaSnapshot()).not.toContain('210')
          }
          if (key === 'both-fixed-count' || key === 'one-in-one-out') {
            await expect(stage('people-slots').locator('[data-people-slot="open"]')).toHaveCount(key === 'both-fixed-count' ? 2 : 3)
          }
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
        }
        if (subproblem < subproblems.length - 1) await page.getByTestId('counting-next-subproblem').click()
      }
      await expect(page.getByTestId('math-practice-complete')).toBeVisible()
      if (number < 69) await page.getByTestId('math-practice-next-question').click()
    }
    if (extended) {
      await page.getByTestId('math-practice-next-question').click()
      await expect(page.getByRole('heading', { name: /^70｜/ })).toBeVisible()
      await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic'))
    } else {
      await page.getByTestId('math-practice-back-to-themes').click()
    }
    await expect(page.getByTestId('math-topic-counting-combinations')).toContainText(String(cardCount))
    await expect(page.getByTestId('math-topic-counting-circular-repeated')).toContainText('17')
  })
}
