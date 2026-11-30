const assert = require('node:assert/strict')
const { mkdir, writeFile } = require('node:fs/promises')
const path = require('node:path')
const { chromium, expect } = require('@playwright/test')
const decisions = require('../src/data/textbook/math/geometry/acuteTrigA4A5Data.json')

const origin = process.env.GEOMETRY_BASE_URL
const namespace = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
const a1 = 'math-geometry-acute-trig-a1'
const a2 = 'math-geometry-acute-trig-9-13'
const p005 = 'math-geometry-acute-trig-14-21'
const route = unit => `${origin}/kyotsu-step-web/#/learning/textbook/${unit}`
const setup = `${origin}/kyotsu-step-web/#/learning/setup?mode=textbook&subject=math-1a`
const widths = process.env.P005_WIDTHS?.split(',').map(Number) ?? [320, 390, 430, 1440]
const browserGrading = process.env.P005_BROWSER_GRADING === '1'
const inputs = {
  '16C': ['3/0', '-3/5', '６／１０'],
  '16D': ['4/', '5/4', '8/10'],
  '18B': ['12/0', '7/12', '24/14'],
  '21B': ['sqrt(-2)', '－√８／３', '√8/3'],
  '21C': ['√', '-√8', '√8'],
  '21D': ['√', '1/3', '√(8/9)'],
  '21E': ['1/2√2', '(1+1)/8', browserGrading ? '(sqrt(3+2sqrt(2))-1)/4' : '1/(2√2)'],
}

function button(lesson, name) {
  return lesson.getByRole('button', { name, exact: true })
}

async function progress(page) {
  return page.evaluate(key => JSON.parse(localStorage.getItem(key))?.state?.textbookProgress ?? {}, namespace)
}

async function currentRecord(page, id) {
  const answers = (await progress(page))[p005]?.answers ?? {}
  const matches = Object.entries(answers).filter(([key]) => key.toUpperCase().endsWith(id))
  assert.ok(matches.length <= 1, `ambiguous persistence key for ${id}`)
  return matches[0]?.[1]
}

async function assertAttempt(page, id, attemptCount, resolved) {
  await expect.poll(async () => (await currentRecord(page, id))?.attemptCount ?? 0, { timeout: 30_000 }).toBe(attemptCount)
  assert.equal((await currentRecord(page, id))?.resolved ?? false, resolved)
}

async function awaitReader(page, reader) {
  const overlay = page.locator('vite-error-overlay')
  const diagnostic = page.getByText('App の起動に失敗しました', { exact: true })
  await Promise.race([
    reader.waitFor({ state: 'visible', timeout: 30_000 }),
    overlay.waitFor({ state: 'visible', timeout: 30_000 }).then(async () => {
      const message = await overlay.evaluate(element => element.shadowRoot?.querySelector('.message')?.textContent ?? element.textContent)
      throw new Error(`Vite could not load the page: ${message}`)
    }),
    diagnostic.waitFor({ state: 'visible', timeout: 30_000 }).then(async () => {
      const message = await page.locator('pre').first().innerText().catch(() => '')
      throw new Error(`The app could not start: ${message.slice(0, 650)}`)
    }),
  ])
}

async function seedExistingHistory(page) {
  await page.goto(route(a1))
  let prior = page.getByTestId('acute-trig-a1')
  await awaitReader(page, prior)
  await prior.getByRole('radio').nth(1).check()
  await button(prior, '回答する').click()
  await expect(prior.getByTestId('a1-explanation')).toBeVisible()
  await button(prior, '次へ').click()
  await expect(prior.locator('#a1-stage-title')).toHaveText('相似の理由')
  await page.goto(route(a2))
  prior = page.getByTestId('acute-trig-a2-a3')
  await awaitReader(page, prior)
  await prior.getByRole('radio').first().check()
  await button(prior, '回答する').click()
  await expect(prior.getByTestId('a2-a3-explanation')).toBeVisible()
  const saved = await progress(page)
  assert.equal(Object.keys(saved[a1].answers).length, 1)
  assert.equal(Object.keys(saved[a2].answers).length, 1)
  return { [a1]: saved[a1], [a2]: saved[a2] }
}

