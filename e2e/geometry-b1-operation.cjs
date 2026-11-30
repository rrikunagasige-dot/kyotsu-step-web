const assert = require('node:assert/strict')
const { mkdir, writeFile } = require('node:fs/promises')
const path = require('node:path')
const { chromium, expect } = require(process.env.GEOMETRY_REVIEW_PLAYWRIGHT || '@playwright/test')
const p005Questions = require('../src/data/textbook/math/geometry/acuteTrigA4A5Data.json')
const design = require('../work/items/W-MATH-GEOMETRY-B1-20261130/B1_SOURCE_AND_QUESTIONS.json')
const origin = process.env.GEOMETRY_BASE_URL || 'http://127.0.0.1:4189'
const namespace = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
const a1 = 'math-geometry-acute-trig-a1'
const a2 = 'math-geometry-acute-trig-9-13'
const p005 = 'math-geometry-acute-trig-14-21'
const b1 = 'math-geometry-trig-extension-22-29'
const widths = process.env.B1_WIDTHS?.split(',').map(Number) ?? [320, 390, 430, 1440]
const evidenceDirectory = process.env.B1_EVIDENCE || path.join(__dirname, '..', '.b1-evidence')
const route = unit => origin + '/kyotsu-step-web/#/learning/textbook/' + unit
const link = (scope, unit) => scope.locator('a[href$="/learning/textbook/' + unit + '"]')
const button = (lesson, name) => lesson.getByRole('button', { name, exact: true })
const explanation = lesson => lesson.getByRole('heading', { name: '正解です。', exact: true })
const endpointAngles = new Map([['S05A', 90], ['S05B', 0], ['S05C', 180]])

async function watchLesson(lesson, id) {
  await expect(lesson).toHaveAttribute('data-question-id', id, { timeout: 30_000 })
}

async function progress(page) {
  return page.evaluate(key => JSON.parse(localStorage.getItem(key))?.state?.textbookProgress ?? {}, namespace)
}

function selectHistory(progressByUnit) {
  return Object.fromEntries([a1, a2, p005].map(unit => [unit, progressByUnit[unit]]))
}

async function assertAttempt(page, id, attemptCount, resolved) {
  await expect.poll(async () => {
    const answers = (await progress(page))[b1]?.answers ?? {}
    const matches = Object.entries(answers).filter(([key]) => key.toUpperCase().replace(/[-_]/g, '').endsWith(id))
    assert.ok(matches.length <= 1, 'Ambiguous persistence key for ' + id)
    return {
      attemptCount: matches[0]?.[1]?.attemptCount ?? 0,
      resolved: matches[0]?.[1]?.resolved ?? false,
    }
  }).toEqual({ attemptCount, resolved })
}

async function seedPreviousUnits(browser) {
  const context = await browser.newContext()
  try {
    const page = await context.newPage()
    await page.goto(route(a1))
    let reader = page.getByTestId('acute-trig-a1')
    await reader.getByRole('radio').nth(1).check()
    await button(reader, '回答する').click()
    await expect(reader.getByTestId('a1-explanation')).toBeVisible()
    await button(reader, '次へ').click()
    await expect(reader.locator('#a1-stage-title')).toHaveText('相似の理由')
    await page.goto(route(a2))
    reader = page.getByTestId('acute-trig-a2-a3')
    await reader.getByRole('radio').first().check()
    await button(reader, '回答する').click()
    await expect(reader.getByTestId('a2-a3-explanation')).toBeVisible()

    await page.goto(route(p005))
    reader = page.getByTestId('p005-lesson')
    for (const decision of p005Questions.slice(0, -1)) {
      await watchLesson(reader, decision.id)
      if (decision.choices) {
        const correctIndex = decision.choices.indexOf(decision.answer)
        assert.notEqual(correctIndex, -1)
        await reader.getByTestId('p005-choice-' + correctIndex).click()
      } else {
        await reader.getByTestId('p005-input').fill(decision.answer)
      }
      await button(reader, '回答する').click()
      await expect(explanation(reader)).toBeVisible({ timeout: 30_000 })
      await button(reader, '次へ').click()
    }
    await watchLesson(reader, '21E')
    const saved = await progress(page)
    assert.equal(Object.keys(saved[a1].answers).length, 1)
    assert.equal(Object.keys(saved[a2].answers).length, 1)
    assert.equal(Object.keys(saved[p005].answers).length, 23)
    assert.ok(!saved[p005].completedAt)
    return await context.storageState()
  } finally {
    await context.close()
  }
}

