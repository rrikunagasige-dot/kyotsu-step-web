import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { getTextbookChoices } from '../../../../domain/textbook'
import { textbookRepository } from '../../../../repositories/textbookRepository'
import { mathDataAnalysisDa07Unit as unit } from './da07Lesson'

const section = unit.sections[0]
const svg = (id: string) => readFileSync(`public/assets/math/textbook/data-analysis/da07/${id}.svg`, 'utf8')

describe('DA07 correlation and causation', () => {
  it('preserves the approved choices and provides feedback for each distractor', () => {
    expect(section.items.map(item => item.answer)).toEqual([
      '飲み物が多く売れた日ほど、帽子も多く売れる傾向',
      '原因を判断するには、ほかの情報が必要',
      '気温→飲み物、気温→帽子',
      '来店者数や曜日も記録し、近い条件の日を見比べる',
      '高い得点を見て、自信がつき、その後の練習が増えた',
      '同じ課題と時間を使い、カードを配る組をくじで決める',
    ])
    expect(section.items.map(item => getTextbookChoices(unit, item).length)).toEqual([2, 2, 3, 3, 4, 4])
    for (const item of section.items) {
      expect(Object.keys(item.wrongChoiceHints ?? {}).sort())
        .toEqual(getTextbookChoices(unit, item).filter(choice => choice !== item.answer).sort())
      expect(item.hints).toHaveLength(1)
    }
  })

  it('uses the temperature records before choosing a hypothesis diagram and then reveals the explanations', () => {
    const milestones = section.readingFlow.flatMap(block => {
      if (block.type === 'figure') return [block.figureId]
      if (block.type !== 'paragraph') return []
      return block.parts.flatMap(part => part.type === 'choice' ? [part.itemId] : [])
    })
    expect(milestones).toEqual([
      'sales-table', 'sales-scatter', 'da07-01', 'da07-02', 'temperature-table',
      'da07-03', 'common-factor', 'da07-04', 'multiple-factors',
      'da07-05', 'reverse-arrows', 'da07-06', 'randomized-plan',
    ])
    for (const { id, alt } of section.figures.slice(0, 2)) {
      expect(svg(id) + alt).not.toMatch(/気温|原因/)
    }
    expect(svg('common-factor')).toContain('説明の候補')
    expect(svg('reverse-arrows')).toContain('その後の練習')
  })

  it('draws the same five sales records in both tables and the scatterplot', () => {
    const records = [[18, 18, 3], [21, 24, 5], [24, 31, 4], [27, 36, 8], [30, 45, 10]]
    const tableRows = (name: string) => Array.from(svg(name).matchAll(/>(\d+日目|\d+)<\/text>/g), match => match[1])
    expect(tableRows('sales-table')).toEqual(records.flatMap(([, drinks, hats], i) => [`${i + 1}日目`, String(drinks), String(hats)]))
    expect(tableRows('temperature-table')).toEqual(records.flatMap((record, i) => [`${i + 1}日目`, ...record.map(String)]))
    const points = Array.from(svg('sales-scatter').matchAll(/<circle cx="([\d.]+)" cy="(\d+)"/g),
      match => [Math.round((Number(match[1]) - 54) / 6.4), (211 - Number(match[2])) / 14])
    expect(points).toEqual(records.map(record => record.slice(1)))
    const crossProducts = records.reduce((sum, [, drinks, hats]) => sum + drinks * hats, 0)
    const sales = (column: number) => records.reduce((sum, record) => sum + record[column], 0)
    expect(records.length * crossProducts - sales(1) * sales(2)).toBeGreaterThan(0)
  })

  it('allows a direct review link and preserves the published and setup catalogs', async () => {
    expect(await textbookRepository.getById(unit.unitId)).toEqual(unit)
    expect(unit.status).toBe('review')
    expect((await textbookRepository.listPublished()).map(entry => entry.unitId)).not.toContain(unit.unitId)
    expect((await textbookRepository.listLearningSetup()).map(entry => entry.unitId)).not.toContain(unit.unitId)
  })
})
