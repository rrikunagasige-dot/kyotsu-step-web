import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url))
const source = '../../'
const dist = process.env.QF2_DIST || 'dist'
const evidenceDir = dist === 'dist' ? 'qf2-evidence' : `qf2-evidence-${dist}`
const modelServer = await createServer({root: path(source), server: {middlewareMode:true}, appType: 'custom',
  optimizeDeps: {noDiscovery:true, include:[]}})
const { quadraticExtremaProblems, quadraticExtremaRevision1ProblemsByUnit, quadraticExtremaRevision2ProblemsByUnit, quadraticExtremaRevision3ProblemsByUnit, quadraticExtremaRevision4ProblemsByUnit, quadraticExtremaRevision5ProblemsByUnit, quadraticExtremaRevision6ProblemsByUnit, quadraticExtremaUnits } = await (async () => {
  try {
    return await modelServer.ssrLoadModule('/src/data/textbook/math/quadratic/quadraticExtrema.ts')
  } finally {
    await modelServer.close()
  }
})()
const groups = ['q14-1', 'q14-2', 'q15-1', 'q15-2', 'q15-3', 'q15-4', 'q15-5', 'q16', 'q17', 'q18', 's1-1', 's1-2', 's1-3', 's2', 's3', 's4', 's5-1', 's5-2', 's6']
const knownAxisAfter = new Map([['q15-1',3],['q15-2',2],['q15-3',3],['q15-4',1],['q15-5',2],['q16',2],['q17',1]])
const decisionsFor = index => quadraticExtremaProblems[index].decisions.map(({item}) => ({
  id: item.id, prompt: item.prompt, answer:item.answer, distractors:item.choices.filter(choice => choice !== item.answer),
  position: Number(item.id.split('-').at(-1)),
}))
const units = [
  { id: 'math-quadratic-extrema-basics', start: 0, end: 9, revision: 2 },
  { id: 'math-quadratic-extrema-applications', start: 9, end: 10, revision: 4 },
  { id: 'math-quadratic-extrema-review', start: 10, end: 19, revision: quadraticExtremaUnits[2].revision },
]
const key = 'kyotsu-step-gate3-math-20261023'
const qf01Unit = 'math-quadratic-qf01'
const fixture = JSON.parse(await readFile(path('qf2-browser-fixture.json')))
const updatedPrompts = new Map(fixture.mathPrompts)
assert.equal(updatedPrompts.size, 16)
assert.equal(fixture.mapping.length, 48)
const startedAt = Date.now() - 120000
const oldFixture = {unitId:qf01Unit,unitRevision:5,startedAt,updatedAt:startedAt+100,completedAt:startedAt+100,
  answers:Object.fromEntries(fixture.mapping.map(({id,answer},index) => [id,{itemId:id,value:answer,firstValue:answer,
    firstAnsweredAt:startedAt+index,lastAnsweredAt:startedAt+index,attemptCount:1,isFirstCorrect:true,resolved:true}]))}
const savedOnly = process.argv.includes('--saved-only')
const layoutPilot = process.argv.includes('--layout-pilot')
const afterBasics = process.argv.includes('--after-basics')
const applicationOnly = process.argv.includes('--application-only')
const p008Sweep = process.argv.includes('--p008-sweep')
const p008Saved = process.argv.includes('--p008-saved')
const p009Review = process.argv.includes('--p009-review')
const p010Presentation = process.argv.includes('--p010-presentation')
const p011Derivation = process.argv.includes('--p011-derivation')
const p012Review = process.argv.includes('--p012-review')
const p012Saved = process.argv.includes('--p012-saved')
const p013Prose = process.argv.includes('--p013-prose')
const widths = process.argv.slice(2).filter(argument => /^\d+$/u.test(argument)).map(Number)
const port = process.env.QF2_QA_PORT || '4392'
const base = `http://127.0.0.1:${port}/kyotsu-step-web/`
const screenshots = path(`${source}${evidenceDir}/images/`)
const preview = spawn(process.execPath, [fileURLToPath(new URL('./bin/vite.js', import.meta.resolve('vite/package.json'))), 'preview', '--host', '127.0.0.1', '--port', port, '--strictPort','--outDir',dist], {cwd: path(source), stdio:['ignore','inherit','inherit']})
let browser

async function ready() {
  const expected = await readFile(path(`${source}${dist}/index.html`), 'utf8')
  for (let attempt = 0; attempt < 60; attempt++) {
    if (preview.exitCode !== null) throw new Error(`Preview stopped with ${preview.exitCode}`)
    const response = await fetch(base).catch(() => null)
    if (response?.ok && await response.text() === expected) return
    await new Promise(resolve => setTimeout(resolve, 250))
  }
  throw new Error('Preview did not start')
}

const state = page => page.evaluate(key => JSON.parse(localStorage.getItem(key) ?? 'null')?.state?.textbookProgress ?? {}, key)
const resolved = (progress, unit) => Object.values(progress[unit]?.answers ?? {}).filter(answer => answer.resolved).length

async function checkMathPrompt(prompt) {
  const formula = prompt.locator('.typeset-inline-math .katex')
  await formula.waitFor({timeout:5000})
  assert.equal(await formula.evaluate(el => Number.parseFloat(getComputedStyle(el).fontSize)),18)
  assert.equal(await prompt.locator('.katex-error').count(),0)
  assert(await prompt.evaluate(el => el.scrollWidth <= el.clientWidth + 2))
}

async function checkLayout(stage, panel, width, hasMultipleRows) {
  const layout = await stage.evaluate((element) => {
    const body = element.querySelector('.extrema-body, [data-reading-layout-body] .reading-derivation-chain')
    const css = getComputedStyle(body)
    const relations = new Map()
    for (const formula of body.querySelectorAll('[data-typeset-group]')) {
      if (!formula.dataset.typesetGroup) continue
      const relation = formula.querySelector('.typeset-relation')
      if (!relation) continue
      const column = relations.get(formula.dataset.typesetGroup) ?? []
      column.push(relation.getBoundingClientRect().left)
      relations.set(formula.dataset.typesetGroup, column)
    }
    const offsets = [...relations.values()].filter(values => values.length > 1)
      .map(values => Math.max(...values) - Math.min(...values))
    const blocks = body.querySelectorAll(':scope > [data-reading-layout-block]')
    const measuredGap = blocks.length > 1 ? Math.round(blocks[1].getBoundingClientRect().top - blocks[0].getBoundingClientRect().bottom) + 'px' : css.rowGap
    return { gap:measuredGap, purpose:css.getPropertyValue('--extrema-purpose-spacing').trim(),
      reason:css.getPropertyValue('--extrema-formula-spacing').trim(), offsets,
      activeUnderHeader: document.activeElement?.classList.contains('extrema-slot') &&
        document.activeElement.getBoundingClientRect().top < document.querySelector('.top-header').getBoundingClientRect().bottom,
      wideFigure: [...body.querySelectorAll('figure')].some(figure => figure.getBoundingClientRect().width > 321) }
  })
  assert.deepEqual([layout.gap,layout.purpose,layout.reason], ['12px','24px','8px'])
  assert(!layout.activeUnderHeader, 'focused slot lies under the fixed header')
  assert(!layout.wideFigure, 'figure exceeds 320px')
  if (hasMultipleRows) assert(layout.offsets.length > 0, 'the transformation column has no aligned group')
  assert(layout.offsets.every(offset => offset <= 1), `${width}px equality alignment ${layout.offsets}`)
  const choices = await panel.evaluate(element => ({
    width: element.getBoundingClientRect().width,
    centers: [...element.querySelectorAll('.reading-choice-option')].map(option => getComputedStyle(option).textAlign),
  }))
  assert(choices.width <= 481, 'choice panel exceeds 480px')
  assert(choices.centers.every(value => value === 'center'), 'short math choices are not centered')
}

