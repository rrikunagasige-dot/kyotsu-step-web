import { expect, test } from '@playwright/test'
import { acuteTrigA2A3UnitId, acuteTrigDecisions } from '../src/data/textbook/math/geometry/acuteTrigA2A3Lesson'

const setup = '/kyotsu-step-web/#/learning/setup?mode=textbook&subject=math-1a'
const nextUnit = `/kyotsu-step-web/#/learning/textbook/${acuteTrigA2A3UnitId}`
const firstUnit = '/kyotsu-step-web/#/learning/textbook/math-geometry-acute-trig-a1'

for (const width of [320, 390, 430, 1440]) {
  test(`P-004 covers 13 decisions in order and resumes at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(setup)
    const chapter = page.getByTestId('math-textbook-chapter-4')
    await chapter.locator(`a[href*="${acuteTrigA2A3UnitId}"]`).click()
    const lesson = page.getByTestId('acute-trig-a2-a3')
    const explanation = lesson.getByTestId('a2-a3-explanation')
    const question = lesson.getByRole('heading', { level: 2 })
    const status = lesson.getByRole('status')
    const radios = lesson.getByRole('radio')
    const answer = lesson.getByRole('button', { name: '回答する' })
    const figure = lesson.getByTestId('a2-a3-figure')
    const next = lesson.getByRole('button', { name: '次へ' })
    const comparison = lesson.getByRole('group', { name: '図で確かめる' })
    const gradeTable = lesson.getByRole('table', { name: '0.20に近い正接を探す' })

    for (const [index, stage] of acuteTrigDecisions.entries()) {
      await expect(question).toHaveText(stage.title)
      await expect(lesson.locator('#geometry-study-prompt')).toHaveText(stage.prompt)
      await expect(explanation).toHaveCount(0)
      await expect(radios).toHaveCount(3)
      await expect(comparison).toHaveCount(0)
      if (stage.id === 'a3-13a') await expect(gradeTable).toHaveCount(0)
      if (stage.table) {
        await expect(lesson.getByRole('table').getByRole('columnheader')).toHaveCount(stage.table.headers.length)
        await expect(lesson.getByRole('table').getByRole('rowheader')).toHaveCount(stage.table.rows.length)
        await expect(lesson.locator('[data-answer=true]')).toHaveCount(0)
      }
      if (stage.id === 'a2-09a') {
        await expect(figure).toHaveAccessibleName(/横の辺は長さ1.*縦の辺の長さを求めます/)
        await expect(figure).not.toHaveAccessibleName(/√3|対辺|底辺/)
        await expect(lesson.getByRole('table')).toHaveCount(0)
      }
      if (stage.id === 'a3-12a') {
        await expect(figure).not.toHaveAccessibleName(/Aの地面と視線の間の角も14°|76°|60\.2/)
      }
      if (stage.id === 'a3-12b') {
        await expect(figure).not.toHaveAccessibleName(/高さ15 mは対辺|水平距離xは底辺|60\.2/)
        await expect(lesson.getByRole('button', { name: '屋上側の角を使う別解' })).toHaveCount(0)
      }
      if (stage.id === 'a2-09b' || stage.id === 'a3-12b') {
        await page.reload()
        await expect(question).toHaveText(stage.title)
        await expect(figure).toHaveAccessibleName(stage.id === 'a2-09b' ? /横の辺は長さ1.*縦の辺は長さ√3.*30°/ : /高さは15 m.*距離はx m.*14°/)
      }

      for (const choice of stage.choices.filter(option => option.hint)) {
        await lesson.getByRole('radio', { name: choice.value, exact: true }).check()
        await expect(status).toBeEmpty()
        await answer.click()
        await expect(status).toHaveText(choice.hint!)
        if (stage.id === 'a2-09b') await expect(figure).not.toHaveAccessibleName(/対辺|底辺/)
        await expect(explanation).toHaveCount(0)
        await expect(next).toHaveCount(0)
      }

      if (stage.id === 'a2-10b') {
        await page.reload()
        await expect(question).toHaveText(stage.title)
        await expect(status).toBeEmpty()
        await expect(lesson.locator('input[type=radio]:checked')).toHaveCount(0)
      }

      await lesson.getByRole('radio', { name: stage.answer, exact: true }).check()
      await answer.focus()
      await answer.press('Enter')
      await expect(explanation).toBeVisible()
      await expect(explanation.getByRole('heading', { name: '正解です。' })).toBeFocused()
      if (stage.table) await expect(lesson.locator('[data-answer=true]')).toHaveCount(1)
      if (stage.id === 'a2-09b' || stage.id === 'a3-11a') {
        const specialAngles = stage.id === 'a2-09b'
        const first = comparison.getByRole('button', { name: specialAngles ? '30°の対辺' : 'AC（水平距離）' })
        const second = comparison.getByRole('button', { name: specialAngles ? '60°の対辺' : 'AB（斜辺）' })
        const highlighted = figure.locator('line.geometry-study-emphasis')
        await expect(first).toHaveAttribute('aria-pressed', 'true')
        await expect(figure).toHaveAccessibleName(specialAngles ? /30°を基準にすると、対辺は横の辺で長さ1、底辺は縦の辺で長さ√3/ : /直角辺ACを強調/)
        await expect(highlighted).toHaveCount(1)
        await expect(highlighted).toHaveAttribute('y2', specialAngles ? '201' : '137')
        if (specialAngles) await expect(figure.locator('path.geometry-study-emphasis')).toHaveCount(1)
        await second.press('Enter')
        await expect(second).toHaveAttribute('aria-pressed', 'true')
        await expect(first).toHaveAttribute('aria-pressed', 'false')
        await expect(figure).toHaveAccessibleName(specialAngles ? /60°を基準にすると、対辺は縦の辺で長さ√3、底辺は横の辺で長さ1/ : /斜辺ABを強調/)
        await expect(highlighted).toHaveCount(1)
        await expect(highlighted).toHaveAttribute('y2', specialAngles ? '28' : '91')
        if (specialAngles) {
          await expect(figure.locator('path.geometry-study-emphasis')).toHaveCount(1)
          await expect(explanation.getByRole('table', { name: '30°・45°・60°の三角比' })).toBeVisible()
        }
      }
      if (stage.id === 'a3-13a') {
        await expect(explanation.getByRole('table', { name: '0.20に近い正接を探す' })).toBeVisible()
        await expect(gradeTable.getByRole('rowheader')).toHaveText(['10°', '11°', '12°'])
        await expect(gradeTable.locator('[data-answer=true]')).toHaveCount(0)
        await page.reload()
        await expect(question).toHaveText(stage.title)
        await expect(explanation.getByRole('table', { name: '0.20に近い正接を探す' })).toBeVisible()
        await expect(gradeTable.locator('[data-answer=true]')).toHaveCount(0)
      }
      if (stage.id === 'a3-12b') {
        const aRoles = /Aを基準に、高さ15 mは対辺、水平距離xは底辺/
        await expect(figure).toHaveAccessibleName(aRoles)
        await page.reload()
        await expect(question).toHaveText(stage.title)
        await expect(figure).toHaveAccessibleName(aRoles)
        const alternate = lesson.getByRole('button', { name: '屋上側の角を使う別解' })
        const alternateFigure = lesson.getByTestId('a2-a3-alternate-figure')
        await expect(alternate).toHaveAttribute('aria-expanded', 'false')
        await expect(alternateFigure).toHaveCount(0)
        await alternate.focus()
        await alternate.press('Space')
        await expect(alternate).toHaveAttribute('aria-expanded', 'true')
        await expect(alternateFigure).toHaveAccessibleName(/76°です。Bを基準に、水平距離CAは対辺、高さBCは底辺/)
        await expect(alternateFigure.locator('path.geometry-study-emphasis')).toHaveCount(1)
        await expect(alternateFigure.locator('line.geometry-study-emphasis')).toHaveCount(2)
        await expect(alternateFigure.locator('line.geometry-study-emphasis[x1="294"][y1="131"][x2="26"][y2="131"]')).toHaveCount(1)
        await expect(alternateFigure.locator('line.geometry-study-emphasis[x1="294"][y1="64"][x2="294"][y2="131"]')).toHaveCount(1)
        await alternate.press('Enter')
        await expect(alternate).toBeFocused()
        await expect(alternateFigure).toHaveCount(0)
      }
      expect(await lesson.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true)
      await expect(page.locator('.katex-error')).toHaveCount(0)
      if (index < acuteTrigDecisions.length - 1) {
        await next.click()
        await expect(question).toHaveText(acuteTrigDecisions[index + 1].title)
        await expect(question).toBeFocused()
      } else {
        await page.reload()
        await expect(explanation).toBeVisible()
        await lesson.getByRole('link', { name: '教材一覧へ戻る' }).click()
        await expect(chapter).toBeVisible()
      }
    }
  })
}

test('P-004 touch and reset preserve real A1 progress', async ({ browser }) => {
  const context = await browser.newContext({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  const namespace = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
  try {
    await page.goto(firstUnit)
    const a1 = page.getByTestId('acute-trig-a1')
    await a1.getByText('BC', { exact: true }).tap()
    await a1.getByRole('button', { name: '回答する' }).tap()
    await a1.getByRole('button', { name: '次へ' }).tap()
    const prior = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).state.textbookProgress['math-geometry-acute-trig-a1'], namespace)
    expect(prior.answers['a1-01']).toBeDefined()

    await page.goto(nextUnit)
    const lesson = page.getByTestId('acute-trig-a2-a3')
    const hint = lesson.getByRole('status')
    await lesson.getByRole('radio', { name: '1', exact: true }).tap()
    await lesson.getByRole('button', { name: '回答する' }).tap()
    await expect(hint).toContainText('底辺と高さ')
    await lesson.getByRole('radio', { name: '√3', exact: true }).tap()
    await lesson.getByRole('button', { name: '回答する' }).tap()
    await lesson.getByRole('button', { name: '次へ' }).tap()
    await expect(lesson.getByRole('heading', { name: '30°の対辺を選ぶ' })).toBeVisible()

    page.once('dialog', dialog => dialog.accept())
    await lesson.getByRole('button', { name: 'この単元を最初からやり直す' }).tap()
    await page.reload()
    await expect(lesson.getByRole('heading', { name: '特殊角の比をつくる' })).toBeVisible()
    const progress = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).state.textbookProgress, namespace)
    expect(progress[acuteTrigA2A3UnitId]).toBeUndefined()
    expect(progress['math-geometry-acute-trig-a1']).toEqual(prior)
    await page.goto(firstUnit)
    await expect(a1.getByRole('heading', { name: '相似の理由' })).toBeVisible()
  } finally {
    await context.close()
  }
})

test('P-004 can answer, reconsider, and advance by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 })
  await page.goto(nextUnit)
  const lesson = page.getByTestId('acute-trig-a2-a3')
  await lesson.getByRole('heading', { level: 2 }).focus()
  await page.keyboard.press('Tab')
  await expect(lesson.getByRole('radio').first()).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(lesson.getByRole('radio', { name: '1', exact: true })).toBeChecked()
  await page.keyboard.press('Tab')
  const answer = lesson.getByRole('button', { name: '回答する' })
  await expect(answer).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(lesson.getByRole('status')).toContainText('底辺と高さ')
  await expect(answer).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('ArrowLeft')
  await expect(lesson.getByRole('radio', { name: '√3', exact: true })).toBeChecked()
  await expect(lesson.getByRole('status')).toBeEmpty()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(lesson.getByRole('heading', { name: '正解です。' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(lesson.getByRole('button', { name: '次へ' })).toBeFocused()
  await page.keyboard.press('Space')
  await expect(lesson.getByRole('heading', { name: '30°の対辺を選ぶ' })).toBeFocused()
})
