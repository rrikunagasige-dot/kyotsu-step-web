import { expect, test, type Page } from '@playwright/test'
import type { TextbookUnit } from '../src/domain/textbookSchema'
import { mathCountingC02Unit } from '../src/data/textbook/math/counting/c02Lesson'
import { mathCountingC05Unit } from '../src/data/textbook/math/counting/c05Lesson'
import { mathCountingC06Unit } from '../src/data/textbook/math/counting/c06Lesson'
import { mathCountingC07Unit } from '../src/data/textbook/math/counting/c07Lesson'
import { mathCountingC08Unit } from '../src/data/textbook/math/counting/c08Lesson'
import { mathCountingC09Unit } from '../src/data/textbook/math/counting/c09Lesson'
import { mathCountingC10Unit } from '../src/data/textbook/math/counting/c10Lesson'
import { mathCountingC11Unit } from '../src/data/textbook/math/counting/c11Lesson'
import { mathCountingC12Unit } from '../src/data/textbook/math/counting/c12Lesson'
import { mathCountingC13Unit } from '../src/data/textbook/math/counting/c13Lesson'
import { mathCountingC14Unit } from '../src/data/textbook/math/counting/c14Lesson'
import { mathCountingC06E2Unit } from '../src/data/textbook/math/counting/c06e2Lesson'
import { mathCountingC06E3Unit } from '../src/data/textbook/math/counting/c06e3Lesson'
import { mathCountingC06E4Unit } from '../src/data/textbook/math/counting/c06e4Lesson'
import { mathCountingC14E2Unit } from '../src/data/textbook/math/counting/c14e2Lesson'
import { mathCountingC14E6Unit } from '../src/data/textbook/math/counting/c14e6Lesson'


const setup = '/kyotsu-step-web/#/learning/setup?mode=textbook&subject=math-1a'
const reader = (id: string) => '/kyotsu-step-web/#/learning/textbook/' + id
const basic = [mathCountingC06Unit, mathCountingC07Unit, mathCountingC08Unit, mathCountingC09Unit,
  mathCountingC10Unit, mathCountingC11Unit, mathCountingC12Unit, mathCountingC14Unit]
const extra = [mathCountingC02Unit, mathCountingC06E2Unit, mathCountingC06E3Unit, mathCountingC06E4Unit,
  mathCountingC13Unit, mathCountingC14E2Unit, mathCountingC14E6Unit]

const getRecords = (page: Page) => page.evaluate(() => {
  const saved = Object.keys(localStorage).map(key => JSON.parse(localStorage.getItem(key) || '{}'))
    .find(value => value.state?.textbookProgress)
  return saved?.state?.textbookProgress ?? {}
})

async function finishUnit(page: Page, unit: TextbookUnit, tryWrong = true) {
  const section = unit.sections[0]
  await expect(page).toHaveURL(new RegExp('/learning/textbook/' + unit.unitId + '$'))
  await expect(page.getByTestId('textbook-reading-flow')).toBeVisible()
  for (const [index, item] of section.items.entries()) {
    const prompt = page.getByTestId('textbook-item-' + item.id)
    const panel = page.getByTestId('inline-choice-panel-' + item.id)
    const choice = (value: string) => panel.getByRole('button', { name: value, exact: true })
    const blocks = section.readingFlow
    const start = blocks.findIndex(block => block.type === 'paragraph' && block.parts.some(part => part.type === 'choice' && part.itemId === item.id))
    const next = section.items[index + 1]
    const end = next ? blocks.findIndex(block => block.type === 'paragraph' && block.parts.some(part => part.type === 'choice' && part.itemId === next.id)) : blocks.length
    expect(start).toBeGreaterThanOrEqual(0)
    expect(end).toBeGreaterThan(start)
    const figures = blocks.slice(start + 1, end).flatMap(block =>
      block.type === 'figure' ? [page.getByTestId('textbook-figure-' + block.figureId)] : [])
    for (const figure of figures) await expect(figure).toHaveCount(0)

    await prompt.click()
    await expect(panel.locator('.reading-choice-option')).toHaveCount(3)
    if (tryWrong) for (const wrong of item.choices!.filter(value => value !== item.answer)) {
      await choice(wrong).click()
      await expect(page.getByTestId('resolved-' + item.id)).toHaveCount(0)
      for (const figure of figures) await expect(figure).toHaveCount(0)
      await prompt.click()
      await expect(page.getByTestId('textbook-hint-' + item.id)).toBeVisible()
    }
    if (item.unit) await expect(choice(item.answer)).toContainText(item.answer + item.unit)
    await choice(item.answer).click()
    await expect(page.getByTestId('resolved-' + item.id)).toBeVisible()
    for (const figure of figures) await expect(figure).toBeVisible()
    if (tryWrong && index === 0) {
      await page.reload()
      await expect(page.getByTestId('resolved-' + item.id)).toBeVisible()
      await expect(page.getByTestId('textbook-item-' + next.id)).toBeVisible()
    }
  }
  await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
  for (const figure of section.figures) {
    const img = page.getByTestId('textbook-figure-' + figure.id).locator('img')
    await expect(img).toBeVisible()
    await expect(img).toHaveAttribute('alt', figure.alt)
    await expect.poll(() => img.evaluate((element: HTMLImageElement) => {
      const bounds = element.getBoundingClientRect()
      return element.complete && element.naturalWidth > 0 && bounds.width > 0 && bounds.height > 0
    })).toBe(true)
  }
  await expect(page.locator('.katex-error')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true)
}

