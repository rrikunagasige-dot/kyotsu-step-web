import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa08Unit as unit } from '../src/data/textbook/math/data-analysis/da08Lesson'
import { getTextbookChoices } from '../src/domain/textbook'
import { textbookChoiceAccessibleName } from '../src/domain/textbookDisplayLines'

const root = '/kyotsu-step-web/#/learning/textbook/'
const section = unit.sections[0]
const fourTail = 'da08-r060-four-tail'
const fourThreshold = 'da08-r060-four-threshold'
const cardThreshold = 'da08-r060-card-threshold'
const cardDecision = 'da08-r035-test-decision'
const comparisonRows = new Map([
  [fourThreshold, 'da08-04-threshold'],
  ['da08-r060-five-threshold', 'da08-05-threshold'],
  [cardThreshold, 'da08-07-threshold'],
])
const spots = new Map([
  ['da08-02', ['textbook-formula-da08-r060-decision-rule', 'textbook-figure-four-tosses']],
  ['da08-03', ['textbook-formula-da08-r060-four-percent', 'textbook-figure-layer-all-heads']],
  [fourThreshold, ['textbook-item-da08-04']],
  ['da08-r060-five-probability', ['textbook-formula-da08-r060-five-percent']],
  ['da08-r060-five-threshold', ['textbook-item-da08-05']],
  ['da08-05', ['textbook-figure-coin-comparison']],
  ['da08-r043-card-rate-difference-expression', ['textbook-formula-da08-06-rates', 'textbook-formula-da08-06-without-card-rate']],
  ['da08-06', ['textbook-figure-card-rates']],
  ['da08-r047-allocation-count', ['textbook-figure-allocation-example']],
  ['da08-r060-minimum-successes', ['textbook-item-da08-07']],
  ['da08-r060-card-probability', ['textbook-formula-da08-07-threshold']],
  [cardThreshold, ['textbook-item-' + cardDecision]],
  [cardDecision, ['textbook-figure-allocation-result']],
])

async function expectFits(root: Locator) {
  const overrun = await root.evaluate(element => {
    const bounds = element.getBoundingClientRect()
    const ink = Array.from(element.querySelectorAll('.katex-html .base, .reading-choice-button'))
      .filter(part => !part.closest('.axis-probe, .axis-envelope-probe') && part.getClientRects().length)
      .map(part => {
        const rect = part.getBoundingClientRect()
        return Math.max(bounds.left - rect.left, rect.right - bounds.right)
      })
    return Math.max(0, element.scrollWidth - element.clientWidth, ...ink)
  })
  expect(overrun).toBeLessThanOrEqual(1)
}

async function expectComparisonClearance(row: Locator) {
  const gap = await row.evaluate(element => {
    const button = element.querySelector('button')!.getBoundingClientRect()
    const terms = Array.from(element.querySelectorAll('.reading-formula-math'))
    const ink = (term: Element) => Array.from(term.querySelectorAll('.katex-html .base > :not(.strut):not(.mspace)'))
      .map(part => part.getBoundingClientRect()).filter(rect => rect.width > 0)
    return Math.min(button.left - Math.max(...ink(terms[0]).map(rect => rect.right)),
      Math.min(...ink(terms[1]).map(rect => rect.left)) - button.right)
  })
  expect(gap).toBeGreaterThanOrEqual(4)
}

async function expectOneTextLine(element: Locator) {
  const lineCount = await element.evaluate(root => {
    const lines = new Set<number>()
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      if (!text.textContent?.trim()) continue
      range.selectNodeContents(text)
      for (const rect of Array.from(range.getClientRects())) lines.add(Math.round(rect.top))
    }
    return lines.size
  })
  expect(lineCount).toBe(1)
}

const documentBounds = (element: Element) => {
  const { x, y, width, height } = element.getBoundingClientRect()
  return [x + window.scrollX, y + window.scrollY, width, height]
}

