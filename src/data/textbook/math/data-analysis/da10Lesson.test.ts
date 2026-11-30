import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { getTextbookChoices } from '../../../../domain/textbook'
import { textbookRepository } from '../../../../repositories/textbookRepository'
import { mathDataAnalysisDa10Unit as unit } from './da10Lesson'

const section = unit.sections[0]
const svg = (name: string) => readFileSync(`public/assets/math/textbook/data-analysis/da10/${name}.svg`, 'utf8')

describe('DA10 statistical inquiry', () => {
  it('uses the approved choices and provides feedback for each distractor', () => {
    expect(unit.revision).toBe(2)
    expect(section.items.map(item => item.answer)).toEqual([
      '同じ期間の減少人数と、もとの人口に対する減少割合',
      '両方とも国勢調査の2015年と2020年の人口（人）',
      '5,224,614', '北海道', 'その地域の2015年の人口', '同じ期間の出生・死亡と、転入・転出の人数',
    ])
    expect(section.items.map(item => getTextbookChoices(unit, item).length)).toEqual([2, 3, 3, 3, 4, 4])
    for (const item of section.items) {
      expect(Object.keys(item.wrongChoiceHints ?? {}).sort())
        .toEqual(getTextbookChoices(unit, item).filter(choice => choice !== item.answer).sort())
      expect(item.hints).toHaveLength(1)
    }
  })

  it('discloses populations, counts, rates, and the conclusion at the corresponding steps', () => {
    const ids = section.readingFlow.flatMap(block => {
      if (block.type === 'figure') return [block.figureId]
      if (block.type !== 'paragraph' && block.type !== 'formula') return []
      return block.parts.flatMap(part => part.type === 'choice' ? [part.itemId] : [])
    })
    expect(ids).toEqual([
      'da10-01', 'da10-02', 'census-population', 'da10-r011-hokkaido-2020', 'da10-03', 'population-loss',
      'da10-04', 'population-loss-rate', 'da10-05', 'inquiry-summary',
    ])
    const before = section.readingFlow.findIndex(block => block.id === 'ask-da10-03')
    const setup = section.readingFlow.find(block => block.id === 'da10-03-akita-setup')
    expect(setup).toMatchObject({ type: 'formula', parts: [{ type: 'math', latex: '1{,}023{,}119-959{,}502' }] })
    expect(section.readingFlow.indexOf(setup!)).toBeLessThan(before)
    expect(section.readingFlow.findIndex(block => block.id === 'da10-03-hokkaido')).toBeGreaterThan(before)
    const census = svg('census-population')
    for (const value of ['2015年', '2020年', '5,381,733', '5,224,614', '1,023,119', '959,502', '10月1日']) {
      expect(census).toContain(value)
    }
    expect(census).not.toMatch(/157,119|63,617|2\.9%|6\.2%/)
  })

  it('checks the source arithmetic and that each bar uses its own zero-based scale', () => {
    const before = [5_381_733, 1_023_119]
    const after = [5_224_614, 959_502]
    const counts = before.map((count, index) => count - after[index])
    const rates = counts.map((count, index) => 100 * count / before[index])
    expect(counts).toEqual([157_119, 63_617])
    expect(rates.map(rate => rate.toFixed(1))).toEqual(['2.9', '6.2'])
    expect(counts[0]).toBeGreaterThan(counts[1])
    expect(rates[0]).toBeLessThan(rates[1])
    const widths = (chart: string) => Array.from(svg(chart).matchAll(/<rect x="96" y="\d+" width="([\d.]+)" height="27"/g), match => Number(match[1]))
    for (const [chart, maximum, values, label] of [
      ['population-loss', 200000, counts, '減少人数（人）'],
      ['population-loss-rate', 8, rates, '減少割合（%）'],
    ] as const) {
      expect(svg(chart)).toContain(label)
      expect(svg(chart)).toMatch(/x="96" y="191"[^>]*>0<\/text>/)
      expect(widths(chart)).toEqual(values.map(value => Number((270 * value / maximum).toFixed(2))))
    }
  })

  it('allows a direct review link and preserves the published and setup catalogs', async () => {
    expect(await textbookRepository.getById(unit.unitId)).toEqual(unit)
    expect(unit.status).toBe('review')
    expect((await textbookRepository.listPublished()).map(entry => entry.unitId)).not.toContain(unit.unitId)
    expect((await textbookRepository.listLearningSetup()).map(entry => entry.unitId)).not.toContain(unit.unitId)
  })
})
