import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { getTextbookChoices } from '../../../../domain/textbook'
import { textbookRepository } from '../../../../repositories/textbookRepository'
import { mathDataAnalysisDa08Unit as unit } from './da08Lesson'

const section = unit.sections[0]
const svg = (name: string) => readFileSync(`public/assets/math/textbook/data-analysis/da08/${name}.svg`, 'utf8')

describe('DA08 the idea of hypothesis testing', () => {
  it('uses the approved answers, choices and error-specific hints', () => {
    expect(unit.revision).toBe(4)
    expect(section.items.map(item => item.answer)).toEqual([
      '各回の表の確率は1/2で、互いに独立', '結果を知る前', '4', '1/16', 'この基準では棄却せず、判断を保留する',
      '1/32なので棄却する', '\\dfrac{4}{4}-\\dfrac{0}{4}', '100パーセントポイント', '1通り', '70', '帰無仮説を棄却する',
    ])
    expect(section.items.map(item => getTextbookChoices(unit, item).length)).toEqual([2, 2, 3, 3, 3, 4, 3, 4, 4, 3, 3])
    const readingChoices = section.readingFlow.flatMap(block => block.type === 'paragraph' || block.type === 'formula'
      ? block.parts.flatMap(part => part.type === 'choice' ? [part.itemId] : [])
      : [])
    expect(readingChoices).toEqual(section.items.map(item => item.id))
    for (const item of section.items) {
      expect(Object.keys(item.wrongChoiceHints ?? {}).sort())
        .toEqual(getTextbookChoices(unit, item).filter(choice => choice !== item.answer).sort())
      expect(item.hints).toHaveLength(1)
    }
  })

  it('shows the rules before outcomes and keeps the answers out of the early graphics', () => {
    const index = (id: string) => section.readingFlow.findIndex(block => block.id === id)
    const coinSequence = [
      'explain-da08-02', 'da08-example-four-tosses-heading', 'da08-example-four-tosses-prompt',
      'da08-03-model', 'da08-03-product', 'da08-03-exponent-prompt', 'da08-03-exponent-hole',
      'explain-da08-r008-coin-exponent', 'ask-da08-03', 'da08-03-four-probability',
      'four-tosses', 'ask-da08-04', 'separate-coin-plan', 'ask-da08-05',
    ]
    for (const [position, id] of coinSequence.entries()) {
      expect(index(id)).toBeGreaterThan(position ? index(coinSequence[position - 1]) : -1)
    }
    const formula = (id: string) => {
      const block = section.readingFlow[index(id)]
      expect(block.type).toBe('formula')
      return block.type === 'formula' ? block.parts : []
    }
    expect(formula('da08-03-product')[0]).toMatchObject({
      latex: expect.stringContaining('\\frac12\\cdot\\frac12\\cdot\\frac12\\cdot\\frac12\\\\&=\\left(\\frac12\\right)^k'),
    })
    expect(formula('da08-03-exponent-hole')).toEqual([
      { type: 'math', latex: 'k=' }, { type: 'choice', itemId: 'da08-r008-coin-exponent' },
    ])
    expect(formula('da08-03-four-probability')[0]).toMatchObject({
      latex: expect.stringContaining('\\frac1{16}\\\\&=0.0625\\\\&=6.25\\%'),
    })
    expect(index('ask-da08-03')).toBeLessThan(index('four-tosses'))
    expect(index('ask-da08-05')).toBeLessThan(index('coin-comparison'))
    const cardSequence = [
      'card-rule', 'card-counts', 'da08-06-difference-setup', 'da08-06-difference-choice',
      'da08-06-percentage-point', 'ask-da08-06', 'explain-da08-06', 'da08-06-rates',
      'da08-06-without-card-intro', 'da08-06-without-card-rate', 'da08-06-rate-difference',
      'da08-06-result', 'card-rates', 'fixed-outcomes',
    ]
    for (const [position, id] of cardSequence.entries()) {
      expect(index(id)).toBeGreaterThan(position ? index(cardSequence[position - 1]) : -1)
    }
    expect(section.readingFlow[index('card-counts')]).not.toHaveProperty('hideAfterItemId')
    expect(formula('da08-06-difference-choice')).toEqual([
      { type: 'math', latex: 'D' }, { type: 'choice', itemId: 'da08-r043-card-rate-difference-expression' },
    ])
    expect(section.items.find(item => item.id === 'da08-r043-card-rate-difference-expression')).toMatchObject({
      answerType: 'formula',
      choices: ['\\dfrac{4}{4}-\\dfrac{0}{4}', '\\dfrac{4}{8}-\\dfrac{0}{8}', '\\dfrac{0}{4}-\\dfrac{4}{4}'],
    })
    expect(formula('da08-06-rates')).toMatchObject([{ latex: '\\frac{4}{4}' }, { latex: '1' }, { latex: '100\\%' }])
    expect(formula('da08-06-without-card-rate')).toMatchObject([{ latex: '\\frac{0}{4}' }, { latex: '0' }, { latex: '0\\%' }])
    expect(formula('da08-06-rate-difference')).toMatchObject([{ latex: 'D' }, { latex: '1-0' }, { latex: '1' }])
    const allocationSequence = [
      'da08-07-choose-four', 'da08-07-observed-difference', 'allocation-example', 'ask-da08-07',
      'da08-07-general-probability', 'ask-da08-r035-allocation-total', 'da08-07-allocation-total',
      'da08-07-probability', 'da08-07-rule', 'ask-da08-r035-test-decision', 'da08-07-threshold',
      'explain-da08-r035-test-decision', 'allocation-result',
    ]
    for (const [position, id] of allocationSequence.entries()) {
      expect(index(id)).toBeGreaterThan(position ? index(allocationSequence[position - 1]) : -1)
    }
    expect(formula('da08-07-allocation-total')).toEqual([
      { type: 'math', latex: 'N=' }, { type: 'choice', itemId: 'da08-r035-allocation-total' },
    ])
    expect(svg('card-counts')).not.toMatch(/100%|パーセントポイント/)
    expect(svg('allocation-example')).not.toMatch(/1\/70|棄却/)
  })

  it('enumerates the coin outcomes and the equal-sized group assignments independently', () => {
    for (const [count, probability] of [[4, 1 / 16], [5, 1 / 32]]) {
      const choices = Array.from({ length: 2 ** count }, (_, index) =>
        index.toString(2).padStart(count, '0').replaceAll('0', '表').replaceAll('1', '裏'))
      expect(choices.filter(choice => !choice.includes('裏')).length / choices.length).toBe(probability)
      if (count === 4) {
        const rendered = Array.from(svg('four-tosses').matchAll(/>([表裏](?: [表裏]){3})<\/text>/g),
          match => match[1].replaceAll(' ', ''))
        expect(rendered).toEqual(choices)
      }
    }
    const subsets = Array.from({ length: 2 ** 8 }, (_, index) => index)
      .filter(mask => mask.toString(2).replaceAll('0', '').length === 4)
    const observedOrLarger = subsets.filter(mask => (mask & 0b1111) === 0b1111)
    expect(subsets).toHaveLength(70)
    expect(observedOrLarger).toHaveLength(1)
    expect(1 / 16).toBeGreaterThan(0.05)
    expect(1 / 32).toBeLessThan(0.05)
    expect(observedOrLarger.length / subsets.length).toBeLessThan(0.05)
  })

  it('allows a direct review link and preserves the published and setup catalogs', async () => {
    expect(await textbookRepository.getById(unit.unitId)).toEqual(unit)
    expect(unit.status).toBe('review')
    expect((await textbookRepository.listPublished()).map(entry => entry.unitId)).not.toContain(unit.unitId)
    expect((await textbookRepository.listLearningSetup()).map(entry => entry.unitId)).not.toContain(unit.unitId)
  })
})