for (const distractor of [0, 1, 2]) {
  test('DA08 hypothesis testing, distractor sweep ' + (distractor + 1), async ({ page, isMobile }, testInfo) => {
    test.setTimeout(180_000)
    const slot = (id: string) => page.getByTestId('textbook-item-' + id)
    const control = (id: string) => slot(id).and(page.getByRole('button')).or(slot(id).getByRole('button'))
    const resolved = (id: string) => page.getByTestId('resolved-' + id)
    const frame = page.getByTestId('da08-example-four-tosses')
    const screenshot = async (anchor: Locator, name: string) => {
      if (distractor !== 0) return
      await anchor.scrollIntoViewIfNeeded()
      await page.screenshot({ path: testInfo.outputPath(name + '.png') })
    }
    const activate = async (target: Locator) => {
      if (isMobile) await target.tap()
      else if (distractor === 0) await target.press('Enter')
      else await target.click()
    }
    const complete = page.getByTestId('textbook-unit-complete')
    const choiceButton = (itemId: string, value: string) => page.getByTestId('inline-choice-panel-' + itemId)
      .getByRole('button', { name: textbookChoiceAccessibleName(itemId, value), exact: true })

    if (distractor === 0) {
      await page.goto(root + 'math-data-analysis-da07')
      await activate(page.getByTestId('textbook-item-da07-01'))
      await activate(choiceButton('da07-01', '飲み物が多く売れた日ほど、帽子も多く売れる傾向'))
      await expect(resolved('da07-01')).toBeVisible()
    }

    await page.goto(root + unit.unitId)
    await expect(page.getByRole('heading', { name: unit.title, exact: true })).toBeVisible()
    await expect(frame.locator('.reading-example-label')).toHaveText('例題7')
    await expect(frame).not.toContainText('結果を知る前')
    const unmarked = frame.getByTestId('textbook-figure-four-tosses')
    const highlight = unmarked.getByTestId('textbook-figure-layer-all-heads')
    const counts = page.getByTestId('textbook-figure-card-counts')
    let treeBounds: number[] | undefined
    let countsBounds: number[] | undefined

    for (const [index, item] of section.items.entries()) {
      const next = section.items[index + 1]
      const current = control(item.id)
      const panel = page.getByTestId('inline-choice-panel-' + item.id)
      const later = spots.get(item.id) ?? []
      const comparison = comparisonRows.get(item.id)
      for (const id of later) await expect(page.getByTestId(id)).toHaveCount(0)
      if (next) await expect(slot(next.id)).toHaveCount(0)
      if (item.id === fourTail) {
        await expect(unmarked.getByRole('img')).toHaveAttribute('src', /four-tosses-unmarked\.svg$/)
        await expect(unmarked.getByRole('img')).not.toHaveAccessibleName(/1通り|強調/)
        treeBounds = await unmarked.evaluate(documentBounds)
        await screenshot(unmarked, 'r060-unmarked-tree')
      }
      if (item.id === 'da08-r043-card-rate-difference-expression') {
        countsBounds = await counts.evaluate(documentBounds)
        await expect(counts.getByRole('img')).toHaveAccessibleName(/4人中4人.*4人中0人/)
      }
      if (item.id === 'da08-04') {
        await expect(frame.getByText('6.25%は5%より大きいので、式(1)の「5%以下」には入りません。', { exact: true })).toBeVisible()
      }
      if (item.id === cardDecision) await expect(resolved(cardThreshold).locator('math annotation')).toHaveText('<')

      await activate(current)
      await expect(panel.getByRole('button')).toHaveCount(getTextbookChoices(unit, item).length)
      if (comparison) await expectComparisonClearance(page.getByTestId('textbook-formula-' + comparison))
      const wrong = getTextbookChoices(unit, item).filter(value => value !== item.answer)
      await expectFits(panel)
      if (distractor < wrong.length) {
        await activate(choiceButton(item.id, wrong[distractor]))
        await expect(resolved(item.id)).toHaveCount(0)
        for (const id of later) await expect(page.getByTestId(id)).toHaveCount(0)
        await activate(current)
        if (comparison) await expectComparisonClearance(page.getByTestId('textbook-formula-' + comparison))
        await expect(page.getByTestId('textbook-hint-' + item.id)).toContainText(item.wrongChoiceHints![wrong[distractor]])
        if (distractor === 0) {
          await activate(choiceButton(item.id, wrong[distractor]))
          await activate(current)
          await expect(page.getByTestId('textbook-hint-' + item.id)).toContainText(item.hints![0])
        }
      }
      if ([fourThreshold, 'da08-r060-five-probability', 'da08-r060-card-probability', cardThreshold].includes(item.id)) {
        await screenshot(panel, 'r060-open-' + item.id)
      }

      await activate(choiceButton(item.id, item.answer))
      await expect(resolved(item.id)).toBeVisible()
      for (const id of later) {
        const follow = page.getByTestId(id)
        if (id.startsWith('textbook-figure')) {
          const image = id.includes('-layer-') ? follow : follow.locator('img').first()
          await expect(image).toHaveJSProperty('complete', true)
          expect(await image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0)
        } else {
          await expect(follow).toBeVisible()
        }
      }
      if (item.id === 'da08-03') {
        await expect(highlight).toBeVisible()
        expect(await unmarked.evaluate(documentBounds)).toEqual(treeBounds)
      }
      if (item.id === 'da08-06') expect(await counts.evaluate(documentBounds)).toEqual(countsBounds)
      if (item.id === fourThreshold || item.id === cardThreshold) {
        await expect(resolved(item.id).locator('math annotation')).toHaveText(item.answer)
      }
      if (next) await expect(control(next.id)).toBeVisible()
    }

    await expect(complete).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    for (const id of ['da08-05', 'da08-06', cardDecision]) await expectOneTextLine(resolved(id))
    for (const name of ['帰無仮説', 'パーセントポイント']) {
      await expectOneTextLine(page.locator('strong.reading-term').filter({ hasText: new RegExp('^' + name + '$') }))
    }
    for (const row of await page.locator('.reading-formula-line').all()) await expectFits(row)
    for (const number of [1, 2, 3, 4, 5, 6]) {
      await expect(page.locator('[data-equation-number]').filter({ hasText: '(' + number + ')' })).toHaveCount(1)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
    await expect(page.locator('.katex-error')).toHaveCount(0)
    await screenshot(frame.getByTestId('resolved-da08-04'), 'r060-four-decision')
    await screenshot(page.getByTestId('textbook-figure-allocation-result'), 'r060-card-decision')

    await page.reload()
    await expect(complete).toBeVisible()
    await expect(highlight).toBeVisible()
    for (const id of ['da08-05', 'da08-07', fourThreshold, cardThreshold, cardDecision]) await expect(resolved(id)).toBeVisible()
    await expect(page.getByTestId('textbook-figure-allocation-result')).toBeVisible()
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(control('da08-01')).toBeVisible()
    await expect(control('da08-02')).toHaveCount(0)
    await expect(unmarked.or(highlight).or(complete)).toHaveCount(0)

    if (distractor === 0) {
      await page.goto(root + 'math-data-analysis-da07')
      await expect(resolved('da07-01')).toBeVisible()
    }
  })
}
