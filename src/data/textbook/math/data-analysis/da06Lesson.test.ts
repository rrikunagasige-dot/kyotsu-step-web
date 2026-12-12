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
  it('preserves ten ordered original decisions and counts the fifteen guided steps separately', () => {
    expect(unit.revision).toBe(7)
    const original = section.items.filter(item => !isDataAnalysisGuidedItem(unit, item.id))
    expect(original.map(item => item.answer)).toEqual([
      '1', '1/3', '100倍になる', '1/2', '−0.9', '0になり、相関係数を定義できない', '同じ値', '−1/2', 'rは1以下', 'すべて0',
    ])
    expect(original.map(item => getTextbookChoices(unit, item).length)).toEqual([2, 2, 3, 3, 4, 4, 4, 4, 4, 4])
    const guides = section.items.filter(item => isDataAnalysisGuidedItem(unit, item.id))
    expect(guides.map(item => [item.id, item.answer])).toEqual([
      ['da06-r039-a-x-mean', '\\bar x'],
      ['da06-redesign-a-y-mean', '2'],
      ['da06-r039-a-product-factor', 'd_{Ay}'],
      ['da06-r039-zero-axes', 'Bは横、Cは縦'],
      ['da06-r025-pair-count', '3'],
      ['da06-r027-positive-mean', '200'],
      ['da06-r039-positive-factor', '100'],
      ['da06-r007-denominator', '2/3'],
      ['da06-r039-reciprocal', '\\frac{3}{2}'],
      ['da06-r039-constant-x-sd', '0'],
      ['da06-r039-swapped-factor', 'x-\\bar x'],
      ['da06-r027-negative-mean-sign', '+'],
      ['da06-r027-negative-sd-factor', '2'],
      ['da06-r038-square-mean-comparison', '2-2r\\geq0'],
      ['da06-r039-positive-sum', '正になる'],
    ])
    const readingIds = section.readingFlow.flatMap(block => block.type === 'paragraph' || block.type === 'formula'
      ? block.parts.flatMap(part => part.type === 'choice' ? [part.itemId] : [])
      : [])
    expect(readingIds).toEqual(section.items.map(item => item.id))
    expect(readingIds.slice(0, 14)).toEqual([
      'da06-r039-a-x-mean', 'da06-redesign-a-y-mean', 'da06-r039-a-product-factor', 'da06-01', 'da06-r039-zero-axes',
      'da06-r025-pair-count', 'da06-02', 'da06-r027-positive-mean', 'da06-r039-positive-factor', 'da06-03',
      'da06-r007-denominator', 'da06-r039-reciprocal', 'da06-04', 'da06-05',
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
    expect(blockIndex('da06-center-lines')).toBeLessThan(blockIndex('da06-a-x-deviation'))
    expect(blockIndex('da06-b-calculation')).toBeLessThan(blockIndex('complete-products'))
    expect(blockIndex('complete-products')).toBeLessThan(blockIndex('da06-pair-count'))
    expect(reading[blockIndex('da06-pair-count')]).toMatchObject({ denominatorChoiceId: 'da06-r025-pair-count' })
    expect(reading[blockIndex('da06-04-x-variance')]).toMatchObject({ exampleFrameId: 'da06-example-correlation' })
    const boundOrder = [
      'square-difference-mean', 'ask-da06-r038-square-mean-comparison', 'da06-r038-adding-to-both-sides',
      'da06-redesign-upper-divided', 'ask-da06-09', 'da06-09-upper', 'da06-09-lower', 'ask-da06-10',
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
    const numbered = reading.flatMap(block => block.type === 'formula' && block.equationNumber
      ? [[block.id, block.equationNumber]]
      : [])
    expect(numbered).toEqual([['da06-r039-sxy-definition', 3], ['r-definition', 4]])
    const steps = [
      ['da06-coordinate-means', 'da06-a-x-deviation', 'da06-a-y-deviation', 'da06-a-product-intro', 'da06-01-product'],
      ['complete-products', 'da06-pair-count', 'da06-02-average', 'da06-r039-sxy-definition'],
      ['da06-r039-correlation-solution', 'notation', 'r-definition', 'da06-04-variance-inputs',
        'da06-04-x-variance', 'da06-04-y-variance', 'da06-04-denominator', 'da06-r039-reciprocal', 'explain-da06-04'],
    ]
    for (const sequence of steps) {
      const positions = sequence.map(blockIndex)
      for (const [index, position] of positions.entries()) expect(position).toBeGreaterThan(positions[index - 1] ?? -1)
    }
    for (const formula of latex) expect(renderToString(formula, { throwOnError: true })).toContain('katex')
  })

  it('continues each calculation within its equation block and asks for the role of the mean', () => {
    const block = (id: string) => section.readingFlow.find(part => part.id === id)
    expect(block('r-definition')).toMatchObject({
      equationNumber: 4, exampleFrameId: 'da06-example-correlation',
      parts: [{ latex: 'r' }, { latex: '\\frac{s_{xy}}{s_xs_y}' }],
    })
    expect(block('da06-a-x-deviation')).toMatchObject({ parts: [
      { latex: 'd_{Ax}' }, { latex: 'x_A-' }, { itemId: 'da06-r039-a-x-mean' }, { latex: '1-2' }, { latex: '-1' },
    ] })
    expect(block('da06-a-y-deviation')).toMatchObject({ parts: [
      { latex: 'd_{Ay}' }, { latex: 'y_A-\\bar y' }, { latex: '1-' }, { itemId: 'da06-redesign-a-y-mean' }, { latex: '-1' },
    ] })
    expect(block('da06-r039-reciprocal')).toMatchObject({ parts: [
      { latex: 'r' }, { latex: '\\frac{\\frac{1}{3}}{\\frac{2}{3}}' },
      { latex: '\\frac{1}{3}\\div\\frac{2}{3}' }, { latex: '\\frac{1}{3}\\times' },
      { itemId: 'da06-r039-reciprocal' }, { latex: '\\frac{1\\times3}{3\\times2}' }, { latex: '\\frac{3}{6}' }, { itemId: 'da06-04' },
    ] })
    expect(block('da06-01-product')).toMatchObject({ parts: [
      { latex: 'p_A' }, { latex: 'd_{Ax}\\times' }, { itemId: 'da06-r039-a-product-factor' },
      { latex: '\\quad' }, { latex: '(-1)\\times(-1)' }, { itemId: 'da06-01' },
    ] })
    expect(block('da06-r027-negative-sign')).toMatchObject({ parts: expect.arrayContaining([
      { type: 'choice', itemId: 'da06-r027-negative-mean-sign' },
      { type: 'math', latex: '-2x+2\\bar x' }, { type: 'math', latex: '-2(x-\\bar x)' },
    ]) })
    expect(block('da06-08-deviation')).toBeUndefined()
    expect(section.items[0].prompt).toBe('Aの横の値から引く量を表す記号はどれですか？')
    expect(block('ask-da06-03')).toMatchObject({ parts: [
      { text: 'どの組にも共通する倍率を平均の外に出すと、共分散は' }, { itemId: 'da06-03' }, { text: '。' },
    ] })
    expect(block('da06-03-covariance')).toMatchObject({ parts: [
      { latex: "s_{x'y}" }, { latex: '100\\overline{(x-\\bar x)(y-\\bar y)}' }, { latex: '100s_{xy}' }, { latex: '\\frac{100}{3}' },
    ] })
  })

  it('renders and grades the inequality choices using the existing formula path', () => {
    const item = section.items.find(candidate => candidate.id === 'da06-r038-square-mean-comparison')!
    const operators = ['≥', '&gt;', '&lt;']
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