async function enterFromP005(page) {
  await page.goto(route(p005))
  const reader = page.getByTestId('p005-lesson')
  await watchLesson(reader, '21E')
  await expect(link(reader, b1)).toHaveCount(0)
  await reader.getByTestId('p005-input').fill('1/(2√2)')
  await button(reader, '回答する').click()
  await expect(explanation(reader)).toBeVisible({ timeout: 30_000 })
  await expect.poll(async () => Boolean((await progress(page))[p005].completedAt)).toBe(true)
  const saved = await progress(page)
  assert.equal(Object.keys(saved[p005].answers).length, 24)
  const destination = link(reader, b1)
  await expect(destination).toHaveText('第2節「三角比の拡張」へ')
  const history = selectHistory(saved)
  await destination.click()
  await expect(page).toHaveURL(route(b1))
  return history
}

async function assertWidth(lesson) {
  const { width, content, viewport, documentContent } = await lesson.evaluate(element => ({
    width: element.clientWidth,
    content: element.scrollWidth,
    viewport: document.documentElement.clientWidth,
    documentContent: document.documentElement.scrollWidth,
  }))
  assert.ok(content <= width + 2 && width <= viewport + 1, 'Horizontal lesson overflow: ' + content + '/' + width + '/' + viewport)
  assert.ok(documentContent <= viewport + 2, 'Horizontal page overflow: ' + documentContent + '/' + viewport)
}

async function assertDisplayText(locator, expected) {
  const rendered = await locator.evaluate(element => {
    const copy = element.cloneNode(true)
    for (const math of copy.querySelectorAll('.katex')) {
      const source = math.querySelector('annotation[encoding="application/x-tex"]')
      if (!source) throw new Error('Missing source annotation in rendered math')
      math.replaceWith(document.createTextNode('\\(' + source.textContent + '\\)'))
    }
    return copy.textContent.trim()
  })
  assert.equal(rendered, expected.trim())
}

function displayOption(option) {
  if (option.startsWith('「')) return option.slice(1, -1)
  if (option.startsWith('\\(')) return option
  return '\\(' + option + '\\)'
}

async function assertEndpointFigure(lesson, id, solved) {
  const angle = endpointAngles.get(id)
  if (angle === undefined) return
  const figure = lesson.getByRole('img', { name: angle + '°の図', exact: true })
  await expect(figure).toBeVisible()
  await expect(figure).toHaveAccessibleDescription(/直角三角形とHの直角印はありません/)
  await expect(figure.locator('[data-b1-endpoint-radius="' + angle + '"]')).toHaveCount(1)
  if (angle === 90 && solved) await expect(figure).toHaveAccessibleDescription(/正接は定義されません/)
  if (angle === 90 && !solved) await expect(figure).not.toHaveAccessibleDescription(/正接は定義されません/)
  if (angle === 0) await expect(figure).toHaveAccessibleDescription(/右端/)
  if (angle === 180) await expect(figure).toHaveAccessibleDescription(/左端/)
}

async function assertTables(lesson, id, solved) {
  const endpointTable = lesson.getByTestId('b1-endpoint-table')
  const reviewTable = lesson.getByTestId('b1-review-table')
  await expect(endpointTable).toHaveCount(Number(id === 'S05C' && solved))
  await expect(reviewTable).toHaveCount(Number(id === 'S07B' && solved))
  if (id === 'S05C' && solved) {
    await expect(endpointTable).toHaveAccessibleName('90°・0°・180°の三角比')
    await expect(endpointTable.locator('tbody tr')).toHaveCount(3)
    await expect(endpointTable.getByRole('row', { name: /90°/ })).toContainText('未定義')
  }
  if (id === 'S07B' && solved) {
    await expect(reviewTable).toHaveAccessibleName('0°から180°の主な三角比')
    await expect(reviewTable.locator('tbody tr')).toHaveCount(9)
    await expect(reviewTable.getByRole('row', { name: /90°/ })).toContainText('未定義')
  }
}

