import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test'
import { mathDataAnalysisDa05Unit } from '../src/data/textbook/math/data-analysis/da05Lesson'

const route = '/kyotsu-step-web/#/learning/textbook/math-data-analysis-da05'
const items = mathDataAnalysisDa05Unit.sections[0].items
const guides = [
  { id: 'da05-06', base: 'strength-before', layer: 'plot-strength-guide', alt: /右上がりの補助線/ },
  { id: 'da05-07', base: 'curved-before', layer: 'plot-curved-guide', alt: /20から40mmまでは下がり/ },
]

async function documentBox(target: Locator) {
  return target.evaluate(element => {
    const rect = element.getBoundingClientRect()
    return { x: rect.x + window.scrollX, y: rect.y + window.scrollY, width: rect.width, height: rect.height }
  })
}

async function answerWithDelayedRecap(
  page: Page,
  correct: Locator,
  activate: (target: Locator) => Promise<void>,
  curve: Locator,
  testInfo: TestInfo,
  capture: boolean,
) {
  const recapSource = '**/original-scatter.svg'
  const recap = page.getByTestId('textbook-figure-original-scatter-recap')
  const recapImage = recap.locator('img')
  const recapStage = recap.locator('.textbook-figure-stage')
  await expect(recap).toHaveCount(0)
  let releaseRecap!: () => void
  const holdRecap = new Promise<void>(release => { releaseRecap = release })
  await page.route(recapSource, async request => {
    await holdRecap
    await request.continue()
  }, { times: 1 })

  const measure = async () => ({
    scroll: await page.evaluate(() => window.scrollY),
    curve: await documentBox(curve),
  })
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await correct.scrollIntoViewIfNeeded()
  const before = await measure()
  let whilePending: Awaited<ReturnType<typeof measure>>
  let reservedHeight: number
  try {
    await Promise.all([page.waitForRequest(recapSource), activate(correct)])
    await expect(page.getByTestId('resolved-da05-07')).toBeVisible()
    await expect(recapImage).toHaveJSProperty('naturalHeight', 0)
    whilePending = await measure()
    reservedHeight = (await documentBox(recapStage)).height
    expect(Math.abs(whilePending.scroll - before.scroll), 'scroll while the recap image is loading')
      .toBeLessThanOrEqual(1)
    expect(whilePending.curve).toEqual(before.curve)
    expect(reservedHeight).toBeGreaterThan(0)
    if (capture) await page.screenshot({ path: testInfo.outputPath('da05-07-recap-loading.png') })
  } finally {
    releaseRecap()
  }

  await recapImage.evaluate((image: HTMLImageElement) => image.decode())
  const after = await measure()
  expect(Math.abs(after.scroll - before.scroll), 'scroll after the recap image decodes').toBeLessThanOrEqual(1)
  expect(after.curve).toEqual(before.curve)
  expect((await documentBox(recapStage)).height).toBeCloseTo(reservedHeight, 2)
  await testInfo.attach('da05-07-delayed-recap', {
    body: JSON.stringify({ before, whilePending, after, reservedHeight }, null, 2),
    contentType: 'application/json',
  })
}

