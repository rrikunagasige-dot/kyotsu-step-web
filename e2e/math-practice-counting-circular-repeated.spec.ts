import { expect, test, type Page } from '@playwright/test'
import { appRoute, gotoReady, reloadReady } from './helpers'

const questions = [
  [[['rotation-rule', 'c'], ['anchor-color', 'a'], ['hexagon-total', 'd']]],
  [[['circle-anchor', 'b'], ['circle-total', 'a']]],
  [[['repeat-digit', 'c'], ['repeat-digit-total', 'b']]],
  [[['hand-unit', 'd'], ['hands-total', 'a']]],
  [[['fixed-length-total', 'c']], [['length-range', 'd'], ['length-combine', 'a'], ['variable-length-total', 'b']]],
  [[['empty-room', 'a'], ['named-room-unit', 'c'], ['room-groups-total', 'b']]],
  [[['subset-element-choice', 'c'], ['subset-empty', 'd'], ['subset-total', 'a']]],
] as const
const solids = process.env.VITE_COUNTING_CIRCULAR_SOLIDS !== 'false'
const assignments = solids && process.env.VITE_COUNTING_REPEATED_ASSIGNMENTS !== 'false'
const questionCount = assignments ? 17 : solids ? 13 : 7

async function openQuestion(page: Page, number: number) {
  await page.getByTestId(`math-topic-question-${number - 46}`).click()
  await expect(page.getByRole('heading', { name: new RegExp(`^${number}｜`) })).toBeVisible()
}

