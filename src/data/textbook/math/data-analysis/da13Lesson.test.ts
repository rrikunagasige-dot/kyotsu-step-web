import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { getTextbookChoices } from '../../../../domain/textbook'
import { textbookRepository } from '../../../../repositories/textbookRepository'
import { mathDataAnalysisDa13Unit as unit } from './da13Lesson'

const section = unit.sections[0]
const preserved = section.items.filter(item => !item.id.includes('-redesign-'))
const svg = (name: string) => readFileSync(`public/assets/math/textbook/data-analysis/da13/${name}.svg`, 'utf8')
const sapporo = [[1.1, 846], [1.5, 669], [4.2, 707], [15.7, 811], [19.1, 1024], [23.9, 1207],
  [28, 1480], [28.4, 1673], [24.5, 1088], [18.3, 842], [9.6, 1052], [0.7, 1127]]
const nagoya = [[10.7, 601], [13, 561], [14, 714], [22.6, 770], [24.9, 1046], [28.8, 1339],
  [34.3, 1679], [35.8, 1671], [33.2, 858], [26.2, 775], [18.9, 528], [11.7, 514]]
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length

function correlation(rows: number[][]) {
  const averageX = mean(rows.map(([x]) => x))
  const averageY = mean(rows.map(([, y]) => y))
  const deviations = rows.map(([x, y]) => [x - averageX, y - averageY])
  const covariance = mean(deviations.map(([x, y]) => x * y))
  return covariance / Math.sqrt(mean(deviations.map(([x]) => x ** 2)) * mean(deviations.map(([, y]) => y ** 2)))
}

describe('DA13 comparing observations from two cities', () => {
  it('uses the approved choices and provides feedback for each distractor', () => {
    expect(preserved.map(item => item.answer)).toEqual([
      '同じ都市・年・月の値を組にする', '日最高気温の月平均（℃）と、二人以上の世帯の1世帯当たり月間支出（円）',
      '(0.7, 1,127)', '両都市とも正の相関が見え、名古屋市の方が直線的な傾向が強い',
      '別年の同じ月も集め、価格や世帯構成が近い条件で比較する',
    ])
    expect(preserved.map(item => getTextbookChoices(unit, item).length)).toEqual([2, 3, 3, 4, 4])
    for (const item of preserved) {
      expect(Object.keys(item.wrongChoiceHints ?? {}).sort())
        .toEqual(getTextbookChoices(unit, item).filter(choice => choice !== item.answer).sort())
      expect(item.hints).toHaveLength(1)
    }
  })

  it('matches every month in the table to two correctly placed points on common scales', () => {
    const tokens = (name: string) => Array.from(svg(name).matchAll(/>([\d,.]+(?:月)?)<\/text>/g), match => match[1])
    const format = new Intl.NumberFormat('ja-JP')
    expect(tokens('sapporo-two-months')).toEqual(['8月', '28.4', '1,673', '12月', '0.7', '1,127'])
    expect(tokens('monthly-data')).toEqual(sapporo.flatMap(([x, y], i) => [
      `${i + 1}月`, x.toFixed(1), format.format(y), nagoya[i][0].toFixed(1), format.format(nagoya[i][1]),
    ]))
    const expected = [sapporo, nagoya].flatMap((city, i) => city.map(([x, y]) =>
      [Number((61 + 7.7 * x).toFixed(2)), Number((193 + 252 * i - 0.08 * y).toFixed(2))]))
    for (const name of ['city-plots', 'city-correlations']) {
      const drawing = svg(name)
      expect(drawing.match(/>1,800<\/text>/g)).toHaveLength(2)
      expect(drawing.match(/>40<\/text>/g)).toHaveLength(2)
      expect(Array.from(drawing.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g), match =>
        match.slice(1).map(Number))).toEqual(expected)
      expect(drawing).toMatch(/>12月<\/text>/)
    }
    expect([correlation(sapporo), correlation(nagoya)].map(value => value.toFixed(3))).toEqual(['0.706', '0.831'])
    expect(svg('city-plots')).not.toMatch(/0\.706|0\.831/)
    expect(svg('city-correlations')).toMatch(/0\.706[\s\S]*0\.831/)
  })

  it('discloses the partial table, full plots, and correlation at the corresponding steps', () => {
    const ids = section.readingFlow.flatMap(block => {
      if (block.type === 'figure') return [block.figureId]
      if (block.type !== 'paragraph') return []
      return block.parts.flatMap(part => part.type === 'choice' ? [part.itemId] : [])
    })
    expect(ids).toEqual([
      'da13-01', 'sapporo-two-months', 'da13-redesign-temperature-column', 'da13-redesign-spending-column',
      'da13-02', 'monthly-data', 'city-plots', 'da13-03', 'da13-redesign-direction',
      'da13-04', 'city-correlations', 'da13-05',
    ])
    const plots = section.figures.find(figure => figure.id === 'city-plots')
    expect(plots?.answerLayers?.images.map(layer => layer.afterItemIds)).toEqual([['da13-03']])
    expect(svg('city-plots-axes')).not.toMatch(/<circle|>12月</)
    expect(svg('city-plots-points').match(/<circle/g)).toHaveLength(24)
  })

  it('allows a direct review link and preserves the published and setup catalogs', async () => {
    expect(await textbookRepository.getById(unit.unitId)).toEqual(unit)
    expect(unit.status).toBe('review')
    expect((await textbookRepository.listPublished()).map(entry => entry.unitId)).not.toContain(unit.unitId)
    expect((await textbookRepository.listLearningSetup()).map(entry => entry.unitId)).not.toContain(unit.unitId)
  })
})
