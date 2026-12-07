import { readFileSync } from 'node:fs'
import { renderToString } from 'katex'
import { describe, expect, it } from 'vitest'
import { getTextbookChoices } from '../../../../domain/textbook'
import { textbookRepository } from '../../../../repositories/textbookRepository'
import { mathDataAnalysisDa11Unit as unit } from './da11Lesson'

const section = unit.sections[0]
const svg = (name: string) => readFileSync(`public/assets/math/textbook/data-analysis/da11/${name}.svg`, 'utf8')
const median = (values: number[]) => (values[values.length / 2 - 1] + values[values.length / 2]) / 2
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
const covariance = (x: number[], y: number[]) => mean(x.map((value, index) => (value - mean(x)) * (y[index] - mean(y))))
const correlation = (x: number[], y: number[]) => covariance(x, y) / Math.sqrt(covariance(x, x) * covariance(y, y))

describe('DA11 chapter review', () => {
  it('uses the approved choices with one hint for each distractor', () => {
    expect(unit.revision).toBe(3)
    expect(section.items.map(item => item.answer)).toEqual([
      '集団A', '訂正した後', '8', '縦の標準偏差だけ', 'AもBも70%',
      '30未満の割合は等しい。個人ごとの変化には、同じ人を対応させた記録が必要',
    ])
    expect(section.items.map(item => getTextbookChoices(unit, item).length)).toEqual([2, 3, 3, 3, 3, 4])
    for (const item of section.items) {
      expect(Object.keys(item.wrongChoiceHints ?? {}).sort())
        .toEqual(getTextbookChoices(unit, item).filter(choice => choice !== item.answer).sort())
      expect(item.hints).toHaveLength(1)
    }
  })

  it('uses the same scale on both box plots and verifies both ranges', () => {
    const a = [1, 2, 3, 4, 5, 6, 7, 8]
    const b = [1, 3, 4, 4, 5, 5, 6, 8]
    expect([a, b].map(values => values[7] - values[0])).toEqual([7, 7])
    expect([a, b].map(values => median(values.slice(4)) - median(values.slice(0, 4)))).toEqual([4, 2])
    const boxes = Array.from(svg('box-comparison').matchAll(/<rect x="(\d+)" y="\d+" width="(\d+)" height="30"/g),
      match => [(Number(match[1]) - 56) / 36, Number(match[2]) / 36])
    expect(boxes).toEqual([[2.5, 4], [3.5, 2]])
  })

  it('verifies both scatterplots and the corrected statistics', () => {
    const x = [1, 2, 3, 4, 5]
    const before = [2, 4, 16, 8, 10]
    const after = [2, 4, 6, 8, 10]
    expect([mean(before), mean(after)]).toEqual([8, 6])
    expect([before, after].map(values => [...values].sort((a, b) => a - b)[2])).toEqual([8, 6])
    expect(correlation(x, before)).toBeCloseTo(1 / Math.sqrt(3))
    expect(correlation(x, after)).toBeCloseTo(1)
    const diagram = svg('scatter-before-answer')
    const points = Array.from(diagram.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g), match => match.slice(1).map(Number))
    expect(points).toEqual([before, after].flatMap((ys, index) => ys.map((y, i) =>
      [56 + 64 * (i + 1), Number((12 + 220 * index + 177 - 7.6 * y).toFixed(1))])))
    expect(diagram).not.toContain('相関係数')
    expect(svg('scatter-after-answer')).toContain('約0.577')
  })

  it('matches the cumulative lines to the group counts and reveals values in order', () => {
    const cumulative = (groups: number[]) => [0, ...groups.map((_, i) => groups.slice(0, i + 1).reduce((sum, n) => sum + n, 0))]
    const a = cumulative([30, 40, 30])
    const b = cumulative([20, 50, 30])
    expect(a).toEqual([0, 30, 70, 100])
    expect(b).toEqual([0, 20, 70, 100])
    for (const values of [a, b]) {
      const path = values.map((value, i) =>
        `${i === 0 ? 'M' : 'L'}${64 + i * 101} ${Number((230 - value * 1.64).toFixed(1))}`).join('')
      expect(svg('cumulative-graph')).toContain(path)
    }
    const index = (id: string) => section.readingFlow.findIndex(block => block.id === id)
    expect(index('scatter-before-answer')).toBeLessThan(index('ask-da11-02'))
    expect(index('ask-da11-02')).toBeLessThan(index('da11-correction-example-heading'))
    expect(section.readingFlow[index('scatter-before-answer')]).not.toHaveProperty('hideAfterItemId')
    expect(index('da11-02-mean')).toBeLessThan(index('da11-r028-x-mean'))
    expect(index('da11-02-mean-after')).toBeLessThan(index('da11-r028-x-mean'))
    expect(index('da11-r028-x-mean')).toBeLessThan(index('da11-r028-deviation-hole'))
    expect(section.readingFlow[index('da11-02-mean')]).toMatchObject({
      parts: [{ type: 'math', latex: '\\bar y_{\\text{前}}=\\frac{40}{5}=8' }],
    })
    expect(section.readingFlow[index('da11-02-mean-after')]).toMatchObject({
      parts: [{ type: 'math', latex: '\\bar y_{\\text{後}}=\\frac{30}{5}=6' }],
    })
    expect(index('da11-r028-deviation-hole')).toBeLessThan(index('da11-r028-deviation-before'))
    expect(index('da11-r028-deviation-after')).toBeLessThan(index('da11-02-deviations'))
    expect(index('da11-02-covariance')).toBeLessThan(index('ask-da11-r021-changed-factor'))
    expect(index('ask-da11-r021-changed-factor')).toBeLessThan(index('da11-02-r-before'))
    expect(index('da11-02-r-after')).toBeLessThan(index('da11-r038-median-intro'))
    expect(index('da11-r038-median-intro')).toBeLessThan(index('da11-02-median'))
    expect(index('da11-02-median')).toBeLessThan(index('da11-r038-median-result'))
    expect(index('da11-r038-median-result')).toBeLessThan(index('da11-r038-result-figure-intro'))
    expect(index('da11-r038-result-figure-intro')).toBe(index('scatter-after-answer') - 1)
    expect(index('cumulative-graph')).toBeLessThan(index('ask-da11-03'))
    expect(index('ask-da11-03')).toBeLessThan(index('cumulative-table'))
    const example = section.readingFlow.slice(index('da11-correction-example-heading'), index('read-cumulative'))
    expect(example.every(block => 'exampleFrameId' in block && block.exampleFrameId === 'da11-example-correction')).toBe(true)
    const deviations = example.find(block => block.id === 'da11-02-deviations')
    if (deviations?.type !== 'formula' || deviations.parts[0].type !== 'math') throw new Error('Missing deviation table')
    expect(renderToString(deviations.parts[0].latex, { throwOnError: true })).toContain('katex')
    expect(deviations.parts[0].latex).toContain('3&0&8&0')
  })

  it('allows a direct review link and preserves the published and setup catalogs', async () => {
    expect(await textbookRepository.getById(unit.unitId)).toEqual(unit)
    expect(unit.status).toBe('review')
    expect((await textbookRepository.listPublished()).map(entry => entry.unitId)).not.toContain(unit.unitId)
    expect((await textbookRepository.listLearningSetup()).map(entry => entry.unitId)).not.toContain(unit.unitId)
  })
})
