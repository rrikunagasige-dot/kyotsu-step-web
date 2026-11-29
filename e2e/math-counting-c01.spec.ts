import { expect, test } from '@playwright/test'
import { mathCountingC01Unit } from '../src/data/textbook/math/counting/c01Lesson'
import { mathSetUnit } from '../src/data/textbook/math/set/setLesson'

const reader = (id: string) => '/kyotsu-step-web/#/learning/textbook/' + id
const lesson = mathCountingC01Unit.sections[0]
const openingFigures: Record<string, string> = {
  'c01-01': '01', 'c01-03': '03', 'c01-09': '07', 'c01-11': '09',
}
const answerFigures: Record<string, string> = {
  'c01-01': '02', 'c01-04': '04', 'c01-05': '05', 'c01-06': '06', 'c01-10': '08', 'c01-11': '10',
}

for (const width of [320, 390, 430, 1440]) {
  test('C01 各図の表示順と保存・再開・リセット ' + width + 'px', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== (width === 1440 ? 'desktop-chromium' : 'mobile-chromium'))
    test.setTimeout(150_000)
    await page.setViewportSize({ width, height: 900 })
    const oldItem = mathSetUnit.sections[0].items[0]
    await page.goto(reader(mathSetUnit.unitId))
    await page.getByTestId('textbook-item-' + oldItem.id).click()
    await page.getByTestId('inline-choice-panel-' + oldItem.id)
      .getByRole('button', { name: oldItem.answer, exact: true }).click()
    await expect(page.getByTestId('resolved-' + oldItem.id)).toBeVisible()

    const setup = '/kyotsu-step-web/#/learning/setup?mode=textbook&subject=math-1a'
    const chapter = page.getByTestId('math-textbook-chapter-math-a-1')
    const entry = chapter.getByTestId('math-textbook-topic-counting-set-cardinality')
    await page.goto(setup)
    await expect(chapter).toContainText('数学A 第1章')
    await expect(chapter).toContainText('場合の数と確率')
    await expect(entry).toContainText('集合と要素の個数')
    await expect(entry).toContainText('0/12')
    await entry.click()
    await expect(page).toHaveURL(new RegExp('/learning/textbook/' + mathCountingC01Unit.unitId + '$'))
    const figure = (suffix: string) => page.getByTestId('textbook-figure-c01-figure-' + suffix)
    await expect(page.getByTestId('textbook-reading-flow')).toBeVisible()
    for (const [i, item] of lesson.items.entries()) {
      const trigger = page.getByTestId('textbook-item-' + item.id)
      const panel = page.getByTestId('inline-choice-panel-' + item.id)
      const opening = openingFigures[item.id]
      const later = answerFigures[item.id]
      if (opening) await expect(figure(opening)).toBeVisible()
      if (later) await expect(figure(later)).toHaveCount(0)
      await trigger.click()
      for (const wrong of item.choices?.filter(choice => choice !== item.answer) ?? []) {
        await panel.getByRole('button', { name: wrong, exact: true }).click()
        await expect(panel).toHaveCount(0)
        await expect(page.getByTestId('resolved-' + item.id)).toHaveCount(0)
        if (later) await expect(figure(later)).toHaveCount(0)
        await trigger.click()
        await expect(page.getByTestId('textbook-hint-' + item.id)).toBeVisible()
      }
      await expect(panel.locator('.reading-choice-option')).toHaveCount(3)
      await panel.getByRole('button', { name: item.answer, exact: true }).click()
      await expect(page.getByTestId('resolved-' + item.id)).toBeVisible()
      if (later) await expect(figure(later)).toBeVisible()
      if (i === 3) {
        await page.reload()
        await expect(page.getByTestId('resolved-' + item.id)).toBeVisible()
        await expect(page.getByTestId('textbook-item-' + lesson.items[i + 1].id)).toBeVisible()
      }
    }
    await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    for (const diagram of lesson.figures) {
      const image = page.getByTestId('textbook-figure-' + diagram.id).locator('img')
      await expect(image).toBeVisible()
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true)
    }
    await expect(page.locator('.katex-error')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2))
      .toBe(true)
    await page.goto(setup)
    await expect(entry).toContainText('12/12')
    await entry.click()
    await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    const reset = page.locator('.textbook-reset')
    page.once('dialog', dialog => dialog.dismiss())
    await reset.click()
    await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    page.once('dialog', dialog => dialog.accept())
    await reset.click()
    await expect(page.getByTestId('textbook-item-' + lesson.items[0].id)).toBeVisible()
    await expect(page.getByTestId('textbook-unit-complete')).toHaveCount(0)
    await page.goto(reader(mathSetUnit.unitId))
    await expect(page.getByTestId('resolved-' + oldItem.id)).toBeVisible()
  })
}