for (const width of [320, 390, 430, 1440]) {
  test('場合の数の両節と発展・補足の58問 ' + width + 'px', async ({ page }, info) => {
    test.skip(info.project.name !== (width === 1440 ? 'desktop-chromium' : 'mobile-chromium'))
    test.setTimeout(300_000)
    await page.setViewportSize({ width, height: 900 })
    await page.goto(setup)
    const chapter = page.getByTestId('math-textbook-chapter-math-a-1')
    const card = (id: string) => chapter.locator('a[href="#/learning/textbook/' + id + '"]')
    await expect(chapter.getByRole('heading', { name: '第1節　場合の数' })).toBeVisible()
    await expect(chapter.getByRole('heading', { name: '第2節　順列・組合せ' })).toBeVisible()
    await expect(chapter.getByRole('link')).toHaveCount(19)
    await card(mathCountingC05Unit.unitId).click()
    await finishUnit(page, mathCountingC05Unit, false)

    for (const unit of basic) {
      await expect(page.getByTestId('textbook-unit-complete')).toContainText('「次へ」で次の教材を開けます。')
      await page.getByTestId('textbook-next-unit').click()
      await finishUnit(page, unit)
    }
    await expect(page.getByTestId('textbook-next-unit')).toHaveCount(0)
    await page.getByTestId('textbook-return-to-setup').click()
    for (const unit of basic) {
      const total = unit.sections[0].items.length
      await expect(card(unit.unitId)).toContainText(total + '/' + total)
    }
    for (const unit of extra) await expect(card(unit.unitId)).toContainText('0/' + unit.sections[0].items.length)
    const before = await getRecords(page)

    for (const unit of extra) {
      await card(unit.unitId).click()
      await finishUnit(page, unit)
      await expect(page.getByTestId('textbook-next-unit')).toHaveCount(0)
      await page.getByTestId('textbook-return-to-setup').click()
      const total = unit.sections[0].items.length
      await expect(card(unit.unitId)).toContainText(total + '/' + total)
    }
    const after = await getRecords(page)
    for (const unit of [mathCountingC05Unit, ...basic]) expect(after[unit.unitId]).toEqual(before[unit.unitId])

    const target = mathCountingC14E6Unit
    await card(target.unitId).click()
    page.once('dialog', dialog => dialog.accept())
    await page.locator('.textbook-reset').click()
    await expect(page.getByTestId('textbook-item-c14-e6-01')).toBeVisible()
    const reset = await getRecords(page)
    expect(reset[target.unitId]).toBeUndefined()
    for (const unit of [mathCountingC05Unit, ...basic, ...extra.filter(unit => unit !== target)]) {
      expect(reset[unit.unitId]).toBeDefined()
      expect(reset[unit.unitId]).toEqual(after[unit.unitId])
    }
  })
}
