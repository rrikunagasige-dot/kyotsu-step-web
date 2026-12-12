import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { getTextbookChoices, isDataAnalysisGuidedItem } from '../../../../domain/textbook'
import { textbookChoiceAccessibleName } from '../../../../domain/textbookDisplayLines'
import { textbookRepository } from '../../../../repositories/textbookRepository'
import { mathDataAnalysisDa08Unit as unit } from './da08Lesson'

const section = unit.sections[0]
const svg = (name: string) => readFileSync('public/assets/math/textbook/data-analysis/da08/' + name + '.svg', 'utf8')

describe('DA08 the idea of hypothesis testing', () => {
  it('keeps seven original questions and places the twenty-four guides in reading order', () => {
    expect(unit.revision).toBe(7)
    const original = section.items.filter(item => !isDataAnalysisGuidedItem(unit, item.id))
    expect(original.map(item => item.id)).toEqual(['da08-01', 'da08-02', 'da08-03', 'da08-04', 'da08-05', 'da08-06', 'da08-07'])
    expect(original.map(item => item.answer)).toEqual([
      '各回の表の確率は1/2で、互いに独立', '結果を知る前', '1/16',
      'この基準では棄却せず、判断を保留する', '棄却します', '100パーセントポイント', '1通り',
    ])
    expect(section.items.length - original.length).toBe(24)
    const readingChoices = section.readingFlow.flatMap(block => block.type === 'paragraph' || block.type === 'formula'
      ? block.parts.flatMap(part => part.type === 'choice' ? [part.itemId] : [])
      : [])
    expect(readingChoices).toEqual(section.items.map(item => item.id))
    const redesignedCoin = [
      'da08-redesign-fair-head', 'da08-redesign-next-head', 'da08-redesign-decision-relation', 'da08-r060-four-tail',
      'da08-redesign-head-branch', 'da08-redesign-two-toss-product', 'da08-redesign-remaining-two',
      'da08-redesign-four-percent', 'da08-r060-four-threshold', 'da08-redesign-four-condition',
      'da08-redesign-five-tail', 'da08-redesign-five-exponent', 'da08-r060-five-threshold', 'da08-redesign-five-condition',
    ]
    expect(readingChoices.filter(id => redesignedCoin.includes(id))).toEqual(redesignedCoin)
    for (const item of section.items) {
      expect(Object.keys(item.wrongChoiceHints ?? {}).sort())
        .toEqual(getTextbookChoices(unit, item).filter(choice => choice !== item.answer).sort())
      expect(item.hints).toHaveLength(1)
    }
  })

  it('places the rule and the numbered derivations before the decisions they support', () => {
    const sequence = [
      'da08-example-four-tosses-heading', 'da08-redesign-four-solution', 'ask-da08-02', 'da08-r060-decision-rule',
      'da08-example-four-tosses-prompt', 'four-tosses', 'ask-da08-r060-four-tail', 'da08-redesign-first-branch',
      'da08-redesign-two-toss-operation', 'da08-redesign-four-factor', 'da08-03-exponent-hole', 'da08-03-four-probability',
      'da08-r060-four-percent', 'da08-04-threshold', 'da08-redesign-four-check', 'ask-da08-04',
      'separate-coin-plan', 'da08-redesign-five-tail-condition', 'da08-redesign-five-power', 'da08-05-probability',
      'da08-r060-five-percent', 'da08-05-threshold', 'da08-redesign-five-check', 'ask-da08-05', 'coin-comparison', 'da08-r060-three-of-four-expression',
      'card-rule', 'card-counts', 'da08-06-difference-choice', 'da08-06-rates', 'da08-06-without-card-rate',
      'da08-06-rate-difference', 'ask-da08-06', 'card-rates', 'da08-r060-allocation-orders', 'da08-07-choose-four',
      'allocation-example', 'da08-r060-allocation-difference', 'da08-r060-minimum-successes', 'ask-da08-07',
      'da08-07-probability', 'da08-07-threshold', 'ask-da08-r035-test-decision', 'allocation-result',
    ]
    const index = (id: string) => section.readingFlow.findIndex(block => block.id === id)
    for (const [position, id] of sequence.entries()) {
      expect(index(id)).toBeGreaterThan(position ? index(sequence[position - 1]) : -1)
    }
    const firstExample = section.readingFlow.slice(0, index('ask-da08-04') + 1)
    expect(firstExample[0]).toMatchObject({ exampleLabel: '例題7' })
    expect(firstExample.every(block => 'exampleFrameId' in block && block.exampleFrameId === 'da08-example-four-tosses')).toBe(true)
    const numbered = section.readingFlow.flatMap(block => block.type === 'formula' && block.equationNumber
      ? [[block.equationNumber, block.id]] : [])
    expect(numbered).toEqual([
      [1, 'da08-r060-decision-rule'], [2, 'da08-03-four-probability'],
      [3, 'da08-05-probability'], [4, 'da08-07-choose-four'],
      [5, 'da08-r060-allocation-difference'], [6, 'da08-07-probability'],
    ])
    const comparisons = [
      ['da08-04-threshold', '6.25\\%', 'da08-r060-four-threshold', '5\\%', 'より大きい'],
      ['da08-05-threshold', '3.125\\%', 'da08-r060-five-threshold', '5\\%', 'より小さい'],
      ['da08-07-threshold', '\\dfrac{1}{70}', 'da08-r060-card-threshold', '\\dfrac{1}{20}', 'より小さい'],
    ]
    for (const [formulaId, left, itemId, right, name] of comparisons) {
      expect(section.readingFlow[index(formulaId)]).toMatchObject({
        type: 'formula', parts: [{ type: 'math', latex: left + '\\;' }, { type: 'choice', itemId }, { type: 'math', latex: '\\;' + right }],
      })
      const item = section.items.find(item => item.id === itemId)!
      expect(textbookChoiceAccessibleName(itemId, item.answer)).toBe(name)
    }
    const beforeTotal = section.readingFlow.slice(0, index('da08-07-choose-four') + 1)
    expect(JSON.stringify(beforeTotal)).not.toMatch(/\b70\b/)
    expect(svg('card-counts')).not.toMatch(/100%|パーセントポイント/)
    expect(svg('allocation-example')).not.toMatch(/1\/70|棄却/)
    const layers = section.figures.find(figure => figure.id === 'four-tosses')?.answerLayers?.images
    expect(layers?.map(layer => layer.afterItemIds)).toEqual([
      ['da08-r060-four-tail'], ['da08-redesign-head-branch'], ['da08-redesign-two-toss-product'], ['da08-redesign-remaining-two'],
    ])
    for (const layer of layers ?? []) expect(readFileSync('public' + layer.src, 'utf8')).toContain('viewBox="0 0 408 485"')
    expect(section.readingFlow[index('da08-03-exponent-hole')]).toMatchObject({ exponentChoiceId: 'da08-r008-coin-exponent' })
    expect(section.readingFlow[index('da08-redesign-five-power')]).toMatchObject({ exponentChoiceId: 'da08-redesign-five-exponent' })
  })

  it('enumerates the coin outcomes and the equal-sized group assignments independently', () => {
    for (const [count, probability] of [[4, 1 / 16], [5, 1 / 32]]) {
      const choices = Array.from({ length: 2 ** count }, (_, index) =>
        index.toString(2).padStart(count, '0').replaceAll('0', '表').replaceAll('1', '裏'))
      expect(choices.filter(choice => !choice.includes('裏')).length / choices.length).toBe(probability)
      if (count === 4) {
        for (const name of ['four-tosses', 'four-tosses-unmarked']) {
          const rendered = Array.from(svg(name).matchAll(/>([表裏](?: [表裏]){3})<\/text>/g),
            match => match[1].replaceAll(' ', ''))
          expect(rendered).toEqual(choices)
        }
        expect(svg('four-tosses-unmarked')).not.toMatch(/#23688b|#4c819c|16通り|1通り/)
        expect(choices.filter(choice => choice.replaceAll('裏', '').length >= 3)).toHaveLength(5)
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
    expect(1 / 20).toBeLessThanOrEqual(0.05)
  })

  it('allows a direct review link and preserves the published and setup catalogs', async () => {
    expect(await textbookRepository.getById(unit.unitId)).toEqual(unit)
    expect(unit.status).toBe('review')
    expect((await textbookRepository.listPublished()).map(entry => entry.unitId)).not.toContain(unit.unitId)
    expect((await textbookRepository.listLearningSetup()).map(entry => entry.unitId)).not.toContain(unit.unitId)
  })
})
