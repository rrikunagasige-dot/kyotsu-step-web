import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { getTextbookChoices } from '../../../../domain/textbook'
import { textbookRepository } from '../../../../repositories/textbookRepository'
import { mathDataAnalysisDa12Unit as unit } from './da12Lesson'

const section = unit.sections[0]
const svg = (name: string) => readFileSync(`public/assets/math/textbook/data-analysis/da12/${name}.svg`, 'utf8')
const mean = (numbers: number[]) => numbers.reduce((sum, number) => sum + number, 0) / numbers.length

describe('DA12 choosing a measure of spread', () => {
  it('uses the approved choices and supplies individual and retry hints', () => {
    expect(section.items.map(item => item.answer)).toEqual(['2', '8/3', '2', '36', '2^2+2^2+4^2', '基準3の方が小さい', '中央値と四分位範囲'])
    expect(section.items.map(item => getTextbookChoices(unit, item).length)).toEqual([3, 2, 3, 3, 3, 4, 4])
    expect(section.items.find(item => item.id === 'da12-r035-squared-sum')?.answerType).toBe('formula')
    for (const item of section.items) {
      expect(Object.keys(item.wrongChoiceHints ?? {}).sort())
        .toEqual(getTextbookChoices(unit, item).filter(choice => choice !== item.answer).sort())
      expect(item.hints).toHaveLength(1)
    }
  })

  it('independently computes both averages for both reference points', () => {
    const values = [1, 1, 7]
    expect(mean(values)).toBe(3)
    const distances = [3, 1].map(center => values.map(value => Math.abs(value - center)))
    expect(distances).toEqual([[2, 2, 4], [0, 0, 6]])
    expect(distances.map(points => mean(points))).toEqual([8 / 3, 2])
    expect(distances.map(points => mean(points.map(point => point ** 2)))).toEqual([8, 12])
    expect(svg('distance-from-three')).toContain('2、2、4')
    expect(svg('distance-from-one')).toContain('0、0、6')
    expect(svg('mean-comparison')).toContain('4、4、16')
    expect(svg('mean-comparison')).toContain('0、0、36')
  })

  it('provides the squared-distance calculations before the choice and reveals the conclusion after it', () => {
    const positions = Array.from(svg('points-and-center').matchAll(/<circle cx="(\d+)"/g), match => (Number(match[1]) - 36) / 42)
    expect(positions).toEqual([1, 1, 7])
    expect(svg('points-and-center')).not.toMatch(/8\/3|三つの距離/)
    const milestones = section.readingFlow.flatMap(block => {
      if (block.type === 'figure') return [block.figureId]
      if (block.type !== 'paragraph' && block.type !== 'formula') return []
      return block.parts.flatMap(part => part.type === 'choice' ? [part.itemId] : [])
    })
    const position = (id: string) => section.readingFlow.findIndex(block => block.id === id)
    expect(position('da12-02-distance-setup')).toBeGreaterThan(position('distance-from-three'))
    expect(position('da12-02-distance-setup')).toBeLessThan(position('ask-da12-02'))
    expect(position('da12-03-base-three-setup')).toBeGreaterThan(position('ask-da12-r035-squared-sum'))
    expect(position('da12-03-base-one-setup')).toBeLessThan(position('ask-da12-03'))
    expect(position('da12-03-base-three-setup')).toBeLessThan(position('da12-03-base-one-setup'))
    expect(position('da12-03-compare')).toBeGreaterThan(position('ask-da12-03'))
    expect(position('da12-03-result')).toBeGreaterThan(position('da12-03-compare'))
    expect(position('mean-comparison')).toBeGreaterThan(position('da12-03-result'))
    expect(milestones).toEqual([
      'points-and-center', 'da12-r012-distance-from-one', 'da12-01', 'distance-from-three', 'da12-02',
      'distance-from-one', 'da12-r012-six-squared', 'da12-r035-squared-sum', 'da12-03', 'mean-comparison', 'da12-04',
    ])
  })

  it('allows a direct review link and preserves the published and setup catalogs', async () => {
    expect(await textbookRepository.getById(unit.unitId)).toEqual(unit)
    expect(unit.status).toBe('review')
    expect(unit.revision).toBe(3)
    expect((await textbookRepository.listPublished()).map(entry => entry.unitId)).not.toContain(unit.unitId)
    expect((await textbookRepository.listLearningSetup()).map(entry => entry.unitId)).not.toContain(unit.unitId)
  })
})