async function enterFromCatalog(page) {
  await page.goto(setup)
  const chapter = page.getByTestId('math-textbook-chapter-4')
  const enter = chapter.locator(`a[href$="/learning/textbook/${p005}"]`)
  await expect(enter).toBeVisible()
  const destinations = await chapter.getByRole('link').evaluateAll(links => links.map(link => link.href.split('/').at(-1)))
  assert.deepEqual(destinations.filter(id => [a1, a2, p005].includes(id)), [a1, a2, p005])
  await enter.click()
}

async function assertWidth(page, lesson) {
  const { width, scrollWidth, viewport } = await lesson.evaluate(element => ({
    width: element.clientWidth,
    scrollWidth: element.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }))
  assert.ok(scrollWidth <= width + 2 && width <= viewport + 1, `horizontal overflow: ${scrollWidth}/${width}/${viewport}`)
}

async function assertFocusVisible(target) {
  await expect(target).toBeFocused()
  await expect.poll(() => target.evaluate(element => {
    const rect = element.getBoundingClientRect()
    if (rect.top < 0 || rect.bottom > window.innerHeight) return false
    return [rect.top + 2, rect.bottom - 2].every(y =>
      element.contains(document.elementFromPoint(rect.left + Math.min(rect.width / 2, 24), y))
    )
  })).toBe(true)
}

async function assertAlternateResult(container) {
  const solution = container.getByTestId('p005-alternate-explanation')
  await expect(solution).toBeVisible()
  await expect(solution).toContainText('を掛けると')
  await expect(solution.locator('annotation[encoding="application/x-tex"]')).toHaveText([
    '1+\\tan^2 A=9/4', '\\tan A=\\sqrt5/2', '\\cos A=2/3', '\\sin A=\\sqrt5/3',
  ])
}

async function openAlternate(lesson, figure) {
  const alternate = button(lesson, '別解')
  await expect(alternate).toHaveAttribute('aria-expanded', 'false')
  await alternate.click()
  await expect(figure).toHaveAccessibleName(/底辺2.+対辺ルート5/)
  await assertAlternateResult(lesson)
}

async function assertTowerGround(figure) {
  await expect(figure.locator('[data-p005-tower-ground]')).toHaveCount(1)
  await expect(figure.locator('[data-p005-tower-right-angle]')).toHaveCount(1)
  const coordinates = await figure.evaluate(svg => {
    const ground = svg.querySelector('[data-p005-tower-ground]')
    const marker = svg.querySelector('[data-p005-tower-right-angle]')
    const start = ground.getPointAtLength(0)
    const end = ground.getPointAtLength(ground.getTotalLength())
    const box = marker.getBBox()
    return {
      startsAtCorner: Math.abs(start.x - box.x) < 0.1,
      staysHorizontal: Math.abs(start.y - end.y) < 0.1 && Math.abs(start.y - box.y - box.height) < 0.1,
      extendsPastMarker: end.x > box.x + box.width,
    }
  })
  assert.deepEqual(coordinates, { startsAtCorner: true, staysHorizontal: true, extendsPastMarker: true })
}

