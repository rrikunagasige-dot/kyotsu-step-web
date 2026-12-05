import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url))
const source = '../../'
const dist = process.env.QF2_DIST || 'dist'
const contract = JSON.parse(await readFile(path(`${source}src/data/textbook/math/quadratic/quadraticExtremaChoices.json`)))
const groups = ['q14-1', 'q14-2', 'q15-1', 'q15-2', 'q15-3', 'q15-4', 'q15-5', 'q16', 'q17', 'q18', 's1-1', 's1-2', 's1-3', 's2', 's3', 's4', 's5-1', 's5-2', 's6']
const addedDecisionAfter = new Map([['q15-1',5],['q15-3',5],['s1-3',4]])
const knownAxisAfter = new Map([['q15-1',2],['q15-2',2],['q15-3',3],['q15-4',1],['q15-5',2],['q16',2],['q17',1],['s1-1',1],['s1-2',3],['s1-3',1],['s3',1]])
const decisionsFor = (index, includeNew = true) => {
  const group = groups[index]
  const decisions = contract.problems[index].decisions.map(step => ({...step,id:`qf2-${group}-${step.position}`}))
  if (includeNew && addedDecisionAfter.has(group)) {
    decisions.splice(addedDecisionAfter.get(group),0,{id:`qf2-${group}-endpoints`,answer:'右端で最大、左端で最小',
      distractors:['左端で最大、右端で最小','両端で同じ値になる']})
  }
  return decisions
}
const units = [
  { id: 'math-quadratic-extrema-basics', start: 0, end: 9 },
  { id: 'math-quadratic-extrema-applications', start: 9, end: 10 },
  { id: 'math-quadratic-extrema-review', start: 10, end: 19 },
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
const widths = process.argv.slice(2).map(Number)
const base = 'http://127.0.0.1:4392/kyotsu-step-web/'
const screenshots = path(`${source}qf2-evidence/images/`)
const preview = spawn(process.execPath, [fileURLToPath(new URL('./bin/vite.js', import.meta.resolve('vite/package.json'))), 'preview', '--host', '127.0.0.1', '--port', '4392', '--strictPort','--outDir',dist], {cwd: path(source), stdio:['ignore','inherit','inherit']})
let browser

async function ready() {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (preview.exitCode !== null) throw new Error(`Preview stopped with ${preview.exitCode}`)
    if ((await fetch(base).catch(() => null))?.ok) return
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

async function checkComparisonFigure(stage, group, completed) {
  if (group === 'q18') {
    const graph = stage.getByTestId('q18-figure-2')
    assert.equal(await graph.count(),Number(completed >= 3))
    if (completed >= 3) assert.equal(await graph.getByTestId('extrema-axis-label').count(),Number(completed >= 5))
  }
  if (group === 's6') {
    const graph = stage.getByTestId('s6-figure-2')
    assert.equal(await graph.count(),Number(completed >= 4))
    if (completed >= 4) {
      assert.equal(await graph.getByTestId('extrema-axis-label').count(),Number(completed >= 7))
      assert.equal(await graph.getByText('頂点 (4, 20)',{exact:true}).count(),Number(completed >= 8))
    }
  }
  if (group === 's4' && completed > 0) {
    const graph = stage.getByTestId('s4-figure-2')
    const axis = Number((await graph.locator('.extrema-axis-guide').getAttribute('d')).split(' ')[1])
    const right = Number(await graph.locator('circle').nth(1).getAttribute('cx'))
    assert.equal(Math.sign(right-axis),completed < 6 ? 0 : 1)
  }
  if (group === 's5-2' && completed < 2) {
    for (const side of [0,1]) {
      const graph = stage.getByTestId(`s5-2-figure-${side+2}`)
      const axis = Number((await graph.locator('.extrema-axis-guide').getAttribute('d')).split(' ')[1])
      const endpoint = Number(await graph.locator('circle').nth(side).getAttribute('cx'))
      assert.equal(axis,endpoint)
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

async function probeSavedUnit(width, unit) {
  const context = await browser.newContext({viewport:{width,height:900},locale:'ja-JP'})
  try {
    const answers = {}
    for (let index=unit.start; index<unit.end; index++) {
      for (const decision of decisionsFor(index,false)) answers[decision.id] = oldAnswer(decision)
    }
    const target = groups.slice(unit.start,unit.end).find(group => addedDecisionAfter.has(group))
    const fixture = {unitId:unit.id,unitRevision:1,startedAt,updatedAt:startedAt,completedAt:startedAt,answers}
    await context.addInitScript(({key,fixture}) => {
      localStorage.setItem(key,JSON.stringify({state:{textbookProgress:{[fixture.unitId]:fixture}},version:1}))
    },{key,fixture})
    const page = await context.newPage()
    await page.goto(`${base}#/learning/textbook/${unit.id}`)
    await page.getByTestId(`textbook-item-qf2-${target}-endpoints`).waitFor({timeout:5000})
    assert.deepEqual((await state(page))[unit.id].answers,answers)
  } finally {
    await context.close()
  }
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
    page.setDefaultTimeout(7000)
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
    await entry.press('Enter')
    await flow.waitFor({timeout: 7000}).catch(error => { throw new Error(`catalog ${entryHref}, actual ${page.url()}: ${error.message}`) })
    let decisions = 0
    let figures = 0
    let checkedMathPrompts = 0
    let endpointDecisions = 0
    for (const [unitIndex,unit] of units.entries()) {
      await flow.waitFor()
      let unitDecisions = 0
      for (let index = unit.start; index < unit.end; index++) {
        const group = groups[index]
        const stage = flow.getByTestId(`math-textbook-stage-${group}`)
        await stage.waitFor()
        const heading = await stage.getByRole('heading', {level:2}).innerText()
        assert.doesNotMatch(heading, /問[0-9]|節末[0-9]/u, group)
        if (group === 'q18') {
          await stage.getByTestId('q18-figure-1').getByText('残りの辺', {exact:true}).waitFor()
        }
        if (group === 's4') assert.equal(await stage.locator('.extrema-figure').count(),1)
        if (group === 's5-2') assert.equal(await stage.locator('.extrema-figure').count(),3)
        const steps = decisionsFor(index)
        for (const [position,decision] of steps.entries()) {
          const {id} = decision
          try {
            const slot = stage.getByTestId(`textbook-item-${id}`)
            await slot.waitFor()
            await checkComparisonFigure(stage,group,position)
            if (id.endsWith('-endpoints')) endpointDecisions++
            if (updatedPrompts.has(id)) {
              assert.equal(await slot.getAttribute('aria-label'),updatedPrompts.get(id))
              const prompt = slot.locator('xpath=ancestor::div[@class="extrema-decision"]').locator('p.reading-paragraph')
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
            await panel.getByRole('button', {name: decision.distractors[0], exact:true}).press('Enter')
            const hint = panel.getByTestId(`textbook-hint-${id}`)
            await hint.waitFor()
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
            await panel.getByRole('button', {name: decision.answer, exact:true}).press('Enter')
            await stage.getByTestId(`resolved-${id}`).waitFor()
            assert.equal(resolved(await state(page), unit.id), ++unitDecisions)
            if (group === 'q18' && decision.position === 1) {
              await stage.getByTestId('q18-figure-1').getByText('(12 − x) cm', {exact:true}).waitFor()
            }
            if (group === 's4' && [2,8].includes(decision.position)) {
              assert.equal(await stage.locator('.extrema-figure').count(),decision.position === 2 ? 2 : 4)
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
        if (index === unit.start) {
          const history = flow.getByTestId('qf2-history')
          await history.locator(':scope > summary').click()
          const saved = history.getByTestId(`recorded-results-${group}`)
          assert.equal(await saved.getByRole('heading', {level:3}).innerText(), heading)
          await saved.locator('summary').click()
          assert.equal(await saved.locator('button').count(), 0, 'history has editable answers')
          assert.equal(await saved.locator('.extrema-answer').count(), steps.length)
          assert.equal(await saved.locator('.extrema-figure').count(), await stage.locator('.extrema-figure').count())
          await history.locator(':scope > summary').click()
        }
        console.log(`${width}px ${group} passed`)
        if (index + 1 < unit.end) await stage.getByTestId('math-textbook-next-stage').press('Enter')
      }
      const nextUnit = units[unitIndex+1]
      if (nextUnit) {
        const nextLink = page.getByTestId('textbook-next-unit')
        assert((await nextLink.getAttribute('href'))?.endsWith(`/${nextUnit.id}`))
        await nextLink.press('Enter')
      } else {
        await page.getByTestId('textbook-return-to-setup').waitFor()
      }
    }
    assert.equal(decisions, 135)
    assert.equal(endpointDecisions,3)
    assert.equal(figures, 25)
    assert.equal(checkedMathPrompts,updatedPrompts.size)
    assert.deepEqual((await state(page))[qf01Unit], oldProgress, 'QF01 saved data changed')
    for (const [id,title] of [['math-geometry-acute-trig-14-21','三角比の相互関係・余角'], ['math-counting-c01','集合と要素の個数']]) {
      await visit(id)
      await page.getByRole('heading',{level:1,name:title,exact:true}).waitFor()
    }
    assert.deepEqual(errors, [])
    await probeSavedUnit(width,units[0])
    await probeSavedUnit(width,units[2])
    console.log(`${width}px: ${decisions} decisions, ${figures} figures`)
    return {width, decisions, endpointDecisions, figures, checkedMathPrompts, previousQF2SavedDecisionsRetained:126,
      qf01SavedDecisionsRetained:48, historyReadOnly:true, reloadResumed:true, protectedRoutes:3}
  } finally {
    await context.close()
  }
}

try {
  await ready()
  await mkdir(screenshots,{recursive:true})
  browser = await chromium.launch({ executablePath: process.env.QF2_BROWSER_EXECUTABLE })
  const results = await Promise.allSettled((widths.length ? widths : [320, 390, 430, 1440]).map(checkWidth))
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
  await writeFile(path(`${source}qf2-evidence/browser.json`), JSON.stringify(evidence, null, 2) + '\n')
  if (failures.length) throw new Error(failures.join('\n'))
} finally {
  await browser?.close()
  preview.kill()
}