async function checkStatement(stage, group) {
  const statement = stage.getByTestId('qf2-problem-statement-' + group)
  const label = statement.getByTestId('qf2-problem-label')
  assert.match(await label.innerText(), group.startsWith('s') ? /^節末問題 /u : /^例題 問/u)
  assert(await statement.evaluate(box => {
    const frame = box.getBoundingClientRect()
    const title = box.querySelector('.reading-role-marker').getBoundingClientRect()
    const question = box.querySelector('.reading-paragraph').getBoundingClientRect()
    return title.x >= frame.x && title.x - frame.x <= 18 && title.y - frame.y <= 18
      && title.y >= frame.y && title.bottom < question.y && title.right <= frame.right
  }), 'problem label is not at the upper-left corner')
}

async function checkEquationNumbers(stage) {
  const measured = await stage.locator('[data-equation-number]').evaluateAll(elements => elements.map(element => {
    const tag = element.querySelector('.numbered-equation-label')
    const body = element.querySelector('.numbered-equation-body')
    const tagRect = tag.getBoundingClientRect()
    const bodyRect = body.getBoundingClientRect()
    const below = element.classList.contains('numbered-equation--below')
    const ink = [...body.querySelectorAll('.katex, .reading-formula-wrap-group')].map(node => node.getBoundingClientRect())
      .filter(box => box.width && box.height && box.bottom > tagRect.top + .5 && box.top < tagRect.bottom - .5)
    return {
      number: Number(element.dataset.equationNumber),
      label: tag.textContent,
      right: Math.abs(bodyRect.right - tagRect.right),
      gap: below ? tagRect.top - bodyRect.bottom : ink.length ? tagRect.left - Math.max(...ink.map(box => box.right)) : 8,
    }
  }))
  assert(measured.length, 'no numbered display equations')
  for (const row of measured) {
    assert.equal(row.label, `(${row.number})`)
    assert(row.number > 0 && row.right <= 3 && row.gap >= 7.5, JSON.stringify(row))
  }
  const numbers = measured.map(row => row.number)
  assert.equal(new Set(numbers).size, numbers.length, 'duplicate numbers in one problem')
  return numbers
}

async function checkComparisonFigure(stage, group, completed, answered) {
  const graphGate = {q18:'5',s6:'7','s1-1':'3','s1-2':'4','s1-3':'endpoints'}
  if (graphGate[group]) {
    const motion = group === 'q18' || group === 's6'
    const graph = stage.getByTestId(group + '-figure-' + (motion ? 2 : 1))
    const visible = answered.has('qf2-' + group + '-' + graphGate[group])
    assert.equal(await graph.count(), Number(visible))
    if (visible && motion) {
      assert.equal(await graph.getByTestId('extrema-axis-label').count(), 1)
      const valueId = group === 'q18' ? 'qf2-q18-6' : 'qf2-s6-8'
      const label = group === 'q18' ? '最大面積 18 cm²' : '距離の二乗の最小値 20 cm²'
      assert.equal(await graph.getByText(label, {exact:true}).count(), Number(answered.has(valueId)))
      if (group === 'q18') {
        const description = await graph.locator('svg > title').textContent()
        assert.match(description, /対称軸はxが6/u)
        assert.equal(description.includes('18平方センチメートル'), answered.has(valueId))
      }
    }
  }
  if (group === 's5-2') {
    for (const [index, answer] of ['3','4','5'].entries()) {
      const graph = stage.getByTestId('s5-2-figure-' + (index + 1))
      assert.equal(await graph.count(), Number(answered.has('qf2-s5-2-' + answer)))
    }
  }
  if (group === 's4') {
    const positionIds = ['4', '5', '9', '10', '11']
    for (const [index, id] of positionIds.entries()) {
      const graph = stage.getByTestId('s4-figure-' + (index + 1))
      assert.equal(await graph.count(), Number(answered.has('qf2-s4-' + id)))
    }
  }
  if (!knownAxisAfter.has(group)) return
  const figure = stage.getByTestId(`${group}-figure-1`)
  assert.equal(await figure.getByTestId('extrema-axis-label').count(), Number(completed >= knownAxisAfter.get(group)))
  if (group === 'q17') {
    const right = Number(await figure.locator('circle').nth(1).getAttribute('cx'))
    const axis = Number((await figure.locator('.extrema-axis-guide').getAttribute('d')).split(' ')[1])
    assert.equal(Math.sign(right-axis),Math.max(-1,Math.min(1,completed-2)))
    if (completed === 0) assert.equal(await figure.locator('figcaption').innerText(),'模式図　右端が軸の左にある例')
  }
}

function oldAnswer(decision) {
  return {itemId:decision.id,value:decision.answer,firstValue:decision.answer,firstAnsweredAt:startedAt,
    lastAnsweredAt:startedAt,attemptCount:1,isFirstCorrect:true,resolved:true}
}

