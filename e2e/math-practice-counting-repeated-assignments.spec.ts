import { expect, test, type Page } from '@playwright/test'
import { appRoute, gotoReady, reloadReady } from './helpers'

const questions = [
  [[['first-digit-rules', 'b'], ['three-digit-repeat', 'd']],
    [['short-lengths', 'a'], ['up-to-three', 'c']],
    [['threshold-three', 'b'], ['threshold-tens', 'd'], ['under-123', 'a']]],
  [[['all-subsets', 'c']], [['fixed-elements', 'b'], ['fixed-subsets', 'd']]],
  [[['rooms-allowed-empty', 'a']], [['named-empty-cases', 'c'], ['named-groups-total', 'b']],
    [['unnamed-group-pair', 'd'], ['unnamed-groups-total', 'a']]],
  [[['three-rooms-total', 'c']], [['empty-categories', 'a'], ['exactly-one-empty', 'd'],
    ['exactly-two-empty', 'b'], ['named-three-total', 'c']]],
] as const

const resultLinks = {
  'short-lengths': ['060-three-digit-repeat', '48'],
  'named-empty-cases': ['062-rooms-allowed-empty', '1024'],
  'unnamed-group-pair': ['062-named-groups-total', '1022'],
  'empty-categories': ['063-three-rooms-total', '243'],
} as const

async function openQuestion(page: Page, number: number) {
  await page.getByTestId(`math-topic-question-${number - 46}`).click()
  await expect(page.getByRole('heading', { name: new RegExp(`^${number}｜`) })).toBeVisible()
}

