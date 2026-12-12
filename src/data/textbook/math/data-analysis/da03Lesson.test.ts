import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getTextbookChoices, isDataAnalysisGuidedItem } from '../../../../domain/textbook'
import { textbookRepository } from '../../../../repositories/textbookRepository'
import { mathDataAnalysisDa03Unit as unit } from './da03Lesson'

const section = unit.sections[0]
const original = section.items.filter(item => !isDataAnalysisGuidedItem(unit, item.id))
const figure = (name: string) => readFileSync(resolve(process.cwd(), 'public/assets/math/textbook/data-analysis/da03', name + '.svg'), 'utf8')

describe('DA03 spread and quartiles', () => {
  it('registers ten original choices in order and a first hint for every distractor', () => {
    expect(unit.revision).toBe(5)
    expect(original.map(item => item.answer)).toEqual([
      '12回', '3.5回', '5.5回', '2回', '4.5', '0.5と8.5', '14だけ', '2と6',
      '範囲は小さくなり、四分位範囲は同じ', '元の記録や測定した状況を確かめる',
    ])
    expect(original.map(item => getTextbookChoices(unit, item).length)).toEqual([2, 2, 3, 3, 4, 4, 4, 4, 4, 4])
    const readingIds = section.readingFlow.flatMap(block => block.type === 'paragraph' || block.type === 'formula'
      ? block.parts.flatMap(part => part.type === 'choice' ? [part.itemId] : [])
      : [])
    expect(readingIds).toEqual(section.items.map(item => item.id))
    expect(section.items.filter(item => isDataAnalysisGuidedItem(unit, item.id)).map(item => item.id))
      .toEqual([
        'da03-r062-range-formula', 'da03-r053-lower-middle-pair', 'da03-r053-upper-middle-pair',
        'da03-r062-whole-median', 'da03-r062-odd-halves', 'da03-r062-width-difference', 'da03-r005-fence-distance',
        'da03-r062-fence-direction', 'da03-r062-new-range', 'da03-r042-upper-middle-positions',
      ])
    expect(readingIds.slice(readingIds.indexOf('da03-06') - 2, readingIds.indexOf('da03-06')))
      .toEqual(['da03-r005-fence-distance', 'da03-r062-fence-direction'])
    const example = section.readingFlow.filter(block => 'exampleFrameId' in block && block.exampleFrameId === 'da03-example-outlier-fences')
    expect(example.map(block => block.id)).toEqual([
      'da03-example-outlier-fences-heading', 'da03-example-outlier-fences-prompt', 'da03-outlier-box-ends',
      'outlier-fences', 'da03-example-fence-solution',
      'fence-rule', 'da03-06-distance-rule', 'da03-06-distance',
      'da03-06-offset', 'da03-06-fence-inputs', 'ask-da03-06',
      'da03-06-fences', 'da03-06-result',
    ])
    expect(section.readingFlow[section.readingFlow.indexOf(example.at(-1)!) + 1]?.id).toBe('ask-da03-07')
    expect(example.find(block => block.id === 'outlier-fences')).toMatchObject({ figureId: 'outlier-fences' })
    for (const item of section.items) {
      expect(Object.keys(item.wrongChoiceHints ?? {}).sort()).toEqual(getTextbookChoices(unit, item).filter(choice => choice !== item.answer).sort())
      expect(item.hints).toHaveLength(1)
    }
  })

  it('separates choosing the central values from finding their mean', () => {
    const index = (id: string) => section.readingFlow.findIndex(block => block.id === id)
    for (const [half, question, figureId, values, fraction, result] of [
      ['lower', '02', 'halves', '3+4', '7', '3.5'],
      ['upper', '03', 'halves', '5+6', '11', '5.5'],
    ]) {
      const calculation = 'da03-' + question + '-' + half + '-quartile'
      const before = ['ask-da03-r053-' + half + '-middle-pair', calculation + '-setup', 'ask-da03-' + question, calculation]
      const positions = [figureId, ...before].map(index)
      expect(positions[0]).toBeGreaterThanOrEqual(0)
      expect(positions).toEqual([...new Set(positions)].sort((a, b) => a - b))
      expect(section.readingFlow[index(calculation + '-setup')]).toMatchObject({
        parts: [{ latex: expect.stringContaining('\\frac{' + values + '}{2}\\\\&=\\frac{' + fraction + '}{2}') }],
      })
      expect(section.readingFlow[index(calculation)]).toMatchObject({
        parts: [{ latex: expect.stringContaining('=' + result) }],
      })
    }
  })

  it('asks for the upper middle positions before comparing the two datasets', () => {
    const index = (id: string) => section.readingFlow.findIndex(block => block.id === id)
    const sequence = [
      'change-largest', 'da03-09-halves', 'da03-09-range-first', 'ask-da03-r042-upper-middle-positions',
      'da03-09-compare-positions', 'da03-09-quartiles', 'da03-09-fixed-iqr', 'ask-da03-09', 'compare-boxes',
    ]
    const positions = sequence.map(index)
    expect(positions[0]).toBeGreaterThanOrEqual(0)
    expect(positions).toEqual([...new Set(positions)].sort((a, b) => a - b))
    expect(section.items.find(item => item.id === 'da03-r042-upper-middle-positions')).toMatchObject({
      answer: '2番目と3番目',
      choices: ['2番目と3番目', '1番目と2番目', '3番目と4番目'],
    })
    expect(section.readingFlow[index('da03-09-quartiles')]).toMatchObject({
      parts: [{ latex: expect.stringMatching(/3\.5.*5\.5/) }],
    })
  })

  it('opens the box, fence, and whisker marks on fixed drawings after their choices', () => {
    const ids = section.readingFlow.map(block => block.id)
    for (const [figureId, questionId, revealItems] of [
      ['box-outline', 'ask-da03-05', [['da03-05']]],
      ['outlier-fences', 'ask-da03-06', [
        ['da03-r062-fence-direction', 'da03-06'],
        ['da03-r062-fence-direction', 'da03-06', 'da03-07'],
      ]],
      ['flagged-box', 'ask-da03-08', [['da03-08']]],
    ] as const) {
      expect(ids.indexOf(figureId)).toBeGreaterThanOrEqual(0)
      expect(ids.indexOf(figureId)).toBeLessThan(ids.indexOf(questionId))
      expect(section.readingFlow[ids.indexOf(figureId)]).not.toHaveProperty('hideAfterItemId')
      const drawing = section.figures.find(figure => figure.id === figureId)!
      expect(drawing.answerLayers?.images.map(layer => layer.afterItemIds)).toEqual(revealItems)
    }
    expect(figure('outlier-fences-reveal-base')).not.toMatch(/>0\.5<|>8\.5</)
    expect(figure('outlier-fences-reveal-base')).toContain('Q₁ = 3.5')
    expect(figure('outlier-fences-reveal-base')).toContain('Q₃ = 5.5')
    expect(figure('flagged-whiskers-base')).not.toContain('M167 59H179')
  })

  it('draws the same boxes and different whiskers from the two validated datasets', () => {
    const summarize = (data: number[]) => {
      const q1 = (data[1] + data[2]) / 2
      const q2 = (data[3] + data[4]) / 2
      const q3 = (data[5] + data[6]) / 2
      const iqr = q3 - q1
      const low = q1 - 1.5 * iqr
      const high = q3 + 1.5 * iqr
      const inside = data.filter(value => low < value && value < high)
      return {
        q1, q2, q3, iqr, low, high,
        range: data[7] - data[0],
        whiskers: [inside[0], inside.at(-1)],
        outside: data.filter(value => value <= low || value >= high),
      }
    }
    const first = summarize([2, 3, 4, 4, 5, 5, 6, 14])
    const second = summarize([2, 3, 4, 4, 5, 5, 6, 8])
    expect(first).toEqual({ q1: 3.5, q2: 4.5, q3: 5.5, iqr: 2, low: 0.5, high: 8.5, range: 12, whiskers: [2, 6], outside: [14] })
    expect(second).toEqual({ ...first, range: 6, whiskers: [2, 8], outside: [] })
    expect(summarize([0.5, 3, 4, 4, 5, 5, 6, 8.5])).toEqual({
      ...first, range: 8, whiskers: [3, 6], outside: [0.5, 8.5],
    })
    const x = (v: number) => 35 + 24 * v
    expect(figure('box-outline')).not.toContain(`M${x(first.q2)} 46v26`)
    expect(figure('full-box')).toContain(`M${x(first.q3)} 59H${x(14)}`)
    expect(figure('outlier-fences')).toContain(`M${x(first.low)} 29V100`)
    expect(figure('outlier-fences')).toContain(`M${x(first.high)} 29V100`)
    expect(figure('flagged-box')).toContain(`M${x(first.q3)} 59H${x(first.whiskers[1]!)}`)
    expect(figure('flagged-box')).toContain(`<circle cx="${x(first.outside[0])}" cy="59"`)
    expect(figure('compare-boxes')).toContain(`M${x(second.q3)} 115H${x(second.whiskers[1]!)}`)
    expect(section.figures).toHaveLength(8)
    for (const { id, alt } of section.figures) {
      expect(figure(id)).toContain('viewBox=')
      expect(alt).toBeTruthy()
    }
  })

  it('registers a direct review route without changing the published list or learning setup', async () => {
    expect(await textbookRepository.getById(unit.unitId)).toEqual(unit)
    expect(unit.status).toBe('review')
    expect((await textbookRepository.listPublished()).map(entry => entry.unitId)).not.toContain(unit.unitId)
    expect((await textbookRepository.listLearningSetup()).map(entry => entry.unitId)).not.toContain(unit.unitId)
  })
})