async function probeSavedUnit(width, unit, omitOldEndpoints, savedRevision = 1) {
  const context = await browser.newContext({viewport:{width,height:900},locale:'ja-JP'})
  try {
    const answers = {}
    const savedProblems = savedRevision === 6 ? quadraticExtremaRevision6ProblemsByUnit
      : savedRevision === 5 ? quadraticExtremaRevision5ProblemsByUnit
      : savedRevision === 4 ? quadraticExtremaRevision4ProblemsByUnit
      : savedRevision === 3 ? quadraticExtremaRevision3ProblemsByUnit
      : savedRevision === 2 ? quadraticExtremaRevision2ProblemsByUnit : quadraticExtremaRevision1ProblemsByUnit
    for (const {decisions} of savedProblems.get(unit.id)) {
      for (const {item} of decisions) {
        if (!omitOldEndpoints || !item.id.endsWith('-endpoints')) answers[item.id] = oldAnswer(item)
      }
    }
    const target = quadraticExtremaProblems.slice(unit.start,unit.end).flatMap(problem => problem.decisions)
      .find(({item}) => !answers[item.id]).item
    const fixture = {unitId:unit.id,unitRevision:savedRevision,startedAt,updatedAt:startedAt,completedAt:startedAt,answers}
    await context.addInitScript(({key,fixture}) => {
      if (sessionStorage.getItem('qf2-old-fixture')) return
      localStorage.setItem(key,JSON.stringify({state:{textbookProgress:{[fixture.unitId]:fixture}},version:1}))
      sessionStorage.setItem('qf2-old-fixture','1')
    },{key,fixture})
    const page = await context.newPage()
    await page.goto(`${base}#/learning/textbook/${unit.id}`)
    const slot = page.getByTestId(`textbook-item-${target.id}`)
    await slot.waitFor({timeout:savedRevision === 6 ? 60000 : 10000}).catch(async error => {
      const saved = (await state(page))[unit.id]
      throw new Error(`${unit.id}: expected ${target.id}; stored revision ${saved?.unitRevision}, answers ${Object.keys(saved?.answers ?? {}).length}; page ${(await page.locator('body').innerText()).slice(0,550)}`, {cause:error})
    })
    assert.deepEqual((await state(page))[unit.id].answers,answers)
    await slot.press('Enter')
    await page.getByTestId(`inline-choice-panel-${target.id}`).getByRole('button',{name:target.answer,exact:true}).focus()
    await page.keyboard.press('Enter')
    await page.waitForFunction(({key,unitId,itemId,revision}) => {
      const progress = JSON.parse(localStorage.getItem(key) ?? 'null')?.state?.textbookProgress?.[unitId]
      return progress?.unitRevision === revision && progress.answers[itemId]?.resolved
    }, {key,unitId:unit.id,itemId:target.id,revision:unit.revision})
    await page.reload()
    const history = page.getByTestId('qf2-revision' + savedRevision + '-history')
    await history.waitFor({timeout:45000}).catch(async error => {
      const saved = (await state(page))[unit.id]
      const body = (await page.locator('body').innerText()).slice(0, 360)
      throw new Error(`${unit.id} after reload: revision ${saved?.unitRevision}, answers ${Object.keys(saved?.answers ?? {}).length}, snapshot ${typeof saved?.['quadraticExtremaRevision' + savedRevision + 'Snapshot']}, page ${body}`, {cause:error})
    })
    await history.locator(':scope > summary').click()
    const answerHistory = history.locator('section').first()
    await answerHistory.locator('summary').click()
    await answerHistory.locator('.extrema-recording').waitFor()
    assert.equal(await answerHistory.locator('button').count(),0)
    const updated = (await state(page))[unit.id]
    assert.equal(updated.unitRevision, unit.revision)
    assert.equal(updated.completedAt, undefined)
    assert.equal(updated.previousRevisionCompletedAt, startedAt)
    assert.equal(updated.answers[target.id].resolved, true)
    assert.deepEqual(JSON.parse(updated['quadraticExtremaRevision' + savedRevision + 'Snapshot']), fixture)
    for (const [id,record] of Object.entries(answers)) assert.deepEqual(updated.answers[id], record)
    return Object.keys(answers).length
  } finally {
    await context.close()
  }
}

async function checkSavedUnits(width) {
  const oldCounts = []
  for (const unit of units) {
    for (const omit of [false,true]) oldCounts.push(await probeSavedUnit(width,unit,omit))
  }
  assert.equal(oldCounts.reduce((total,count) => total + count, 0), 267)
  for (const unit of units.filter(unit => unit.revision >= 3)) oldCounts.push(await probeSavedUnit(width,unit,false,2))
  oldCounts.push(await probeSavedUnit(width,units[1],false,3))
  assert.equal(await probeSavedUnit(width,units[2],false,3), 91)
  const unitId = units[0].id
  const broken = {unitId,unitRevision:1,startedAt,updatedAt:startedAt,answers:{unknown:oldAnswer({id:'unknown',answer:'1'})}}
  const context = await browser.newContext({viewport:{width,height:900},locale:'ja-JP'})
  try {
    await context.addInitScript(({key,broken}) => {
      localStorage.setItem(key,JSON.stringify({state:{textbookProgress:{[broken.unitId]:broken}},version:1}))
    },{key,broken})
    const page = await context.newPage()
    await page.goto(`${base}#/learning/textbook/${unitId}`)
    await page.getByTestId('qf2-progress-preserved-error').waitFor()
    const lesson = page.getByTestId('qf2-readonly-lesson')
    await lesson.waitFor()
    await lesson.locator('section').first().locator('summary').click()
    assert.equal(await lesson.locator('button').count(),0)
    assert.deepEqual((await state(page))[unitId],broken)
  } finally {
    await context.close()
  }
  return {width, oldCounts}
}