for (const width of [320, 390, 430, 1440]) {
  test(`circular and repeated permutations stages all 19 decisions at ${width}px`, async ({ page }) => {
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
    await expect(page.getByTestId('math-topic-question-nav').locator('button')).toHaveCount(questionCount)
    if (zh) {
      await openQuestion(page, 53)
      await openQuestion(page, 47)
    }
    const figure = page.getByTestId('counting-circular-repeated-figure')
    const stage = (name: string) => figure.getByTestId(`counting-circular-repeated-${name}`)
    const references = page.getByTestId('math-practice-dependency-links')

    for (const [question, subproblems] of questions.entries()) {
      const number = 47 + question
      await expect(page.getByRole('heading', { name: new RegExp(`^${number}｜`) })).toBeVisible()
      for (const [subproblem, decisions] of subproblems.entries()) {
        await expect(figure).toBeVisible()
        await expect(references).toHaveCount(0)
        if (number === 47) {
          await expect(stage('hex-neutral').locator('[data-hex-sector]')).toHaveCount(6)
          await expect(figure.locator('[data-color]')).toHaveCount(0)
        }
        if (number === 48) {
          await expect(stage('circle-anchor')).toHaveCount(0)
          await expect(stage('circle-direction')).toHaveCount(0)
        }
        if (number === 49) await expect(stage('repeat-tens')).toHaveCount(0)
        if (number === 51 && subproblem === 1) {
          await expect(stage('length-headings')).toHaveCount(0)
          await expect(stage('length-values')).toHaveCount(0)
          await expect(stage('fixed-length')).toHaveCount(0)
        }
        if (number === 52) {
          await expect(stage('empty-room')).toHaveCount(0)
          await expect(stage('room-swap')).toHaveCount(0)
        }
        if (number === 53) await expect(figure).not.toContainText(/空集合|空集|∅/)

        for (const [index, [key, correct]] of decisions.entries()) {
          const id = `math-a-counting-0${number}-${key}`
          const target = page.getByTestId(`blank-${id}`)
          const answer = page.getByTestId(`answer-${id}`)
          const option = (label: string) => page.getByTestId(`option-${id}-${label}`)
          const next = decisions[index + 1]?.[0]
          if (next) await expect(page.getByTestId(`blank-math-a-counting-0${number}-${next}`)).toHaveCount(0)
          const before = await figure.innerHTML()
          await target.press('Enter')
          if (key === 'subset-empty') {
            await expect(option('d')).toHaveAccessibleName(zh ? /空集/ : /空集合/)
            await expect(figure).not.toContainText(/空集合|空集|∅/)
            expect(await figure.ariaSnapshot()).not.toMatch(/空集合|空集|∅/)
          }
          const errors = ['a', 'b', 'c', 'd'].filter(label => label !== correct)
          const hint = page.getByTestId(`math-practice-hint-${id}`)
          for (const wrong of width === 1440 ? errors : errors.slice(0, 1)) {
            await option(wrong).click()
            await expect(hint.locator('p')).toContainText(/\S/)
            expect(await figure.innerHTML()).toBe(before)
            await expect(answer).toHaveCount(0)
          }
          if (key === 'length-range') await expect(references).toHaveCount(0)
          const resume = zh && ['anchor-color', 'length-range', 'named-room-unit', 'subset-empty'].includes(key)
          if (resume) {
            const url = page.url()
            await openQuestion(page, 48)
            await openQuestion(page, number)
            expect(page.url()).toBe(url)
            await reloadReady(page)
            await target.press('Enter')
            await expect(hint.locator('p')).toContainText(/\S/)
            if (key === 'length-range') await expect(references).toHaveCount(0)
          }
          await option(correct).click()
          await expect(answer).toBeVisible()
          if (resume) {
            await reloadReady(page)
            await expect(answer).toBeVisible()
          }
          if (key === 'rotation-rule') {
            await expect(stage('hex-rotation-example')).toBeVisible()
            await expect(stage('hex-anchor')).toHaveCount(0)
          }
          if (key === 'anchor-color') await expect(stage('hex-anchor')).toBeVisible()
          if (key === 'circle-anchor') {
            await expect(stage('circle-anchor')).toBeAttached()
            await expect(stage('circle-direction')).toBeAttached()
          }
          if (key === 'repeat-digit') await expect(stage('repeat-tens')).toBeVisible()
          if (key === 'length-range') {
            await expect(stage('length-headings').locator('li')).toHaveCount(6)
            await expect(stage('length-values')).toHaveCount(0)
            await expect(references.locator('button')).toHaveCount(1)
            await expect(references).toContainText('64')
            await references.getByTestId('counting-dependency-math-a-counting-051-fixed-length-total').click()
            await expect(references.getByTestId('counting-detail-math-a-counting-051-fixed-length-total')).toContainText('64')
          }
          if (key === 'length-combine') {
            await expect(stage('length-combine')).toBeVisible()
            await expect(stage('length-values')).toHaveCount(0)
          }
          if (key === 'variable-length-total') {
            await expect(stage('length-value')).toHaveText(['2', '4', '8', '16', '32', '64'])
            await expect(stage('variable-total')).toContainText('126')
          }
          if (key === 'empty-room') {
            await expect(stage('empty-room').locator('[data-room]')).toHaveCount(2)
            await expect(stage('room-swap')).toHaveCount(0)
          }
          if (key === 'named-room-unit') await expect(stage('room-swap')).toBeVisible()
          if (key === 'subset-empty') {
            await expect(stage('subset-empty')).toContainText('∅')
            expect(await figure.ariaSnapshot()).toMatch(zh ? /空集/ : /空集合/)
          }
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
        }
        if (subproblem < subproblems.length - 1) await page.getByTestId('counting-next-subproblem').click()
      }
      await expect(page.getByTestId('math-practice-complete')).toBeVisible()
      if (number < 53) await page.getByTestId('math-practice-next-question').click()
    }
    if (solids) {
      await page.getByTestId('math-practice-next-question').click()
      await expect(page.getByRole('heading', { name: /^54｜/ })).toBeVisible()
      await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic'))
    } else {
      await page.getByTestId('math-practice-back-to-themes').click()
    }
    await expect(page.getByTestId('math-topic-counting-circular-repeated')).toContainText(String(questionCount))
    await expect(page.getByTestId('math-topic-counting-permutations')).toContainText('11')
    await expect(page.getByTestId('math-topic-counting-sum-product')).toContainText('14')
    await expect(page.getByTestId('math-topic-counting-research')).toContainText('2')
    await expect(page.getByTestId('math-topic-counting-foundation')).toContainText('8')
  })
}
