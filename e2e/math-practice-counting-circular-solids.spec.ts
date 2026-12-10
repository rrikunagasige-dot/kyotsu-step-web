import { expect, test, type Page } from '@playwright/test'
import { appRoute, gotoReady, reloadReady } from './helpers'

const questions = [
  [[['neighbor-block', 'b'], ['neighbor-total', 'd']], [['opposite-place', 'a'], ['opposite-total', 'c']]],
  [[['child-block-count', 'a'], ['child-block-total', 'd']], [['adult-circle-gaps', 'b'], ['alternating-circle-total', 'c']]],
  [[['choose-ordered-line', 'a'], ['circle-duplicate-count', 'c'], ['choose-circle-total', 'b']]],
  [[['rotate-necklace', 'c'], ['necklace-reversal', 'a'], ['necklace-total', 'd']]],
  [[['cube-opposite-choice', 'b'], ['cube-side-orbit', 'c'], ['cube-total', 'a']]],
  [[['prism-ordered-bases', 'd'], ['prism-flip-coupling', 'b'], ['prism-total', 'c']]],
] as const
const assignments = process.env.VITE_COUNTING_REPEATED_ASSIGNMENTS !== 'false'

async function openQuestion(page: Page, number: number) {
  await page.getByTestId(`math-topic-question-${number - 46}`).click()
  await expect(page.getByRole('heading', { name: new RegExp(`^${number}｜`) })).toBeVisible()
}

