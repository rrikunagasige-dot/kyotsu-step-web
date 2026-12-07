import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { renderToString } from 'katex'
import { describe, expect, it } from 'vitest'
import { getTextbookChoices, isDataAnalysisGuidedItem, isTextbookAnswerCorrect } from '../../../../domain/textbook'
import { normalizeTextbookMath } from '../../../../domain/textbookMath'
import { textbookDisplayLines } from '../../../../domain/textbookDisplayLines'
import { textbookRepository } from '../../../../repositories/textbookRepository'
import { mathDataAnalysisDa06Unit as unit } from './da06Lesson'

const section = unit.sections[0]
const figure = (id: string) => readFileSync(resolve(process.cwd(), 'public/assets/math/textbook/data-analysis/da06', id + '.svg'), 'utf8')
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
const variance = (values: number[]) => mean(values.map(x => (x - mean(values)) ** 2))
const covariance = (xs: number[], ys: number[]) => mean(xs.map((x, i) => (x - mean(xs)) * (ys[i] - mean(ys))))
function correlation(xs: number[], ys: number[]) {
  const denominator = Math.sqrt(variance(xs) * variance(ys))
  return denominator === 0 ? undefined : covariance(xs, ys) / denominator
}

describe('DA06 covariance and correlation', () => {
  it('preserves ten ordered original decisions and counts the nine guided steps separately', () => {
    expect(unit.revision).toBe(5)
    const original = section.items.filter(item => !isDataAnalysisGuidedItem(unit, item.id))
    expect(original.map(item => item.answer)).toEqual([
      '1', '1/3', '100倍になる', '1/2', '−0.9', '0になり、相関係数を定義できない', '同じ値', '−1/2', 'rは1以下', 'すべて0',
    ])
    expect(original.map(item => getTextbookChoices(unit, item).length)).toEqual([2, 2, 3, 3, 4, 4, 4, 4, 4, 4])
    expect(section.items.filter(item => isDataAnalysisGuidedItem(unit, item.id))).toEqual([
      expect.objectContaining({ id: 'da06-r025-a-x-coordinate', choices: ['1', '2'], answer: '1' }),
      expect.objectContaining({ id: 'da06-r025-a-x-deviation', choices: ['−1', '1', '0'], answer: '−1' }),
      expect.objectContaining({ id: 'da06-r025-b-y-coordinate', choices: ['3', '2', '1'], answer: '3' }),
      expect.objectContaining({ id: 'da06-r025-pair-count', choices: ['3', '1', '2'], answer: '3' }),
      expect.objectContaining({ id: 'da06-r027-positive-mean', choices: ['200', '2', '600'], answer: '200' }),
      expect.objectContaining({ id: 'da06-r007-denominator', choices: ['2/3', '4/9', '√(2/3)'], answer: '2/3' }),
      expect.objectContaining({ id: 'da06-r027-negative-mean-sign', choices: ['+', '−'], answer: '+' }),
      expect.objectContaining({ id: 'da06-r027-negative-sd-factor', choices: ['2', '−2', '4'], answer: '2' }),
      expect.objectContaining({
        id: 'da06-r038-square-mean-comparison', answerType: 'formula',
        choices: ['2-2r\\geq0', '2-2r\\leq0', '2-2r=0'], answer: '2-2r\\geq0',
      }),
    ])
    const readingIds = section.readingFlow.flatMap(block => block.type === 'paragraph' || block.type === 'formula'
      ? block.parts.flatMap(part => part.type === 'choice' ? [part.itemId] : [])
      : [])
    expect(readingIds).toEqual(section.items.map(item => item.id))
    expect(readingIds.slice(0, 10)).toEqual([
      'da06-r025-a-x-coordinate', 'da06-r025-a-x-deviation', 'da06-01', 'da06-r025-b-y-coordinate',
      'da06-r025-pair-count', 'da06-02', 'da06-r027-positive-mean', 'da06-03', 'da06-r007-denominator', 'da06-04',
    ])
    for (const item of section.items) {
      expect(Object.keys(item.wrongChoiceHints ?? {}).sort()).toEqual(getTextbookChoices(unit, item).filter(choice => choice !== item.answer).sort())
      expect(item.hints).toHaveLength(1)
    }
  })

  it('verifies the transform, equality and zero-variance examples independently', () => {
    const x = [1, 2, 3]
    const y = [1, 3, 2]
    expect(covariance(x, y)).toBeCloseTo(1 / 3)
    expect(variance(x)).toBeCloseTo(2 / 3)
    expect(variance(y)).toBeCloseTo(2 / 3)
    expect(correlation(x, y)).toBeCloseTo(1 / 2)
    expect(correlation(y, x)).toBeCloseTo(1 / 2)
    expect(covariance(x.map(value => value * 100), y)).toBeCloseTo(100 / 3)
    expect(correlation(x.map(value => value * 100), y)).toBeCloseTo(1 / 2)
    expect(correlation(x.map(value => -2 * value + 5), y)).toBeCloseTo(-1 / 2)
    expect(correlation([2, 2, 2], y)).toBeUndefined()
    expect(correlation([1, 2, 3, 4, 5], [14, 9, 7, 9, 14])).toBeCloseTo(0)
    expect(correlation([1, 2, 3, 4, 5], [6, 4, 5, 3, 2])).toBeCloseTo(-0.9)
    expect(correlation([1, 2, 3, 4, 5], [2, 4, 6, 3, 5])).toBeCloseTo(0.5)
    expect(correlation(x, x)).toBeCloseTo(1)
    expect(correlation(x, [3, 2, 1])).toBeCloseTo(-1)
  })

  it('checks plot positions, staged table entries and displayed formulas', () => {
    const pts = (id: string) => Array.from(figure(id).matchAll(/<circle cx="(\d+(?:\.\d+)?)" cy="(\d+(?:\.\d+)?)"/g), match => [Number(match[1]), Number(match[2])])
    expect(pts('centered-original')).toEqual([[129, 128], [204, 74], [279, 101]])
    expect(pts('axes-swapped').slice(3)).toEqual([[129, 320], [279, 293], [204, 266]])
    expect(pts('negative-rescale').slice(3)).toEqual([[294, 320], [174, 266], [54, 293]])
    expect(section.figures.map(({ id }) => id)).not.toContain('partial-products')
    const reading = section.readingFlow
    const blockIndex = (id: string) => reading.findIndex(block => block.id === id)
    expect(blockIndex('da06-a-x-coordinate')).toBeLessThan(blockIndex('da06-a-x-deviation'))
    expect(blockIndex('da06-b-calculation')).toBeLessThan(blockIndex('complete-products'))
    expect(blockIndex('complete-products')).toBeLessThan(blockIndex('da06-pair-count'))
    expect(reading[blockIndex('da06-pair-count')]).toMatchObject({ denominatorChoiceId: 'da06-r025-pair-count' })
    expect(reading[blockIndex('da06-04-x-variance')]).toMatchObject({ exampleFrameId: 'da06-example-correlation' })
    const boundOrder = [
      'square-difference-mean', 'ask-da06-r038-square-mean-comparison', 'da06-r038-adding-to-both-sides',
      'ask-da06-09', 'da06-09-upper', 'da06-09-lower', 'ask-da06-10',
    ].map(blockIndex)
    for (const [index, position] of boundOrder.entries()) {
      expect(position).toBeGreaterThan(boundOrder[index - 1] ?? -1)
    }
    for (const label of ['A', 'B', 'C']) expect(figure('centered-original')).toContain('>' + label + '</text>')
    expect(figure('complete-products')).toMatch(/x="350.5" y="75"[^>]*>1<\/text>/)
    expect(section.figures).toHaveLength(8)
    for (const { id, alt } of section.figures) {
      expect(figure(id)).toContain('viewBox=')
      expect(alt).toBeTruthy()
    }
    const latex = section.readingFlow.flatMap(block => block.type === 'formula' ? block.parts.flatMap(part => part.type === 'math' ? [part.latex] : []) : [])
    const formulaIds = section.readingFlow.filter(block => block.type === 'formula').map(block => block.id)
    expect(formulaIds).toEqual([
      'da06-coordinate-means', 'da06-y-mean', 'da06-a-x-coordinate', 'da06-a-x-deviation',
      'da06-a-y-deviation', 'da06-01-product', 'da06-b-y-coordinate', 'da06-b-calculation', 'da06-c-calculation',
      'da06-pair-count', 'da06-02-average', 'da06-r027-positive-mean-setup', 'da06-r027-positive-mean',
      'da06-r027-positive-mean-result', 'da06-03-scale-deviation', 'da06-r027-positive-a-product',
      'da06-r027-positive-before', 'da06-03-covariance', 'r-definition', 'da06-r027-positive-r',
      'da06-04-x-variance', 'da06-04-y-variance', 'da06-04-standard-deviations', 'da06-04-denominator',
      'da06-04-denominator-hole', 'ask-da06-04', 'da06-04-ratio',
      'da06-05-magnitudes', 'da06-06-denominator', 'da06-07-product', 'da06-07-denominator',
      'da06-r027-negative-mean', 'da06-r027-negative-substitute', 'da06-r027-negative-sign',
      'da06-08-deviation', 'da06-r027-negative-covariance', 'da06-r027-negative-variance',
      'da06-r027-negative-sd', 'da06-r027-negative-r-setup', 'da06-08-ratio',
      'standardized-deviations', 'da06-09-u-square', 'da06-09-uv',
      'standardized-moments', 'square-difference-mean', 'da06-r038-adding-to-both-sides',
      'da06-09-upper', 'da06-09-square-sum',
      'da06-09-lower', 'square-sum-and-bound', 'da06-10-zero-mean', 'da06-10-negative-mean', 'da06-10-line',
    ])
    for (const formula of latex) expect(renderToString(formula, { throwOnError: true })).toContain('katex')
  })

  it('renders and grades the inequality choices using the existing formula path', () => {
    const item = section.items.find(candidate => candidate.id === 'da06-r038-square-mean-comparison')!
    const operators = ['≥', '≤', '=']
    for (const [index, choice] of item.choices!.entries()) {
      const [latex] = textbookDisplayLines(item.id, choice)
      const math = renderToString(normalizeTextbookMath(latex), { throwOnError: true, strict: 'error' })
      expect(math).toContain('<mo>' + operators[index] + '</mo>')
      expect(isTextbookAnswerCorrect(item, choice)).toBe(index === 0)
    }
  })

  it('renders the original and added fraction choices with their math markup', () => {
    for (const id of ['da06-r007-denominator', 'da06-04']) {
      const item = section.items.find(candidate => candidate.id === id)!
      for (const choice of getTextbookChoices(unit, item)) {
        const [latex] = textbookDisplayLines(id, choice)
        const math = renderToString(normalizeTextbookMath(latex), { throwOnError: true, strict: 'error' })
        expect(math).toContain('<mfrac>')
        if (choice.startsWith('√')) expect(math).toContain('<msqrt>')
      }
    }
  })

  it('can open the review unit directly while preserving both existing catalogs', async () => {
    expect(await textbookRepository.getById(unit.unitId)).toEqual(unit)
    expect(unit.status).toBe('review')
    expect((await textbookRepository.listPublished()).map(entry => entry.unitId)).not.toContain(unit.unitId)
    expect((await textbookRepository.listLearningSetup()).map(entry => entry.unitId)).not.toContain(unit.unitId)
  })
})
