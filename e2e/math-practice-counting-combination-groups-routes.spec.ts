import { expect, test, type Page } from '@playwright/test'
import { appRoute, gotoReady, reloadReady } from './helpers'

const strings = process.env.VITE_COUNTING_COMBINATION_STRINGS_NECKLACES !== 'false'
const cardCount = strings ? 14 : 10

const questions = [
  [[['one-edge-third', 'b'], ['one-edge-total', 'd']],
    [['shared-edge-types', 'a'], ['two-shared-edges', 'c'], ['no-shared-edges', 'b']]],
  [[['odd-only', 'c']], [['mixed-complement', 'a'], ['mixed-total', 'd']], [['odd-sum-types', 'b'], ['odd-sum-total', 'a']]],
  [[['unequal-two-groups', 'c']], [['unequal-three-groups', 'a']], [['named-six-six', 'd']],
    [['unnamed-swap', 'b'], ['unnamed-six-six', 'a']], [['eight-two-two-swap', 'c'], ['eight-two-two-total', 'd']],
    [['four-triples-labels', 'a'], ['four-triples-total', 'b']]],
  [[['direction-count', 'b'], ['all-paths', 'c']], [['via-r-unit', 'a'], ['via-r-total', 'd']],
    [['through-order', 'b'], ['via-both-total', 'a']], [['forbidden-edge-unit', 'c'], ['avoid-edge-total', 'd']]],
] as const

const previousResults: Record<string, [string, string]> = {
  'shared-edge-types': ['070-one-edge-total', '32'],
  'mixed-complement': ['071-odd-only', '120'],
  'odd-sum-types': ['071-odd-only', '120'],
  'unnamed-swap': ['072-named-six-six', '924'],
  'forbidden-edge-unit': ['073-all-paths', '792'],
}

const restoredStages: Record<string, string> = {
  'shared-edge-types': 'shared-edge-example',
  'odd-sum-types': 'odd-sum-types',
  'unnamed-swap': 'unnamed-swap',
  'forbidden-edge-unit': 'forbidden-edge-unit',
}

async function openQuestion(page: Page, number: number) {
  await page.getByTestId('math-topic-question-' + (number - 63)).click()
  await expect(page.getByRole('heading', { name: new RegExp('^' + number + '｜') })).toBeVisible()
}