for (const distractor of [0, 1, 2]) {
  test(`DA05 correlation and scatter plots, distractor sweep ${distractor + 1}`, async ({ page, isMobile }, testInfo) => {
    const activate = async (target: Locator) => {
      if (isMobile) await target.tap()
      else if (distractor === 0) await target.press('Enter')
      else await target.click()
    }
    const figure = (name: string) => page.locator(`img[src$="/${name}.svg"]`)
    const plot = page.getByTestId('textbook-figure-original-scatter')
    const table = page.getByTestId('textbook-figure-original-table')
    const tableImage = table.getByRole('img')
    const plotBase = plot.locator('img.textbook-figure-base')
    const layers = plot.locator('img.textbook-figure-answer-layer')
    const plotState = () => plot.evaluate(node => {
      const axes = node.querySelector('img.textbook-figure-base')!
      const table = document.querySelector('[data-testid="textbook-figure-original-table"]')!
      const box = (element: Element) => {
        const rect = element.getBoundingClientRect()
        return { x: rect.x + window.scrollX, y: rect.y + window.scrollY, width: rect.width, height: rect.height }
      }
      return { axes: box(axes), table: box(table) }
    })
    const item = (id: string) => page.getByTestId(`textbook-item-${id}`)

    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da04')
      await activate(item('da04-01'))
      await activate(page.getByTestId('inline-choice-panel-da04-01').getByRole('button', { name: '−2ページ', exact: true }))
      await expect(page.getByTestId('resolved-da04-01')).toBeVisible()
    }

    await page.goto(route)
    await expect(page.getByRole('heading', { name: 'データの相関と散布図', exact: true })).toBeVisible()
    await expect.poll(() => plotBase.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(408)
    await expect(table).toHaveCount(1)
    await table.locator('img').evaluate((image: HTMLImageElement) => image.decode())
    await expect(tableImage).toHaveAccessibleName('貝殻の長さと幅の表。単位はミリメートルです。Aは長さ20、幅7。Bは長さ30、幅11。Cは長さ40、幅9。Dは長さ50、幅14。Eは長さ60、幅15です。')
    await page.evaluate(() => document.fonts.ready)
    const initialPlot = await plotState()
    const firstFrame = await plot.elementHandle()
    for (const [index, question] of items.entries()) {
      const next = items[index + 1]
      const reordered = question.id === 'da05-04' ? figure('reordered-scatter') : undefined
      const guide = guides.find(entry => entry.id === question.id)
      const guideFrame = guide ? page.getByTestId('textbook-figure-' + guide.base) : undefined
      const guideBase = guide ? figure(guide.base) : undefined
      const guideLayer = guide ? page.getByTestId('textbook-figure-layer-' + guide.layer) : undefined
      const guideFrameHandle = await guideFrame?.elementHandle()
      const guideBaseHandle = await guideBase?.elementHandle()
      const guideBefore = guideFrame && guideBase
        ? [await documentBox(guideFrame), await documentBox(guideBase)]
        : undefined
      const panel = page.getByTestId(`inline-choice-panel-${question.id}`)
      const hint = page.getByTestId(`textbook-hint-${question.id}`)
      const wrongChoices = Object.entries(question.wrongChoiceHints ?? {})
      const [wrong, hintText] = wrongChoices[distractor % wrongChoices.length]
      const comparesShells = question.id === 'da05-08'
      const predictedWidth = page.getByText('長さ20、30、40mmの3枚の幅は、順に7、11、9mmです。', { exact: false })
      if (comparesShells) {
        await expect(page.getByTestId('textbook-figure-original-scatter-recap')).toBeVisible()
        await expect(item(question.id)).toHaveAccessibleName('次に測る長さ50mmの貝殻の幅は、長さ20、30、40mmの3枚と比べてどうなると予想できますか？')
        await expect(predictedWidth).toHaveCount(0)
      }
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (index < 2) {
        await expect(layers).toHaveCount(index)
        expect(await plotState()).toEqual(initialPlot)
      }
      if (reordered) await expect(reordered).toHaveCount(0)
      if (guideLayer) await expect(guideLayer).toHaveCount(0)
      await activate(item(question.id))
      await expect(panel.getByRole('button')).toHaveCount(question.choices?.length ?? 0)
      if (index < 2) expect(await plotState()).toEqual(initialPlot)
      if (guideLayer) await expect(guideLayer).toHaveCount(0)
      if (distractor === 0 && [0, 3, 5, 6].includes(index)) {
        const anchor = index === 0 ? figure('empty-scatter') : panel
        await anchor.scrollIntoViewIfNeeded()
        await page.screenshot({ path: testInfo.outputPath(`before-${question.id}.png`) })
      }
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      if (index < 2) await expect(tableImage).toHaveAccessibleName('貝殻の長さと幅の表。単位はミリメートルです。Aは長さ20、幅7。Bは長さ30、幅11。Cは長さ40、幅9。Dは長さ50、幅14。Eは長さ60、幅15です。')
      if (next) await expect(item(next.id)).toHaveCount(0)
      if (reordered) await expect(reordered).toHaveCount(0)
      if (guideLayer && guideFrame && guideBase) {
        await expect(guideLayer).toHaveCount(0)
        expect([await documentBox(guideFrame), await documentBox(guideBase)]).toEqual(guideBefore)
      }
      if (index < 2) {
        await expect(layers).toHaveCount(index)
        expect(await plotState()).toEqual(initialPlot)
      }
      await activate(item(question.id))
      await expect(hint).toContainText(hintText)
      if (comparesShells) await expect(predictedWidth).toHaveCount(0)
      await activate(panel.getByRole('button', { name: wrong, exact: true }))
      await activate(item(question.id))
      await expect(hint).toContainText(question.hints[0])
      const correct = panel.getByRole('button', { name: question.answer, exact: true })
      if (question.id === 'da05-07' && guideFrame) {
        await answerWithDelayedRecap(page, correct, activate, guideFrame, testInfo, distractor === 0)
      } else {
        const checksScroll = index < 2 || Boolean(guide)
        if (checksScroll) await correct.scrollIntoViewIfNeeded()
        const scrollBefore = checksScroll ? await page.evaluate(() => window.scrollY) : undefined
        await activate(correct)
        await expect(page.getByTestId(`resolved-${question.id}`)).toBeVisible()
        if (scrollBefore !== undefined) {
          expect(Math.abs((await page.evaluate(() => window.scrollY)) - scrollBefore)).toBeLessThanOrEqual(1)
        }
      }
      if (index < 2) {
        await expect(layers).toHaveCount(index + 1)
        await expect(tableImage).toHaveAccessibleName('貝殻の長さと幅の表。単位はミリメートルです。Aは長さ20、幅7。Bは長さ30、幅11。Cは長さ40、幅9。Dは長さ50、幅14。Eは長さ60、幅15です。')
        await expect(table).toHaveCount(1)
        expect(await firstFrame?.evaluate(el => el.isConnected)).toBe(true)
        expect(await plotState()).toEqual(initialPlot)
        await expect(layers.first()).toHaveAttribute('alt', /30,11/)
        if (index === 1) await expect(layers.last()).toHaveAttribute('alt', /50,14/)
        for (const layer of await layers.all()) {
          await expect.poll(() => layer.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(408)
          expect(await layer.boundingBox()).toEqual(await plotBase.boundingBox())
        }
        if (distractor === 0) {
          await plot.scrollIntoViewIfNeeded()
          await page.screenshot({ path: testInfo.outputPath(`after-${question.id}.png`) })
        }
      }
      if (reordered) {
        expect(await plotState()).toEqual(initialPlot)
        await expect(reordered).toBeVisible()
        await expect(reordered).toHaveJSProperty('complete', true)
        expect(await reordered.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
        if (distractor === 0) {
          await reordered.scrollIntoViewIfNeeded()
          await page.screenshot({ path: testInfo.outputPath(`after-${question.id}.png`) })
        }
      }
      if (guide && guideLayer && guideFrame && guideBase) {
        await expect(guideLayer).toBeVisible()
        await expect(guideLayer).toHaveAttribute('alt', guide.alt)
        expect(await guideFrameHandle?.evaluate(element => element.isConnected)).toBe(true)
        expect(await guideBaseHandle?.evaluate(element => element.isConnected)).toBe(true)
        expect([await documentBox(guideFrame), await documentBox(guideBase)]).toEqual(guideBefore)
        expect(await documentBox(guideLayer)).toEqual(await documentBox(guideBase))
        await expect.poll(() => guideLayer.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(408)
        if (question.id === 'da05-06') {
          const pointsUntouched = await guideFrame.evaluate(element => {
            const base = element.querySelector<HTMLImageElement>('.textbook-figure-base')!
            const overlay = element.querySelector<HTMLImageElement>('.textbook-figure-answer-layer')!
            const canvas = document.createElement('canvas')
            canvas.width = 408
            canvas.height = 424
            const drawing = canvas.getContext('2d')!
            const points = [
              [154, 127], [204, 115], [254, 103], [304, 91], [354, 79],
              [154, 318], [204, 294], [254, 324], [304, 288], [354, 306],
            ]
            const colors = () => points.map(([x, y]) => [...drawing.getImageData(x, y, 1, 1).data])
            drawing.drawImage(base, 0, 0)
            const original = colors()
            drawing.drawImage(overlay, 0, 0)
            return JSON.stringify(original) === JSON.stringify(colors())
          })
          expect(pointsUntouched).toBe(true)
        }
        if (distractor === 0) {
          await guideFrame.evaluate(element => element.scrollIntoView({ block: 'center' }))
          await page.screenshot({ path: testInfo.outputPath(`after-${question.id}.png`) })
        }
      }
    }
    await expect(figure('original-scatter')).toBeVisible()
    await expect(page.getByText('次の貝殻も14mmかは、測って確かめます。', { exact: false })).toBeVisible()
    await expect(page.getByTestId('textbook-unit-complete')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1)
    await page.reload()
    await expect(page.getByTestId('resolved-da05-08')).toBeVisible()
    await expect(page.getByText('長さ20、30、40mmの3枚の幅は、順に7、11、9mmです。', { exact: false })).toBeVisible()
    await expect(tableImage).toHaveAccessibleName('貝殻の長さと幅の表。単位はミリメートルです。Aは長さ20、幅7。Bは長さ30、幅11。Cは長さ40、幅9。Dは長さ50、幅14。Eは長さ60、幅15です。')
    await expect(layers).toHaveCount(2)
    for (const guide of guides) {
      await expect(page.getByTestId('textbook-figure-layer-' + guide.layer)).toBeVisible()
    }
    page.once('dialog', dialog => dialog.accept())
    await activate(page.getByRole('button', { name: 'この単元を最初から' }))
    await expect(item('da05-01')).toBeVisible()
    await expect(item('da05-02')).toHaveCount(0)
    await expect(layers).toHaveCount(0)
    for (const guide of guides) {
      await expect(page.getByTestId('textbook-figure-layer-' + guide.layer)).toHaveCount(0)
    }
    if (distractor === 0) {
      await page.goto('/kyotsu-step-web/#/learning/textbook/math-data-analysis-da04')
      await expect(page.getByTestId('resolved-da04-01')).toBeVisible()
    }
  })
}
