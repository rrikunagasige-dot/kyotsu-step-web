import { textbookChoiceAccessibleName } from '../src/domain/textbookDisplayLines'
import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa02Unit } from '../src/data/textbook/math/data-analysis/da02Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da02'
const items = mathDataAnalysisDa02Unit.sections[0].items
const firstStage = 'da02-r020-five-records'
const equalShareStage = 'da02-r041-equal-share-total'
const undoStage = 'da02-r041-undo-five'
const changeStage = 'da02-r041-sum-change'
const newMeanStage = 'da02-r044-new-mean'
const middleValuesStage = 'da02-r045-middle-values'
const midpointStage = 'da02-r041-midpoint-expression'
const subtotalStage = 'da02-r037-subtotal-meaning'

const resultBlocks: Record<string, string> = {
  'da02-03': 'even-median-calculation',
  'da02-09': 'da02-09-means',
}

const guidedEquationStages: Record<string, { block: string; before: number; after: number }> = {
  [firstStage]: { block: 'ask-da02-five-records', before: 1, after: 2 },
  [equalShareStage]: { block: 'da02-mean-share-total', before: 1, after: 1 },
  'da02-01': { block: 'ask-da02-01', before: 3, after: 3 },
  [changeStage]: { block: 'da02-05-change', before: 1, after: 2 },
  [newMeanStage]: { block: 'da02-05-means', before: 1, after: 3 },
  'da02-r005-first-frequency': { block: 'da02-07-first-frequency', before: 1, after: 2 },
  [midpointStage]: { block: 'da02-06-midpoint', before: 1, after: 2 },
  [middleValuesStage]: { block: 'da02-05-middle-values', before: 1, after: 1 },
  'da02-07': { block: 'da02-07-mean', before: 1, after: 3 },
}

async function measureEquation(formula: Locator, itemId: string, rowCount: number) {
  await expect(formula.locator('[data-axis-status="VERIFIED"]')).toBeVisible()
  await expect(formula.locator('.axis-frame [data-axis-row]')).toHaveCount(rowCount)
  const position = await formula.evaluate(async (element, itemId) => {
    await document.fonts.ready
    const outer = element.getBoundingClientRect()
    const rows = Array.from(element.querySelectorAll('.axis-frame [data-axis-row]'))
    const symbols = rows.map(row => {
      const relation = row.querySelector('[data-axis-cell="relation"] .katex-html')!.getBoundingClientRect()
      return { id: row.getAttribute('data-axis-row'), x: relation.left - outer.left, y: relation.top - outer.top }
    })
    const slot = element.querySelector(`[data-axis-slot="${itemId}"]`)!
    const hole = slot.getBoundingClientRect()
    const baseline = slot.querySelector('[data-axis-baseline]')!.getBoundingClientRect()
    const button = slot.querySelector('button')?.getBoundingClientRect()
    const ink = Array.from(element.querySelectorAll('.axis-frame .katex-html .base'), node => node.getBoundingClientRect())
    return {
      symbols,
      hole: { x: hole.left - outer.left, baseline: baseline.top - outer.top, width: hole.width },
      hit: button ? { width: button.width, height: button.height } : null,
      overflow: Math.max(element.scrollWidth - element.clientWidth, ...ink.map(box =>
        Math.max(outer.left - box.left, box.right - outer.right))),
    }
  }, itemId)
  expect(position.overflow).toBeLessThanOrEqual(1)
  if (position.hit) {
    expect(position.hit.width).toBeGreaterThanOrEqual(44)
    expect(position.hit.height).toBeGreaterThanOrEqual(44)
  }
  const relations = position.symbols.map(symbol => symbol.x)
  expect(Math.max(...relations) - Math.min(...relations)).toBeLessThanOrEqual(1)
  return position
}

