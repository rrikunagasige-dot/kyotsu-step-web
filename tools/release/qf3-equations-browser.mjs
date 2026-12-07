import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('../../', import.meta.url))
const localBase = process.env.QF3_LOCAL_BASE
const dist = localBase && process.env.QF3_LOCAL_DIST ? resolve(root, process.env.QF3_LOCAL_DIST) : join(root, 'dist')
const evidenceDir = localBase && process.env.QF3_LOCAL_EVIDENCE ? resolve(root, process.env.QF3_LOCAL_EVIDENCE) : join(root, 'qf3-evidence')
const imagesDir = join(evidenceDir, 'images')
await mkdir(imagesDir, { recursive: true })
const port = process.env.QF3_QA_PORT ?? '4506'
if (localBase) {
  assert(!process.env.GITHUB_ACTIONS, 'CIはコミットをチェックアウトして実行します')
  assert.match(localBase, /^[a-f0-9]{40}$/)
}
const origin = localBase ? 'http://qf3-preview.test/kyotsu-step-web/' : 'http://127.0.0.1:' + port + '/kyotsu-step-web/'
const widths = [320, 390, 430, 1440]
const representativeImages = localBase && process.env.QF3_LOCAL_REPRESENTATIVE_IMAGES === '1'
  ? new Set(['qf3-19-1', 'qf3-25', 'qf3-27-2', 'qf3-30-6', 'qf3-32-2', 'qf3-s3', 'qf3-reference-1', 'qf3-reference-2'])
  : undefined
const storageKey = 'kyotsu-step-gate3-math-20261023'
const referenceFactors = ['qf3-reference-1-factor', 'qf3-reference-2-factor']
const entry = await readFile(join(dist, 'index.html'), 'utf8')
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
const revision = localBase ?? execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
if (process.env.GITHUB_SHA) assert.equal(revision, process.env.GITHUB_SHA)

async function installLocalArtifact(context) {
  if (!localBase) return
  const prefix = new URL(origin).pathname
  await context.route(origin + '**', async route => {
    const pathname = decodeURIComponent(new URL(route.request().url()).pathname)
    const path = resolve(dist, pathname.slice(prefix.length) || 'index.html')
    if (!path.startsWith(dist + sep)) return route.abort()
    try {
      await route.fulfill({ path })
    } catch {
      await route.fulfill({ status: 404 })
    }
  })
}

const server = await createServer({
  root, server: { middlewareMode: true }, appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
})
const { model, savedExtrema, previousCases } = await (async () => {
  try {
    const { quadraticEquationProblemsByUnit, quadraticEquationUnits } = await server.ssrLoadModule('/src/data/textbook/math/quadratic/quadraticEquations.ts')
    const { quadraticExtremaUnits } = await server.ssrLoadModule('/src/data/textbook/math/quadratic/quadraticExtrema.ts')
    const { answerTextbookItem } = await server.ssrLoadModule('/src/domain/textbook.ts')
    const model = Array.from(quadraticEquationProblemsByUnit, ([unit, problems]) => ({
      unit,
      problems: problems.map(({ id, decisions, figures, alternate }) => ({
        id,
        steps: decisions.map(({ item, choiceLabels, choiceAccessibleNames }) => ({
          id: item.id, answer: item.answer, choices: item.choices,
          labels: choiceLabels, names: choiceAccessibleNames,
        })),
        figures: figures ?? [],
        alternate: Boolean(alternate?.length),
      })),
    }))
    const savedExtrema = Object.fromEntries(quadraticExtremaUnits.map(unit => [
      unit.unitId,
      unit.sections[0].items.slice(0, 2).reduce((progress, item, i) =>
        answerTextbookItem(progress, unit, item, item.answer, 1000 + i), undefined),
    ]))
    const savedCase = (unitIndex, problem, preserved, unanswered, earlierProblems = []) => {
      const unit = quadraticEquationUnits[unitIndex]
      const prior = { ...unit, revision: unit.revision - (earlierProblems.length ? 0 : 1) }
      const items = unit.sections[0].items
      const earlier = earlierProblems.flatMap(id => items.filter(item => item.id.startsWith(id + '-')))
      const nextIds = unanswered.map(key => problem + '-' + key)
      const restoredId = problem + '-' + preserved[0]
      const oldItems = [...earlier, ...preserved.map(key => items.find(({ id }) => id === problem + '-' + key))]
      assert(oldItems.every(Boolean))
      const record = oldItems.reduce((progress, item, index) => answerTextbookItem(progress, prior, item, item.answer, 2000 + index), undefined)
      return { unit: unit.unitId, record, restoredId, next: nextIds.map(id => {
        const item = items.find(item => item.id === id)
        return { id, answer: item.answer }
      }) }
    }
    const previousCases = [
      savedCase(0, 'qf3-19-1', ['factors', 'condition', 'left-root', 'right-root'],
        ['constant-product', 'linear-sum', 'trial-one-fifteen', 'trial-three-five']),
      savedCase(3, 'qf3-s3', ['tangent'], ['height'], ['qf3-s1-1', 'qf3-s1-2', 'qf3-s2']),
      savedCase(4, 'qf3-reference-1', ['factor', 'combine'], ['normalize-linear', 'factor-trial-sum']),
    ]
    return { model, savedExtrema, previousCases }
  } finally {
    await server.close()
  }
})()
assert.deepEqual(model.map(({ problems }) => problems.length), [17, 3, 23, 11, 2])
assert.equal(Object.keys(savedExtrema).length, 3)