async function assertDiagramLabels(figure) {
  const problems = await figure.evaluate(svg => {
    const view = svg.viewBox.baseVal
    const labels = Array.from(svg.querySelectorAll('[data-p005-diagram-label]'), label => ({
      text: label.textContent,
      box: label.getBBox(),
    }))
    const edges = Array.from(svg.querySelectorAll('[data-p005-diagram-edge]'))
    const margin = 1.5
    const overlaps = (a, b) =>
      a.x < b.x + b.width && a.x + a.width > b.x &&
      a.y < b.y + b.height && a.y + a.height > b.y
    const results = []
    for (const [index, label] of labels.entries()) {
      const box = label.box
      if (box.x < view.x + margin || box.y < view.y + margin ||
          box.x + box.width > view.x + view.width - margin ||
          box.y + box.height > view.y + view.height - margin) {
        results.push(label.text + ' is clipped')
      }
      if (labels.slice(index + 1).some(other => overlaps(box, other.box))) {
        results.push(label.text + ' overlaps another label')
      }
      if (edges.some(edge => {
        const length = edge.getTotalLength()
        for (let distance = 0; distance <= length; distance += 0.75) {
          const p = edge.getPointAtLength(distance)
          if (p.x > box.x - margin && p.x < box.x + box.width + margin &&
              p.y > box.y - margin && p.y < box.y + box.height + margin) return true
        }
        return false
      })) results.push(label.text + ' touches a diagram edge')
    }
    return results
  })
  assert.deepEqual(problems, [])
}

async function testFreeInput(page, lesson, id, checkComposition, assertNoRuntime) {
  const input = lesson.getByTestId('p005-input')
  const submit = button(lesson, '回答する')
  const feedback = lesson.getByRole('status').filter({ hasText: /^(?!判定しています)\S/ })
  const [malformed, wrong, equivalent] = inputs[id]
  await expect(input).toHaveValue('')
  await input.fill('　')
  if (await submit.isEnabled()) await submit.click()
  await assertAttempt(page, id, 0, false)

  await input.fill(malformed)
  await submit.click()
  await expect(feedback).toContainText('式の書き方を確かめよう', { timeout: 30_000 })
  await expect(input).toHaveValue(malformed)
  await assertAttempt(page, id, 0, false)

  if (id === '21E') {
    await input.fill('1/(2-2)')
    await submit.click()
    await expect(feedback).toContainText('式の書き方を確かめよう')
    await assertAttempt(page, id, 0, false)
    assertNoRuntime()
  }

  if (checkComposition) {
    await input.fill(equivalent)
    const requests = []
    const recordRequest = request => {
      if (request.method() === 'POST') requests.push(request.url())
    }
    page.on('request', recordRequest)
    try {
      await input.dispatchEvent('compositionstart', { data: '' })
      await input.press('Enter')
      await assertAttempt(page, id, 0, false)
      assert.deepEqual(requests, [], 'an input while composing triggered a submit request')
    } finally {
      await input.dispatchEvent('compositionend', { data: equivalent })
      page.off('request', recordRequest)
    }
  }

  await input.fill(wrong)
  await submit.click()
  await assertAttempt(page, id, 1, false)
  await expect(feedback).toHaveCount(1)
  if (id === '21B') await expect(feedback).toContainText('Aは鋭角')
  assertNoRuntime()
  await input.fill(equivalent)
  await submit.click()
  await assertAttempt(page, id, 2, true)
}