async function checkWidth(width) {
  const context = await browser.newContext({ viewport: {width, height: 900}, locale: 'ja-JP' })
  try {
    await context.addInitScript(({key,fixture}) => {
      if (sessionStorage.getItem('qf2-qa-fixture')) return
      localStorage.setItem(key,JSON.stringify({state:{textbookProgress:{[fixture.unitId]:fixture}},version:1}))
      localStorage.setItem(`math-textbook-compact-v1:${fixture.unitId}:r5`,'8')
      sessionStorage.setItem('qf2-qa-fixture','1')
    }, {key,fixture:oldFixture})
    const page = await context.newPage()
    page.setDefaultTimeout(15000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    const visit = async id => {
      const response = await page.goto(`${base}#/learning/textbook/${id}`)
      if (response) assert.equal(response.status(), 200, id)
    }
    const flow = page.locator('[data-quadratic-extrema="1"]')
    await visit(qf01Unit)
    const qf01 = page.locator('[data-qf01-revision="5"]').last()
    await qf01.waitFor().catch(async error => { throw new Error(`${(await page.locator('body').innerText()).slice(0,250)}\n${error.message}`) })
    const oldProgress = (await state(page))[qf01Unit]
    assert.equal(resolved(await state(page), qf01Unit), 48)
    const lastStage = qf01.getByTestId('math-textbook-stage-qf01-stage-9')
    for (let index = 0; index < 8 && !(await lastStage.isVisible()); index++) {
      await qf01.getByTestId('math-textbook-next-stage').press('Enter')
    }
    await lastStage.waitFor()
    await qf01.getByRole('button',{name:/^これまでの学習/}).press('Enter')
    const lastSaved = qf01.getByTestId('recorded-results-qf01-stage-9')
    await lastSaved.getByRole('button',{name:'全文を見る',exact:true}).press('Enter')
    await lastSaved.getByRole('button',{name:'閉じる',exact:true}).waitFor()
    assert.equal(await lastSaved.locator('button[data-testid^="textbook-item-"]:enabled').count(),0)
    await page.goto(`${base}#/learning/setup?subject=math-1a&mode=textbook`)
    const entry = page.getByRole('link', { name: /2次関数の最大・最小/ }).and(page.getByTestId('math-textbook-topic-quadratic-functions-extrema'))
    const entryHref = await entry.getAttribute('href')
    assert(entryHref?.endsWith(`/${units[0].id}`), `catalog: ${entryHref}`)
    if (afterBasics || applicationOnly) await visit(units[1].id)
    else await entry.press('Enter')
    await flow.waitFor({timeout: 7000}).catch(error => { throw new Error(`catalog ${entryHref}, actual ${page.url()}: ${error.message}`) })
    let decisions = 0
    let figures = 0
    let checkedMathPrompts = 0
    let endpointDecisions = 0
    for (const [unitIndex,unit] of units.entries()) {
      if (applicationOnly ? unitIndex !== 1 : afterBasics && unitIndex === 0) continue
      await flow.waitFor()
      let unitDecisions = 0
      for (let index = unit.start; index < unit.end; index++) {
        const group = groups[index]
        const stage = flow.getByTestId(`math-textbook-stage-${group}`)
        await stage.waitFor()
        await checkStatement(stage, group)
        if (group === 'q14-1' || group === 'q15-1') {
          await stage.getByTestId('qf2-problem-statement-' + group).screenshot({path:`${screenshots}/${width}-${group}-statement.png`})
        }
        const heading = await stage.getByRole('heading', {level:2}).innerText()
        if (group === 'q18') {
          assert.equal(heading, '例題 問18')
          const referenceChain = stage.locator('[data-reading-layout-chain="true"]')
          const markup = await referenceChain.evaluate(chain => ({
            first: chain.firstElementChild.dataset.readingLayoutBlock,
            border: getComputedStyle(chain).borderLeftWidth,
            inset: getComputedStyle(chain).paddingLeft,
            headings: [...chain.querySelectorAll('h2,h3')].map(node => node.textContent.trim()),
          }))
          assert.deepEqual(markup, { first:'q18-question', border:'3px', inset:'12px', headings:['例題 問18'] })
          await stage.getByTestId('qf2-problem-statement-q18').screenshot({path:`${screenshots}/${width}-q18-statement.png`})
        } else assert.doesNotMatch(heading, /問[0-9]|節末[0-9]/u, group)
        if (group === 'q18') {
          await stage.getByTestId('q18-figure-1').getByText('残りの長さ', {exact:true}).waitFor()
          const image = stage.getByTestId('q18-figure-1').getByRole('img')
          assert.match(await image.getAttribute('aria-label'), /もう一方は残りの長さ/u)
          assert.doesNotMatch(await image.getAttribute('aria-label'), /12からxを引いた/u)
        }
        if (group === 's4') assert.equal(await stage.locator('.extrema-figure').count(),1)
        if (group === 's5-2') assert.equal(await stage.locator('.extrema-figure').count(),1)
        const steps = decisionsFor(index)
        const visibleNumbers = new Set()
        for (const [position,decision] of steps.entries()) {
          const {id} = decision
          try {
            const slot = stage.getByTestId(`textbook-item-${id}`)
            await slot.waitFor()
            const numbersBefore = await checkEquationNumbers(stage)
            numbersBefore.forEach(number => visibleNumbers.add(number))
            const legacyCompleted = steps.slice(0, position).filter(step => !/-r[234]-/.test(step.id)).length
            await checkComparisonFigure(stage,group,legacyCompleted,new Set(steps.slice(0,position).map(step => step.id)))
            if (['q15-1','q15-2','q15-3'].includes(group)) {
              const before = legacyCompleted < knownAxisAfter.get(group)
              assert.equal(await stage.locator('.extrema-axis-guide').count(), before ? 0 : 1, `${group} premature axis`)
            }
            if (id.endsWith('-endpoints')) endpointDecisions++
            if (id === 'qf2-s1-1-2') {
              const prompt = await slot.getAttribute('aria-label')
              assert.match(prompt, /左端.*x=2.*右端.*x=6.*平方/u)
              assert.equal(await stage.getByTestId('s1-1-figure-1').count(), 0)
            }
            if (id === 'qf2-s6-r4-cross-coefficient') {
              const prior = stage.getByTestId('resolved-qf2-s6-r3-square-coefficient')
                .locator('xpath=ancestor::div[contains(concat(" ", normalize-space(@class), " "), " extrema-decision ")]').first()
              const knownMath = (await prior.locator('math annotation').allTextContents()).join('')
              assert.doesNotMatch(knownMath, /[-−]\s*40\s*t/u, 'the preceding answer already reveals the cross term')
            }
            if (updatedPrompts.has(id) && unit.revision === 2) {
              assert.match(await slot.getAttribute('aria-label'), /\S/u)
              const prompt = slot.locator('xpath=ancestor::div[contains(concat(" ", normalize-space(@class), " "), " extrema-decision ")]').locator('.extrema-decision-prompt')
              await checkMathPrompt(prompt)
              checkedMathPrompts++
            }
            const dimensions = await slot.evaluate(el => {
              const rect = el.getBoundingClientRect()
              return {left: rect.left, right: rect.right, width: rect.width, height: rect.height, viewport: document.documentElement.clientWidth}
            })
            assert(dimensions.left >= -1 && dimensions.right <= dimensions.viewport + 1 && dimensions.width >= 44 && dimensions.height >= 44, JSON.stringify(dimensions))
            await slot.press('Enter')
            const panel = stage.getByTestId(`inline-choice-panel-${id}`)
            if (group === 'q18') {
              const row = slot.locator('xpath=ancestor::div[contains(concat(" ", normalize-space(@class), " "), " extrema-step ")]').first()
              const spacing = await row.evaluate(step => Math.round(step.querySelector('.extrema-equation').getBoundingClientRect().top
                - step.querySelector('.reading-paragraph').getBoundingClientRect().bottom))
              assert.equal(spacing, 8)
              if (id.includes('-r4-')) {
                await checkLayout(stage, panel, width, false)
              }
            }
            if (['qf2-q14-1-r2-cancel-sign', 'qf2-q14-1-3', 'qf2-q15-1-r2-distributed-correction'].includes(id)) {
              await page.evaluate(() => document.fonts.ready.then(() => new Promise(resolve => requestAnimationFrame(resolve))))
              await checkLayout(stage, panel, width, id !== 'qf2-q14-1-r2-cancel-sign')
              if (id !== 'qf2-q14-1-3') await page.screenshot({path:`${screenshots}/${width}-${group}-derivation.png`})
            }
            await panel.getByRole('button', {name: decision.distractors[0], exact:true}).press('Enter')
            const hint = panel.getByTestId(`textbook-hint-${id}`)
            await hint.waitFor()
            assert.deepEqual(await checkEquationNumbers(stage), numbersBefore, 'wrong answer changed equation numbers')
            if (id === 'qf2-q16-3') {
              assert.doesNotMatch(await slot.getAttribute('aria-label'), /[−-]2/u)
              assert.match(await hint.innerText(), /係数と掛け合わせて1/u)
              assert.doesNotMatch(await hint.innerText(), /[−-]2/u)
            }
            assert.equal(resolved(await state(page), unit.id), unitDecisions, 'incorrect answer advanced progress')
            const unreadableOptions = await panel.locator('.reading-choice-option').evaluateAll(options => options.filter(option => {
              const label = option.querySelector(':scope > strong')
              return !label || Number.parseFloat(getComputedStyle(label).fontSize) !== 18 || option.scrollWidth > option.clientWidth + 2
            }).map(option => option.getAttribute('aria-label')))
            assert.deepEqual(unreadableOptions, [], 'option width or font size')
            if (group === 'q14-1' && decision.position === 1) {
              await stage.locator('.extrema-decision').first().screenshot({path:`${screenshots}/${width}-first-hint.png`})
            }
            const correctChoice = panel.getByRole('button', {name: decision.answer, exact:true})
            if (position === steps.length - 1) {
              await correctChoice.focus()
              await page.keyboard.press('Enter')
            } else {
              await correctChoice.press('Enter')
            }
            await stage.getByTestId(`resolved-${id}`).waitFor()
            assert.equal(resolved(await state(page), unit.id), ++unitDecisions)
            if (group === 'q18' && decision.position === 1) {
              await stage.getByTestId('q18-figure-1').getByText('(12 − x) cm', {exact:true}).waitFor()
              assert.match(await stage.getByTestId('q18-figure-1').getByRole('img').getAttribute('aria-label'), /12からxを引いた長さ/u)
            }
            decisions++
            if (decisions === 1) {
              await page.reload()
              await stage.getByTestId(`resolved-${id}`).waitFor()
              assert.equal(resolved(await state(page), unit.id), unitDecisions)
            }
          } catch (error) {
            throw new Error(`${width}px ${id}: ${error.message}`, {cause:error})
          }
        }
        await stage.getByTestId('qf2-problem-result').waitFor()
        await page.waitForFunction(() => document.activeElement?.getAttribute('data-testid') === 'qf2-problem-result')
        const finalNumbers = await checkEquationNumbers(stage)
        if (group === 'q18') {
          assert.deepEqual(finalNumbers, Array.from({length:14}, (_,index) => index+1))
          assert.match(await stage.getByTestId('q18-figure-2').locator('svg > title').textContent(), /18平方センチメートル/u)
        }
        for (const number of visibleNumbers) assert(finalNumbers.includes(number), 'an earlier equation number changed')
        figures += await stage.locator('.extrema-figure').count()
        assert.equal(await stage.locator('.katex-error').count(), 0, `${width}px ${group} math`)
        const overflow = await stage.locator('.extrema-equation, .extrema-figure').evaluateAll(elements => elements.filter(el => el.scrollWidth > el.clientWidth + 2).map(el => el.textContent))
        assert.deepEqual(overflow, [], `${width}px ${group} overflow`)
        const clippedLabels = await stage.locator('.extrema-plot text').evaluateAll(labels => labels.filter(label => {
          const bounds = label.getBBox()
          const view = label.ownerSVGElement.viewBox.baseVal
          return bounds.x < 0 || bounds.x + bounds.width > view.width || bounds.y < 0 || bounds.y + bounds.height > view.height
        }).map(label => label.textContent))
        assert.deepEqual(clippedLabels, [], `${width}px ${group} clipped plot labels`)
        const plottedLabelOverlaps = await stage.locator('.extrema-plot text').evaluateAll(labels => labels.filter(label =>
          Number(label.getAttribute('y')) > 160 && label.getBBox().y < 160).map(label => label.textContent))
        assert.deepEqual(plottedLabelOverlaps, [], `${width}px ${group} labels over plot boundary`)
        if (group === 'q15-5' || group === 'q18' || group === 's4' || group === 's6') {
          await stage.getByTestId(`${group}-figure-1`).screenshot({path:`${screenshots}/${width}-${group}.png`})
        }
        if (index === unit.start || group === 'q15-1') {
          const history = flow.getByTestId('qf2-history')
          await history.locator(':scope > summary').click()
          const saved = history.getByTestId(`recorded-results-${group}`)
          assert.equal(await saved.getByRole('heading', {level:3}).innerText(), group === 'q18' ? '水路の断面積を最大にする位置' : heading)
          await saved.locator('summary').click()
          await checkStatement(saved, group)
          assert.deepEqual(await checkEquationNumbers(saved), finalNumbers, 'history changed equation numbers')
          assert.equal(await saved.locator('button').count(), 0, 'history has editable answers')
          assert.equal(await saved.locator('.extrema-answer').count(), steps.length)
          assert.equal(await saved.locator('.extrema-figure').count(), await stage.locator('.extrema-figure').count())
          await history.locator(':scope > summary').click()
        }
        console.log(`${width}px ${group} passed`)
        if (layoutPilot && group === 'q15-1') return {width, layoutPilot:true}
        if (index + 1 < unit.end) await stage.getByTestId('math-textbook-next-stage').press('Enter')
      }
      if (applicationOnly) break
      const nextUnit = units[unitIndex+1]
      if (nextUnit) {
        const nextLink = page.getByTestId('textbook-next-unit')
        assert((await nextLink.getAttribute('href'))?.endsWith(`/${nextUnit.id}`))
        await nextLink.press('Enter')
      } else {
        await page.getByTestId('textbook-return-to-setup').waitFor()
      }
    }
    if (applicationOnly) {
      assert.equal(decisions, 16)
      assert.equal(figures, 2)
      assert.deepEqual(errors, [])
      const migrated = await probeSavedUnit(width, units[1], false, 3)
      assert.equal(migrated, 10)
      return { width, decisions, figures, migrated, historyReadOnly:true }
    }
    assert.equal(decisions, afterBasics ? 149 : 226)
    assert.equal(endpointDecisions, afterBasics ? 1 : 3)
    assert.equal(figures, afterBasics ? 19 : 28)
    assert.equal(checkedMathPrompts, afterBasics ? 0 : quadraticExtremaProblems.slice(0,9).flatMap(p => p.decisions).filter(({item}) => updatedPrompts.has(item.id)).length)
    assert.deepEqual((await state(page))[qf01Unit], oldProgress, 'QF01 saved data changed')
    for (const [id,title] of [['math-geometry-acute-trig-14-21','三角比の相互関係・余角'], ['math-counting-c01','集合と要素の個数']]) {
      await visit(id)
      await page.getByRole('heading',{level:1,name:title,exact:true}).waitFor()
    }
    assert.deepEqual(errors, [])
    await checkSavedUnits(width)
    console.log(`${width}px: ${decisions} decisions, ${figures} figures`)
    return {width, decisions, endpointDecisions, figures, checkedMathPrompts, previousQF2SavedDecisionsRetained:126,
      previousAllUnitDecisionsRetained:132, previousPublishedDecisionsRetained:135,
      qf01SavedDecisionsRetained:48, historyReadOnly:true, reloadResumed:true, protectedRoutes:3}
  } finally {
    await context.close()
  }
}

async function checkP008Width(width) {
  const context = await browser.newContext({ viewport: {width, height: 900}, locale: 'ja-JP' })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const passed = []
  try {
    for (const {id, start, end} of p012Review || p013Prose ? [units[2]] : units) {
      await page.goto(`${base}#/learning/textbook/${id}`)
      for (let index = start; index < end; index++) {
        const group = groups[index]
        const stage = page.getByTestId('math-textbook-stage-' + group)
        await stage.waitFor()
        await checkStatement(stage, group)
        await page.evaluate(() => document.fonts.ready)
        const steps = decisionsFor(index)
        await stage.evaluate(async (root, {steps, prose}) => {
          const find = id => root.querySelector('[data-testid="' + id + '"]')
          const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
          const require = (condition, id, detail) => {
            if (!condition) throw new Error(id + ': ' + detail)
          }
          const wait = async (id, label, get) => {
            const cutoff = performance.now() + 7000
            let value = get()
            while (!value && performance.now() < cutoff) {
              await frame()
              value = get()
            }
            require(value, id, 'missing ' + label)
            return value
          }
          const number = node => node.closest('.numbered-equation')?.querySelector('.numbered-equation-label')?.textContent
          for (const {id, prompt, answer, distractors} of steps) {
            const slot = await wait(id, 'slot', () => find('textbook-item-' + id))
            const rect = slot.getBoundingClientRect()
            require(rect.width >= 44 && rect.height >= 44 && rect.left >= -1 && rect.right <= document.documentElement.clientWidth + 1, id, 'invalid visible slot bounds')
            require(!find('resolved-' + id), id, 'already resolved on arrival')
            if (id.includes('-r7-')) {
              require(slot.closest('.extrema-equation'), id, 'new blank is outside the equation')
              require(!find('inline-choice-panel-' + id), id, 'choices were visible before opening the slot')
            }
            if (prose) require(slot.getAttribute('aria-label') === prompt, id, 'prompt is not the approved copy')
            if (id === 'qf2-s1-1-2') {
              require((prose ? /左端の2と右端の6.*平方部分/u : /式\(6\).*左端.*x=2.*右端.*x=6/u).test(slot.getAttribute('aria-label')), id, 'no explicit left/right substitution')
              require(number(slot) === '(7)', id, 'endpoint equation has an incorrect number')
              require(!find('s1-1-figure-1'), id, 'result graph was shown early')
            }
            if (id === 'qf2-q16-3') {
              require(!/[-−]\s*2/u.test(slot.getAttribute('aria-label')), id, 'the prompt gives away the coefficient')
            }
            if (id === 'qf2-s6-r4-cross-coefficient') {
              const prior = find('resolved-qf2-s6-r3-square-coefficient').closest('.extrema-decision')
              const knownMath = [...prior.querySelectorAll('math annotation')].map(node => node.textContent).join('')
              require(!/[-−]\s*40\s*t/u.test(knownMath), id, 'preceding row reveals the cross term')
            }
            const beforeNumber = number(slot)
            slot.focus()
            slot.click()
            const panel = await wait(id, 'choice panel', () => find('inline-choice-panel-' + id))
            const choices = [...panel.querySelectorAll('button')]
            const option = value => choices.find(button => button.getAttribute('aria-label') === value)
            const wrong = option(distractors[0])
            require(wrong && option(answer), id, 'candidate missing')
            require(panel.getBoundingClientRect().width <= 481, id, 'candidate frame too wide')
            require(choices.every(button => button.scrollWidth <= button.clientWidth + 2 && Number.parseFloat(getComputedStyle(button.querySelector('strong')).fontSize) === 18), id, 'unreadable candidate')
            wrong.click()
            await wait(id, 'wrong-answer hint', () => find('textbook-hint-' + id))
            require(!find('resolved-' + id), id, 'wrong answer advanced progress')
            option(answer).click()
            const resolved = await wait(id, 'correct answer', () => find('resolved-' + id))
            require(resolved.closest('.extrema-decision')?.querySelector('.reading-paragraph'), id, 'result detached from its prose')
            require(number(resolved) === beforeNumber, id, 'number changed after answering')
          }
        }, {steps,prose:p013Prose})
        await stage.getByTestId('qf2-problem-result').waitFor()
        if (group === 's4') assert.match(await stage.getByTestId('s4-figure-3').innerText(), /図は a＝3\/4 の例/u)
        await checkEquationNumbers(stage)
        assert.equal(await stage.locator('.katex-error').count(),0,group)
        assert.deepEqual(await stage.locator('.extrema-equation, .extrema-figure').evaluateAll(elements =>
          elements.filter(el => el.scrollWidth > el.clientWidth + 2).map(el => el.textContent)),[],`${width}px ${group} overflow`)
        passed.push({group, decisions:steps.length})
        console.log(`${width}px ${group} ${steps.length} PASS`)
        if (index + 1 < end) await stage.getByTestId('math-textbook-next-stage').press('Enter')
      }
    }
    const total = p012Review || p013Prose ? 133 : 226
    assert.equal(passed.length,p012Review || p013Prose ? 9 : 19)
    assert.equal(passed.reduce((sum, group) => sum + group.decisions, 0),total)
    assert.deepEqual(errors,[])
    if (p013Prose) return {width, decisions:total, problems:passed}
    const migratedReview = await probeSavedUnit(width,units[2],false,p012Review ? 6 : 3)
    assert.equal(migratedReview,p012Review ? 116 : 91)
    console.log(`${width}px previous review ${migratedReview} PASS`)
    return {width, decisions:total, problems:passed, migratedReview}
  } finally {
    await context.close()
  }
}

async function checkP009Width(width) {
  const review = units[2]
  const prefix = quadraticExtremaProblems[review.start].decisions.map(({item}) => item)
  const problem = quadraticExtremaProblems[review.start + 1]
  const context = await browser.newContext({viewport:{width,height:900},locale:'ja-JP'})
  const page = await context.newPage()
  page.setDefaultTimeout(45000)
  try {
    const fixture = {unitId:review.id, unitRevision:review.revision, startedAt, updatedAt:startedAt,
      answers:Object.fromEntries(prefix.map(item => [item.id, oldAnswer(item)]))}
    await context.addInitScript(({key, fixture}) => {
      localStorage.setItem(key, JSON.stringify({state:{textbookProgress:{[fixture.unitId]:fixture}},version:1}))
    }, {key, fixture})
    await page.goto(`${base}#/learning/textbook/${review.id}`)
    const stage = page.getByTestId('math-textbook-stage-s1-2')
    await checkStatement(stage, problem.id)

    const ids = [
      'qf2-s1-2-1', 'qf2-s1-2-2', 'qf2-s1-2-r3-denominator',
      'qf2-s1-2-r5-cross-count', 'qf2-s1-2-r5-balance-sign',
      'qf2-s1-2-r2-distributed-correction',
    ]
    assert.deepEqual(problem.decisions.slice(0, ids.length).map(({item}) => item.id), ids)
    for (const {item} of problem.decisions) {
      const slot = stage.getByTestId('textbook-item-' + item.id)
      const row = slot.locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," extrema-decision ")][1]')
      await slot.waitFor()
      const slotNumber = await slot.evaluate(node => node.closest('.numbered-equation')?.querySelector('.numbered-equation-label')?.textContent ?? null)
      assert.equal(await row.locator('.extrema-equation').count(), 1)
      assert.equal(await row.locator('.extrema-equation button').count(), 1)
      if (item.id === ids[3]) assert.equal(await stage.getByTestId('textbook-item-' + ids[4]).count(), 0)
      if (item.id === ids[4]) assert.equal(await stage.getByTestId('textbook-item-' + ids[5]).count(), 0)
      await slot.evaluate(node => node.click())
      const panel = stage.getByTestId('inline-choice-panel-' + item.id)
      const choice = value => panel.getByRole('button',{name:value, exact:true})
      if (ids.includes(item.id)) {
        await choice(item.choices.find(value => value !== item.answer)).evaluate(node => node.click())
        await panel.getByTestId('textbook-hint-' + item.id).waitFor()
      }
      await choice(item.answer).evaluate(node => node.click())
      const resolved = stage.getByTestId('resolved-' + item.id)
      await resolved.waitFor()
      assert.equal(await resolved.evaluate(node => node.closest('.numbered-equation')?.querySelector('.numbered-equation-label')?.textContent ?? null),slotNumber)
      if (ids.includes(item.id)) {
        const answeredRow = resolved.locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," extrema-decision ")][1]')
        assert.equal(await answeredRow.locator('.extrema-equation').count(), 1, item.id)
      }
    }
    await stage.getByTestId('qf2-problem-result').waitFor()
    await checkEquationNumbers(stage)
    assert.equal(await stage.locator('.katex-error').count(), 0)
    assert.equal(await stage.locator('.extrema-equation').evaluateAll(rows => rows.filter(row => row.scrollWidth > row.clientWidth + 2).length), 0, 'equation overflow')
    console.log(`${width}px review 1(2): ${problem.decisions.length} PASS`)
  } finally {
    await context.close()
  }
  const migratedReview = await probeSavedUnit(width,review,false,4)
  assert.equal(migratedReview,107)
  console.log(`${width}px prior review ${migratedReview} PASS`)
  return {width, decisions:problem.decisions.length, migratedReview}
}

