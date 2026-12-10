import { expect, test, type Page } from '@playwright/test'
import type { LearningAttempt, LearningSession } from '../src/domain/attempts'
import { appRoute, gotoReady, reloadReady } from './helpers'

const setup = '/learning/setup?mode=practice&subject=math-1a&exercise=basic'
const review = setup + '&topic=counting-review'
const optional = setup + '&topic=counting-review-optional'
const sequence = [1, 2, 3, 4, 5, 7]
const keys = ['answer', 'reason', 'check'] as const
const correctChoices = ['cad', 'bca', 'dba', 'ccb', 'dac', 'bda', 'cbd']

async function storedState(page: Page, key: string): Promise<{
  learningSessions: Record<string, LearningSession>
  learningAttempts: LearningAttempt[]
}> {
  return page.evaluate(storage => JSON.parse(localStorage.getItem(storage) ?? '{}').state, key)
}

function questionId(number: number) {
  return 'math-a-counting-review-0' + number
}

function storedSessionId(url: string) {
  return url.split('/').at(-1)!
}

for (const width of [320, 390, 430, 1440]) {
  test('cross-topic review keeps the sequence and hints at ' + width + 'px', async ({ page }) => {
    test.setTimeout(200_000)
    const zh = width === 390
    const storage = process.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store'
    const title = (number: number) => zh ? '第' + number + '题' : '問題' + number
    await page.setViewportSize({ width, height: 920 })
    await page.addInitScript(({ key, language }) => {
      if (!localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify({ state: { settings: { language } }, version: 1 }))
      }
    }, { key: storage, language: zh ? 'zh' : 'ja' })
    await gotoReady(page, appRoute(setup + '&topic=counting-foundation'))
    await expect(page.getByRole('heading', { name: /^12｜/ })).toBeVisible()
    const ordinaryUrl = page.url()
    await page.getByTestId('blank-math-a-counting-012-two-count').press('Enter')
    await page.getByTestId('option-math-a-counting-012-two-count-a').click()
    const ordinaryBefore = (await storedState(page, storage)).learningSessions[storedSessionId(ordinaryUrl)]
    await gotoReady(page, appRoute(review))
    const nav = page.getByTestId('math-topic-question-nav')
    const figure = page.getByTestId('counting-cross-topic-review-figure')
    const reasonFigure = page.getByTestId('counting-cross-topic-review-reason')
    const checkFigure = page.getByTestId('counting-cross-topic-review-check')
    const guide = page.getByTestId('standard-guide')
    await expect(nav.locator('button')).toHaveCount(6)
    await expect(nav.locator('button').last()).toHaveText('7')

    async function completeQuestion(number: number) {
      const id = questionId(number)
      const currentUrl = page.url()
      const heading = page.getByRole('heading', { name: title(number), exact: true })
      await expect(heading).toBeVisible()
      await expect(figure).toHaveCount(0)
      expect(await page.locator('.learning-page').ariaSnapshot()).not.toMatch(/4STEP|出典|例題/)
      for (const [index, key] of keys.entries()) {
        const blank = id + '-' + key
        const option = (choice: string) => page.getByTestId('option-' + blank + '-' + choice)
        const panel = page.getByTestId('inline-choice-panel-' + blank)
        const toggle = page.getByTestId('counting-review-hint-toggle-' + blank)
        const hint = page.getByTestId('math-practice-hint-' + blank)
        const chosen = correctChoices[number - 1][index]
        const errors = ['a', 'b', 'c', 'd'].filter(choice => choice !== chosen)
        await expect(panel.getByRole('group').getByRole('button')).toHaveCount(4)
        for (const later of keys.slice(index + 1)) {
          await expect(page.getByTestId('inline-choice-panel-' + id + '-' + later)).toHaveCount(0)
        }
        await expect(page.getByTestId('math-practice-complete')).toHaveCount(0)
        if (key !== 'check') await expect(figure).toHaveCount(0)
        else {
          await expect(reasonFigure).toBeVisible()
          await expect(checkFigure).toHaveCount(0)
        }
        const before = await guide.ariaSnapshot()
        await option(number === 6 && key === 'answer' ? 'd' : errors[0]).click()
        await expect(guide.getByRole('status')).toContainText(zh ? '答错了' : '不正解')
        await expect(toggle).toHaveAttribute('aria-expanded', 'false')
        await expect(hint).toHaveCount(0)
        if (number === 1 && key === 'answer') {
          await reloadReady(page)
          await expect(toggle).toHaveAttribute('aria-expanded', 'false')
          await expect(hint).toHaveCount(0)
        }
        if (zh && number === 2 && key !== 'answer') {
          await page.getByTestId('math-topic-question-1').click()
          await page.getByTestId('math-topic-question-2').click()
          expect(page.url()).toBe(currentUrl)
          await expect(panel).toBeVisible()
          await expect(toggle).toHaveAttribute('aria-expanded', 'false')
          await expect(hint).toHaveCount(0)
        }
        await toggle.click()
        await expect(hint.locator('p')).toContainText(/\S/)
        if (number === 3 && key === 'check') {
          await expect(hint).toContainText(zh ? '剩下两个角色' : '残る二役')
        }
        if (number === 6 && key === 'answer') {
          await expect(hint).toContainText(zh ? '逐张区分' : '一枚ずつ区別')
          await expect(hint).not.toContainText('5')
        }
        const firstHint = await hint.locator('p').innerText()
        expect(await guide.ariaSnapshot()).not.toBe(before)
        if (number === 1 && key === 'answer') {
          await reloadReady(page)
          await expect(hint).toHaveCount(0)
          await expect(toggle).toHaveAttribute('aria-expanded', 'false')
          await option(errors[1]).click()
          await expect(hint).toHaveCount(0)
          await toggle.click()
          await expect(hint.locator('p')).not.toHaveText(firstHint)
        }
        const record = (await storedState(page, storage)).learningSessions[storedSessionId(currentUrl)].answers[blank]
        expect(record.explanationOpened).toBe(true)
        expect(record.isFirstCorrect).toBe(false)
        await option(chosen).click()
        await expect(page.getByTestId('answer-' + blank)).toBeVisible()
        await expect(hint).toHaveCount(0)
        if (key === 'check') {
          await expect(checkFigure).toBeVisible()
          await expect(page.getByTestId('math-practice-complete')).toBeVisible()
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
      }
    }

    for (const [index, number] of sequence.entries()) {
      await completeQuestion(number)
      if (index < sequence.length - 1) await page.getByTestId('math-practice-next-question').click()
    }
    const completedUrl = page.url()
    await reloadReady(page)
    await expect(page.getByTestId('math-practice-complete')).toBeVisible()
    const normalAttempts = (await storedState(page, storage)).learningAttempts
    expect(normalAttempts.map(attempt => attempt.questionId)).toEqual(sequence.map(questionId))
    await page.getByTestId('math-practice-back-to-themes').click()
    await expect(page.getByTestId('math-topic-counting-review')).toContainText('6')
    await expect(page.getByTestId('math-topic-counting-review-optional')).toContainText('1')
    await expect(page.getByTestId('math-topic-counting-repeated-combinations')).toContainText('4')
    await expect(page.getByTestId('math-topic-counting-combinations')).toContainText('14')

    await gotoReady(page, appRoute(optional))
    await expect(nav.locator('button')).toHaveCount(1)
    await expect(nav.locator('button')).toHaveText('6')
    await completeQuestion(6)
    await page.getByTestId('math-practice-back-to-themes').click()
    await gotoReady(page, appRoute('/history'))
    await page.locator('.history-list').getByRole('link', { name: new RegExp(title(7)) }).click()
    await expect(page.getByRole('heading', { name: zh ? '学习结果' : '学習結果' })).toBeVisible()
    await expect(page.getByText(zh ? '使用了提示' : 'ヒントを利用', { exact: true })).toHaveCount(3)
    await page.getByTestId('counting-review-revisit').click()
    await expect(page).toHaveURL(completedUrl)
    await expect(page.getByRole('heading', { name: title(7), exact: true })).toBeVisible()
    await expect(checkFigure).toBeVisible()
    const persisted = await storedState(page, storage)
    expect(persisted.learningAttempts.slice(0, 6)).toEqual(normalAttempts)
    expect(persisted.learningAttempts.slice(6).map(attempt => attempt.questionId)).toEqual([questionId(6)])
    expect(persisted.learningSessions[storedSessionId(ordinaryUrl)]).toEqual(ordinaryBefore)
    if (zh) {
      await page.evaluate(key => {
        const saved = JSON.parse(localStorage.getItem(key) ?? '{}')
        saved.state.settings.language = 'ja'
        localStorage.setItem(key, JSON.stringify(saved))
      }, storage)
      await reloadReady(page)
      await expect(page.getByRole('heading', { name: '問題7', exact: true })).toBeVisible()
      await expect(checkFigure).toBeVisible()
      expect((await storedState(page, storage)).learningAttempts).toEqual(persisted.learningAttempts)
    }
  })
}
