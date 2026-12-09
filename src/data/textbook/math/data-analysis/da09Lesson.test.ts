import { readFileSync } from 'node:fs'
import { renderToString } from 'katex'
import { describe, expect, it } from 'vitest'
import { getTextbookChoices } from '../../../../domain/textbook'
import { textbookRepository } from '../../../../repositories/textbookRepository'
import { mathDataAnalysisDa09Unit as unit } from './da09Lesson'

const section = unit.sections[0]
const svg = (name: string) => readFileSync(`public/assets/math/textbook/data-analysis/da09/${name}.svg`, 'utf8')
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
const covariance = (x: number[], y: number[]) => mean(x.map((value, index) => (value - mean(x)) * (y[index] - mean(y))))
const variance = (x: number[]) => covariance(x, x)
const correlation = (x: number[], y: number[]) => covariance(x, y) / Math.sqrt(variance(x) * variance(y))

describe('DA09 section practice and spreadsheets', () => {
  it('preserves the four original answers and opens the guided choices in lesson order', () => {
    expect(unit.revision).toBe(3)
    expect(section.items.map(item => item.answer)).toEqual([
      '(2²＋4²＋a²)/3−((2＋4＋a)/3)²＝8/3', '-12a', '6',
      '(2x+5)-9', '(2s_x)s_y',
      'xの分散は4倍、共分散は2倍、相関係数は同じ', '行全体を選び、xを基準に行ごと並べ替える',
    ])
    expect(section.items.map(item => getTextbookChoices(unit, item).length)).toEqual([3, 3, 3, 3, 3, 4, 4])
    const readingIds = section.readingFlow.flatMap(block => block.type === 'paragraph' || block.type === 'formula'
      ? block.parts.flatMap(part => part.type === 'choice' ? [part.itemId] : [])
      : [])
    expect(readingIds).toEqual(section.items.map(item => item.id))
    for (const item of section.items) {
      expect(Object.keys(item.wrongChoiceHints ?? {}).sort())
        .toEqual(getTextbookChoices(unit, item).filter(choice => choice !== item.answer).sort())
      expect(item.hints).toHaveLength(1)
    }
    const index = (id: string) => section.readingFlow.findIndex(block => block.id === id)
    expect(index('da09-score-sums')).toBeLessThan(index('ask-da09-01'))
    expect(index('ask-da09-01')).toBeLessThan(index('equation-steps'))
    expect(index('da09-01-expanded')).toBeLessThan(index('ask-da09-r021-linear-term'))
    expect(index('ask-da09-r021-linear-term')).toBeLessThan(index('da09-01-distributed'))
    expect(index('da09-01-factored')).toBeLessThan(index('ask-da09-02'))
    expect(index('ask-da09-02')).toBeLessThan(index('variance-check'))
    const example = section.readingFlow.slice(index('recover-score'), index('transform'))
    expect(example.every(block => 'exampleFrameId' in block && block.exampleFrameId === 'da09-example-variance')).toBe(true)
    const transformSequence = [
      'transform-start', 'da09-03-original-mean', 'da09-03-mean', 'da09-03-deviation',
      'da09-03-standard-deviation-setup', 'da09-03-denominator-choice', 'da09-03-statistics-reminder',
      'ask-da09-03', 'da09-03-deviation-square', 'da09-03-deviation-product',
      'da09-03-scaled-statistics', 'da09-03-correlation', 'linear-transform',
    ]
    for (const [position, id] of transformSequence.entries()) {
      expect(index(id)).toBeGreaterThan(position ? index(transformSequence[position - 1]) : -1)
    }
    expect(section.readingFlow[index('da09-03-mean')]).toMatchObject({
      parts: [{ latex: "\\overline{x'}" }, { latex: '\\frac{7+9+11}{3}' }, { latex: '9' }],
    })
    expect(section.readingFlow[index('da09-03-deviation')]).toMatchObject({
      parts: [
        { latex: "d_x'" }, { type: 'choice', itemId: 'da09-r042-transformed-x-deviation' },
        { latex: '2x-4' }, { latex: '2(x-2)' }, { latex: '2d_x' },
      ],
    })
    expect(section.readingFlow[index('da09-03-standard-deviation-setup')]).toMatchObject({
      parts: [{ latex: "s_x'=\\sqrt{\\overline{(2d_x)^2}}" }],
    })
    expect(section.readingFlow[index('da09-03-denominator-choice')]).toMatchObject({
      parts: [{ latex: "s_x's_y'" }, { type: 'choice', itemId: 'da09-r042-correlation-scale-denominator' }],
    })
    expect(index('rows-before')).toBeLessThan(index('ask-da09-04'))
    expect(index('ask-da09-04')).toBeLessThan(index('rows-sorted'))
    for (const id of [
      'equation-steps', 'da09-01-cleared', 'da09-01-square', 'da09-01-expanded', 'da09-01-distributed',
      'da09-03-original-mean', 'da09-03-mean', 'da09-03-deviation', 'da09-03-standard-deviation-setup',
      'da09-03-denominator-choice', 'da09-03-deviation-square', 'da09-03-deviation-product',
      'da09-03-scaled-statistics', 'da09-03-correlation',
    ]) {
      const equation = section.readingFlow.find(block => block.id === id)
      if (equation?.type !== 'formula') throw new Error(`Missing equation ${id}`)
      for (const part of equation.parts) {
        if (part.type === 'math') expect(renderToString(part.latex, { throwOnError: true })).toContain('katex')
      }
    }
  })

  it('verifies the accepted root and the effects of changing only x', () => {
    const roots = [0, 6].filter(a => variance([2, 4, a]) === 8 / 3)
    expect(roots).toEqual([0, 6])
    expect(roots.filter(a => a > 4)).toEqual([6])
    expect(mean([2, 4, 6])).toBe(4)
    const x = [1, 2, 3]
    const y = [1, 3, 2]
    const changed = x.map(value => 2 * value + 5)
    expect(changed).toEqual([7, 9, 11])
    expect(variance(changed)).toBeCloseTo(8 / 3)
    expect(covariance(x, y)).toBeCloseTo(1 / 3)
    expect(covariance(changed, y)).toBeCloseTo(2 / 3)
    expect(correlation(changed, y)).toBeCloseTo(correlation(x, y))
    expect(correlation(x, y)).toBeCloseTo(1 / 2)
    expect(svg('linear-transform')).toContain('>(11, 2)</text>')
  })

  it('keeps row order and the pairings consistent in both sorting examples', () => {
    const rows = (figure: string) => Array.from(svg(figure).matchAll(/>([ABC]|[1-9])<\/text>/g), match => match[1])
    expect(rows('rows-before')).toEqual(['A', '3', '8', 'B', '1', '4', 'C', '2', '6'])
    expect(rows('rows-sorted')).toEqual([
      'B', '1', '4', 'C', '2', '6', 'A', '3', '8',
      'A', '1', '8', 'B', '2', '4', 'C', '3', '6',
    ])
  })

  it('allows a direct review link and preserves the published and setup catalogs', async () => {
    expect(await textbookRepository.getById(unit.unitId)).toEqual(unit)
    expect(unit.status).toBe('review')
    expect((await textbookRepository.listPublished()).map(entry => entry.unitId)).not.toContain(unit.unitId)
    expect((await textbookRepository.listLearningSetup()).map(entry => entry.unitId)).not.toContain(unit.unitId)
  })
})
