import { expect, test } from '@playwright/test'
import { acuteTrigA1UnitId, acuteTrigScreens } from '../src/data/textbook/math/geometry/acuteTrigA1Lesson'

const setup = '/kyotsu-step-web/#/learning/setup?mode=textbook&subject=math-1a'

const formulaNames = [
  [
    'Aの正弦 12分の5、Aの余弦 13分の12、Aの正接 13分の5',
    'Aの正弦 13分の12、Aの余弦 13分の5、Aの正接 5分の12',
    'Aの正弦 13分の5、Aの余弦 13分の12、Aの正接 12分の5',
  ],
  [
    'Aの正弦 ルート5分の1、Aの余弦 ルート5分の2、Aの正接 2分の1',
    'Aの正弦 ルート5分の2、Aの余弦 ルート5分の1、Aの正接 2',
    'Aの正弦 2分の1、Aの余弦 ルート5分の2、Aの正接 ルート5分の1',
  ],
  [
    'Aの正弦 ルート5分の2、Aの余弦 3分のルート5、Aの正接 3分の2',
    'Aの正弦 3分の2、Aの余弦 3分のルート5、Aの正接 ルート5分の2',
    'Aの正弦 3分のルート5、Aの余弦 3分の2、Aの正接 2分のルート5',
  ],
]