for (const width of [320, 390, 430, 1440]) {
  test(`circle seating and solid rotations stages all 20 decisions at ${width}px`, async ({ page }) => {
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
    await expect(page.getByTestId('math-topic-question-nav').locator('button')).toHaveCount(assignments ? 17 : 13)
    await page.getByTestId('blank-math-a-counting-047-rotation-rule').press('Enter')
    await page.getByTestId('option-math-a-counting-047-rotation-rule-c').click()
    await expect(page.getByTestId('answer-math-a-counting-047-rotation-rule')).toBeVisible()
    const oldSession = page.url()
    await openQuestion(page, 59)
    await openQuestion(page, 54)
    const figure = page.getByTestId('counting-circular-solids-figure')
    const stage = (name: string) => figure.getByTestId(`counting-circular-solids-${name}`)

    for (const [question, subproblems] of questions.entries()) {
      const number = 54 + question
      await expect(page.getByRole('heading', { name: new RegExp(`^${number}｜`) })).toBeVisible()
      for (const [subproblem, decisions] of subproblems.entries()) {
        await expect(figure).toBeVisible()
        const paper = page.getByTestId('standard-problem').locator('.question-paper')
        if (subproblems.length > 1) {
          await expect(paper).toContainText(`(${subproblem + 1})`)
          await expect(paper).not.toContainText(`(${subproblem + 2})`)
        }
        if (number === 54 && subproblem === 1) await expect(stage('neighbor-block')).toHaveCount(0)
        if (number === 55 && subproblem === 1) await expect(stage('child-block')).toHaveCount(0)
        if (number === 57) await expect(stage('necklace-after')).toHaveCount(0)
        if (number === 58) await expect(stage('cube-bottom-options')).toHaveCount(0)
        if (number === 59) {
          await expect(stage('prism-ordered-bases')).toHaveCount(0)
          await expect(stage('prism-flip')).toHaveCount(0)
          await expect(stage('prism-total')).toHaveCount(0)
        }

        for (const [index, [key, correct]] of decisions.entries()) {
          const id = `math-a-counting-0${number}-${key}`
          const target = page.getByTestId(`blank-${id}`)
          const answer = page.getByTestId(`answer-${id}`)
          const option = (label: string) => page.getByTestId(`option-${id}-${label}`)
          const next = decisions[index + 1]?.[0]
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
          const resume = zh && ['necklace-reversal', 'cube-side-orbit', 'prism-flip-coupling'].includes(key)
          if (resume) {
            const url = page.url()
            await openQuestion(page, 54)
            await openQuestion(page, number)
            expect(page.url()).toBe(url)
            await reloadReady(page)
            await target.press('Enter')
            await expect(hint.locator('p')).toContainText(/\S/)
            if (key === 'necklace-reversal') await expect(stage('necklace-after')).toHaveCount(0)
            if (key === 'cube-side-orbit') await expect(stage('cube-side-count')).toHaveCount(0)
            if (key === 'prism-flip-coupling') await expect(stage('prism-flip')).toHaveCount(0)
          }
          await option(correct).click()
          await expect(answer).toBeVisible()
          if (resume) {
            await reloadReady(page)
            await expect(answer).toBeVisible()
          }
          if (key === 'adult-circle-gaps') await expect(stage('adult-gaps').locator('[data-gap]')).toHaveCount(4)
          if (key === 'circle-duplicate-count') await expect(stage('circle-starts').locator('[data-start]')).toHaveCount(5)
          if (key === 'necklace-reversal') await expect(stage('necklace-after')).toBeVisible()
          if (key === 'cube-opposite-choice') {
            await expect(stage('cube-side-ring').locator('[data-cube-side]')).toHaveCount(4)
            await expect(stage('cube-side-ring').locator('[data-color]')).toHaveCount(0)
            await expect(stage('cube-side-count')).toHaveCount(0)
          }
          if (key === 'cube-side-orbit') {
            await expect(stage('cube-side-ring').locator('[data-color="blue"]')).toHaveCount(1)
            await expect(stage('cube-side-count')).toContainText('6')
          }
          if (key === 'prism-ordered-bases') {
            await expect(stage('prism-ordered-bases')).toContainText(/底面.*20/)
            await expect(stage('prism-flip')).toHaveCount(0)
            await expect(stage('prism-total')).toHaveCount(0)
          }
          if (key === 'prism-flip-coupling') {
            const beforeTurn = stage('prism-before')
            const afterTurn = stage('prism-after')
            const swaps = [['top', 'bottom'], ['bottom', 'top'], ['left', 'right'], ['right', 'left'], ['across', 'across']]
            for (const [beforeFace, afterFace] of swaps) {
              const color = await beforeTurn.locator(`[data-prism-face="${beforeFace}"]`).getAttribute('data-color')
              expect(color).toBeTruthy()
              await expect(afterTurn.locator(`[data-prism-face="${afterFace}"]`)).toHaveAttribute('data-color', color!)
            }
            await expect(stage('prism-axis')).toHaveCount(2)
            const projections = await stage('prism-axis').evaluateAll(lines => lines.map(line => {
              const axis = ['x1', 'y1', 'x2', 'y2'].map(name => Number(line.getAttribute(name)))
              const triangle = line.parentElement?.querySelector('polygon')?.getAttribute('points') ?? ''
              const [vertex, left, right] = triangle.trim().split(/\s+/).map(point => point.split(',').map(Number))
              const expected = [...vertex, (left[0] + right[0]) / 2, (left[1] + right[1]) / 2]
              return { axis, expected }
            }))
            expect(projections[0].axis).toEqual(projections[1].axis)
            for (const { axis, expected } of projections) expect(axis).toEqual(expected)
            await expect(stage('prism-total')).toHaveCount(0)
          }
          if (key === 'prism-total') {
            await expect(stage('prism-total')).toContainText(zh ? /涂法.*20/ : /塗り方.*20/)
            await expect(stage('prism-ordered-bases')).not.toContainText(zh ? '涂法' : '塗り方')
          }
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
        }
        if (subproblem < subproblems.length - 1) await page.getByTestId('counting-next-subproblem').click()
      }
      await expect(page.getByTestId('math-practice-complete')).toBeVisible()
      if (number < 59) await page.getByTestId('math-practice-next-question').click()
    }
    if (assignments) {
      await page.getByTestId('math-practice-next-question').click()
      await expect(page.getByRole('heading', { name: /^60｜/ })).toBeVisible()
      await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic'))
    } else {
      await page.getByTestId('math-practice-back-to-themes').click()
    }
    await expect(page.getByTestId('math-topic-counting-circular-repeated')).toContainText(assignments ? '17' : '13')
    await expect(page.getByTestId('math-topic-counting-permutations')).toContainText('11')
    await page.getByTestId('math-topic-counting-circular-repeated').click()
    await expect(page.getByTestId('answer-math-a-counting-047-rotation-rule')).toBeVisible()
    expect(page.url()).toBe(oldSession)
  })
}
