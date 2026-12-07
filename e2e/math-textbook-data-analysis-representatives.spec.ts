import { expect, test, type Locator } from '@playwright/test'
import { mathDataAnalysisDa02Unit } from '../src/data/textbook/math/data-analysis/da02Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da02'
const items = mathDataAnalysisDa02Unit.sections[0].items

for (const distractor of [0, 1, 2]) {
  test(`DA02 representative values, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
    const activate = async (target: Locator) => {
      if (isMobile) await target.tap()
      else if (distractor === 0) await target.press('Enter')
      else await target.click()
    }
    const figure = (name: string) => page.locator(`img[src$="/${name}.svg"]`)
    const item = (id: string) => page.getByTestId(`textbook-item-${id}`)
    const firstStage = 'da02-r020-five-records'
    const subtotalStage = 'da02-r037-subtotal-meaning'
    const introduction = page.getByTestId('da02-example-five-records')
    const total = introduction.getByTestId('textbook-formula-mean-sum')
    const mean = introduction.getByTestId('textbook-formula-ask-da02-01')
    const groupedExample = page.getByTestId('da02-example-class-mean')
    const thirdClassProduct = groupedExample.getByTestId('textbook-formula-da02-07-third-class-product')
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
      { id: 'da02-06', before: 'class-values-empty', after: 'class-values-filled' },
    ]

    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da01')
      await activate(item('da01-01'))
      await activate(page.getByTestId('inline-choice-panel-da01-01')
        .getByRole('button', { name: '15分以上20分未満', exact: true }))
      await expect(page.getByTestId('resolved-da01-01')).toBeVisible()
    }
    await page.goto(route)
    await expect(page.getByRole('heading', { name: 'データの代表値', exact: true })).toBeVisible()
    await expect(introduction.getByRole('heading', { name: '導入例 五人の記録を等しく分ける' })).toBeVisible()
    await expect(introduction.getByTestId(`textbook-item-${firstStage}`)).toBeVisible()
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
      if (question.id === firstStage) {
        await expect(total).toHaveCount(0)
        await expect(mean).toHaveCount(0)
      }

      if (question.id === 'da02-r005-first-frequency') {
        await expect(groupedExample.locator('img[src$="/class-values-filled.svg"]')).toBeVisible()
        await expect(thirdClassProduct).toHaveCount(0)
        await expect(classTotals).toHaveCount(0)
      }
      if (question.id === subtotalStage) {
        await expect(thirdClassProduct.locator('math annotation')).toHaveText('22.5\\times5')
        await expect(classTotals).toHaveCount(0)
        await expect(groupedTotal).toHaveCount(0)
      }
      if (question.id === 'da02-07') {
        await expect(classTotals).toBeVisible()
        await expect(groupedMean).toHaveCount(0)
        await expect(groupedTotal.locator('math mtr')).toHaveText(['T=25+52.5', '+112.5+55', '=245'])
        await expectAlignedRelations(groupedTotal, 2)
      }
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(question.choices!.length)
      if (question.id === firstStage) {
        for (const choice of question.choices!) {
          await expect(panel.getByRole('button', { name: choice, exact: true }).locator('math annotation')).toHaveText(choice)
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
        for (const choice of question.choices!) {
          const denominator = choice.split('÷').at(-1)!
          const button = panel.getByRole('button', { name: choice, exact: true })
          await expect(button.locator('math mfrac > :nth-child(2)')).toHaveText(denominator)
          if (choice === '(12.5＋17.5＋22.5＋27.5)÷4') {
            const rows = button.locator('math mfrac > :nth-child(1) mtr')
            await expect(rows).toHaveText(['12.5+17.5', '+22.5+27.5'])
            expect(await button.locator('.reading-choice-formula-line').evaluate(element => element.scrollWidth - element.clientWidth)).toBe(0)
            if (distractor === 0) await panel.screenshot({ path: testInfo.outputPath('r014-choice-da02-07.png') })
          }
        }
        for (const option of await panel.locator('.reading-choice-option > strong').all()) {
          expect(await option.evaluate(element => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1)
        }
      }
      if (distractor === 0 && ['da02-02', 'da02-06', 'da02-r005-first-frequency', subtotalStage, 'da02-07'].includes(question.id)) {
        await panel.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`before-${question.id}.png`) })
      }
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      if (upcoming) await expect(item(upcoming.id)).toHaveCount(0)
      await activate(item(question.id))
      await expect(hint).toContainText(response)
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      if (question.id === subtotalStage) {
        await expect(classTotals).toHaveCount(0)
        await expect(groupedTotal).toHaveCount(0)
      }
      if (question.id === 'da02-07') await expect(groupedMean).toHaveCount(0)
      if (question.id === firstStage) {
        await expect(total).toHaveCount(0)
        await expect(mean).toHaveCount(0)
      }
      await activate(panel.getByRole('button', { name: question.answer, exact: true }))
      await expect(page.getByTestId(`resolved-${question.id}`)).toBeVisible()
      if (question.id === firstStage) {
        await expect(total.locator('math mtr')).toHaveText(['S=1+2+2+3+17', '=25'])
        const equals = await total.locator('.katex-html .mrel').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().left))
        expect(equals).toHaveLength(2)
        expect(Math.abs(equals[0] - equals[1])).toBeLessThanOrEqual(1)
        expect(await total.evaluate(node => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1)
        await expect(mean.locator('math annotation')).toHaveText('\\bar{x}=25\\div5=')
      }
      if (question.id === 'da02-01') {
        await expect(mean.getByTestId('resolved-da02-01')).toHaveText('5')
        await expect(introduction.getByText('平均値', { exact: true })).toBeVisible()
        await expect(introduction.locator('img[src$="/median-before.svg"]')).toHaveCount(0)
        await expect(figure('median-before')).toBeVisible()
      }
      if (question.id === 'da02-07') {
        const resolved = page.getByTestId('resolved-da02-07')
        await expect(resolved.locator('math mfrac > :nth-child(2)')).toHaveText('12')
        await expect(groupedMean.locator('math mfrac > :nth-child(1)')).toHaveText(['T', '245'])
        await expect(groupedMean.locator('math mfrac > :nth-child(2)')).toHaveText(['12', '12'])
        await expectAlignedRelations(groupedMean, 4)
        if (distractor === 0) await resolved.locator('..').screenshot({ path: testInfo.outputPath('r014-resolved-da02-07.png') })
      }

      if (stage) {
        await expect(figure(stage.before)).toHaveCount(0)
        await expect(figure(stage.after)).toBeVisible()
      }
      if (question.id === 'da02-08') await expect(originals).toBeVisible()
      if (distractor === 0 && ['da02-02', 'da02-05', 'da02-06', 'da02-09'].includes(question.id)) {
        const anchor = figure(stage?.after ?? (question.id === 'da02-05' ? 'extreme-comparison' : 'mean-comparison'))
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
      await page.evaluate(() => {
        const key = 'kyotsu-step-store'
        const saved = JSON.parse(localStorage.getItem(key)!)
        const correct = saved.state.textbookProgress['math-data-analysis-da02'].answers['da02-07']
        correct.value = correct.value.normalize('NFKC')
        localStorage.setItem(key, JSON.stringify(saved))
      })
    }
    await page.reload()
    await expect(total.locator('math mtr')).toHaveText(['S=1+2+2+3+17', '=25'])
    await expect(mean.getByTestId('resolved-da02-01')).toHaveText('5')
    await expect(groupedExample.getByTestId('resolved-' + subtotalStage)).toHaveText(
      items.find(question => question.id === subtotalStage)!.answer
    )
    await expect(page.getByTestId('resolved-da02-07').locator('math mfrac > :nth-child(2)')).toHaveText('12')
    await expect(page.getByTestId('resolved-da02-09')).toBeVisible()
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item(firstStage)).toBeVisible()
    await expect(item('da02-01')).toHaveCount(0)
    await expect(item('da02-02')).toHaveCount(0)
    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da01')
      await expect(page.getByTestId('resolved-da01-01')).toBeVisible()
    }
  })
}
