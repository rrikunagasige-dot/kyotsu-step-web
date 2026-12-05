import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { TextbookUnitSchema } from '../../../../domain/textbookSchema'
import { textbookRepository } from '../../../../repositories/textbookRepository'
import { mathDataAnalysisDa01Unit as unit } from './da01Lesson'

describe('DA01 data analysis pilot', () => {
  const section = unit.sections[0]
  const svg = (name: string) => readFileSync(resolve(process.cwd(), 'public/assets/math/textbook/data-analysis/da01', name + '.svg'), 'utf8')

  it('preserves the seven original choice sets and sequences the guided steps', () => {
    const approvedChoices = [
      ['10分以上15分未満', '15分以上20分未満', '両方の区間', 'どちらの区間にも入らない'],
      ['4', '5', '6', '3'],
      ['20分から25分までを覆い、高さは5人', '20分から25分までを覆い、高さは3人', '15分から20分までを覆い、高さは5人', '22分から23分までを覆い、高さは5人'],
      ['20分以上25分未満の階級が最も多い', '20分ちょうどの人が5人いる', '20分以上25分未満の人が全員の半分以上いる', '25分ちょうどの人はいない'],
      ['3割', '4割', '7割', '8割'],
      ['(3+5)/10', '(3+5)/12', '5/12', '12/(3+5)'],
      ['3+5', '2+3', '2+3+5', '2+3+5+2'],
    ]
    const originalItems = section.items.filter(item => /^da01-0[1-7]$/.test(item.id))
    expect(originalItems.map(item => item.choices)).toEqual(approvedChoices)
    expect(originalItems.map((item, index) => approvedChoices[index].indexOf(item.answer))).toEqual([1, 1, 0, 0, 2, 1, 2])
    expect(unit.revision).toBe(3)
    const intermediateItems = section.items.filter(item => /^da01-r(?:004|016)-/.test(item.id))
    expect(intermediateItems.map(({ id, answerType, answer, choices }) => [id, answerType, answer, choices])).toEqual([
      ['da01-r004-b-first', 'number', '3', ['2', '3', '4', '1']],
      ['da01-r004-b-second', 'number', '4', ['2', '3', '4', '1']],
      ['da01-r004-b-sum', 'number', '7', ['3', '4', '7', '8']],
      ['da01-r004-b-total', 'number', '10', ['7', '10', '12', '4']],
      ['da01-r004-a-first', 'number', '3', ['2', '3', '5', '12']],
      ['da01-r004-a-second', 'number', '5', ['2', '3', '5', '12']],
      ['da01-r004-a-sum', 'number', '8', ['3', '5', '8', '10']],
      ['da01-r016-cumulative-total', 'number', '12', ['10', '12', '5', '7']],
      ['da01-r016-cumulative-meaning', 'text', 'クラスA全体のうち25分未満の人', [
        'クラスA全体のうち25分未満の人', 'クラスA全体のうち20分以上25分未満の人',
        'クラスA全体のうち25分以上の人', 'クラスB全体のうち15分以上25分未満の人',
      ]],
    ])
    const readingIds = section.readingFlow.flatMap(block => block.type === 'paragraph' || block.type === 'formula'
      ? block.parts.flatMap(part => part.type === 'choice' ? [part.itemId] : [])
      : [])
    expect(readingIds).toEqual([
      'da01-01', 'da01-02', 'da01-03', 'da01-04',
      'da01-r004-b-first', 'da01-r004-b-second', 'da01-r004-b-sum', 'da01-r004-b-total', 'da01-05',
      'da01-r004-a-first', 'da01-r004-a-second', 'da01-r004-a-sum', 'da01-06', 'da01-07', 'da01-r016-cumulative-total', 'da01-r016-cumulative-meaning',
    ])
    expect(section.items.map(item => item.id)).toEqual(readingIds)
    for (const item of section.items) {
      expect(Object.keys(item.wrongChoiceHints ?? {}).sort()).toEqual(item.choices?.filter(choice => choice !== item.answer).sort())
      expect(item.hints).toHaveLength(1)
    }
  })

  it('places each source inside its example before asking, and reveals numbered equations in stages', () => {
    const flow = section.readingFlow
    const block = (id: string) => flow.find(candidate => candidate.id === id)
    const index = (id: string) => flow.findIndex(candidate => candidate.id === id)

    for (const [header, description, source, frameId] of [
      ['compare-groups', 'after-da01-04-2', 'second-histogram', 'da01-example-b'],
      ['da01-a-example-heading', 'da01-a-example-problem', 'frequency-table-compare', 'da01-example-a'],
    ]) {
      expect(flow.slice(index(header), index(header) + 3).map(({ id }) => id)).toEqual([header, description, source])
      for (const id of [header, description, source]) {
        expect(block(id)).toMatchObject({ exampleFrameId: frameId })
      }
    }
    expect(block('second-histogram')).not.toHaveProperty('hideAfterItemId')
    expect(index('frequency-table-compare')).toBeLessThan(index('da01-a-first'))
    expect(index('highlighted-histogram')).toBeGreaterThan(index('ask-da01-05'))

    expect(block('da01-b-rate-fraction')).toMatchObject({
      exampleFrameId: 'da01-example-b',
      hideAfterItemId: 'da01-r004-b-total',
      denominatorChoiceId: 'da01-r004-b-total',
      parts: [
        { type: 'math', latex: '7' },
        { type: 'choice', itemId: 'da01-r004-b-total' },
      ],
    })
    expect(block('da01-b-rate-decimal')).toMatchObject({ exampleFrameId: 'da01-example-b', hideAfterItemId: 'da01-05' })
    expect(index('da01-b-rate-decimal')).toBeLessThan(index('ask-da01-05'))
    expect(block('da01-b-rate-percent')).toMatchObject({ equationNumber: 1 })
    expect(index('da01-b-rate-percent')).toBeGreaterThan(index('ask-da01-05'))
    expect(block('da01-06-first-rate')).toMatchObject({ equationNumber: 2 })
    expect(index('da01-06-first-rate')).toBeGreaterThan(index('ask-da01-06'))
    expect(index('da01-a-compare-check')).toBeLessThan(index('da01-06-result'))
    expect(block('da01-05-count')).toMatchObject({ exampleFrameId: 'da01-example-b', parts: [{ latex: 'n_B=3+4=' }, { itemId: 'da01-r004-b-sum' }] })
    expect(block('da01-06-count')).toMatchObject({ exampleFrameId: 'da01-example-a', parts: [{ latex: 'n_A=3+5=' }, { itemId: 'da01-r004-a-sum' }] })
    expect(block('da01-07-rate-fraction')).toMatchObject({ denominatorChoiceId: 'da01-r016-cumulative-total' })
    expect(index('da01-07-count')).toBeLessThan(index('da01-07-rate-fraction'))
    expect(index('da01-07-rate-fraction')).toBeLessThan(index('da01-07-meaning'))
    expect(index('da01-07-meaning')).toBeLessThan(index('complete-cumulative-table'))
  })

  it('rejects a missing wrong-choice hint or a visibility rule on the question itself', () => {
    const badHint = structuredClone(unit)
    delete badHint.sections[0].items[0].wrongChoiceHints?.['両方の区間']
    expect(TextbookUnitSchema.safeParse(badHint).success).toBe(false)

    const badVisibility = structuredClone(unit)
    const question = badVisibility.sections[0].readingFlow.find(block => block.id === 'ask-da01-01')
    if (question?.type !== 'paragraph') throw new Error('DA01-01 is missing')
    question.hideAfterItemId = 'da01-01'
    expect(TextbookUnitSchema.safeParse(badVisibility).success).toBe(false)
  })

  it('uses adjacent, equal-width bars and cumulative values consistent with the class totals', () => {
    expect(section.figures).toHaveLength(7)
    for (const { src, alt } of section.figures) {
      expect(readFileSync(resolve(process.cwd(), 'public', '.' + src), 'utf8')).toContain('viewBox=')
      expect(alt).toBeTruthy()
    }
    for (const [name, counts] of [
      ['histogram-a-start', [2]],
      ['histogram-a-complete', [2, 3, 5, 2]],
      ['histogram-b', [2, 3, 4, 1]],
      ['histogram-b-highlighted', [2, 3, 4, 1]],
    ] as const) {
      const bars = [...svg(name).matchAll(/<rect x="(\d+)" y="(\d+)" width="79" height="(\d+)"/g)]
      expect(bars.map(bar => Number(bar[1]))).toEqual(counts.map((_, index) => 51 + index * 79))
      expect(bars.map(bar => Number(bar[2]) + Number(bar[3]))).toEqual(counts.map(() => 198))
      expect(bars.map(bar => Number(bar[3]) / 29)).toEqual(counts)
    }
    expect([...svg('table-a-cumulative').matchAll(/x="178"[^>]+>(\d+)<\/text>/g)].map(cell => Number(cell[1]))).toEqual([2, 5, 10, 12])
    expect([...svg('table-a-cumulative').matchAll(/x="250"[^>]+>([0-9/]+)<\/text>/g)].map(cell => cell[1])).toEqual(['2/12', '5/12', '10/12', '1'])
  })

  it('resolves the review unit directly and omits it from both normal lists', async () => {
    expect(await textbookRepository.getById(unit.unitId)).toEqual(unit)
    expect(unit.status).toBe('review')
    expect((await textbookRepository.listPublished()).map(entry => entry.unitId)).not.toContain(unit.unitId)
    expect((await textbookRepository.listLearningSetup()).map(entry => entry.unitId)).not.toContain(unit.unitId)
  })
})