function installEquationAlignmentCheck() {
  window.qf3CheckEquationAlignment = async (element, description, required = false) => {
    const row = element.closest('.typeset-line--equation')
    if (!row && !required) return
    const left = row?.querySelector('.typeset-left > .typeset-cell-content')
    const relation = row?.querySelector('.typeset-relation .katex')
    const right = row?.querySelector('.typeset-right > .typeset-cell-content')
    if (!left || !relation || !right) throw Error(description + ' 等式の列が見つからない')
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const lhs = left.getBoundingClientRect()
    const eq = relation.getBoundingClientRect()
    const rhs = right.getBoundingClientRect()
    const overlap = Math.max(lhs.right - eq.left, eq.right - rhs.left)
    if (overlap > 0.5) throw Error(description + ' 等号と数式が ' + overlap.toFixed(2) + 'px 重なる')
    if (required) {
      const frame = row.closest('.extrema-equation').getBoundingClientRect()
      if (lhs.left < frame.left - 1 || rhs.right > frame.right + 1 || rhs.right <= rhs.left) {
        throw Error(description + ' 等式が枠外か、右辺の表示がない')
      }
    }
  }
}

async function answerProblem(stage, problem, width) {
  return stage.evaluate(async (root, { problem, width, referenceFactors, storageKey }) => {
    const find = id => root.querySelector('[data-testid="' + id + '"]')
    const verify = (condition, message) => {
      if (!condition) throw Error(width + 'px ' + problem.id + ' ' + message)
    }
    const wait = async (findElement, message) => {
      const end = Date.now() + 20000
      let value
      while (!(value = findElement()) && Date.now() < end) {
        await new Promise(resolve => setTimeout(resolve, 12))
      }
      verify(value, message)
      return value
    }
    const verifyFractions = () => {
      for (const fraction of root.querySelectorAll('mfrac')) {
        const denominator = fraction.children[1]?.textContent.trim()
        verify(denominator && denominator !== '{', '分母に波括弧が描画された')
      }
    }
    const insideViewport = node => {
      const rect = node.getBoundingClientRect()
      return rect.left >= -1 && rect.right <= document.documentElement.clientWidth + 1
    }
    const figure = key => find('qf3-figure-' + key)
    const hasCommon = fig => Array.from(fig.querySelectorAll('svg text')).some(text => text.textContent === '共通')
    const alternative = () => Array.from(root.querySelectorAll('details')).find(detail =>
      detail.querySelector(':scope > summary')?.textContent === '別の解き方',
    )
    const standaloneZero = () => [...root.querySelectorAll(
      '[data-typeset-source="qf3-25-given"] .typeset-line, [data-typeset-source^="qf3-s3-"] .typeset-line',
    )].some(row => [...row.querySelectorAll('annotation')].map(annotation => annotation.textContent).join('').trim() === '=0')
    verify(!alternative(), '別解が先に表示された')
    let factorSave
    for (const [index, step] of problem.steps.entries()) {
      const key = step.id.slice(problem.id.length + 1)
      const slot = await wait(() => find('textbook-item-' + step.id), step.id + ' 空欄')
      verify(insideViewport(slot), step.id + ' 空欄が枠外')
      if (step.id === 'qf3-s3-tangent') {
        verify(find('resolved-qf3-s3-height'), '縦座標を判別式より先に確定していない')
        verify(!root.innerText.includes('0なら重解'), '判別式の対応表が正答より先に表示された')
      }
      const next = problem.steps[index + 1]
      if (next) verify(!find('textbook-item-' + next.id), next.id + ' 前の判断に答える前に表示された')
      const factor = referenceFactors.includes(step.id)
      if (factor) await window.qf3CheckEquationAlignment(slot, width + 'px ' + step.id + ' 未回答', true)
      const newFigure = problem.figures.find(candidate => candidate.after === key)
      if (newFigure) verify(!figure(key), step.id + ' 図が先に表示された')
      const reveal = problem.figures.find(candidate => candidate.solutionAfter === key && candidate.solution)
      if (reveal) {
        const shown = figure(reveal.after)
        verify(!shown?.querySelector('figcaption')?.textContent.includes(reveal.solution), step.id + ' 図の答えが先に表示された')
        if (reveal.common) verify(shown && !hasCommon(shown), step.id + ' 共通部分が先に表示された')
      }
      if (problem.id.startsWith('qf3-reference-') && key === 'combine') {
        const decision = slot.closest('.extrema-decision')
        verify(!decision.innerText.includes('差を0にします'), step.id + ' 空欄の答えが先に表示された')
        verify(decision.querySelectorAll(':scope > .extrema-step').length === 2, step.id + ' 整理前の表示順')
      }
      slot.click()
      const panel = await wait(() => find('inline-choice-panel-' + step.id), step.id + ' 候補欄')
      verifyFractions()
      const button = value => Array.from(panel.querySelectorAll('button')).find(candidate =>
        candidate.getAttribute('aria-label') === (step.names[value] ?? value),
      )
      for (const [value, label] of Object.entries(step.labels)) {
        const option = button(value)
        verify(option, step.id + ' 数式候補がない')
        verify(option.querySelectorAll('.katex').length === (label.match(/\$[^$]+\$/g) ?? []).length,
          step.id + ' 数式候補が欠けた')
        verify(!option.querySelector('.katex-error') && option.scrollWidth <= option.clientWidth + 3,
          step.id + ' 数式候補が枠外')
      }
      if (index === 0 || ['interval', 'endpoint', 'combine', 'range', 'roots', 'tangent', 'check-at-zero'].includes(key)) {
        const wrong = button(step.choices.find(value => value !== step.answer))
        verify(wrong, step.id + ' 誤答候補がない')
        wrong.click()
        await wait(() => find('textbook-hint-' + step.id), step.id + ' 誤答後のヒントがない')
        verify(!find('resolved-' + step.id), step.id + ' 誤答で先へ進んだ')
        if (newFigure) verify(!figure(key), step.id + ' 誤答後に図が先に表示された')
      }
      const correct = button(step.answer)
      verify(correct && insideViewport(correct), step.id + ' 正答候補が枠外')
      correct.click()
      const filled = await wait(() => find('resolved-' + step.id), step.id + ' 正答が反映されない')
      if (step.id === 'qf3-s3-tangent') {
        verify(root.innerText.includes('0なら重解'), '判別式の正答後の対応表がない')
      }
      if (next) await wait(() => find('textbook-item-' + next.id), next.id + ' 前の正答後に表示されない')
      await window.qf3CheckEquationAlignment(filled, width + 'px ' + step.id + ' 正答直後', factor)
      if (factor) factorSave = localStorage.getItem(storageKey)
      if (problem.id.startsWith('qf3-reference-') && key === 'combine') {
        const decision = filled.closest('.extrema-decision')
        verify(decision.querySelectorAll(':scope > .extrema-step').length === 2, step.id + ' 括弧展開より先に整理結果を表示した')
      }
      if (newFigure) {
        const shown = await wait(() => figure(key), step.id + ' 正答後に図がない')
        verify(shown.previousElementSibling === filled.closest('.extrema-decision'), step.id + ' 図の位置')
        if (problem.id.startsWith('qf3-reference-')) {
          const points = problem.id.endsWith('-1') ? 2 : 1
          verify(shown.querySelectorAll('svg .extrema-dot').length === points, step.id + ' 共有点の数')
          const caption = shown.querySelector('figcaption')?.innerText ?? ''
          verify(caption.includes('実線は放物線') && !caption.includes('共有点は'), step.id + ' 図注で結論の座標を重複表示した')
        }
      }
      if (reveal) {
        const shown = figure(reveal.after)
        verify(shown.querySelector('figcaption').textContent.includes(reveal.solution), step.id + ' 図の答えがない')
        if (reveal.common) verify(hasCommon(shown), step.id + ' 共通部分がない')
      }
    }
    const conclusion = await wait(() => find('qf2-problem-result'), '結論がない')
    verify(!standaloneZero(), '末尾の =0 が単独行になった')
    verify(conclusion.innerText.trim() && !root.querySelector('.katex-error'), '結論または数式を表示できない')
    verify(Array.from(root.querySelectorAll('.extrema-equation,.extrema-figure')).every(node =>
      node.scrollWidth <= node.clientWidth + 3,
    ), '数式または図が枠外')
    verifyFractions()
    const denominators = Array.from(conclusion.querySelectorAll('mfrac'), node => node.children[1]?.textContent.trim())
    if (problem.id === 'qf3-20-1') verify(denominators.includes('2'), 'まとめの分母 2 がない')
    if (problem.id === 'qf3-23') verify(denominators.includes('12'), 'まとめの分母 12 がない')
    verify(conclusion.innerText.trim() && !root.querySelector('.katex-error'), '結論または数式を表示できない')
    verify(Array.from(root.querySelectorAll('.extrema-equation,.extrema-figure')).every(node =>
      node.scrollWidth <= node.clientWidth + 3,
    ), '数式または図が枠外')
    if (problem.alternate) {
      const details = await wait(alternative, '別解を開けない')
      verify(!details.open && details.children.length === 1, '別解が初めから見える')
      details.querySelector(':scope > summary').click()
      await wait(() => details.open && details.children.length > 1, '別解の内容を読めない')
      verify(Array.from(details.querySelectorAll('.extrema-equation')).every(node =>
        !node.querySelector('.katex-error') && node.scrollWidth <= node.clientWidth + 3,
      ), '別解の数式が枠外')
    }
    return { count: problem.steps.length, factorSave }
  }, { problem, width, referenceFactors, storageKey })
}