for (const width of [320, 390, 430, 1440]) {
  test(`A1 is reachable, answers stay in sequence and progress resumes at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(setup)
    const chapter = page.getByTestId('math-textbook-chapter-4')
    await expect(chapter.getByText('図形と計量')).toBeVisible()
    await chapter.locator(`a[href*="${acuteTrigA1UnitId}"]`).click()
    const lesson = page.getByTestId('acute-trig-a1')
    const explanation = lesson.getByTestId('a1-explanation')
    const status = lesson.getByRole('status')
    const figure = lesson.getByTestId('a1-figure')
    const blank = lesson.locator('.a1-blank')
    const choices = lesson.getByRole('radio')
    const submit = lesson.getByRole('button', { name: '回答する' })

    for (const [i, screen] of acuteTrigScreens.entries()) {
      const heading = lesson.getByRole('heading', { name: screen.title })
      await expect(heading).toBeVisible()
      await expect(figure).toHaveAccessibleName(screen.figureBefore)
      await expect(choices).toHaveCount(3)
      await expect(blank).toHaveText('［　］')
      await expect(explanation).toHaveCount(0)
      if (i === 2 || i === 3) {
        await expect(figure.getByText('AB＝5 m', { exact: true })).toBeVisible()
        await expect(figure.getByText('AD＝10 m', { exact: true })).toBeVisible()
        expect(await figure.evaluate(svg => {
          const bounds = svg.getBoundingClientRect()
          const labels = Array.from(svg.querySelectorAll('text'))
          return labels.every(label => {
            const box = label.getBoundingClientRect()
            return box.left >= bounds.left && box.right <= bounds.right
              && box.top >= bounds.top && box.bottom <= bounds.bottom
              && labels.every(other => {
                if (label === other) return true
                const nearby = other.getBoundingClientRect()
                return box.right <= nearby.left || box.left >= nearby.right
                  || box.bottom <= nearby.top || box.top >= nearby.bottom
              })
          })
        })).toBe(true)
        expect(await figure.evaluate(svg => {
          const slope = svg.querySelector('polyline')
          if (!slope) return false
          const start = slope.points.getItem(2)
          const end = slope.points.getItem(3)
          const lengths = Array.from(svg.querySelectorAll('text')).filter(label =>
            label.textContent === 'AB＝5 m' || label.textContent === 'AD＝10 m')
          return lengths.length === 2 && lengths.every(label => {
            const box = label.getBBox()
            // The slope rises to the right, so the closest corner is the lower right.
            const position = (box.x + box.width - start.x) / (end.x - start.x)
            const slopeY = start.y + position * (end.y - start.y)
            return box.y + box.height + 4 <= slopeY
          })
        })).toBe(true)
      }
      if (i === 2) await expect(figure.getByText('6 m')).toHaveCount(0)
      if (i === 4) await expect(lesson.locator('#a1-prompt')).toContainText('正弦 sin A')
      if (i >= 5) {
        for (const [index, name] of formulaNames[i - 5].entries()) {
          await expect(choices.nth(index)).toHaveAccessibleName(name)
        }
        await expect(lesson.locator('fieldset .a1-ratios__pair')).toHaveCount(9)
        expect(await lesson.locator('.a1-ratios__pair').evaluateAll(elements => elements.every(element => {
          const bounds = element.getBoundingClientRect()
          return bounds.left >= 0 && bounds.right <= document.documentElement.clientWidth
        }))).toBe(true)
        await expect(lesson.locator('.katex-error')).toHaveCount(0)
      }

      for (const [option, choice] of screen.choices.entries()) {
        if (!choice.hint) continue
        await choices.nth(option).check()
        await expect(lesson.locator('.a1-hint')).toBeEmpty()
        await submit.click()
        await expect(lesson.locator('.a1-hint')).toHaveText(choice.hint)
        await expect(status).toHaveText(choice.hint)
        await expect(blank).toHaveText('［　］')
        await expect(explanation).toHaveCount(0)
        if (i === 0 && option === 0) {
          await page.reload()
          await expect(heading).toBeVisible()
          await expect(lesson.locator('.a1-hint')).toBeEmpty()
          await expect(lesson.locator('input[type=radio]:checked')).toHaveCount(0)
        }
      }

      await choices.nth(screen.choices.findIndex(choice => choice.value === screen.answer)).check()
      const statusBeforeAnswer = await status.elementHandle()
      await submit.focus()
      await submit.press('Enter')
      await expect(explanation).toBeVisible()
      await expect(explanation).toBeFocused()
      await expect(status).toHaveText('正解です。')
      expect(await status.evaluate((node, original) => node === original, statusBeforeAnswer)).toBe(true)
      await statusBeforeAnswer.dispose()
      await expect(figure).toHaveAccessibleName(screen.figureAfter)
      await expect(blank).not.toHaveText('［　］')
      if (i === 2) await expect(figure.getByText('6 m')).toBeVisible()
      if (i === 0 || i === 7) {
        await page.reload()
        await expect(heading).toBeVisible()
        await expect(explanation).toBeVisible()
      }
      if (i === acuteTrigScreens.length - 1) {
        await expect(explanation).toContainText('基準となる鋭角が同じ直角三角形では')
        await expect(lesson.getByRole('button', { name: '次へ' })).toHaveCount(0)
        await lesson.getByRole('link', { name: '教材一覧へ戻る' }).click()
        await expect(chapter).toBeVisible()
      } else {
        await lesson.getByRole('button', { name: '次へ' }).click()
        const next = lesson.getByRole('heading', { name: acuteTrigScreens[i + 1].title })
        await expect(next).toBeFocused()
        if (i === 0) {
          await page.reload()
          await expect(next).toBeVisible()
          await expect(explanation).toHaveCount(0)
        }
      }
    }
  })
}

test('A1 touch and reset preserve another textbook unit', async ({ browser }) => {
  const context = await browser.newContext({
    hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2,
  })
  const page = await context.newPage()
  const namespace = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
  const existing = { unitId: 'math-sets', unitRevision: 2, startedAt: 1, updatedAt: 1, answers: {} }
  await page.addInitScript(({ key, progress }) => {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({ version: 1, state: { textbookProgress: { 'math-sets': progress } } }))
    }
  }, { key: namespace, progress: existing })

  try {
    await page.goto(setup)
    await expect(page.getByTestId('math-textbook-chapter-3')).toContainText('集合と命題')
    await page.getByTestId('math-textbook-chapter-4').locator(`a[href*="${acuteTrigA1UnitId}"]`).tap()
    const lesson = page.getByTestId('acute-trig-a1')
    const submit = lesson.getByRole('button', { name: '回答する' })
    await lesson.getByText('AB', { exact: true }).tap()
    await submit.tap()
    await expect(lesson.locator('.a1-hint')).toHaveText(acuteTrigScreens[0].choices[0].hint!)
    await lesson.getByText('BC', { exact: true }).tap()
    await submit.tap()
    await lesson.getByRole('button', { name: '次へ' }).tap()
    await expect(lesson.getByRole('heading', { name: acuteTrigScreens[1].title })).toBeVisible()
    page.once('dialog', dialog => dialog.accept())
    await lesson.getByRole('button', { name: 'この単元を最初からやり直す' }).tap()
    await page.reload()
    await expect(lesson.getByRole('heading', { name: acuteTrigScreens[0].title })).toBeVisible()
    await expect(lesson.locator('.a1-blank')).toHaveText('［　］')
    const records = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).state.textbookProgress, namespace)
    expect(records[acuteTrigA1UnitId]).toBeUndefined()
    expect(records['math-sets']).toEqual(existing)
  } finally {
    await context.close()
  }
})

test('A1 uses Japanese when the surrounding app is set to Chinese', async ({ page }) => {
  const namespace = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
  await page.addInitScript(key => {
    localStorage.setItem(key, JSON.stringify({ version: 1, state: { settings: { language: 'zh' } } }))
  }, namespace)
  await page.goto('/kyotsu-step-web/#/learning/textbook/' + acuteTrigA1UnitId)
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  await expect(page.getByTestId('acute-trig-a1')).toHaveAttribute('lang', 'ja')
})