async function checkP010Width(width) {
  const unit = units[2]
  const cases = [
    ['s1-3', ['12/4', '81/8', '4/4', '1/8']],
    ['s6', ['PQ^2', '20', 'sqrt{2^2']],
  ]
  for (const [group, fragments] of cases) {
    const index = groups.indexOf(group)
    const steps = decisionsFor(index).slice(-fragments.length)
    const prefix = quadraticExtremaProblems.slice(unit.start,index).flatMap(problem => problem.decisions)
      .concat(quadraticExtremaProblems[index].decisions.slice(0,-steps.length))
    const fixture = {unitId:unit.id,unitRevision:unit.revision,startedAt,updatedAt:startedAt,
      answers:Object.fromEntries(prefix.map(({item}) => [item.id,oldAnswer(item)]))}
    const context = await browser.newContext({viewport:{width,height:900},locale:'ja-JP'})
    try {
      await context.addInitScript(({key,fixture}) => {
        localStorage.setItem(key,JSON.stringify({state:{textbookProgress:{[fixture.unitId]:fixture}},version:1}))
      },{key,fixture})
      const page = await context.newPage()
      page.setDefaultTimeout(45000)
      await page.goto(`${base}#/learning/textbook/${unit.id}`)
      const stage = page.getByTestId('math-textbook-stage-' + group)
      await checkStatement(stage,group)
      await page.evaluate(() => document.fonts.ready)
      const math = row => row.locator('math annotation').allTextContents()
      for (const [offset,{id,answer,distractors}] of steps.entries()) {
        const slot = stage.getByTestId('textbook-item-' + id)
        await slot.waitFor()
        const formula = slot.locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," extrema-equation ")][1]')
        const number = node => node.closest('.numbered-equation')?.querySelector('.numbered-equation-label')?.textContent ?? null
        const before = await slot.evaluate(number)
        assert((await math(formula)).some(copy => copy.includes(fragments[offset])), id + ': missing pre-answer calculation')
        if (group === 's6' && offset === 0) assert.equal(await stage.getByTestId('s6-figure-2').getByText('距離の二乗の最小値 20 cm²',{exact:true}).count(),0)
        await slot.evaluate(node => node.click())
        const panel = stage.getByTestId('inline-choice-panel-' + id)
        await panel.getByRole('button',{name:distractors[0],exact:true}).evaluate(node => node.click())
        await panel.getByTestId('textbook-hint-' + id).waitFor()
        await panel.getByRole('button',{name:answer,exact:true}).evaluate(node => node.click())
        const resolved = stage.getByTestId('resolved-' + id)
        await resolved.waitFor()
        assert.equal(await resolved.evaluate(number),before)
        if (group === 's6' && offset === 0) await stage.getByTestId('s6-figure-2').getByText('距離の二乗の最小値 20 cm²',{exact:true}).waitFor()
      }
      await stage.getByTestId('qf2-problem-result').waitFor()
      await checkEquationNumbers(stage)
      assert.equal(await stage.locator('.katex-error').count(),0)
      assert.deepEqual(await stage.locator('.extrema-equation, .extrema-figure').evaluateAll(rows =>
        rows.filter(row => row.scrollWidth > row.clientWidth + 2).map(row => row.textContent)),[],`${width}px ${group} overflow`)
      console.log(`${width}px ${group}: ${steps.length} PASS`)
    } finally {
      await context.close()
    }
  }
  return {width, decisions:7, problems:cases.map(([group])=>group)}
}