async function verifyResumedFactor(browser, width, unit, factor, saved) {
  assert(saved, factor + ' 途中の保存がない')
  const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'ja-JP' })
  try {
    await installLocalArtifact(context)
    await context.addInitScript(installEquationAlignmentCheck)
    await context.addInitScript(({ storageKey, saved }) => {
      if (!localStorage.getItem(storageKey)) localStorage.setItem(storageKey, saved)
    }, { storageKey, saved })
    const page = await context.newPage()
    await page.goto(origin + '#/learning/textbook/' + unit)
    const answer = page.getByTestId('resolved-' + factor)
    await answer.waitFor({ state: 'visible' })
    await answer.evaluate((element, description) => window.qf3CheckEquationAlignment(element, description, true),
      width + 'px ' + factor + ' 途中再開')
  } finally {
    await context.close()
  }
}

async function verifyPreviousQf3(browser, width, prior, prerequisiteProgress) {
  const { unit, record, restoredId, next } = prior
  const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'ja-JP' })
  try {
    await installLocalArtifact(context)
    await context.addInitScript(({ storageKey, prerequisiteProgress, record, unit }) => {
      if (!localStorage.getItem(storageKey)) localStorage.setItem(storageKey, JSON.stringify({
        version: 1, state: { textbookProgress: { ...prerequisiteProgress, [unit]: record } },
      }))
    }, { storageKey, prerequisiteProgress, record, unit })
    const page = await context.newPage()
    await page.goto(origin + '#/learning/textbook/' + unit)
    for (const { id, answer } of next) {
      const slot = page.getByTestId('textbook-item-' + id)
      await slot.waitFor()
      assert.equal(await page.getByTestId('resolved-' + restoredId).count(), 0)
      await slot.click()
      await page.getByTestId('inline-choice-panel-' + id).getByRole('button', { name: answer, exact: true }).click()
    }
    await page.getByTestId('resolved-' + restoredId).waitFor()
    const saved = await page.evaluate(({ storageKey, unit }) =>
      JSON.parse(localStorage.getItem(storageKey)).state.textbookProgress[unit], { storageKey, unit })
    for (const [id, old] of Object.entries(record.answers)) assert.deepEqual(saved.answers[id], old)
  } finally {
    await context.close()
  }
}