async function walkthrough(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width < 500 })
  const observed = []
  const fallbackAssets = new Set()
  let graderRequests = 0
  if (browserGrading) {
    page.context().on('request', request => {
      const path = new URL(request.url()).pathname
      if (path.includes('/p005-grade/runtime/')) fallbackAssets.add(request.url())
    })
    await page.route('**/api/p005-grade', async route => {
      graderRequests += 1
      await route.abort()
    })
  }
  let active = 'catalog'
  try {
    const history = await seedExistingHistory(page)
    await enterFromCatalog(page)
    const lesson = page.getByTestId('p005-lesson')
    const question = lesson.getByTestId('p005-question')
    const explanation = lesson.getByRole('heading', { name: '正解です。', exact: true })
    const figure = lesson.getByTestId('p005-figure')
    const tower = lesson.getByTestId('p005-tower-table')
    const roles = lesson.getByRole('table', { name: '基準角と辺の役割' })
    const introduction = lesson.locator('#p005-heading + p')
    const next = button(lesson, '次へ')
    for (const [index, decision] of decisions.entries()) {
      const { id } = decision
      active = id
      await expect(lesson).toHaveAttribute('data-question-id', id)
      await expect(question).toBeVisible()
      await expect(explanation).toHaveCount(0)
      await assertAttempt(page, id, 0, false)
      await assertWidth(page, lesson)
      if (id === '16C' || id === '17B') {
        const history = lesson.getByTestId('p005-history')
        const summary = history.getByText('これまでの解説', { exact: true })
        await summary.click()
        if (id === '16C') {
          await history.getByText('別解と補助図', { exact: true }).click()
          await expect(history.getByTestId('p005-history-figure')).toHaveAccessibleName(/底辺2.+対辺ルート5/)
          await assertAlternateResult(history)
        } else {
          await expect(history.getByTestId('p005-complementary-rules')).toBeVisible()
          await expect(history.getByRole('table', { name: '基準角と辺の役割' })).toBeVisible()
        }
        await summary.click()
      }
      if (/^(18|19|20)/.test(id)) await assertDiagramLabels(figure)
      if (/^(19|20|21A)/.test(id)) await expect(introduction).toBeVisible()
      if (id.startsWith('19')) await expect(introduction).toContainText(/角BACを.+とし/)
      if (id.startsWith('20')) {
        await expect(introduction).toContainText('塔と地面がつくる鋭角BACを求めます')
        await assertTowerGround(figure)
      }
      if (id === '21A') {
        await expect(introduction).toContainText('を求めます')
        await expect(introduction.locator('annotation[encoding="application/x-tex"]')).toHaveText([
          '\\cos A=1/3', '\\sin A', '\\tan A', '\\cos(90^\\circ-A)', '\\tan(90^\\circ-A)',
        ])
        const schematic = button(lesson, '補助図')
        const visibleQualifier = lesson.getByText('辺の長さや角の大きさは表していません。', { exact: true })
        await expect(schematic).toHaveAttribute('aria-expanded', 'false')
        await expect(figure).toHaveCount(0)
        await expect(visibleQualifier).toHaveCount(0)
        await schematic.click()
        await expect(figure).toHaveAccessibleName(/辺の長さや角の大きさは表していません/)
        await expect(visibleQualifier).toBeVisible()
      }
      if (id === '19A') await expect(figure).not.toHaveAccessibleName(/角CBDは/)
      if (id === '19B') await expect(figure).not.toHaveAccessibleName(/BCはcかける/)
      if (id === '19C') await expect(figure).not.toHaveAccessibleName(/CDはcかける/)
      if (id === '19D') await expect(figure).not.toHaveAccessibleName(/BDはcかける/)
      if (id === '16B') await expect(button(lesson, '別解')).toHaveCount(0)
      if (id === '18B') await expect(figure).not.toHaveAccessibleName(/12\/7/)
      if (id === '17A') {
        await expect(roles).toHaveCount(0)
        await expect(figure).toHaveAccessibleName(/ABはAとB、BCはBとC、ACはAとC/)
        await expect(figure).not.toHaveAccessibleName(/底辺|対辺|斜辺/)
      }
      if (id === '20A') await expect(tower).toHaveCount(0)
      if (id === '21D') {
        const field = lesson.getByTestId('p005-input')
        await field.fill('1/')
        await page.reload()
        await awaitReader(page, lesson)
        await expect(lesson).toHaveAttribute('data-question-id', '21D')
        await expect(field).toHaveValue('')
      }
      if (id === '20B') {
        await expect(tower.getByRole('rowheader')).toHaveCount(3)
        await expect(tower.getByRole('columnheader')).toHaveCount(2)
        await expect(figure).not.toHaveAccessibleName(/約85/)
        await expect(tower.locator('.p005-nearest')).toHaveCount(0)
        await expect(figure.locator('.p005-angle-emphasis')).toHaveCount(0)
        await expect(tower.getByRole('rowheader')).toHaveText(['84°', '85°', '86°'])
      }
      if (decision.choices) {
        const correct = decision.choices.indexOf(decision.answer)
        assert.notEqual(correct, -1)
        let attempts = 0
        for (const [choiceIndex] of decision.choices.entries()) {
          const choice = lesson.getByTestId(`p005-choice-${choiceIndex}`)
          await expect(choice).toBeVisible()
          if (choiceIndex === correct) continue
          await choice.click()
          await button(lesson, '回答する').click()
          await assertAttempt(page, id, ++attempts, false)
          await expect(lesson.getByRole('status').filter({ hasText: /\S/ })).toHaveCount(1)
          await expect(explanation).toHaveCount(0)
        }
        await lesson.getByTestId(`p005-choice-${correct}`).click()
        await button(lesson, '回答する').click()
        await assertAttempt(page, id, 3, true)
      } else {
        await testFreeInput(page, lesson, id, id === '16C' && width === 1440, () => {
          assert.equal(fallbackAssets.size, 0, 'a simple result loaded the detailed grader')
        })
      }
      await expect(explanation).toBeVisible()
      await expect(explanation).toBeFocused()
      if (id === '17D') await assertFocusVisible(explanation)
      await assertWidth(page, lesson)
      if (id === '16B') await openAlternate(lesson, figure)
      if (['16B', '18B', '20A', '20B', '21E'].includes(id)) {
        await page.reload()
        await awaitReader(page, lesson)
        await expect(lesson).toHaveAttribute('data-question-id', id)
        await expect(explanation).toBeVisible()
        await assertAttempt(page, id, decision.choices ? 3 : 2, true)
      }
      if (id === '17A') {
        await expect(roles.getByRole('row').nth(1).locator('th, td')).toHaveText(['A', 'AC', 'BC', 'AB'])
        await expect(roles.getByRole('row').nth(2).locator('th, td')).toHaveText(['B', 'BC', 'AC', 'AB'])
      }
      if (id === '20A') {
        await expect(tower).toHaveCount(0)
        await expect(lesson).toContainText('0.9966')
      }
      if (id === '16B') {
        await openAlternate(lesson, figure)
      }
      if (id === '18B') {
        await expect(figure).toHaveAccessibleName(/12\/7/)
        await expect(figure.getByText('x = 12/7', { exact: true })).toBeVisible()
        await expect(figure.locator('.p005-figure-leader[data-p005-diagram-edge]')).toHaveCount(1)
        if (browserGrading) assert.equal(fallbackAssets.size, 0, 'fraction grading loaded the detailed grader')
      }
      if (id === '20B') {
        await expect(tower.getByRole('columnheader')).toHaveCount(3)
        await expect(tower.getByText('0.0004', { exact: true })).toBeVisible()
        await expect(tower.locator('.p005-nearest').getByRole('rowheader')).toHaveText('85°')
        await expect(figure.locator('.p005-angle-emphasis')).toHaveCount(1)
        await expect(figure).toHaveAccessibleName(/約85/)
      }
      if (/^(18|19|20)/.test(id)) await assertDiagramLabels(figure)
      if (process.env.P005_EVIDENCE && ['14A', '16B', '17A', '18A', '18B', '19A', '19B', '19C', '19D', '20A', '20B', '21A', '21D'].includes(id)) {
        await mkdir(process.env.P005_EVIDENCE, { recursive: true })
        await page.evaluate(() => window.scrollTo(0, 0))
        await page.screenshot({ path: path.join(process.env.P005_EVIDENCE, `${width}-${id}.png`), fullPage: true })
      }
      if (id === '14A') await expect(figure.locator('.p005-side-a, .p005-side-b')).toHaveCount(2)
      if (id === '19A') await expect(figure).toHaveAccessibleName(/角CBDは90度/)
      if (id === '19B') await expect(figure).toHaveAccessibleName(/BCはcかけるsin A/)
      if (id === '19C') await expect(figure).toHaveAccessibleName(/CDはcかけるsin Aかけるcos A/)
      if (id === '19D') await expect(figure).toHaveAccessibleName(/BDはcかけるsin Aの二乗/)
      observed.push(id)
      if (index + 1 < decisions.length) {
        await next.click()
        await assertFocusVisible(question)
      }
      if (['16B', '21C'].includes(id)) {
        await page.reload()
        await awaitReader(page, lesson)
        await expect(lesson).toHaveAttribute('data-question-id', decisions[index + 1].id)
        await expect(lesson.getByTestId('p005-input')).toHaveValue('')
        if (id === '16B') await expect(figure).toHaveCount(0)
        await assertAttempt(page, decisions[index + 1].id, 0, false)
      }
    }
    active = 'completion'
    const saved = await progress(page)
    assert.ok(saved[p005].completedAt, 'the unit is not marked complete')
    assert.equal(Object.keys(saved[p005].answers).length, 24)
    assert.deepEqual({ [a1]: saved[a1], [a2]: saved[a2] }, history)
    await lesson.getByRole('link', { name: '教材一覧へ戻る', exact: true }).click()
    await expect(page.getByTestId('math-textbook-chapter-4')).toBeVisible()
    await page.goto(route(a1))
    await awaitReader(page, page.getByTestId('acute-trig-a1'))
    await expect(page.locator('#a1-stage-title')).toHaveText('相似の理由')
    await page.goto(route(a2))
    await awaitReader(page, page.getByTestId('acute-trig-a2-a3'))
    await expect(page.getByTestId('a2-a3-explanation')).toBeVisible()

    active = 'unit-reset'
    await page.goto(route(p005))
    await awaitReader(page, lesson)
    await expect(lesson).toHaveAttribute('data-question-id', '21E')
    page.once('dialog', dialog => dialog.dismiss())
    await button(lesson, 'この教材をやり直す').click()
    await expect(lesson).toHaveAttribute('data-question-id', '21E')
    assert.deepEqual(await progress(page), saved)
    page.once('dialog', dialog => dialog.accept())
    await button(lesson, 'この教材をやり直す').click()
    await expect(lesson).toHaveAttribute('data-question-id', '14A')
    await page.reload()
    await awaitReader(page, lesson)
    await expect(lesson).toHaveAttribute('data-question-id', '14A')
    const afterReset = await progress(page)
    assert.equal(Object.keys(afterReset[p005]?.answers ?? {}).length, 0)
    assert.deepEqual({ [a1]: afterReset[a1], [a2]: afterReset[a2] }, history)

    console.log(`PASS ${width}px: ${observed.length} questions, ${Object.keys(inputs).length} free input paths, completion, unit reset and A1/A2 history`)
    if (browserGrading) {
      assert.equal(graderRequests, 0, 'browser grading must not call the local grading API')
      assert.ok([...fallbackAssets].some(url => url.endsWith('pyodide.asm.wasm')), 'the exact radical fallback must run')
      assert.ok([...fallbackAssets].every(url => new URL(url).origin === origin), 'all grading assets must come from the app origin')
    }
    return { width, questions: observed, freeInputPaths: Object.keys(inputs), completion: true, unitReset: true, earlierGeometryHistory: true, simulatedCompositionEnter: width === 1440, ...(browserGrading && { browserGrading: true, graderRequests, fallbackAssets: fallbackAssets.size }) }
  } catch (error) {
    if (process.env.P005_EVIDENCE) {
      await mkdir(process.env.P005_EVIDENCE, { recursive: true })
      await page.screenshot({ path: path.join(process.env.P005_EVIDENCE, `failure-${width}-${active}.png`) }).catch(() => {})
    }
    throw new Error(`${width}px at ${active}: ${error.message}`, { cause: error })
  } finally {
    await page.close()
  }
}