async function testChoices(page, lesson, decision, width) {
  const id = decision.question
  const question = lesson.getByTestId('b1-question')
  const submit = button(lesson, '回答する')
  const feedback = lesson.getByRole('status').filter({ hasText: /\S/ })
  const correct = decision.correct - 1
  const choose = index => lesson.getByTestId('b1-choice-' + index)
  assert.equal(decision.options.length, 3)
  assert.equal(decision.incorrectOptions.length, 2)
  await watchLesson(lesson, id)
  await expect(question).toBeVisible()
  await assertDisplayText(lesson.locator('#b1-prompt'), decision.prompt)
  await expect(explanation(lesson)).toHaveCount(0)
  await assertAttempt(page, id, 0, false)
  await assertWidth(lesson)
  await assertEndpointFigure(lesson, id, false)
  await assertTables(lesson, id, false)
  if (id === 'S08D') {
    await button(lesson, '補助図').click()
    const figure = lesson.getByRole('img', { name: '補角を確かめる図' })
    await expect(figure).toBeVisible()
    await expect(figure).not.toHaveAccessibleDescription(/75°|105°/)
    await button(lesson, '補助図').click()
  }
  for (const [index, option] of decision.options.entries()) {
    await expect(choose(index)).toBeVisible()
    await assertDisplayText(choose(index).locator('..'), displayOption(option))
  }
  let previousHint
  for (const [index, wrong] of decision.incorrectOptions.entries()) {
    assert.notEqual(wrong.position - 1, correct)
    await choose(wrong.position - 1).click()
    await submit.click()
    await assertAttempt(page, id, index + 1, false)
    await expect(feedback).toBeVisible()
    await assertDisplayText(feedback, wrong.hint)
    const currentHint = (await feedback.innerText()).trim()
    assert.notEqual(currentHint, previousHint, 'Each answer should have its own hint at ' + id)
    previousHint = currentHint
    await expect(explanation(lesson)).toHaveCount(0)
    await assertTables(lesson, id, false)
  }
  await choose(correct).click()
  await submit.click()
  await assertAttempt(page, id, 3, true)
  await expect(explanation(lesson)).toBeVisible()
  await expect(explanation(lesson)).toBeFocused()
  await assertDisplayText(lesson.locator('.geometry-study-feedback > div > p').first(), decision.explanation)
  await assertEndpointFigure(lesson, id, true)
  await assertTables(lesson, id, true)
  await assertWidth(lesson)
  if (id === 'S06C') {
    const slope = lesson.getByRole('button', { name: '90°', exact: true })
    await slope.click()
    await expect(lesson.getByTestId('b1-figure')).toHaveAccessibleDescription(/90°.*(?:未定義|定義され)/)
    await expect(lesson.getByTestId('b1-figure').getByText('90°・正接は未定義')).toBeVisible()
    await assertWidth(lesson)
  }
  if (id === 'S08D') {
    const supplemental = button(lesson, '補助図')
    await expect(supplemental).toBeVisible()
    await expect(lesson.getByRole('img', { name: '補角を確かめる図' })).toHaveCount(0)
    await supplemental.click()
    await expect(lesson.getByRole('img', { name: '補角を確かめる図' })).toBeVisible()
    if (width === 390) await page.screenshot({ path: path.join(evidenceDirectory, 'b1-screen29-supplement-390.png') })
  }
}

async function assertVisibleFocus(heading) {
  await expect(heading).toBeFocused()
  await expect.poll(() => heading.evaluate(element => {
    const rect = element.getBoundingClientRect()
    if (rect.top < 0 || rect.bottom > window.innerHeight) return false
    return [rect.top + 2, rect.bottom - 2].every(y =>
      element.contains(document.elementFromPoint(rect.left + Math.min(rect.width / 2, 24), y))
    )
  })).toBe(true)
}