async function captureStage(stage, width, unit, problem, state) {
  const name = width + '-' + problem + '-' + state + '.png'
  const page = stage.page()
  const scroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }))
  let bytes
  try {
    await page.evaluate(() => window.scrollTo({ left: 0, top: 0, behavior: 'instant' }))
    const clip = await stage.evaluate(element => {
      const bounds = element.getBoundingClientRect()
      return { x: bounds.left, y: bounds.top, width: bounds.width, height: bounds.height }
    })
    assert(clip.x >= 0 && clip.y >= 0 && clip.width > 0 && clip.height > 0)
    bytes = await page.screenshot({
      path: join(imagesDir, name),
      fullPage: true,
      clip,
      animations: 'disabled',
    })
  } finally {
    await page.evaluate(({ x, y }) => window.scrollTo({ left: x, top: y, behavior: 'instant' }), scroll)
  }
  return { path: 'images/' + name, sha256: sha256(bytes), width, unit, problem, state }
}

async function verifyWidth(browser, width) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, locale: 'ja-JP' })
  try {
    await installLocalArtifact(context)
    await context.addInitScript(installEquationAlignmentCheck)
    await context.addInitScript(({ storageKey, savedExtrema }) => {
      if (!localStorage.getItem(storageKey)) {
        localStorage.setItem(storageKey, JSON.stringify({ version: 1, state: { textbookProgress: savedExtrema } }))
      }
    }, { storageKey, savedExtrema })
    const page = await context.newPage()
    page.setDefaultTimeout(90000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const outcomes = []
    const captures = []
    for (const [index, { unit, problems }] of model.entries()) {
      if (index === 0 || index === 4) await page.goto(origin + '#/learning/textbook/' + unit)
      let count = 0
      const factorSaves = new Map()
      for (const [position, problem] of problems.entries()) {
        const stage = page.getByTestId('math-textbook-stage-' + problem.id)
        await stage.waitFor({ state: 'visible' })
        await page.evaluate(() => document.fonts.ready.then(() => true))
        const capture = !representativeImages || representativeImages.has(problem.id)
        if (capture) captures.push(await captureStage(stage, width, unit, problem.id, 'initial'))
        const result = await answerProblem(stage, problem, width)
        if (capture) captures.push(await captureStage(stage, width, unit, problem.id, 'filled'))
        count += result.count
        if (result.factorSave) factorSaves.set(problem.id + '-factor', result.factorSave)
        if (position + 1 < problems.length) {
          await stage.getByTestId('math-textbook-next-stage').evaluate(button => button.click())
        }
      }
      await page.getByTestId('textbook-unit-complete').waitFor()
      const saved = await page.evaluate(({ storageKey, unit }) =>
        JSON.parse(localStorage.getItem(storageKey)).state.textbookProgress[unit], { storageKey, unit },
      )
      assert.equal(Object.keys(saved.answers).length, count)
      if ([0, 3, 4].includes(index)) {
        await page.reload({ waitUntil: 'domcontentloaded' })
        await page.getByTestId('textbook-unit-complete').waitFor()
        const history = page.getByTestId('qf2-history')
        await history.locator(':scope > summary').evaluate(button => button.click())
        const detail = history.getByTestId('recorded-results-' + problems.at(-1).id)
        await detail.locator(':scope > details > summary').evaluate(button => button.click())
        await detail.getByTestId('qf2-history-conclusion').waitFor({ state: 'attached' })
        assert.equal(await detail.getByRole('button').count(), 0)
        if (index === 4) {
          assert.equal(factorSaves.size, referenceFactors.length)
          for (const factor of referenceFactors) {
            const record = history.getByTestId('recorded-results-' + factor.replace(/-factor$/, ''))
            const disclosure = record.locator(':scope > details')
            if (await disclosure.getAttribute('open') === null) {
              await disclosure.locator(':scope > summary').evaluate(button => button.click())
            }
            const answer = record.getByTestId('resolved-' + factor)
            await answer.waitFor({ state: 'visible' })
            await answer.evaluate(
              (element, description) => window.qf3CheckEquationAlignment(element, description, true), width + 'px ' + factor + ' 完了履歴')
            await verifyResumedFactor(browser, width, unit, factor, factorSaves.get(factor))
          }
        }
        await history.locator(':scope > summary').evaluate(button => button.click())
      }
      const next = page.getByTestId('textbook-next-unit')
      if (index < 3) {
        assert((await next.getAttribute('href')).endsWith(model[index + 1].unit))
        await next.evaluate(button => button.click())
      } else {
        assert.equal(await next.count(), 0)
      }
      outcomes.push({ unit, problems: problems.length, count })
      console.log(width + 'px ' + unit + ' ' + count + ' PASS')
    }
    const restored = await page.evaluate(storageKey =>
      JSON.parse(localStorage.getItem(storageKey)).state.textbookProgress, storageKey,
    )
    for (const [unit, progress] of Object.entries(savedExtrema)) assert.deepEqual(restored[unit], progress)
    assert.deepEqual(errors, [])
    assert.equal(outcomes.reduce((total, outcome) => total + outcome.count, 0),
      model.flatMap(({ problems }) => problems).reduce((total, problem) => total + problem.steps.length, 0))
    assert.equal(captures.length, representativeImages ? representativeImages.size * 2 : 112)
    for (const prior of previousCases) await verifyPreviousQf3(browser, width, prior, restored)
    return { width, outcomes, captures }
  } finally {
    await context.close()
  }
}

