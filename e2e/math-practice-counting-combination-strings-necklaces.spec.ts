import { expect, test, type Page } from '@playwright/test'
import { appRoute, gotoReady, reloadReady } from './helpers'

const questions = [
  [[['even-positions', 'b'], ['even-positions-total', 'd']], [['relative-slots', 'a'], ['relative-order-total', 'c']]],
  [[['strict-order', 'd'], ['strict-total', 'b']], [['equality-case', 'a'], ['weak-total', 'c']]],
  [[['three-e-sets', 'b'], ['three-e-orders', 'd']], [['two-e-sets', 'a'], ['two-e-orders', 'c']],
    [['distinct-sets', 'b'], ['distinct-orders', 'd']], [['all-letter-sets', 'a'], ['all-letter-orders', 'c']]],
  [[['oriented-necklaces', 'a'], ['paired-necklaces', 'c'], ['all-necklaces', 'b']],
    [['red-gaps', 'd'], ['gap-oriented', 'a'], ['center-gap', 'c'], ['gap-symmetric', 'b'], ['gap-necklace-total', 'd']]],
] as const
const setSources = ['three-e-sets', 'two-e-sets', 'distinct-sets']
const orderSources = ['three-e-orders', 'two-e-orders', 'distinct-orders']

async function openQuestion(page: Page, number: number) {
  await page.getByTestId('math-topic-question-' + (number - 63)).click()
  await expect(page.getByRole('heading', { name: new RegExp('^' + number + '｜') })).toBeVisible()
}