for (const width of [320, 390, 430, 1440]) {
  test('combination groups and routes stage all 27 decisions at ' + width + 'px', async ({ page }) => {
    test.setTimeout(200_000)
    const zh = width === 390
    await page.setViewportSize({ width, height: 920 })
    await page.addInitScript(({ key, language }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify({ state: { settings: { language } }, version: 1 }))
      }
    }, { key: process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store', language: zh ? 'zh' : 'ja' })
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-combinations'))
    await expect(page.getByRole('heading', { name: /^64｜/ })).toBeVisible()
    await expect(page.getByTestId('math-topic-question-nav').locator('button')).toHaveCount(cardCount)
    await openQuestion(page, 70)
    const figure = page.getByTestId('counting-combination-groups-routes-figure')
    const stage = (name: string) => figure.getByTestId('counting-combination-groups-routes-' + name)
    const references = page.getByTestId('math-practice-dependency-links')

    for (const [question, subproblems] of questions.entries()) {
      const number = 70 + question
      await expect(page.getByRole('heading', { name: new RegExp('^' + number + '｜') })).toBeVisible()
      for (const [subproblem, decisions] of subproblems.entries()) {
        await expect(figure).toBeVisible()
        await expect(references).toHaveCount(0)
        if (number === 70 && subproblem === 0) {
          await expect(stage('octagon').locator('[data-shared-edge="AB"]')).toHaveCount(1)
          await expect(stage('octagon').locator('[data-third-option]')).toHaveCount(0)
        }
        if (number === 73) {
          const grid = stage('road-grid')
          await expect(grid.locator('[data-grid-line="vertical"]')).toHaveCount(8)
          await expect(grid.locator('[data-grid-line="horizontal"]')).toHaveCount(6)
          await expect(grid.locator('[data-road-point="R"][data-grid-x="3"][data-grid-y="2"]')).toHaveCount(1)
          await expect(grid.locator('[data-road-point="S"][data-grid-x="4"][data-grid-y="4"]')).toHaveCount(1)
          await expect(stage('marked-edge')).toHaveAttribute('data-edge-start', '4,3')
          await expect(stage('marked-edge')).toHaveAttribute('data-edge-end', '5,3')
          await expect(stage('marked-edge')).toHaveAttribute('data-passable', subproblem === 3 ? 'false' : 'true')
          const rule = subproblem === 3
            ? (zh ? '本小题不经过×' : 'この小問では×の道路を通らない')
            : (zh ? '本小题允许经过×' : 'この小問では×の区間も通れる')
          await expect(stage('marked-edge-rule')).toContainText(rule)
          const spoken = await figure.ariaSnapshot()
          expect(spoken).toContain(rule)
          expect(spoken).toContain('(4,3)')
          expect(spoken).toContain('(5,3)')
          await expect(grid.locator('[data-route-segment]')).toHaveCount(0)
        }

        for (const [index, [key, correct]] of decisions.entries()) {
          const id = 'math-a-counting-0' + number + '-' + key
          const target = page.getByTestId('blank-' + id)
          const answer = page.getByTestId('answer-' + id)
          const option = (label: string) => page.getByTestId('option-' + id + '-' + label)
          const next = decisions[index + 1]?.[0]
          const resumeStage = restoredStages[key]
          const referenceData = previousResults[key]
          if (next) await expect(page.getByTestId('blank-math-a-counting-0' + number + '-' + next)).toHaveCount(0)
          if (resumeStage) await expect(stage(resumeStage)).toHaveCount(0)
          const before = await figure.innerHTML()
          await target.press('Enter')
          const errors = ['a', 'b', 'c', 'd'].filter(label => label !== correct)
          const hint = page.getByTestId('math-practice-hint-' + id)
          for (const wrong of width === 1440 ? errors : errors.slice(0, 1)) {
            await option(wrong).click()
            await expect(hint.locator('p')).toContainText(/\S/)
            expect(await figure.innerHTML()).toBe(before)
            await expect(answer).toHaveCount(0)
          }
          if (referenceData) await expect(references).toHaveCount(0)
          const resume = zh && Boolean(resumeStage)
          if (resume) {
            await openQuestion(page, 64)
            await openQuestion(page, number)
            await reloadReady(page)
            await expect(stage(resumeStage)).toHaveCount(0)
            await expect(references).toHaveCount(0)
            await target.press('Enter')
            await expect(hint.locator('p')).toContainText(/\S/)
          }
          await option(correct).click()
          await expect(answer).toBeVisible()
          if (resume) await reloadReady(page)
          if (resumeStage) await expect(stage(resumeStage)).toBeVisible()

          if (referenceData) {
            const [source, value] = referenceData
            const reference = references.getByTestId('counting-dependency-math-a-counting-' + source)
            const detail = references.getByTestId('counting-detail-math-a-counting-' + source)
            await expect(references.getByRole('button')).toHaveCount(1)
            await expect(reference).toHaveAttribute('aria-expanded', 'false')
            await expect(references).not.toContainText(value)
            await reference.click()
            await expect(detail).toContainText(value)
            if (key !== 'mixed-complement') {
              await reference.click()
              await expect(detail).toHaveCount(0)
              expect(await references.ariaSnapshot()).not.toContain(value)
            }
          }
          if (key === 'one-edge-third') {
            const options = stage('octagon').locator('[data-third-option="true"]')
            expect(await options.evaluateAll(nodes => nodes.map(node => node.getAttribute('data-vertex')))).toEqual(['D', 'E', 'F', 'G'])
          }
          if (key === 'shared-edge-types') await expect(stage('two-shared-edges')).toHaveCount(0)
          if (key === 'two-shared-edges') await expect(stage('two-shared-edges').locator('[data-triple]')).toHaveCount(8)
          if (key === 'unnamed-swap') {
            for (const [from, to] of [['A', 'B'], ['B', 'A']]) {
              const people = (state: string, group: string) => stage('unnamed-swap')
                .locator('[data-group-state="' + state + '"] [data-group="' + group + '"] span').innerText()
              expect(await people('before', from)).toBe(await people('after', to))
              await expect(stage('unnamed-swap').locator('[data-group-link="' + from + '-' + to + '"]')).toHaveCount(1)
            }
          }
          if (key === 'through-order') {
            await expect(references).toHaveCount(0)
            expect(await figure.ariaSnapshot()).not.toContain('350')
          }
          if (key === 'forbidden-edge-unit') {
            await expect(stage('road-grid').locator('[data-edge-endpoint]')).toHaveCount(2)
            const points = await stage('road-grid').locator('[data-route-segment]').evaluateAll(lines =>
              lines.map(line => (line.getAttribute('points') ?? '').split(' ').map(point => point.split(',').map(Number))),
            )
            expect(points.length).toBe(3)
            for (const segment of points) {
              expect(segment.length).toBeGreaterThan(1)
              for (let i = 1; i < segment.length; i += 1) {
                const [x, y] = segment[i]
                const [previousX, previousY] = segment[i - 1]
                expect((x === previousX && y < previousY) || (y === previousY && x > previousX)).toBe(true)
              }
            }
          }
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
        }
        if (subproblem < subproblems.length - 1) await page.getByTestId('counting-next-subproblem').click()
      }
      await expect(page.getByTestId('math-practice-complete')).toBeVisible()
      if (number < 73) await page.getByTestId('math-practice-next-question').click()
    }
    if (strings) {
      await page.getByTestId('math-practice-next-question').click()
      await expect(page.getByRole('heading', { name: /^74｜/ })).toBeVisible()
      await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic'))
    } else {
      await page.getByTestId('math-practice-back-to-themes').click()
    }
    await expect(page.getByTestId('math-topic-counting-combinations')).toContainText(String(cardCount))
    await expect(page.getByTestId('math-topic-counting-circular-repeated')).toContainText('17')
  })
}