async function checkP011Width(width) {
  const review = units[2]
  const index = groups.indexOf('s1-3')
  const prefix = quadraticExtremaProblems.slice(review.start,index).flatMap(problem => problem.decisions)
  const steps = decisionsFor(index)
  const context = await browser.newContext({viewport:{width,height:900},locale:'ja-JP'})
  try {
    const fixture = {unitId:review.id,unitRevision:review.revision,startedAt,updatedAt:startedAt,
      answers:Object.fromEntries(prefix.map(({item}) => [item.id,oldAnswer(item)]))}
    await context.addInitScript(({key,fixture}) => {
      localStorage.setItem(key,JSON.stringify({state:{textbookProgress:{[fixture.unitId]:fixture}},version:1}))
    },{key,fixture})
    const page = await context.newPage()
    page.setDefaultTimeout(45000)
    await page.goto(`${base}#/learning/textbook/${review.id}`)
    const stage = page.getByTestId('math-textbook-stage-s1-3')
    await checkStatement(stage,'s1-3')
    const plot = stage.getByTestId('s1-3-figure-1')
    const realPlot = plot.locator('svg[aria-labelledby]')
    const endpointId = 'qf2-s1-3-endpoints'
    const beforeNew = {
      'cross-count': [/-3\/4/u, /\b2\\cdot/u],
      balance: [/9\/16/u, /\^2-9\/16/u],
      constant: [/\(-9\+24\)/u, /15\/8/u],
      'right-common': [/^3=/u, /12\/4/u],
      'right-square': [/9\/4/u, /81\/16/u],
      'left-common': [/^1=/u, /4\/4/u],
      'left-square': [/1\/4/u, /(?<!\d)1\/16/u],
    }
    assert.equal(await realPlot.count(),0)
    for (const {id,answer,distractors} of steps) {
      const slot = stage.getByTestId('textbook-item-' + id)
      await slot.waitFor()
      const numbered = node => node.closest('.numbered-equation')?.querySelector('.numbered-equation-label')?.textContent ?? null
      const reference = await slot.evaluate(numbered)
      const guard = beforeNew[id.replace('qf2-s1-3-r6-','')]
      if (guard) {
        const formula = slot.locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," extrema-equation ")][1]')
        assert.equal(await formula.getByRole('button',{name:await slot.getAttribute('aria-label')}).count(),1,id)
        assert.match((await formula.locator('math annotation').allTextContents()).join(''),guard[0],id)
        const visibleFormula = await stage.locator('.extrema-equation math annotation').allTextContents()
        assert(!visibleFormula.some(latex => guard[1].test(latex)),id + ': completed calculation visible before answer')
      }
      await slot.evaluate(node => node.click())
      const panel = stage.getByTestId('inline-choice-panel-' + id)
      await panel.getByRole('button',{name:distractors[0],exact:true}).evaluate(node => node.click())
      await panel.getByTestId('textbook-hint-' + id).waitFor()
      assert.equal(await stage.getByTestId('resolved-' + id).count(),0,id)
      await panel.getByRole('button',{name:answer,exact:true}).evaluate(node => node.click())
      const resolved = stage.getByTestId('resolved-' + id)
      await resolved.waitFor()
      assert.equal(await resolved.evaluate(numbered),reference,id)
      if (id === endpointId) await realPlot.waitFor()
      if (id === 'qf2-s1-3-5') await plot.getByText('12',{exact:true}).waitFor()
      if (id === 'qf2-s1-3-6') await plot.getByText('2',{exact:true}).waitFor()
    }
    await stage.getByTestId('qf2-problem-result').waitFor()
    await checkEquationNumbers(stage)
    assert.equal(await stage.locator('.katex-error').count(),0)
    assert.deepEqual(await stage.locator('.extrema-equation, .extrema-figure').evaluateAll(rows =>
      rows.filter(row => row.scrollWidth > row.clientWidth + 2).map(row => row.textContent)),[],`${width}px s1-3 overflow`)
    assert.equal(steps.length,19)
    console.log(`${width}px s1-3: ${steps.length} PASS`)
  } finally {
    await context.close()
  }
  const migratedReview = await probeSavedUnit(width,review,false,5)
  assert.equal(migratedReview,109)
  console.log(`${width}px prior review ${migratedReview} PASS`)
  return {width, decisions:steps.length, migratedReview}
}

