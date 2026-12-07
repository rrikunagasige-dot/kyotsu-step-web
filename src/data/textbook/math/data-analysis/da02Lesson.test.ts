import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getTextbookChoices, isDataAnalysisGuidedItem } from '../../../../domain/textbook'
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
      .toEqual(['da02-r020-five-records', 'da02-r005-first-frequency', 'da02-r037-subtotal-meaning'])
    expect(readingIds.slice(0, 2)).toEqual(['da02-r020-five-records', 'da02-01'])
    expect(readingIds.slice(readingIds.indexOf('da02-07') - 2, readingIds.indexOf('da02-07') + 1))
      .toEqual(['da02-r005-first-frequency', 'da02-r037-subtotal-meaning', 'da02-07'])
    const example = section.readingFlow.filter(block => 'exampleFrameId' in block && block.exampleFrameId === 'da02-example-class-mean')
    expect(example.map(block => block.id)).toEqual([
      'da02-example-class-mean-heading', 'da02-example-class-mean-prompt', 'class-values-complete',
      'da02-07-first-frequency-intro', 'da02-07-first-frequency', 'explain-da02-07',
      'da02-07-third-class-product', 'ask-da02-r037-subtotal-meaning', 'explain-da02-r037-subtotal-meaning',
      'da02-07-class-totals', 'da02-07-subtotals', 'da02-07-combined-total',
      'da02-07-average-intro', 'ask-da02-07', 'da02-07-estimate',
      'da02-07-mean', 'da02-07-result',
    ])
    expect(section.readingFlow[section.readingFlow.indexOf(example.at(-1)!) + 1]?.id).toBe('ask-da02-08')
    expect(example[2]).toMatchObject({ figureId: 'class-values-filled' })
    expect(section.items.find(item => item.id === 'da02-r037-subtotal-meaning')).toMatchObject({
      answer: 'その階級の5人分の通学時間の合計の見積もり',
      choices: [
        'その階級の5人分の通学時間の合計の見積もり',
        'その階級の1人分の通学時間の見積もり',
        'その階級の5人分の実際の通学時間の合計',
      ],
    })
    expect(example.find(block => block.id === 'da02-07-third-class-product')).toMatchObject({
      parts: [{ latex: '22.5\\times5' }],
    })
    expect(example.find(block => block.id === 'da02-07-combined-total')).toMatchObject({
      parts: [{ latex: '\\begin{aligned}T&=25+52.5\\\\&\\quad+112.5+55\\\\&=245\\end{aligned}' }],
    })
    expect(example.find(block => block.id === 'da02-07-mean')).toMatchObject({
      parts: [{ latex: '\\begin{aligned}M&=\\frac{T}{12}\\\\&=\\frac{245}{12}\\\\&=20.4166\\ldots\\\\&\\approx20.42\\end{aligned}' }],
    })
    for (const item of section.items) {
      expect(Object.keys(item.wrongChoiceHints ?? {}).sort()).toEqual(getTextbookChoices(unit, item).filter(choice => choice !== item.answer).sort())
      expect(item.hints).toHaveLength(1)
    }
  })

  it('counts each of the five records before opening the mean calculation', () => {
    const records = [1, 2, 2, 3, 17]
    const sum = records.reduce((total, value) => total + value, 0)
    const [totalChoice, meanChoice] = section.items
    expect(unit.revision).toBe(4)
    expect(totalChoice.choices).toEqual([records.join('+'), [...new Set(records)].join('+')])
    expect(totalChoice.answer).toBe(records.join('+'))
    expect(sum).toBe(25)
    expect(meanChoice.answer).toBe(String(sum / records.length))
    const frame = section.readingFlow.filter(block => 'exampleFrameId' in block && block.exampleFrameId === 'da02-example-five-records')
    expect(frame.map(block => block.id)).toEqual([
      'mean-and-median', 'intro', 'ask-da02-five-records', 'explain-da02-five-records',
      'mean-sum', 'mean-share', 'ask-da02-01', 'explain-da02-01',
    ])
    expect(frame[4]).toMatchObject({ parts: [{ latex: '\\begin{aligned}S&=1+2+2+3+17\\\\&=25\\end{aligned}' }] })
    expect(section.readingFlow[section.readingFlow.indexOf(frame[7]) + 1]).toMatchObject({ figureId: 'median-before' })
  })

  it('rereads the DA01 observations and checks the grouped estimate', () => {
    const values = [20, 15, 28, 12, 22, 16, 24, 14, 20, 25, 21, 19]
    const raw = values.join('、')
    const paragraphs = (candidate: typeof unit) => candidate.sections[0].readingFlow.flatMap(block => block.type === 'paragraph'
      ? block.parts.flatMap(part => part.type === 'text' ? [part.text] : [])
      : []).join('\n')
    expect(paragraphs(mathDataAnalysisDa01Unit)).toContain(raw)
    expect(paragraphs(unit)).toContain(raw)
    const classes = [10, 15, 20, 25].map(start => ({ center: start + 2.5, frequency: values.filter(value => start <= value && value < start + 5).length }))
    expect(classes.map(cell => cell.frequency)).toEqual([2, 3, 5, 2])
    expect(values.reduce((sum, value) => sum + value, 0)).toBe(236)
    expect(classes.reduce((sum, { center, frequency }) => sum + center * frequency, 0)).toBe(245)
    for (const { center } of classes) {
      expect(figure('class-values-empty')).not.toContain('>' + center + '</text>')
      expect(figure('class-values-filled')).toContain('>' + center + '</text>')
    }
    expect(figure('mean-comparison')).toContain('約19.67')
    expect(figure('mean-comparison')).toContain('約20.42')
    expect(section.figures).toHaveLength(6)
    for (const { id, alt } of section.figures) {
      expect(figure(id)).toContain('viewBox=')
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