async function delayedAttempt(browser, action) {
  const page = await browser.newPage()
  const endpoint = browserGrading ? '/p005-grade/worker.mjs' : '/api/p005-grade'
  const pendingId = browserGrading ? '21B' : '16C'
  if (browserGrading) {
    await page.addInitScript(() => {
      window.p005Terminations = 0
      const terminate = Worker.prototype.terminate
      Worker.prototype.terminate = function () {
        window.p005Terminations += 1
        terminate.call(this)
      }
    })
  }
  let release
  let routed
  const held = new Promise(resolve => { release = resolve })
  const intercepted = new Promise(resolve => { routed = resolve })
  await page.route('**' + endpoint, async route => {
    routed()
    await held
    const response = browserGrading
      ? { contentType: 'text/javascript', body: "self.onmessage = () => self.postMessage({ result: 'correct' })" }
      : { json: { result: 'correct' } }
    await route.fulfill(response).catch(() => {})
  })
  try {
    await page.goto(route(p005))
    const lesson = page.getByTestId('p005-lesson')
    await awaitReader(page, lesson)
    for (const decision of decisions) {
      if (decision.id === pendingId) break
      if (decision.choices) await lesson.getByTestId('p005-choice-' + decision.choices.indexOf(decision.answer)).click()
      else await lesson.getByTestId('p005-input').fill(decision.answer)
      await button(lesson, '回答する').click()
      await button(lesson, '次へ').click()
    }
    await expect(lesson).toHaveAttribute('data-question-id', pendingId)
    await lesson.getByTestId('p005-input').fill(browserGrading ? '2*(sqrt(3+2sqrt(2))-1)/3' : '6/10')
    await button(lesson, '回答する').click()
    await intercepted
    const network = browserGrading ? undefined : Promise.race([
      page.waitForEvent('requestfailed', { predicate: r => r.url().endsWith(endpoint) }).then(() => 'cancelled'),
      page.waitForResponse(r => r.url().endsWith(endpoint)).then(async r => { await r.finished(); return 'answered' }),
    ])
    if (action === 'reset') {
      page.once('dialog', dialog => dialog.accept())
      await button(lesson, 'この教材をやり直す').click()
      await expect(lesson).toHaveAttribute('data-question-id', '14A')
    } else {
      await page.evaluate(() => { location.hash = '#/learning/textbook/math-geometry-acute-trig-a1' })
      await awaitReader(page, page.getByTestId('acute-trig-a1'))
    }
    if (browserGrading) {
      await expect.poll(() => page.evaluate(() => window.p005Terminations)).toBe(1)
    }
    release()
    if (network) {
      const outcome = await network
      assert.equal(outcome, 'cancelled', 'the previous request must not apply after ' + action)
    }
    await assertAttempt(page, pendingId, 0, false)
    await page.goto(route(p005))
    await awaitReader(page, lesson)
    await expect(lesson).toHaveAttribute('data-question-id', action === 'reset' ? '14A' : pendingId)
    return { action, pendingAnswerCancelled: true }
  } finally {
    release()
    await page.close()
  }
}

