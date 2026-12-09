import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { renderToString } from 'katex'
import { describe, expect, it } from 'vitest'
import { getTextbookChoices, isDataAnalysisGuidedItem } from '../../../../domain/textbook'
import { textbookRepository } from '../../../../repositories/textbookRepository'
import { mathDataAnalysisDa04Unit as unit } from './da04Lesson'

const section = unit.sections[0]
const figure = (name: string) => readFileSync(resolve(process.cwd(), 'public/assets/math/textbook/data-analysis/da04', name + '.svg'), 'utf8')
const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
const variance = (values: number[]) => average(values.map(value => (value - average(values)) ** 2))

describe('DA04 variance and standard deviation', () => {
  it('registers the eleven original decisions and the two guided choices', () => {
    expect(unit.revision).toBe(3)
    const original = section.items.filter(item => !isDataAnalysisGuidedItem(unit, item.id))
    expect(original.map(item => item.answer)).toEqual([
      '−2ページ', '0', '(4＋0＋4)÷3', '平方根をとる', '−2m²', '41/3−9＝14/3',
      '平均は1増え、分散は同じ', '−4、0、＋4', 'a倍', '2倍', '5/9倍',
    ])
    expect(original.map(item => getTextbookChoices(unit, item).length)).toEqual([2, 2, 3, 3, 4, 4, 4, 4, 4, 4, 4])
    const guided = section.items.filter(item => isDataAnalysisGuidedItem(unit, item.id))
    expect(guided).toMatchObject([
      { id: 'da04-r042-shifted-deviation', answer: "3-m'", choices: ["3-m'", '3-m', "m'-3"] },
      { id: 'da04-r006-shift-sign', choices: ['−', '＋'], answer: '−' },
    ])
    const readingIds = section.readingFlow.flatMap(block => block.type === 'paragraph' || block.type === 'formula'
      ? block.parts.flatMap(part => part.type === 'choice' ? [part.itemId] : [])
      : [])
    expect(readingIds).toEqual(section.items.map(item => item.id))
    for (const item of section.items) {
      expect(Object.keys(item.wrongChoiceHints ?? {}).sort()).toEqual(getTextbookChoices(unit, item).filter(choice => choice !== item.answer).sort())
      expect(item.hints).toHaveLength(1)
    }
  })

  it('opens the translated mean and variance only after the original comparison', () => {
    const index = (id: string) => section.readingFlow.findIndex(block => block.id === id)
    const sequence = [
      'translated-number-line', 'da04-07-mean-setup', 'da04-07-deviation-choice', 'da04-07-spread-preparation',
      'ask-da04-07', 'da04-07-mean', 'da04-07-deviations', 'da04-07-variance', 'scaled-number-line',
    ]
    const positions = sequence.map(index)
    expect(positions[0]).toBeGreaterThanOrEqual(0)
    expect(positions).toEqual([...new Set(positions)].sort((a, b) => a - b))
    expect(section.readingFlow[index('da04-07-deviation-choice')]).toMatchObject({
      parts: [{ latex: "d'" }, { type: 'choice', itemId: 'da04-r042-shifted-deviation' }],
    })
    expect(section.readingFlow[index('da04-07-mean')]).toMatchObject({
      parts: [
        { latex: "m'" }, { latex: '\\frac{(2+1)+(4+1)+(6+1)}{3}' },
        { latex: '\\frac{2+4+6}{3}+\\frac{3}{3}' }, { latex: '4+1' }, { latex: '5' },
      ],
    })
  })

  it('checks both variance formulas, all transformations and the temperature example', () => {
    const base = [2, 4, 6]
    expect(variance(base)).toBe(8 / 3)
    expect(variance([1, 2, 6])).toBe(14 / 3)
    for (const [a, b] of [[1, 1], [2, 1], [-2, 13], [0, 13]]) {
      const transformed = base.map(value => a * value + b)
      expect(average(transformed)).toBe(a * average(base) + b)
      for (const [index, value] of transformed.entries()) {
        expect(value - average(transformed)).toBeCloseTo(a * (base[index] - average(base)))
      }
      expect(variance(transformed)).toBeCloseTo(a ** 2 * variance(base))
      expect(Math.sqrt(variance(transformed))).toBeCloseTo(Math.abs(a) * Math.sqrt(variance(base)))
    }
    const fahrenheit = [50, 59, 68]
    const celsius = fahrenheit.map(value => (value - 32) * 5 / 9)
    expect(celsius).toEqual([10, 15, 20])
    expect(Math.sqrt(variance(celsius) / variance(fahrenheit))).toBeCloseTo(5 / 9)
    for (const values of [base, [1, 2, 6], fahrenheit, celsius]) {
      expect(variance(values)).toBeCloseTo(average(values.map(value => value ** 2)) - average(values) ** 2)
    }
  })

  it('renders formulas, checks the staged table values and preserves the review boundary', async () => {
    const latex = section.readingFlow.flatMap(block => block.type === 'formula' ? block.parts.flatMap(part => part.type === 'math' ? [part.latex] : []) : [])
    const formulaIds = section.readingFlow.filter(block => block.type === 'formula').map(block => block.id)
    expect(formulaIds).toEqual([
      'da04-01-mean', 'da04-01-deviation', 'da04-02-deviations', 'da04-02-example', 'da04-02-rule',
      'da04-03-squares', 'da04-03-variance', 'da04-04-square-root',
      'expand-deviation', 'ask-da04-05', 'variance-middle-substitution', 'variance-identity-line',
      'da04-06-mean', 'da04-06-mean-square', 'da04-06-alternative', 'da04-06-verify',
      'da04-07-deviation-choice', 'da04-07-mean', 'da04-07-deviations', 'da04-07-variance',
      'da04-08-mean', 'da04-08-deviations', 'da04-08-variance', 'da04-08-standard-deviation',
      'da04-09-numeric-deviation', 'da04-09-new-mean', 'da04-09-parentheses', 'da04-09-shift-sign',
      'da04-09-after-shift', 'da04-09-coefficient-model', 'transformed-deviation', 'transformed-spread', 'da04-09-standard-deviation',
      'da04-10-mean', 'da04-10-deviations', 'da04-11-conversion', 'da04-11-deviations',
    ])
    for (const formula of latex) expect(renderToString(formula, { throwOnError: true })).toContain('katex')
    expect(section.readingFlow.find(block => block.id === 'da04-09-shift-sign')).toMatchObject({
      parts: [{ type: 'math', latex: 'ax_i+b-am' }, { type: 'choice', itemId: 'da04-r006-shift-sign' }, { type: 'math', latex: 'b' }],
    })
    const frame = section.readingFlow.filter(block => 'exampleFrameId' in block && block.exampleFrameId === 'da04-example-affine-deviation')
    const start = frame.findIndex(block => block.id === 'da04-09-after-shift')
    expect(frame.slice(start).map(block => block.id)).toEqual([
      'da04-09-after-shift', 'da04-09-multiplier-intro', 'da04-09-coefficient-model', 'da04-09-coefficient-compare',
      'ask-da04-09', 'explain-da04-09', 'transformed-deviation', 'da04-09-zero-deviation', 'da04-09-variance-intro',
      'transformed-spread', 'da04-09-root-intro', 'da04-09-standard-deviation', 'da04-09-result',
    ])
    expect(frame[start + 2]).toMatchObject({ parts: [{ latex: '\\begin{aligned}c(x_i-m)&=cx_i-cm\\end{aligned}' }] })
    expect(section.readingFlow[section.readingFlow.indexOf(frame.at(-1)!) + 1]?.id).toBe('ask-da04-10')
    const proof = section.readingFlow.find(block => block.type === 'formula' && block.id === 'variance-identity-line')
    expect(proof).toMatchObject({ derivationId: 'da04-variance-expand' })
    const proofLatex = proof?.type === 'formula' && proof.parts[0].type === 'math' ? proof.parts[0].latex : ''
    expect(renderToString(proofLatex, { throwOnError: true }).match(/<mtr>/g)).toHaveLength(4)
    expect(figure('squared-deviations-table')).not.toContain('>8/3<')
    expect(figure('variance-table')).toContain('>8/3<')
    expect(figure('variance-identity-comparison').match(/>14\/3<\/text>/g)).toHaveLength(2)
    expect(section.figures).toHaveLength(8)
    for (const { id, alt } of section.figures) {
      expect(figure(id)).toContain('viewBox=')
      expect(alt).toBeTruthy()
    }
    expect(await textbookRepository.getById(unit.unitId)).toEqual(unit)
    expect(unit.status).toBe('review')
    expect((await textbookRepository.listPublished()).map(entry => entry.unitId)).not.toContain(unit.unitId)
    expect((await textbookRepository.listLearningSetup()).map(entry => entry.unitId)).not.toContain(unit.unitId)
  })
})
