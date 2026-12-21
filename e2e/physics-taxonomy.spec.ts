import { expect, test } from '@playwright/test'
import { appRoute } from './helpers'

async function openPhysicsPractice(page: import('@playwright/test').Page) {
  await page.goto(appRoute('/problems'))
  await expect(page.getByTestId('physics-taxonomy-board')).toHaveCount(0)
  await page.getByRole('link', { name: /学習を始める/ }).click()
  await page.getByRole('radio', { name: /問題を解く/ }).click()
  await page.getByRole('button', { name: '物理' }).click()
}

test('physics taxonomy appears only after learning setup → practice → physics', async ({ page }) => {
  await openPhysicsPractice(page)

  await expect(page.getByTestId('physics-taxonomy-board')).toBeVisible()
  await expect(page.locator('[data-testid^="physics-topic-"]')).toHaveCount(23)

  for (const domain of ['力学', '熱', '波動', '電磁気', '原子']) {
    await expect(page.getByRole('heading', { name: domain, exact: true })).toBeVisible()
  }

  await expect(page.getByTestId('physics-topic-motion')).toContainText('運動')
  await expect(page.getByTestId('physics-topic-motion')).toHaveAccessibleName('運動 1問')
  await expect(page.getByTestId('physics-topic-current')).toHaveAccessibleName('電流 1問')
  await expect(page.getByTestId('physics-topic-magnetic-field')).toHaveAccessibleName('磁場 1問')

  await expect(page.getByTestId('physics-topic-force')).toBeDisabled()
  await expect(page.getByTestId('physics-topic-force')).toContainText('0')
  await expect(page.getByTestId('physics-topic-nucleus')).toBeDisabled()
  await expect(page.getByTestId('start-learning')).toBeDisabled()
})

for (const [topic, label, id, title] of [
  ['motion', '運動', 'physics-motion-01', '計算導出型｜速度–時間グラフ'],
  ['current', '電流', 'physics-circuit-01', '現象分析型｜直列・並列回路の候補比較'],
  ['magnetic-field', '磁場', 'physics-magnetic-01', '関係式分析型｜負電荷と磁場'],
] as const) {
  test(`opens the published ${topic} question from physics practice`, async ({ page }) => {
    await openPhysicsPractice(page)
    await page.getByTestId(`physics-topic-${topic}`).click()
    const filter = page.getByTestId('physics-topic-filter')
    await expect(filter).toContainText(label)
    await expect(filter).toContainText('1 問')
    const select = page.getByLabel('学習する問題')
    await expect(select.locator('option')).toHaveCount(1)
    await expect(select).toHaveValue(id)
    await expect(select).toContainText(title)
    await page.getByTestId('start-learning').click()
    await expect(page).toHaveURL(/\/learning\/session\/learn-/)
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
  })
}