function expectSameEquationAnchor(before: Awaited<ReturnType<typeof measureEquation>>, after: Awaited<ReturnType<typeof measureEquation>>) {
  for (const [index, row] of before.symbols.entries()) {
    expect(after.symbols[index].id).toBe(row.id)
    expect(Math.abs(after.symbols[index].x - row.x)).toBeLessThanOrEqual(1)
    expect(Math.abs(after.symbols[index].y - row.y)).toBeLessThanOrEqual(1)
  }
  expect(Math.abs(after.hole.x - before.hole.x)).toBeLessThanOrEqual(1)
  expect(Math.abs(after.hole.baseline - before.hole.baseline)).toBeLessThanOrEqual(1)
  expect(Math.abs(after.hole.width - before.hole.width)).toBeLessThanOrEqual(1)
}

for (const distractor of [0, 1, 2]) {
  test(`DA02 representative values, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
    const activate = async (target: Locator) => {
      const nestedButton = target.getByRole('button')
      const control = await nestedButton.count() === 1 ? nestedButton : target
      if (isMobile) await control.tap()
      else if (distractor === 0) await control.press('Enter')
      else await control.click()
    }
    const expectTextOnOneLine = async (paragraph: Locator, phrase: string) => {
      await expect(paragraph).toBeVisible()
      expect(await paragraph.evaluate((element, text) => {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const offset = node.textContent?.indexOf(text) ?? -1
          if (offset < 0) continue
          const range = document.createRange()
          range.setStart(node, offset)
          range.setEnd(node, offset + text.length)
          return new Set(Array.from(range.getClientRects(), rect => rect.top)).size
        }
        return 0
      }, phrase)).toBe(1)
    }

    const capture = async (name: string, anchor: Locator, offset = 160) => {
      const width = page.viewportSize()?.width
      if (distractor !== 0 || width === undefined) return
      await anchor.evaluate((element, offset) => {
        window.scrollTo({ top: Math.max(0, element.getBoundingClientRect().top + window.scrollY - offset), behavior: 'instant' })
      }, offset)
      await page.evaluate(() => document.fonts.ready)
      await page.screenshot({ path: testInfo.outputPath(`r045-${width}-${name}.png`) })
    }
    const figure = (name: string) => page.locator(`img[src$="/${name}.svg"]`)
    const item = (id: string) => page.getByTestId(`textbook-item-${id}`)
    const introduction = page.getByTestId('da02-example-five-records')
    const renderedMath = (block: Locator) => block.locator('.axis-frame, .reading-formula-expression').locator('math')
    const formula = (id: string) => page.getByTestId(`textbook-formula-${id}`)
    const total = formula('ask-da02-five-records')
    const equalShare = formula('da02-mean-share-total')
    const undoResult = formula('da02-mean-undo-result')
    const mean = formula('ask-da02-01')
    const expectFormulaFits = async (block: Locator) => {
      await expect(block.locator(':is(.axis-frame, .reading-formula-expression) .katex-html').first()).toBeVisible()
      const overflow = await block.evaluate(async element => {
        await document.fonts.ready
        const frame = element.getBoundingClientRect()
        const ink = Array.from(element.querySelectorAll(':is(.axis-frame, .reading-formula-expression) .katex-html .base'),
          node => node.getBoundingClientRect())
        return Math.max(element.scrollWidth - element.clientWidth, ...ink.map(box =>
          Math.max(frame.left - box.left, box.right - frame.right)))
      })
      expect(overflow).toBeLessThanOrEqual(1)
    }
    const geometry = new Map<string, Awaited<ReturnType<typeof measureEquation>>>()
    const evenMedianRule = page.getByText('記録が偶数個のときは、中央に並ぶ二つの値の中間を中央値とします。', { exact: true })
    const groupedExample = page.getByTestId('da02-example-class-mean')
    const classTotals = groupedExample.getByTestId('textbook-formula-da02-07-class-totals')
    const groupedTotal = groupedExample.getByTestId('textbook-formula-da02-07-combined-total')
    const groupedMean = groupedExample.getByTestId('textbook-formula-da02-07-mean')
    const expectAlignedRelations = async (formula: Locator, relationCount: number) => {
      const positions = await formula.locator('.katex-html .mrel').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().left))
      expect(positions).toHaveLength(relationCount)
      expect(Math.max(...positions) - Math.min(...positions)).toBeLessThanOrEqual(1)
      expect(await formula.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
    }
    const originals = page.getByText(/20、15、28、12、22、16、24、14、20、25、21、19/)
    const transitions = [
      { id: 'da02-02', before: 'median-before', after: 'median-after' },
    ]

    const comparisonFrame = page.getByTestId('da02-example-change')
    const midpointFrame = page.getByTestId('da02-example-class-value')
    const table = midpointFrame.locator('img[src$="/class-values-empty.svg"]')
    const tableReveal = midpointFrame.getByAltText('階級値は上から12.5分、17.5分、22.5分、27.5分。')
    const tablePosition = () => table.evaluate(element => {
      const { x, y, width, height } = element.getBoundingClientRect()
      return { x: x + window.scrollX, y: y + window.scrollY, width, height }
    })

    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da01')
      await activate(item('da01-01'))
      await activate(page.getByTestId('inline-choice-panel-da01-01')
        .getByRole('button', { name: '15分以上20分未満', exact: true }))
      await expect(page.getByTestId('resolved-da01-01')).toBeVisible()
    }
    await page.goto(route)
    await expect(page.getByRole('heading', { name: 'データの代表値', exact: true })).toBeVisible()
    const exampleHeading = introduction.getByRole('heading', { name: '導入例 五人の記録を等しく分ける' })
    await expect(exampleHeading.locator('.reading-example-label')).toHaveText('導入例')
    await expect(exampleHeading.locator('.reading-example-title')).toHaveText('五人の記録を等しく分ける')
    await expect(introduction.locator('.reading-role-marker--solution')).toHaveText('解法')
    await expect(introduction.getByText(/合計を変えず、五人に同じ量ずつ分け直すと/)).toBeVisible()
    await expect(introduction.getByTestId(`textbook-item-${firstStage}`)).toBeVisible()
    await capture('example-and-solution', exampleHeading, 82)
    for (const [index, question] of items.entries()) {
      const upcoming = items[index + 1]
      const stage = transitions.find(candidate => candidate.id === question.id)
      const panel = page.getByTestId(`inline-choice-panel-${question.id}`)
      const hint = page.getByTestId(`textbook-hint-${question.id}`)
      const wrongChoices = Object.entries(question.wrongChoiceHints ?? {})
      const [wrong, response] = wrongChoices[distractor % wrongChoices.length]
      if (upcoming) await expect(item(upcoming.id)).toHaveCount(0)
      if (question.id !== 'da02-09') await expect(originals).toHaveCount(0)
      if (stage) {
        await expect(figure(stage.before)).toBeVisible()
        await expect(figure(stage.after)).toHaveCount(0)
      }
      if (question.id === 'da02-05') await expect(figure('extreme-comparison')).toHaveCount(0)
      if (question.id === 'da02-09') await expect(figure('mean-comparison')).toHaveCount(0)
      const equation = guidedEquationStages[question.id]
      const result = resultBlocks[question.id] ? formula(resultBlocks[question.id]) : undefined
      if (result) await expect(result).toHaveCount(0)
      const initialPosition = equation ? await measureEquation(formula(equation.block), question.id, equation.before) : undefined
      if (question.id === firstStage) {
        await expect(equalShare).toHaveCount(0)
        await expect(undoResult).toHaveCount(0)
        await expect(mean).toHaveCount(0)
      }
      if (question.id === equalShareStage) {
        await expect(total.locator('.axis-frame [data-axis-row]')).toHaveCount(2)
        await expect(introduction.getByText(/五人分を合わせると、分け直す前の合計/)).toBeVisible()
        await expect(undoResult).toHaveCount(0)
      }
      if (question.id === undoStage) {
        await expect(equalShare.getByTestId(`resolved-${equalShareStage}`)).toBeVisible()
        await expect(undoResult).toHaveCount(0)
        await expect(mean).toHaveCount(0)
      }
      if (question.id === 'da02-01') {
        await expect(undoResult).toBeVisible()
        await expectFormulaFits(undoResult)
        await expect(mean.locator('.axis-frame math mfrac > :nth-child(1)')).toHaveText(['S', '25'])
        await expect(mean.locator('.axis-frame math mfrac > :nth-child(2)')).toHaveText(['5', '5'])
        await expect(introduction.getByText('平均値', { exact: true })).toHaveCount(0)
      }

      if (question.id === 'da02-03') {
        await expect(page.getByText(/左右の端を一つずつ除くと/)).toBeVisible()
        await expect(evenMedianRule).toHaveCount(0)
        await expect(formula('da02-even-median-center').locator('math annotation')).toContainText('\\underbrace{2')
      }
      if (question.id === changeStage) {
        await expect(page.getByText(/17を除き、37を加えたときの増加分/)).toBeVisible()
        await expect(formula('da02-05-new-sum')).toHaveCount(0)
        await expect(comparisonFrame.locator('.reading-example-label')).toHaveText('比較例')
        await expect(comparisonFrame.locator('.reading-role-marker--solution')).toHaveText('解法')
      }
      if (question.id === 'da02-04') {
        await expect(page.getByText('最頻値', { exact: true })).toBeVisible()
        await expect(page.getByText(/一番よく出る値/).first()).toBeVisible()
      }
      if (question.id === newMeanStage) {
        await expect(renderedMath(formula('da02-05-new-sum')).locator('mtr')).toHaveText(["S′=S+ΔS", '=25+20=45'])
        await expectFormulaFits(formula('da02-05-new-sum'))
        await expectFormulaFits(formula('da02-05-old-mean'))
        await expect(formula('da02-05-means').locator('.axis-frame [data-axis-row]')).toHaveCount(1)
      }
      if (question.id === 'da02-05') {
        await expect(formula('da02-05-middle-values').getByTestId('resolved-' + middleValuesStage)).toBeVisible()
        await expect(comparisonFrame).toContainText('この比較から、')
        await expect(formula('da02-05-means').locator('.axis-frame [data-axis-row]').last().locator('math annotation').last()).toHaveText('9')
      }
      if (question.id === midpointStage) {
        await expect(table).toBeVisible()
        await expect(tableReveal).toHaveCount(0)
        await expect(midpointFrame.locator('.reading-example-label')).toHaveText('導入例')
        const midpointTitle = midpointFrame.locator('.reading-example-title')
        await expect(midpointTitle).toHaveText('平均の見積もりに使う階級値')
        const headingLines = await midpointTitle.evaluate(element => {
          const range = document.createRange()
          range.selectNodeContents(element)
          return new Set(Array.from(range.getClientRects(), rect => rect.top)).size
        })
        expect(headingLines).toBe(1)
        await expect(midpointFrame.locator('.reading-role-marker--solution')).toHaveText('解法')
        await expect(page.getByText(/20分以上25分未満の行には5人います/)).toBeVisible()
        await expectTextOnOneLine(midpointFrame.getByText('平均通学時間を見積もるため、階級ごとに一人分の時間を決めます。', { exact: true }), '決めます。')
        const distanceDerivation = midpointFrame.locator('p').filter({ hasText: '両端までの距離が等しいので、' })
        const inlineEquations = distanceDerivation.locator('.katex')
        await expect(inlineEquations).toHaveCount(3)
        for (const equation of await inlineEquations.all()) {
          await expect(equation.locator('.katex-html > .base')).toHaveCount(1)
          const bounds = (await distanceDerivation.boundingBox())!
          const line = (await equation.locator('.katex-html > .base').boundingBox())!
          expect(line.x).toBeGreaterThanOrEqual(bounds.x - 1)
          expect(line.x + line.width).toBeLessThanOrEqual(bounds.x + bounds.width + 1)
        }
      }
      if (question.id === 'da02-06') {
        await expect(formula('da02-06-midpoint').locator('.axis-frame [data-axis-row]').last().locator('math mfrac > *'))
          .toHaveText(['45', '2'])
      }
      const tableBefore = question.id === 'da02-06' ? await tablePosition() : undefined
      if (question.id === 'da02-08') {
        await expect(groupedExample.locator('img[src$="/class-values-filled.svg"]')).toBeVisible()
      }
      if (question.id === 'da02-09') {
        await expect(originals).toBeVisible()
        await expect(renderedMath(formula('da02-09-record-totals')).locator('annotation').last()).toHaveText('113')
        await expect(renderedMath(formula('da02-09-record-total-after')).locator('annotation').last()).toHaveText('123')
        await expect(renderedMath(formula('da02-09-record-sum')).locator('annotation').last()).toHaveText('236')
      }

      if (question.id === 'da02-r005-first-frequency') {
        await expect(groupedExample.locator('img[src$="/class-values-filled.svg"]')).toBeVisible()
        await expect(classTotals).toHaveCount(0)
      }
      if (question.id === subtotalStage) {
        await expect(groupedExample.locator('.reading-role-marker--solution')).toHaveText('解法')
        await expect(classTotals).toHaveCount(0)
        await expect(groupedTotal).toHaveCount(0)
      }
      if (question.id === 'da02-07') {
        await expect(classTotals).toBeVisible()
        await expect(groupedExample.locator('.reading-example-label')).toHaveText('例題3')
        await expect(groupedMean.locator('.axis-frame [data-axis-row]')).toHaveCount(1)
        await expect(groupedTotal.locator('math mtr')).toHaveText(['T=T1+T2+T3+T4', '=25+52.5', '+112.5+55', '=245'])
        await expectAlignedRelations(groupedTotal, 3)
      }
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(question.choices!.length)
      for (const choice of question.choices!) await expect(panel.getByRole('button', { name: textbookChoiceAccessibleName(question.id, choice), exact: true })).toBeVisible()
      if (equation || question.id === undoStage || ['da02-03', 'da02-05', 'da02-06', 'da02-09'].includes(question.id)) {
        await capture(`before-${question.id}`, panel, 340)
      }
      if (question.id === newMeanStage) {
        for (const choice of question.choices!) {
          const option = panel.getByRole('button', { name: textbookChoiceAccessibleName(question.id, choice), exact: true })
          await expect(option.locator('math annotation')).toHaveText(choice.replace('\\frac', '\\dfrac'))
          await expect(option.locator('math mfrac > :nth-child(2)')).toHaveText('5')
        }
      }
      if (question.id === firstStage) {
        for (const choice of question.choices!) {
          await expect(panel.getByRole('button', { name: textbookChoiceAccessibleName(question.id, choice), exact: true }).locator('math annotation')).toHaveText(choice)
        }
      }
      if (question.id === 'da02-r005-first-frequency') {
        await expect(panel.getByText('度数分布表で、階級値12.5分と同じ行の人数を読もう。', { exact: true })).toBeVisible()
      }
      if (question.id === subtotalStage) {
        for (const option of await panel.locator('.reading-choice-option > strong').all()) {
          expect(await option.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
        }
        const estimates = panel.locator('.reading-choice-option > strong > span').filter({ hasText: '見積もり' })
        await expect(estimates).toHaveCount(2)
        for (const word of await estimates.all()) await expect(word).toHaveCSS('white-space', 'nowrap')
        if (page.viewportSize()?.width === 320) {
          const numbers = await panel.locator('.reading-choice-option > span').evaluateAll(nodes =>
            nodes.map(node => ({ left: node.getBoundingClientRect().left, top: node.getBoundingClientRect().top }))
          )
          expect(numbers).toHaveLength(3)
          for (let index = 1; index < numbers.length; index++) {
            expect(Math.abs(numbers[index].left - numbers[0].left)).toBeLessThanOrEqual(1)
            expect(numbers[index].top).toBeGreaterThan(numbers[index - 1].top)
          }
        }
      }
      if (question.id === 'da02-07') {
        await expect(panel.locator('.reading-choice-options--math-wide')).toBeVisible()
        await expect(panel.locator('.katex')).toHaveCount(4)
        await expect(panel.getByRole('button').locator('strong')).toHaveCount(4)
        const accessibleNames = await panel.getByRole('button').evaluateAll(buttons => buttons.map(button => button.getAttribute('aria-label')))
        expect(accessibleNames).toEqual(['Tを5で割る', '12.5、17.5、22.5、27.5を足して4で割る', 'Tを4で割る', 'Tを12で割る'])
        for (const choice of question.choices!) {
          const denominator = choice.split('÷').at(-1)!
          const button = panel.getByRole('button', { name: textbookChoiceAccessibleName(question.id, choice), exact: true })
          await expect(button.locator('math mfrac > :nth-child(2)')).toHaveText(denominator)
          const numerator = choice.includes('×') ? 'T' : '階級値の合計'
          await expect(button.locator('math mfrac > :nth-child(1)')).toHaveText(numerator)
          expect(await button.locator('.reading-choice-formula-line').evaluate(element => element.scrollWidth - element.clientWidth)).toBe(0)
        }
        const width = page.viewportSize()!.width
        expect((await panel.boundingBox())!.height).toBeLessThan(width === 1440 ? 376.69 : 353.36)
        const numbers = await panel.locator('.reading-choice-option > span').evaluateAll(nodes =>
          nodes.map(node => ({ x: node.getBoundingClientRect().x, y: node.getBoundingClientRect().y })))
        expect(numbers).toHaveLength(4)
        for (const [index, position] of numbers.entries()) {
          expect(Math.abs(position.x - numbers[0].x)).toBeLessThanOrEqual(1)
          if (index > 0) expect(position.y).toBeGreaterThan(numbers[index - 1].y)
        }
        if (distractor === 0) await panel.screenshot({ path: testInfo.outputPath('r014-choice-da02-07.png') })
      }
      if (distractor === 0 && ['da02-02', 'da02-06', 'da02-r005-first-frequency', subtotalStage, 'da02-07'].includes(question.id)) {
        await panel.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`before-${question.id}.png`) })
      }
      await activate(panel.getByRole('button', { name: textbookChoiceAccessibleName(question.id, wrong), exact: true }))
      if (upcoming) await expect(item(upcoming.id)).toHaveCount(0)
      await activate(item(question.id))
      await expect(hint).toContainText(response)
      const secondWrong = distractor === 1 ? wrongChoices[(distractor + 1) % wrongChoices.length][0] : wrong
      if (distractor === 2 && question.id === 'da02-07') {
        await page.reload()
        await activate(item(question.id))
        await expect(hint).toContainText(response)
      }
      await activate(panel.getByRole('button', { name: textbookChoiceAccessibleName(question.id, secondWrong), exact: true }))
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      if (tableBefore) {
        await expect(tableReveal).toHaveCount(0)
        expect(await tablePosition()).toEqual(tableBefore)
      }
      if (question.id === subtotalStage) {
        await expect(classTotals).toHaveCount(0)
        await expect(groupedTotal).toHaveCount(0)
      }
      if (question.id === 'da02-07') await expect(groupedMean.locator('.axis-frame [data-axis-row]')).toHaveCount(1)
      if (equation && initialPosition) {
        expectSameEquationAnchor(initialPosition, await measureEquation(formula(equation.block), question.id, equation.before))
      }
      if (question.id === firstStage || question.id === undoStage) await expect(mean).toHaveCount(0)
      if (question.id === undoStage) await expect(undoResult).toHaveCount(0)
      if (question.id === changeStage) await expect(formula('da02-05-new-sum')).toHaveCount(0)
      if (result) await expect(result).toHaveCount(0)
      if (question.id === 'da02-03') await expect(evenMedianRule).toHaveCount(0)
      if (stage) await expect(figure(stage.after)).toHaveCount(0)
      if (question.id === 'da02-05') await expect(figure('extreme-comparison')).toHaveCount(0)
      if (question.id === 'da02-09') await expect(figure('mean-comparison')).toHaveCount(0)
      await activate(panel.getByRole('button', { name: textbookChoiceAccessibleName(question.id, question.answer), exact: true }))
      await expect(page.getByTestId(`resolved-${question.id}`)).toBeVisible()
      if (equation && initialPosition) {
        expectSameEquationAnchor(initialPosition, await measureEquation(formula(equation.block), question.id, equation.after))
        geometry.set(question.id, initialPosition)
        await capture(`after-${question.id}`, formula(equation.block), 220)
      }
      if (question.id === firstStage) {
        await expect(total.locator('.axis-frame [data-axis-row]').last().locator('math annotation')).toHaveText(['=', '25'])
        await expect(introduction.locator('.axis-frame math annotation').filter({ hasText: /^1\+2\+2\+3\+17$/ })).toHaveCount(1)
        await expect(introduction.getByText('値が同じでも、記録した人が違えばそれぞれ一人分です。', { exact: true })).toBeVisible()
        await expect(mean).toHaveCount(0)
      }
      if (question.id === undoStage) {
        await expect(renderedMath(undoResult).locator('mfrac > :nth-child(2)')).toHaveText(['5', '5'])
        await capture('after-operation', undoResult, 190)
      }
      if (result) {
        await expect(result).toBeVisible()
        await expectFormulaFits(result)
        await capture(`after-${question.id}`, result, 180)
      }
      if (question.id === 'da02-03' && result) {
        await expect(renderedMath(result).locator('mfrac > :nth-child(1)')).toHaveText(['2+3', '5'])
        await expect(renderedMath(result).locator('mfrac > :nth-child(2)')).toHaveText(['2', '2'])
        await expect(renderedMath(result).locator('annotation').last()).toContainText('2.5')
        await expect(evenMedianRule).toBeVisible()
      }
      if (question.id === 'da02-05') {
        await expect(figure('extreme-comparison')).toBeVisible()
        await expect(comparisonFrame).toContainText('平均値は大きくなり、中央値は同じと分かります。')
        await expect(comparisonFrame).not.toContainText('平均値と中央値はどうなりますか？')
      }
      if (tableBefore) {
        await expect(tableReveal).toBeVisible()
        expect(await tablePosition()).toEqual(tableBefore)
        const result = midpointFrame.locator('p').filter({ hasText: '階級値は' })
        await expect(result).toContainText(/20\u2060?分以上25\u2060?分未満の階級値は22\.5分です。/)
        const answer = result.getByTestId('resolved-da02-06')
        expect(await answer.evaluate(element => {
          const suffix = element.parentElement?.nextElementSibling?.firstChild
          if (!suffix?.textContent?.endsWith('です。')) return false
          const range = document.createRange()
          range.setStart(suffix, suffix.textContent.length - 'です。'.length)
          range.setEnd(suffix, suffix.textContent.length)
          const answerRange = document.createRange()
          answerRange.selectNodeContents(element)
          const answerLines = Array.from(answerRange.getClientRects())
          const suffixLines = Array.from(range.getClientRects())
          return answerLines.length === 1 && suffixLines.length === 1
            && answerLines[0].top < suffixLines[0].bottom && suffixLines[0].top < answerLines[0].bottom
        })).toBe(true)
        await expectTextOnOneLine(result, '20\u2060分')
        await expectTextOnOneLine(result, '25\u2060分')
      }
      if (question.id === 'da02-09' && result) {
        await expect(renderedMath(result).locator('mfrac > :nth-child(1)')).toHaveText(['U', '236', 'T', '245'])
        await expect(renderedMath(result).locator('mfrac > :nth-child(2)')).toHaveText(['12', '12', '12', '12'])
        await expect(renderedMath(result).locator('annotation').filter({ hasText: /19\.67/ })).toHaveCount(1)
        await expect(renderedMath(result).locator('annotation').filter({ hasText: /20\.42/ })).toHaveCount(1)
        await expect(figure('mean-comparison')).toBeVisible()
      }
      if (question.id === 'da02-01') {
        await expect(mean.getByTestId('resolved-da02-01').locator('math annotation')).toHaveText('5')
        await expect(introduction.getByText('平均値', { exact: true })).toBeVisible()
        await expect(introduction.locator('img[src$="/median-before.svg"]')).toHaveCount(0)
        await expect(figure('median-before')).toBeVisible()
      }
      if (question.id === 'da02-07') {
        const resolved = page.getByTestId('resolved-da02-07')
        await expect(resolved.locator('math mfrac > :nth-child(2)')).toHaveText('12')
        await expect(groupedMean.locator('.axis-frame math mfrac > :nth-child(1)')).toHaveText(['T', '245'])
        await expect(groupedMean.locator('.axis-frame math mfrac > :nth-child(2)')).toHaveText(['12', '12'])
        await expect(groupedMean.locator('.axis-frame [data-axis-row]')).toHaveCount(3)
        await expectFormulaFits(groupedMean)
        await expectTextOnOneLine(groupedExample.getByText('このクラスの平均通学時間は約\u206020.42\u2060分と見\u2060積\u2060も\u2060れ\u2060ま\u2060す。', { exact: true }), '見\u2060積\u2060も\u2060れ\u2060ま\u2060す。')
        await expectTextOnOneLine(groupedExample.getByText('このクラスの平均通学時間は約\u206020.42\u2060分と見\u2060積\u2060も\u2060れ\u2060ま\u2060す。', { exact: true }), '約\u206020.42\u2060分')
        const answeredPrompt = groupedExample.locator('.reading-block-with-choice').filter({ has: resolved })
        await expect(answeredPrompt).not.toContainText('どれですか？')
        if (distractor === 0) await answeredPrompt.screenshot({ path: testInfo.outputPath('r014-resolved-da02-07.png') })
      }

      if (stage) {
        await expect(figure(stage.before)).toHaveCount(0)
        await expect(figure(stage.after)).toBeVisible()
      }
      if (question.id === 'da02-08') await expect(originals).toBeVisible()
      if (distractor === 0 && ['da02-02', 'da02-05', 'da02-06', 'da02-09'].includes(question.id)) {
        const anchor = figure(stage?.after ?? (question.id === 'da02-05' ? 'extreme-comparison' : question.id === 'da02-06' ? 'class-values-empty' : 'mean-comparison'))
        await expect(anchor).toBeVisible()
        await anchor.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`after-${question.id}.png`) })
      }
    }
    await expect(figure('mean-comparison')).toBeVisible()
    await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
    for (const image of await page.locator('img[src*="/data-analysis/da02/"]').all()) {
      await expect(image).toHaveJSProperty('complete', true)
      expect(await image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0)
    }
    if (distractor === 0) {
      const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('kyotsu-step-store')!).state.textbookProgress['math-data-analysis-da02'].answers['da02-07'].value)
      expect(stored).toBe(items.find(question => question.id === 'da02-07')!.answer)
      await page.evaluate(() => {
        const key = 'kyotsu-step-store'
        const saved = JSON.parse(localStorage.getItem(key)!)
        const correct = saved.state.textbookProgress['math-data-analysis-da02'].answers['da02-07']
        correct.value = correct.value.normalize('NFKC')
        localStorage.setItem(key, JSON.stringify(saved))
      })
    }
    await page.reload()
    for (const [id, before] of geometry) {
      const equation = guidedEquationStages[id]
      expectSameEquationAnchor(before, await measureEquation(formula(equation.block), id, equation.after))
    }
    await expect(mean.getByTestId('resolved-da02-01').locator('math annotation')).toHaveText('5')
    for (const id of [equalShareStage, undoStage, changeStage, midpointStage]) {
      await expect(page.getByTestId('resolved-' + id)).toBeVisible()
    }
    for (const id of Object.values(resultBlocks)) await expect(formula(id)).toBeVisible()
    await expect(evenMedianRule).toBeVisible()
    await expect(groupedExample.getByTestId('resolved-' + subtotalStage)).toHaveText(
      items.find(question => question.id === subtotalStage)!.answer
    )
    await expect(page.getByTestId('resolved-da02-07').locator('math mfrac > :nth-child(2)')).toHaveText('12')
    await expect(page.getByTestId('resolved-da02-09')).toBeVisible()
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item(firstStage)).toBeVisible()
    await expect(item(equalShareStage)).toHaveCount(0)
    await expect(item(undoStage)).toHaveCount(0)
    await expect(item('da02-01')).toHaveCount(0)
    await expect(item('da02-02')).toHaveCount(0)
    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da01')
      await expect(page.getByTestId('resolved-da01-01')).toBeVisible()
    }
  })
}
