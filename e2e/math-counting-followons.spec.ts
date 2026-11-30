import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { mathCountingC01Unit } from '../src/data/textbook/math/counting/c01Lesson'
import { mathCountingC03Unit } from '../src/data/textbook/math/counting/c03Lesson'
import { mathCountingC04Unit } from '../src/data/textbook/math/counting/c04Lesson'
import { mathCountingC05Unit } from '../src/data/textbook/math/counting/c05Lesson'
import { acuteTrigA1UnitId, acuteTrigScreens } from '../src/data/textbook/math/geometry/acuteTrigA1Lesson'

const reader = (id: string) => '/kyotsu-step-web/#/learning/textbook/' + id
const setup = '/kyotsu-step-web/#/learning/setup?mode=textbook&subject=math-1a'
const qf01 = JSON.parse(readFileSync(new URL('../src/data/textbook/math/quadratic/qf01Unit.json', import.meta.url), 'utf8'))
const qf01First = qf01.sections[0].items.find((item: { id: string }) => item.id === qf01.requiredInteractionRefs[0])
const protectedIds = [mathCountingC01Unit.unitId, acuteTrigA1UnitId, qf01.unitId]
const followons = [mathCountingC03Unit, mathCountingC04Unit, mathCountingC05Unit]
const titles = ['集合と要素の個数', '樹形図と列挙', '和の法則', '積の法則']
const totals = [12, 8, 5, 6]

function progress(page: Page) {
  return page.evaluate(() => {
    const key = Object.keys(localStorage).find(key => JSON.parse(localStorage.getItem(key) || '{}')?.state?.textbookProgress)
    if (!key) throw new Error('Missing textbook storage')
    return { key, records: JSON.parse(localStorage.getItem(key)!).state.textbookProgress }
  })
}

for (const width of [320, 390, 430, 1440]) {
  test('C01からC05の読本・図・進捗を確認する ' + width + 'px', async ({ page }, info) => {
    test.skip(info.project.name !== (width === 1440 ? 'desktop-chromium' : 'mobile-chromium'))
    test.setTimeout(150_000)
    await page.setViewportSize({ width, height: 900 })
    await page.goto(setup)
    const chapter = page.getByTestId('math-textbook-chapter-math-a-1')
    await expect(chapter).toBeVisible()
    await page.getByTestId('math-textbook-chapter-4').locator(`a[href*="${acuteTrigA1UnitId}"]`).click()
    const a1 = page.getByTestId('acute-trig-a1')
    const screen = acuteTrigScreens[0]
    await a1.getByRole('radio').nth(screen.choices.findIndex(choice => choice.value === screen.answer)).check()
    await a1.getByRole('button', { name: '回答する' }).click()
    await expect(a1.getByTestId('a1-explanation')).toBeVisible()
    await page.goto(setup)
    await page.getByTestId('math-textbook-topic-quadratic-functions-foundation').click()
    await page.getByTestId('textbook-item-' + qf01First.id).click()
    await page.getByTestId('inline-choice-panel-' + qf01First.id)
      .getByRole('button', { name: qf01First.answer, exact: true }).click()
    await expect.poll(async () => (await progress(page)).records[qf01.unitId]?.answers[qf01First.id]?.resolved).toBe(true)
    await page.goto(reader(mathCountingC01Unit.unitId))
    for (const item of mathCountingC01Unit.sections[0].items) {
      await page.getByTestId('textbook-item-' + item.id).click()
      await page.getByTestId('inline-choice-panel-' + item.id).getByRole('button', { name: item.answer, exact: true }).click()
      await expect(page.getByTestId('resolved-' + item.id)).toBeVisible()
    }
    await page.reload()
    await expect(page.getByTestId('textbook-next-unit')).toBeVisible()
    await page.goto(setup)
    for (const [index, title] of titles.entries()) {
      await expect(chapter.getByRole('link').filter({ hasText: title })).toContainText((index === 0 ? 12 : 0) + '/' + totals[index])
    }
    await chapter.getByRole('link').filter({ hasText: titles[0] }).click()
    await expect(page.getByTestId('textbook-unit-complete')).toContainText('「次へ」で次の教材を開けます。')

    for (const unit of followons) {
      await page.getByTestId('textbook-next-unit').click()
      await expect(page).toHaveURL(new RegExp('/learning/textbook/' + unit.unitId + '$'))
      const section = unit.sections[0]
      const blocks = section.readingFlow
      for (const [index, item] of section.items.entries()) {
        const prompt = blocks.findIndex(block => block.id === item.id + '-prompt')
        const next = section.items[index + 1]
        const end = next ? blocks.findIndex(block => block.id === next.id + '-prompt') : blocks.length
        const newlyVisible = blocks.slice(prompt + 1, end).flatMap(block => block.type === 'figure' ? [block.figureId] : [])
        const panel = page.getByTestId('inline-choice-panel-' + item.id)
        const trigger = page.getByTestId('textbook-item-' + item.id)
        const option = (name: string) => panel.getByRole('button', { name, exact: true })
        for (const id of newlyVisible) await expect(page.getByTestId('textbook-figure-' + id)).toHaveCount(0)
        await trigger.click()
        await expect(panel.locator('.reading-choice-option')).toHaveCount(3)
        for (const wrong of item.choices!.filter(choice => choice !== item.answer)) {
          await option(wrong).click()
          await expect(panel).toHaveCount(0)
          await expect(page.getByTestId('resolved-' + item.id)).toHaveCount(0)
          for (const id of newlyVisible) await expect(page.getByTestId('textbook-figure-' + id)).toHaveCount(0)
          await trigger.click()
          await expect(page.getByTestId('textbook-hint-' + item.id)).toBeVisible()
        }
        if (item.unit) await expect(option(item.answer)).toContainText(item.answer + item.unit)
        await option(item.answer).click()
        await expect(page.getByTestId('resolved-' + item.id)).toBeVisible()
        for (const id of newlyVisible) await expect(page.getByTestId('textbook-figure-' + id)).toBeVisible()
        if (index === 1) {
          await page.reload()
          await expect(page.getByTestId('resolved-' + item.id)).toBeVisible()
          await expect(page.getByTestId('textbook-item-' + next.id)).toBeVisible()
        }
      }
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
      await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
      if (unit !== mathCountingC05Unit) await expect(page.getByTestId('textbook-unit-complete')).toContainText('「次へ」で次の教材を開けます。')
    }

    await expect(page.getByTestId('textbook-next-unit')).toHaveCount(0)
    await page.getByTestId('textbook-return-to-setup').click()
    await expect(page).toHaveURL(/learning\/setup/)
    for (const [index, title] of titles.entries()) {
      await expect(chapter.getByRole('link').filter({ hasText: title })).toContainText(totals[index] + '/' + totals[index])
    }
    const before = (await progress(page)).records
    await chapter.getByRole('link').filter({ hasText: titles[3] }).click()
    page.once('dialog', dialog => dialog.dismiss())
    await page.locator('.textbook-reset').click()
    expect((await progress(page)).records).toEqual(before)
    page.once('dialog', dialog => dialog.accept())
    await page.locator('.textbook-reset').click()
    await expect(page.getByTestId('textbook-item-c05-01')).toBeVisible()
    const after = (await progress(page)).records
    expect(after[mathCountingC05Unit.unitId]).toBeUndefined()
    for (const id of [...protectedIds, ...followons.slice(0, 2).map(unit => unit.unitId)]) {
      expect(before[id]).toBeDefined()
      expect(after[id]).toEqual(before[id])
    }
  })
}
