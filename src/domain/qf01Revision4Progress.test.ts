import { describe, expect, it } from 'vitest'
import { mathQuadraticQF01Revision3Unit as original, qf01ReadingPresentation } from '../data/textbook/math/quadratic/qf01Lesson'
import { mathQuadraticQF01Revision4Unit as unit } from '../data/textbook/math/quadratic/qf01Revision4'
import { qf01Replacements } from '../data/textbook/math/quadratic/qf01Revision4Design'
import { answerTextbookItem, effectiveTextbookProgress, qf01ArchivedProgress, resetTextbookUnitProgress, textbookUnitProgress, type TextbookUnitProgress } from './textbook'

const items = unit.sections.flatMap(section => section.items)

describe('QF01 revision 4', () => {
  it('retains the approved 20 decisions and adds 18 decisions in the approved stage order', () => {
    const stages = Array.from({ length: 9 }, (_, index) => qf01ReadingPresentation.interactions.filter(q => q.stageId === 'qf01-stage-' + (index + 1)))
    const order = stages.map(group => group.flatMap(q => qf01Replacements[q.id]?.map(step => step.item.id) ?? [q.id]))
    expect(order.map(group => group.length)).toEqual([2, 3, 5, 3, 3, 7, 7, 4, 4])
    expect(order.flat()).toEqual(unit.requiredInteractionRefs)
    expect(items.filter(item => original.requiredInteractionRefs!.includes(item.id))).toHaveLength(20)
  })

  it('archives the complete original and gates carried decisions behind new prerequisites', () => {
    let previous: TextbookUnitProgress | undefined
    original.sections.flatMap(section => section.items).forEach((item, index) => {
      previous = answerTextbookItem(previous, original, item, item.answer, index + 10)
    })
    const serialized = JSON.stringify(previous)
    const migrated = effectiveTextbookProgress(unit, previous)!
    expect(Object.keys(migrated.answers)).toHaveLength(20)
    expect(migrated.qf01PreviousProgress).toBe(serialized)
    expect(migrated.completedAt).toBeUndefined()
    expect(textbookUnitProgress(unit, migrated)).toMatchObject({ completed: 2, total: 38 })
    expect(() => answerTextbookItem(migrated, unit, items[5], items[5].answer, 100)).toThrow()

    const correct = answerTextbookItem(migrated, unit, items[2], items[2].answer, 100)
    expect(textbookUnitProgress(unit, correct).completed).toBe(5)
    expect(qf01ArchivedProgress(correct)).toEqual(previous)
    const reset = resetTextbookUnitProgress(unit, correct, 101)!
    expect(textbookUnitProgress(unit, reset).completed).toBe(0)
    expect(qf01ArchivedProgress(reset)).toEqual(previous)
    expect(JSON.parse(reset.qf01Revision4ResetSnapshots![0]).answers).toEqual(correct.answers)
  })

  it('records a failed attempt without making later decisions available and completes after 38', () => {
    const item = items[0]
    const wrong = item.choices!.find(value => value !== item.answer)!
    let progress = answerTextbookItem(undefined, unit, item, wrong, 1)
    expect(textbookUnitProgress(unit, progress).completed).toBe(0)
    expect(() => answerTextbookItem(progress, unit, items[1], items[1].answer, 2)).toThrow()
    items.forEach((candidate, index) => { progress = answerTextbookItem(progress, unit, candidate, candidate.answer, index + 2) })
    expect(progress.answers[item.id]).toMatchObject({ isFirstCorrect: false, attemptCount: 2, resolved: true })
    expect(textbookUnitProgress(unit, progress)).toEqual({ completed: 38, total: 38, percent: 100 })
    expect(progress.completedAt).toBe(39)
  })

  it('can reopen and answer with an unfinished revision 3 record without changing the stored original', () => {
    const first = original.sections[0].items[0]
    const old = answerTextbookItem(undefined, original, first, first.answer, 10)
    const migrated = effectiveTextbookProgress(unit, old)!
    expect(effectiveTextbookProgress(unit, migrated)).toBe(migrated)
    expect(textbookUnitProgress(unit, migrated).completed).toBe(1)

    const next = answerTextbookItem(old, unit, items[1], items[1].answer, 20)
    expect(effectiveTextbookProgress(unit, next)).toBe(next)
    expect(textbookUnitProgress(unit, next).completed).toBe(2)
    expect(qf01ArchivedProgress(next)).toEqual(old)
  })

  it('can answer again immediately after resetting an unfinished revision 4 record', () => {
    const first = answerTextbookItem(undefined, unit, items[0], items[0].answer, 10)
    const reset = resetTextbookUnitProgress(unit, first, 20)!

    expect(effectiveTextbookProgress(unit, reset)).toBe(reset)
    const answered = answerTextbookItem(reset, unit, items[0], items[0].answer, 30)
    expect(textbookUnitProgress(unit, answered).completed).toBe(1)
    expect(JSON.parse(answered.qf01Revision4ResetSnapshots![0]).answers).toEqual(first.answers)
  })
})