async function main() {
  assert.ok(/^http:\/\/(?:127\.0\.0\.1|localhost):\d+$/.test(origin ?? ''), 'Set GEOMETRY_BASE_URL to the isolated loopback preview')
  assert.equal(decisions.length, 24)
  assert.deepEqual(decisions.filter(decision => decision.mode).map(decision => decision.id), Object.keys(inputs))
  const browser = await chromium.launch()
  try {
    if (process.env.P005_REQUEST_RACE_ONLY === '1') {
      const results = []
      for (const action of ['reset', 'navigation']) {
        results.push(await delayedAttempt(browser, action))
      }
      console.log(JSON.stringify(results))
      if (process.env.P005_EVIDENCE) {
        await mkdir(process.env.P005_EVIDENCE, { recursive: true })
        await writeFile(path.join(process.env.P005_EVIDENCE, browserGrading ? 'p005-browser-delayed-attempt-results.json' : 'p005-delayed-attempt-results.json'), JSON.stringify(results, null, 2) + '\n')
      }
      return
    }
    const results = []
    for (const width of widths) results.push(await walkthrough(browser, width))
    if (process.env.P005_EVIDENCE) {
      await mkdir(process.env.P005_EVIDENCE, { recursive: true })
      await writeFile(path.join(process.env.P005_EVIDENCE, browserGrading ? 'p005-browser-operation-results.json' : 'p005-operation-results.json'), `${JSON.stringify(results, null, 2)}\n`)
    }
  } finally {
    await browser.close()
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})