async function walkthrough(browser, storageState, width) {
  const context = await browser.newContext({ storageState, viewport: { width, height: 900 }, hasTouch: width < 500 })
  const page = await context.newPage()
  page.on('dialog', dialog => dialog.accept())
  const lesson = page.getByTestId('b1-lesson')
  const observations = []
  let stage = 'P005/21E'
  try {
    const history = await enterFromP005(page)
    await assertVisibleFocus(lesson.getByTestId('b1-question'))
    for (const [index, decision] of design.questions.entries()) {
      stage = decision.question
      await testChoices(page, lesson, decision, width)
      if (['S05A', 'S05C', 'S07B', 'S08D'].includes(stage)) {
        if (width === 390 && stage !== 'S08D') {
          await page.screenshot({ path: path.join(evidenceDirectory, 'b1-' + stage.toLowerCase() + '-390.png') })
        }
        await page.reload()
        await watchLesson(lesson, stage)
        await expect(explanation(lesson)).toBeVisible()
        await assertAttempt(page, stage, 3, true)
        await assertEndpointFigure(lesson, stage, true)
        await assertTables(lesson, stage, true)
      }
      observations.push({ question: stage, screen: decision.chapterScreen, rejected: 2, resolved: true })
      if (index + 1 < design.questions.length) {
        await button(lesson, '次へ').click()
        await assertVisibleFocus(lesson.getByTestId('b1-question'))
      }
      if (['S05A', 'S07A'].includes(stage)) {
        const subsequent = design.questions[index + 1].question
        await page.reload()
        await watchLesson(lesson, subsequent)
        await expect(explanation(lesson)).toHaveCount(0)
        await assertAttempt(page, subsequent, 0, false)
        await assertTables(lesson, subsequent, false)
      }
    }
    stage = 'completion and previous records'
    await expect.poll(async () => Boolean((await progress(page))[b1]?.completedAt)).toBe(true)
    const final = await progress(page)
    assert.equal(Object.keys(final[b1].answers).length, 20)
    assert.deepEqual(selectHistory(final), history)
    const catalog = lesson.getByRole('link', { name: '教材一覧へ戻る' })
    await catalog.click()
    const chapter = page.getByTestId('math-textbook-chapter-4')
    await expect(link(chapter, b1)).toBeVisible()
    const destinations = await chapter.getByRole('link').evaluateAll(links => links.map(entry => entry.href.split('/').at(-1)))
    assert.deepEqual(destinations.filter(unit => [a1, a2, p005, b1].includes(unit)), [a1, a2, p005, b1])
    await link(chapter, b1).click()
    await watchLesson(lesson, 'S08D')
    await expect(explanation(lesson)).toBeVisible()

    stage = 'B1 reset'
    await button(lesson, 'この教材をやり直す').click()
    await watchLesson(lesson, 'S01A')
    await expect(explanation(lesson)).toHaveCount(0)
    await page.reload()
    await watchLesson(lesson, 'S01A')
    const afterReset = await progress(page)
    assert.equal(Object.keys(afterReset[b1]?.answers ?? {}).length, 0)
    assert.ok(!afterReset[b1]?.completedAt)
    assert.deepEqual(selectHistory(afterReset), history)
    return {
      width,
      status: 'passed',
      walkthrough: observations,
      enteredThroughP005Question21E: true,
      verifiedReloadAndResume: true,
      verifiedEndpointDiagrams: [90, 0, 180],
      verifiedTableRows: [3, 9],
      verifiedB1OnlyReset: true,
      retainedPreviousUnits: [a1, a2, p005],
    }
  } catch (error) {
    throw new Error('Width ' + width + ' at ' + stage + ': ' + error.message, { cause: error })
  } finally {
    await context.close()
  }
}

async function main() {
  assert.equal(design.questions.length, 20)
  assert.ok(widths.every(width => Number.isInteger(width) && width > 0))
  await mkdir(evidenceDirectory, { recursive: true })
  const browser = await chromium.launch({ channel: process.env.B1_BROWSER_CHANNEL, headless: true })
  try {
    const storageState = await seedPreviousUnits(browser)
    const reports = []
    for (const width of widths) {
      const report = await walkthrough(browser, storageState, width)
      reports.push(report)
      console.log('PASS ' + width + 'px: ' + report.walkthrough.length + ' questions, 40 rejected choices, completion and reset')
    }
    await writeFile(path.join(evidenceDirectory, 'b1-operation-results.json'), JSON.stringify({
      origin,
      checkedAt: new Date().toISOString(),
      draftSha256: design.draftSha256,
      browser: browser.version(),
      reports,
    }, null, 2) + '\n', 'utf8')
  } finally {
    await browser.close()
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