for (const width of [320, 390, 430, 1440]) {
  test(`repeated assignments stages all 20 decisions and references at ${width}px`, async ({ page }) => {
    test.setTimeout(180_000)
    await page.setViewportSize({ width, height: 920 })
    const zh = width === 390
    await page.addInitScript(({ key, language }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify({ state: { settings: { language } }, version: 1 }))
      }
    }, { key: process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store', language: zh ? 'zh' : 'ja' })
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-circular-repeated'))
    await expect(page.getByRole('heading', { name: /^47｜/ })).toBeVisible()
    await expect(page.getByTestId('math-topic-question-nav').locator('button')).toHaveCount(17)
    const advancedCard = page.getByTestId('math-topic-question-17')
    await expect(advancedCard).toContainText(zh ? '拓展' : '発展')
    await expect(advancedCard).toHaveAccessibleName(zh ? /17.*拓展/ : /17.*発展/)
    await openQuestion(page, 63)
    await expect(page.getByRole('heading', { name: zh ? /63｜拓展/ : /63｜発展/ })).toBeVisible()
    await openQuestion(page, 60)
    const figure = page.getByTestId('counting-repeated-assignments-figure')
    const stage = (name: string) => figure.getByTestId(`counting-repeated-assignments-${name}`)
    const references = page.getByTestId('math-practice-dependency-links')

    for (const [question, subproblems] of questions.entries()) {
      const number = 60 + question
      await expect(page.getByRole('heading', { name: new RegExp(`^${number}｜`) })).toBeVisible()
      for (const [subproblem, decisions] of subproblems.entries()) {
        await expect(figure).toBeVisible()
        await expect(references).toHaveCount(0)
        if (number === 60 && subproblem === 2) {
          await expect(stage('threshold-tens')).toHaveCount(0)
          await expect(figure).not.toContainText('63')
        }
        if (number === 61 && subproblem === 1) {
          await expect(stage('subset-free-placeholder')).toBeVisible()
          await expect(stage('free-elements')).toHaveCount(0)
        }
        if (number === 62) {
          await expect(stage('named-empty-cases')).toHaveCount(0)
          await expect(stage('unnamed-group-pair')).toHaveCount(0)
        }
        if (number === 63) await expect(stage('empty-categories')).toHaveCount(0)

        for (const [index, [key, correct]] of decisions.entries()) {
          const id = `math-a-counting-0${number}-${key}`
          const target = page.getByTestId(`blank-${id}`)
          const answer = page.getByTestId(`answer-${id}`)
          const option = (label: string) => page.getByTestId(`option-${id}-${label}`)
          const next = decisions[index + 1]?.[0]
          const link = resultLinks[key as keyof typeof resultLinks]
          if (next) await expect(page.getByTestId(`blank-math-a-counting-0${number}-${next}`)).toHaveCount(0)
          const before = await figure.innerHTML()
          await target.press('Enter')
          const errors = ['a', 'b', 'c', 'd'].filter(label => label !== correct)
          const hint = page.getByTestId(`math-practice-hint-${id}`)
          for (const wrong of width === 1440 ? errors : errors.slice(0, 1)) {
            await option(wrong).click()
            await expect(hint.locator('p')).toContainText(/\S/)
            expect(await figure.innerHTML()).toBe(before)
            await expect(answer).toHaveCount(0)
          }
          if (link) await expect(references).toHaveCount(0)
          const resume = zh && ['threshold-tens', 'unnamed-group-pair', 'empty-categories'].includes(key)
          if (resume) {
            const url = page.url()
            await openQuestion(page, 47)
            await openQuestion(page, number)
            expect(page.url()).toBe(url)
            await reloadReady(page)
            if (link) await expect(references).toHaveCount(0)
            if (key === 'threshold-tens') await expect(stage('threshold-tens')).toHaveCount(0)
            await target.press('Enter')
            await expect(hint.locator('p')).toContainText(/\S/)
          }
          await option(correct).click()
          await expect(answer).toBeVisible()
          if (resume) await reloadReady(page)
          if (link) {
            const [source, count] = link
            await expect(references.locator('button')).toHaveCount(1)
            await expect(references).toContainText(count)
            await references.getByTestId(`counting-dependency-math-a-counting-${source}`).click()
            const detail = references.getByTestId(`counting-detail-math-a-counting-${source}`)
            await expect(detail).toContainText(count)
            if (key === 'unnamed-group-pair') await expect(detail).not.toContainText('1024')
          }
          if (key === 'threshold-three') {
            await expect(stage('threshold-hundreds')).toBeVisible()
            await expect(stage('threshold-tens')).toHaveCount(0)
          }
          if (key === 'threshold-tens') {
            await expect(stage('threshold-tens').locator('[data-tens]')).toHaveCount(2)
            await expect(stage('under-123')).toHaveCount(0)
            await expect(figure).not.toContainText('63')
          }
          if (key === 'fixed-elements') await expect(stage('free-elements').locator('[data-element]')).toHaveCount(7)
          if (key === 'named-empty-cases') await expect(stage('named-empty-cases').locator('[data-empty-group]')).toHaveCount(2)
          if (key === 'unnamed-group-pair') await expect(stage('unnamed-group-pair').locator('[data-room-link]')).toHaveCount(2)
          if (key === 'empty-categories') {
            await expect(stage('empty-categories').locator('[data-empty-count]')).toHaveCount(2)
            await expect(stage('exactly-one-empty')).toHaveCount(0)
            await expect(stage('exactly-two-empty')).toHaveCount(0)
          }
          if (key === 'exactly-one-empty') {
            await expect(stage('exactly-one-empty')).toContainText('90')
            await expect(stage('exactly-two-empty')).toHaveCount(0)
          }
          if (key === 'exactly-two-empty') {
            await expect(stage('exactly-two-empty')).toContainText('3')
            await expect(stage('named-three-total')).toHaveCount(0)
          }
          if (key === 'named-three-total') await expect(stage('named-three-total')).toContainText('150')
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
        }
        if (subproblem < subproblems.length - 1) await page.getByTestId('counting-next-subproblem').click()
      }
      await expect(page.getByTestId('math-practice-complete')).toBeVisible()
      if (number < 63) await page.getByTestId('math-practice-next-question').click()
    }
    await page.getByTestId('math-practice-back-to-themes').click()
    await expect(page.getByTestId('math-topic-counting-circular-repeated')).toContainText('17')
    await expect(page.getByTestId('math-topic-counting-permutations')).toContainText('11')
  })
}
