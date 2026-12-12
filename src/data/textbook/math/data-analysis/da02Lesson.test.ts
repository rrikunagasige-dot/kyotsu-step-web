import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getTextbookChoices, isDataAnalysisGuidedItem } from '../../../../domain/textbook'
import { textbookChoiceAccessibleName, textbookDisplayLines } from '../../../../domain/textbookDisplayLines'
import { textbookRepository } from '../../../../repositories/textbookRepository'
import { mathDataAnalysisDa01Unit } from './da01Lesson'
import { mathDataAnalysisDa02Unit as unit } from './da02Lesson'

const section = unit.sections[0]
const original = section.items.filter(item => !isDataAnalysisGuidedItem(unit, item.id))
const figure = (name: string) => readFileSync(resolve(process.cwd(), 'public/assets/math/textbook/data-analysis/da02', name + '.svg'), 'utf8')

describe('DA02 representative values', () => {
  it('scaffolds nine original decisions and includes a first hint for each displayed distractor', () => {
    const answers = ['5', '左から3番目の2', '2と3の平均をとる', '4', '平均値は大きくなり、中央値は同じ', '22.5分', '(12.5×2＋17.5×3＋22.5×5＋27.5×2)÷12', '22.5分', '各人の記録を階級の真ん中に置き換えたため']
    expect(original.map(item => item.answer)).toEqual(answers)
    expect(original.map(item => getTextbookChoices(unit, item).length)).toEqual([2, 2, 3, 3, 4, 4, 4, 4, 4])
    const readingIds = section.readingFlow.flatMap(block => block.type === 'paragraph' || block.type === 'formula'
      ? block.parts.flatMap(part => part.type === 'choice' ? [part.itemId] : [])
      : [])
    expect(readingIds).toEqual(section.items.map(item => item.id))
    expect(section.items.filter(item => isDataAnalysisGuidedItem(unit, item.id)).map(item => item.id))
      .toEqual([
        'da02-r020-five-records', 'da02-r041-equal-share-total', 'da02-r041-undo-five',
        'da02-r062-even-middle-pair', 'da02-r041-sum-change', 'da02-r062-mean-increase',
        'da02-r044-new-mean', 'da02-r045-middle-values', 'da02-r041-midpoint-expression',
        'da02-r005-first-frequency', 'da02-r062-first-subtotal', 'da02-r062-first-meaning',
        'da02-r037-subtotal-meaning', 'da02-r062-record-count',
      ])
    expect(readingIds.slice(0, 4)).toEqual([
      'da02-r020-five-records', 'da02-r041-equal-share-total', 'da02-r041-undo-five', 'da02-01',
    ])
    expect(readingIds.slice(readingIds.indexOf('da02-07') - 4, readingIds.indexOf('da02-07') + 1))
      .toEqual(['da02-r005-first-frequency', 'da02-r062-first-subtotal', 'da02-r062-first-meaning', 'da02-r037-subtotal-meaning', 'da02-07'])
    const example = section.readingFlow.filter(block => 'exampleFrameId' in block && block.exampleFrameId === 'da02-example-class-mean')
    expect(example.map(block => block.id)).toEqual([
      'da02-example-class-mean-heading', 'da02-example-class-mean-prompt', 'class-values-complete',
      'da02-07-solution', 'da02-07-define-subtotals', 'da02-07-first-frequency-intro', 'da02-07-first-frequency',
      'da02-07-first-product', 'da02-07-first-meaning', 'ask-da02-r037-subtotal-meaning', 'da02-07-remaining-products',
      'da02-07-subtotals', 'da02-07-combined-total', 'da02-07-estimate',
      'da02-07-mean', 'da02-07-result',
    ])
    expect(section.readingFlow[section.readingFlow.indexOf(example.at(-1)!) + 1]?.id).toBe('ask-da02-08')
    expect(example[2]).toMatchObject({ figureId: 'class-mean-subtotals' })
    expect(section.items.find(item => item.id === 'da02-r037-subtotal-meaning')).toMatchObject({
      answer: 'その階級の5人分の通学時間の合計の見積もり',
      choices: [
        'その階級の5人分の通学時間の合計の見積もり',
        'その階級の1人分の通学時間の見積もり',
        'その階級の5人分の実際の通学時間の合計',
      ],
    })
    const estimate = section.items.find(item => item.id === 'da02-07')!
    expect(estimate.choices?.map(choice => textbookDisplayLines(estimate.id, choice)[0]))
      .toEqual(['\\dfrac{T}{12}', '\\dfrac{12.5+17.5+22.5+27.5}{4}', '\\dfrac{T}{4}', '\\dfrac{T}{5}'])
    expect(example.find(block => block.id === 'da02-07-combined-total')).toMatchObject({
      parts: [{ latex: '\\begin{aligned}T&=T_1+T_2+T_3+T_4\\\\&=25+52.5\\\\&\\quad+112.5+55\\\\&=245\\end{aligned}' }],
    })
    expect(estimate.choices?.map(choice => textbookChoiceAccessibleName(estimate.id, choice)))
      .toEqual(['Tを12で割る', '12.5、17.5、22.5、27.5を足して4で割る', 'Tを4で割る', 'Tを5で割る'])
    expect(example.find(block => block.id === 'da02-07-mean')).toMatchObject({
      axisRows: [
        { left: [0], relation: '=', right: [1] },
        { left: [], relation: '=', right: [2], continuation: true },
        { left: [], relation: '\\approx', right: [3], continuation: true },
      ],
      parts: [{ latex: 'M' }, { itemId: 'da02-07' }, { latex: '\\frac{245}{12}' }, { latex: '20.42' }],
    })
    for (const item of section.items) {
      expect(Object.keys(item.wrongChoiceHints ?? {}).sort()).toEqual(getTextbookChoices(unit, item).filter(choice => choice !== item.answer).sort())
      expect(item.hints).toHaveLength(1)
    }
  })

  it('counts each of the five records before opening the mean calculation', () => {
    const records = [1, 2, 2, 3, 17]
    const sum = records.reduce((total, value) => total + value, 0)
    const [totalChoice, shareTotal, inverseOperation, meanChoice] = section.items
    expect(unit.revision).toBe(8)
    expect(totalChoice.choices).toEqual([records.join('+'), [...new Set(records)].join('+')])
    expect(totalChoice.answer).toBe(records.join('+'))
    expect(sum).toBe(25)
    expect(shareTotal.answer).toBe('5\\bar x')
    expect(inverseOperation.answer).toBe('両辺を5で割る')
    expect(meanChoice.answer).toBe(String(sum / records.length))
    const frame = section.readingFlow.filter(block => 'exampleFrameId' in block && block.exampleFrameId === 'da02-example-five-records')
    expect(frame[0]).toMatchObject({ exampleLabel: '導入例', text: '五人の記録を等しく分ける' })
    expect(frame.some(block => block.type === 'marker' && block.kind === 'solution')).toBe(true)
    expect(frame.filter(block => block.type === 'formula').flatMap(block => block.parts)
      .some(part => part.type === 'math' && part.latex.includes(totalChoice.answer))).toBe(false)
    expect(section.readingFlow[section.readingFlow.indexOf(frame.at(-1)!) + 1]).toMatchObject({ figureId: 'median-before' })
  })

  it('places the grounds for later decisions before the original question and the conclusion after it', () => {
    const flow = section.readingFlow
    for (const sequence of [
      ['da02-mean-share-total', 'ask-da02-r041-undo-five', 'ask-da02-01'],
      ['even-median-positions', 'da02-even-median-center', 'da02-even-median-distance', 'ask-da02-03', 'even-median-calculation'],
      ['extreme-comparison', 'da02-05-change', 'da02-05-new-sum', 'da02-05-mean-increase', 'da02-05-means', 'da02-05-middle-values', 'ask-da02-05', 'da02-05-answer'],
      ['class-values-pending', 'explain-da02-06', 'da02-06-add-both-sides', 'da02-06-midpoint-transform', 'da02-06-midpoint-combine', 'da02-06-midpoint', 'ask-da02-06', 'class-values-complete'],
      ['original-records', 'da02-09-record-totals', 'da02-09-record-sum', 'da02-09-record-count', 'da02-09-mean-symbols', 'da02-09-actual-mean', 'da02-09-estimated-mean', 'ask-da02-09', 'mean-comparison'],
    ]) {
      const indexes = sequence.map(id => flow.findIndex(block => block.id === id))
      for (const [index, position] of indexes.entries()) expect(position).toBeGreaterThan(indexes[index - 1] ?? -1)
    }
    const change = section.items.find(item => item.id === 'da02-r041-sum-change')
    const midpoint = section.items.find(item => item.id === 'da02-r041-midpoint-expression')
    expect(section.items.find(item => item.id === 'da02-r044-new-mean')).toMatchObject({
      answer: "\\frac{S'}{5}", choices: ['\\frac{\\Delta S}{5}', "\\frac{S'}{5}", '\\frac{37}{5}'],
    })
    expect(section.figures.find(figure => figure.id === 'class-values-empty')?.answerLayers?.images)
      .toMatchObject([
        { id: 'class-values-reveal', afterItemIds: ['da02-06'] },
        { id: 'class-values-other-reveal', afterItemIds: ['da02-06'] },
      ])
    expect(change?.answer).toBe('37-17')
    expect(midpoint?.answer).toBe('\\frac{20+25}{2}')
    expect((25 + (37 - 17)) / 5).toBe(9)
    expect((20 + 25) / 2).toBe(22.5)
  })

  it('rereads the DA01 observations and checks the grouped estimate', () => {
    const values = [20, 15, 28, 12, 22, 16, 24, 14, 20, 25, 21, 19]
    const raw = values.join('、')
    const paragraphs = (candidate: typeof unit) => candidate.sections[0].readingFlow.flatMap(block => block.type === 'paragraph'
      ? block.parts.flatMap(part => part.type === 'text' ? [part.text] : [])
      : []).join('\n')
    expect(mathDataAnalysisDa01Unit.sections[0].figures.find(figure => figure.id === 'class-a-observations')?.alt).toContain(raw)
    expect(paragraphs(unit)).toContain(raw)
    const classes = [10, 15, 20, 25].map(start => ({ center: start + 2.5, frequency: values.filter(value => start <= value && value < start + 5).length }))
    expect(classes.map(cell => cell.frequency)).toEqual([2, 3, 5, 2])
    expect(values.reduce((sum, value) => sum + value, 0)).toBe(236)
    expect(classes.reduce((sum, { center, frequency }) => sum + center * frequency, 0)).toBe(245)
    for (const { center } of classes) {
      expect(figure('class-values-empty')).not.toContain('>' + center + '</text>')
      expect(figure('class-values-filled')).toContain('>' + center + '</text>')
    }
    expect(figure('class-mean-subtotals')).not.toMatch(/>12\.5×2=25|>17\.5×3=52\.5/)
    expect(figure('class-mean-first-subtotal-layer')).toContain('12.5×2=25')
    expect(figure('class-mean-other-subtotals-layer')).toContain('17.5×3=52.5')
    const paired = section.figures.find(figure => figure.id === 'extreme-comparison')!
    expect(paired.answerLayers?.images.map(layer => layer.afterItemIds)).toEqual([
      ['da02-r041-sum-change', 'da02-r062-mean-increase', 'da02-r045-middle-values'],
      ['da02-r041-sum-change', 'da02-r062-mean-increase', 'da02-r045-middle-values', 'da02-05'],
    ])
    const subtotalTable = section.figures.find(figure => figure.id === 'class-mean-subtotals')!
    expect(subtotalTable.answerLayers?.images.map(layer => layer.afterItemIds)).toEqual([
      ['da02-r062-first-subtotal'],
      ['da02-r062-first-subtotal', 'da02-r062-first-meaning', 'da02-r037-subtotal-meaning'],
      ['da02-r062-first-subtotal', 'da02-r062-first-meaning', 'da02-r037-subtotal-meaning', 'da02-07', 'da02-08'],
    ])
    expect(figure('extreme-paired-records')).not.toMatch(/平均値|中央値/)
    expect(figure('mean-comparison')).toContain('約19.67')
    expect(figure('mean-comparison')).toContain('約20.42')
    expect(section.figures).toHaveLength(7)
    for (const { src, alt } of section.figures) {
      expect(readFileSync(resolve(process.cwd(), 'public', '.' + src), 'utf8')).toContain('viewBox=')
      expect(alt).toBeTruthy()
    }
  })

  it('is reachable by its review ID and hidden from both usual catalogs', async () => {
    expect(await textbookRepository.getById(unit.unitId)).toEqual(unit)
    expect(unit.status).toBe('review')
    expect((await textbookRepository.listPublished()).map(entry => entry.unitId)).not.toContain(unit.unitId)
    expect((await textbookRepository.listLearningSetup()).map(entry => entry.unitId)).not.toContain(unit.unitId)
  })
})