const vite = fileURLToPath(new URL('./bin/vite.js', import.meta.resolve('vite/package.json')))
const preview = localBase ? undefined : spawn(process.execPath, [vite, 'preview', '--host', '127.0.0.1', '--port', port, '--strictPort'], {
  cwd: root, stdio: ['ignore', 'inherit', 'inherit'],
})
let browser
try {
  let ready = Boolean(localBase)
  for (let attempt = 0; preview && attempt < 80; attempt++) {
    if (preview.exitCode !== null) break
    const response = await fetch(origin).catch(() => null)
    if (response?.ok && await response.text() === entry) {
      ready = true
      break
    }
    await new Promise(resolve => setTimeout(resolve, 300))
  }
  assert(ready, '確認版の入口がビルドと一致しません')
  browser = await chromium.launch({ executablePath: process.env.QF3_CHROMIUM })
  const runs = await Promise.allSettled(widths.map(width => verifyWidth(browser, width).catch(error => {
    console.error(width + 'px ' + error.message)
    throw error
  })))
  for (const result of runs) {
    if (result.status === 'rejected') throw result.reason
  }
  const files = []
  for (const dirent of await readdir(dist, { recursive: true, withFileTypes: true })) {
    if (!dirent.isFile()) continue
    const file = join(dirent.parentPath, dirent.name)
    const bytes = await readFile(file)
    files.push({ path: relative(dist, file).replaceAll('\\', '/'), bytes: bytes.length, sha256: sha256(bytes) })
  }
  files.sort((left, right) => left.path.localeCompare(right.path))
  assert.equal(files.length, 258)
  await writeFile(join(evidenceDir, 'verification.json'), JSON.stringify({
    status: 'PASS', source: process.env.GITHUB_SHA ? revision : null, localBase: process.env.GITHUB_SHA ? null : revision,
    entrySha256: sha256(entry), results: runs.map(result => result.value),
    preservedSavedUnits: Object.keys(savedExtrema), files,
  }, null, 2) + '\n')
} finally {
  await browser?.close()
  preview?.kill()
}