for (const width of [320, 390, 430, 1440]) {
  test('strings and necklaces stage all 24 decisions at ' + width + 'px', async ({ page }) => {
    test.setTimeout(200_000)
    const zh = width === 390
    await page.setViewportSize({ width, height: 920 })
    await page.addInitScript(({ key, language }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify({ state: { settings: { language } }, version: 1 }))
      }
    }, { key: process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store', language: zh ? 'zh' : 'ja' })
    await gotoReady(page, appRoute('/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-combinations'))
    await expect(page.getByRole('heading', { name: /^64｜/ })).toBeVisible()
    await expect(page.getByTestId('math-topic-question-nav').locator('button')).toHaveCount(14)
    const advanced = page.getByTestId('math-topic-question-14')
    await expect(advanced).toContainText(zh ? '拓展' : '発展')
    await expect(advanced).toHaveAccessibleName(zh ? /14.*拓展/ : /14.*発展/)
    await openQuestion(page, 77)
    await expect(page.getByRole('heading', { name: zh ? /77｜拓展/ : /77｜発展/ })).toBeVisible()
    await openQuestion(page, 74)
    const figure = page.getByTestId('counting-combination-strings-necklaces-figure')
    const stage = (name: string) => figure.getByTestId('counting-combination-strings-necklaces-' + name)
    const references = page.getByTestId('math-practice-dependency-links')
    const linkFor = (question: number, key: string) => references.getByTestId('counting-dependency-math-a-counting-0' + question + '-' + key)
    const detailFor = (question: number, key: string) => references.getByTestId('counting-detail-math-a-counting-0' + question + '-' + key)
    const verifyReferences = async (shown: string[], hidden: string[]) => {
      await expect(references.getByRole('button')).toHaveCount(shown.length)
      for (const key of shown) {
        await expect(linkFor(76, key)).toBeVisible()
        await expect(linkFor(76, key)).toHaveAttribute('aria-expanded', 'false')
        await expect(detailFor(76, key)).toHaveCount(0)
      }
      for (const key of hidden) {
        await expect(linkFor(76, key)).toHaveCount(0)
        await expect(detailFor(76, key)).toHaveCount(0)
      }
    }
    for (const [offset, subproblems] of questions.entries()) {
      const number = 74 + offset
      await expect(page.getByRole('heading', { name: new RegExp('^' + number + '｜') })).toBeVisible()
      for (const [subproblem, decisions] of subproblems.entries()) {
        await expect(figure).toBeVisible()
        if (number === 74) {
          await expect(stage('letter-slots').locator('[data-letter-slot]')).toHaveCount(8)
          await expect(stage('even-positions')).toHaveCount(0)
          await expect(stage('relative-slots')).toHaveCount(0)
        }
        if (number === 76 && subproblem === 3) await verifyReferences(setSources, orderSources)
        else await expect(references).toHaveCount(0)
        for (const [index, [key, correct]] of decisions.entries()) {
          const id = 'math-a-counting-0' + number + '-' + key
          const target = page.getByTestId('blank-' + id)
          const answer = page.getByTestId('answer-' + id)
          const option = (label: string) => page.getByTestId('option-' + id + '-' + label)
          const next = decisions[index + 1]?.[0]
          if (next) await expect(page.getByTestId('blank-math-a-counting-0' + number + '-' + next)).toHaveCount(0)
          if (key === 'red-gaps') await expect(stage('red-gaps')).toHaveCount(0)
          if (key === 'paired-necklaces') {
            await expect(stage('necklace-pairs')).toHaveCount(0)
            await expect(figure.locator('[data-necklace-example]')).toHaveCount(0)
          }
          if (key === 'center-gap') await expect(stage('center-gap')).toHaveCount(0)
          if (key === 'gap-symmetric') await expect(figure.locator('[data-necklace-example]')).toHaveCount(0)
          const before = await figure.innerHTML()
          await target.press('Enter')
          const errors = ['a', 'b', 'c', 'd'].filter(label => label !== correct)
          const hint = page.getByTestId('math-practice-hint-' + id)
          const wrongChoices = zh && key === 'all-letter-orders' ? ['b'] : width === 1440 ? errors : errors.slice(0, 1)
          for (const wrong of wrongChoices) {
            await option(wrong).click()
            await expect(hint.locator('p')).toContainText(/\S/)
            if (key === 'all-letter-orders' && wrong === 'b') await expect(hint).not.toContainText('16')
            expect(await figure.innerHTML()).toBe(before)
            await expect(answer).toHaveCount(0)
          }
          const source = key === 'all-letter-sets' ? 'three-e-sets' : key === 'all-letter-orders' ? 'three-e-orders' : undefined
          const resume = zh && ['all-letter-sets', 'all-letter-orders', 'center-gap'].includes(key)
          if (resume) {
            if (source) {
              await linkFor(76, source).click()
              await expect(detailFor(76, source)).toBeVisible()
            }
            await reloadReady(page)
            if (key === 'all-letter-sets') await verifyReferences(setSources, orderSources)
            if (key === 'all-letter-orders') await verifyReferences(orderSources, setSources)
            await openQuestion(page, 74)
            await openQuestion(page, number)
            await reloadReady(page)
            if (key === 'all-letter-sets') await verifyReferences(setSources, orderSources)
            if (key === 'all-letter-orders') await verifyReferences(orderSources, setSources)
            if (key === 'center-gap') await expect(stage('center-gap')).toHaveCount(0)
            await target.press('Enter')
            await expect(hint.locator('p')).toContainText(/\S/)
          }
          if (source) {
            await linkFor(76, source).click()
            await expect(detailFor(76, source)).toBeVisible()
          }
          await option(correct).click()
          await expect(answer).toBeVisible()
          if (key === 'all-letter-sets') await verifyReferences(orderSources, setSources)
          if (key === 'all-letter-orders') await expect(references).toHaveCount(0)
          if (resume) {
            const savedSessionUrl = page.url()
            await openQuestion(page, 74)
            if (key === 'all-letter-orders') await gotoReady(page, savedSessionUrl)
            else await openQuestion(page, number)
            await reloadReady(page)
            await expect(answer).toBeVisible()
            if (key === 'all-letter-sets') await verifyReferences(orderSources, setSources)
            if (key === 'all-letter-orders') await expect(references).toHaveCount(0)
          }
          if (key === 'equality-case') {
            const link = linkFor(75, 'strict-total')
            await expect(link).toBeVisible()
            await expect(references).not.toContainText('210')
            await link.click()
            await expect(detailFor(75, 'strict-total')).toContainText('210')
          }
          if (key === 'paired-necklaces') {
            const gallery = stage('paired-necklaces')
            await expect(gallery.locator('[data-necklace-example]')).toHaveCount(10)
            const spoken = await gallery.ariaSnapshot()
            expect(spoken).toContain(zh ? '红珠的位置' : '赤玉の位置')
            expect(spoken).toContain('1、2、9、10')
          }
          if (key === 'red-gaps') {
            await expect(stage('red-gaps').locator('[data-gap]')).toHaveCount(7)
            await expect(stage('red-gaps').locator('[data-fixed-gap]')).toHaveCount(0)
            await expect(stage('gap-oriented')).toHaveCount(0)
          }
          if (key === 'gap-oriented') await expect(stage('red-gaps').locator('[data-fixed-gap]')).toHaveCount(0)
          if (key === 'center-gap') {
            await expect(stage('red-gaps').locator('[data-fixed-gap][data-gap="4"]')).toHaveCount(1)
            const spoken = await stage('center-gap').ariaSnapshot()
            expect(spoken).toContain(zh ? '空隙4' : '隙間4')
            expect(spoken).toContain(zh ? '不能放红珠' : '赤玉を置けない')
            await expect(stage('gap-symmetric')).toHaveCount(0)
          }
          if (key === 'gap-symmetric') {
            const gallery = stage('gap-symmetric')
            await expect(gallery.locator('[data-necklace-example]')).toHaveCount(3)
            const spoken = await gallery.ariaSnapshot()
            expect(spoken).toContain(zh ? '放红珠的空隙' : '赤を置く隙間')
            expect(spoken).toContain('1、2、6、7')
          }
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
        }
        if (subproblem < subproblems.length - 1) await page.getByTestId('counting-next-subproblem').click()
      }
      await expect(page.getByTestId('math-practice-complete')).toBeVisible()
      if (number < 77) await page.getByTestId('math-practice-next-question').click()
    }
    await page.getByTestId('math-practice-back-to-themes').click()
    await expect(page.getByTestId('math-topic-counting-combinations')).toContainText('14')
    await expect(page.getByTestId('math-topic-counting-circular-repeated')).toContainText('17')
  })
}