try {
  await ready()
  await mkdir(screenshots,{recursive:true})
  browser = await chromium.launch({ executablePath: process.env.QF2_BROWSER_EXECUTABLE })
  const checkP008Saved = async width => {
    const migratedReview = await probeSavedUnit(width,units[2],false,3)
    assert.equal(migratedReview,91)
    console.log(`${width}px saved review ${migratedReview} PASS`)
    return {width, migratedReview}
  }
  const checkP012Saved = async width => {
    const migratedReview = await probeSavedUnit(width,units[2],false,6)
    assert.equal(migratedReview,116)
    console.log(`${width}px previous review ${migratedReview} PASS`)
    return {width,migratedReview}
  }
  const results = await Promise.allSettled((widths.length ? widths : [320, 390, 430, 1440])
    .map(p012Saved ? checkP012Saved : p011Derivation ? checkP011Width : p010Presentation ? checkP010Width : p009Review ? checkP009Width : p008Saved ? checkP008Saved : savedOnly ? checkSavedUnits : p008Sweep || p012Review || p013Prose ? checkP008Width : checkWidth))
  const failures = results.flatMap(result => result.status === 'rejected' ? [String(result.reason?.stack ?? result.reason)] : [])
  const evidence = {
    status: failures.length ? 'FAIL' : 'PASS',
    sourceSHA: process.env.GITHUB_SHA ?? null,
    runId: process.env.GITHUB_RUN_ID ?? null,
    runAttempt: process.env.GITHUB_RUN_ATTEMPT ?? null,
    assets: await Promise.all((await readdir(path(`${source}${dist}`), {recursive:true, withFileTypes:true}))
      .filter(entry => entry.isFile()).map(async entry => {
        const file = `${entry.parentPath}/${entry.name}`
        const bytes = await readFile(file)
        return {path:file.slice(path(`${source}${dist}`).length + 1).replaceAll('\\','/'), bytes:bytes.length,
          sha256:createHash('sha256').update(bytes).digest('hex')}
      })),
    checks: results.flatMap(result => result.status === 'fulfilled' ? [result.value] : []), failures,
  }
  const scenario = p013Prose ? 'p013-prose' : p012Saved ? 'p012-saved' : p012Review ? 'p012-review' : p011Derivation ? 'p011-derivation' : p010Presentation ? 'p010-presentation' : p009Review ? 'p009-review' : p008Saved ? 'p008-saved' : savedOnly ? 'saved-only' : p008Sweep ? 'p008-sweep' : layoutPilot ? 'layout-pilot' : applicationOnly ? 'application-only' : afterBasics ? 'applications-review' : 'browser'
  const suffix = process.env.QF2_QA_PORT ? '-' + widths.join('-') : ''
  await writeFile(path(`${source}${evidenceDir}/${scenario}${suffix}.json`), JSON.stringify(evidence, null, 2) + '\n')
  if (failures.length) throw new Error(failures.join('\n'))
} finally {
  await browser?.close()
  preview.kill()
}
