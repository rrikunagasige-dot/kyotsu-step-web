import { describe, expect, it } from 'vitest'
import { mathQuadraticQF01Revision3Unit as revision3, qf01Revision2Unit as revision2 } from '../data/textbook/math/quadratic/qf01Lesson'
import { mathQuadraticQF01Revision4Unit as revision4 } from '../data/textbook/math/quadratic/qf01Revision4'
import { mathQuadraticQF01Revision5Unit as unit } from '../data/textbook/math/quadratic/qf01Revision5'
import {
  answerTextbookItem, effectiveTextbookProgress, qf01ArchivedProgress, qf01Revision4ArchivedProgress,
  resetTextbookUnitProgress, textbookSectionProgress, textbookUnitProgress, type TextbookUnitProgress,
} from './textbook'
import type { TextbookUnit } from './textbookSchema'

const items = unit.sections.flatMap(section => section.items)
const oldItems = revision4.sections.flatMap(section => section.items)
const firstNew = items.findIndex(item => !oldItems.some(previous => previous.id === item.id))
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T

function completed(previous: TextbookUnit): TextbookUnitProgress {
  let progress: TextbookUnitProgress | undefined
  const catalog = previous.sections.flatMap(section => section.items)
  previous.requiredInteractionRefs!.map(id => catalog.find(item => item.id === id)!).forEach((item, index) => {
    progress = answerTextbookItem(progress, previous, item, item.answer, index + 10)
  })
  return progress!
}

describe('P-005 QF01 revision 5 lossless progress boundary', () => {
  it('archives the exact completed revision 4 payload and carries only judgments before the first new prerequisite', () => {
    expect(unit.revision).toBe(5)
    expect(firstNew).toBeGreaterThan(0)
    const previous = { ...completed(revision4), extension: { preserve: ['unknown', 0, false] } }
    const original = JSON.stringify(previous)
    const migrated = effectiveTextbookProgress(unit, previous)!

    expect(migrated.qf01Revision4Snapshot).toBe(original)
    expect(JSON.stringify(previous)).toBe(original)
    expect(migrated.migratedFromRevision).toBe(4)
    expect(migrated.completedAt).toBeUndefined()
    expect(migrated.previousRevisionCompletedAt).toBe(previous.completedAt)
    expect(Object.keys(migrated.answers)).toEqual(items.slice(0, firstNew).map(item => item.id))
    for (const item of items.slice(0, firstNew)) expect(migrated.answers[item.id]).toEqual(previous.answers[item.id])
    expect(textbookUnitProgress(unit, migrated).completed).toBe(firstNew)
    expect(qf01Revision4ArchivedProgress(migrated)).toEqual(previous)
    expect(effectiveTextbookProgress(unit, migrated)).toBe(migrated)
  })

  it('keeps later old answers in the archive without unlocking them across a newly inserted judgment', () => {
    const previous = completed(revision4)
    const later = items.slice(firstNew + 1).find(item => previous.answers[item.id])!
    expect(later).toBeDefined()
    const migrated = effectiveTextbookProgress(unit, previous)!
    expect(migrated.answers[later.id]).toBeUndefined()
    expect(qf01Revision4ArchivedProgress(migrated)!.answers[later.id]).toEqual(previous.answers[later.id])
    expect(() => answerTextbookItem(migrated, unit, later, later.answer, 100)).toThrow()
  })

  it('preserves an identical unsuccessful attempt and never calls it a solved prerequisite', () => {
    const item = oldItems[0]
    expect(items[0]).toEqual(item)
    const previous = answerTextbookItem(undefined, revision4, item, item.choices!.find(value => value !== item.answer)!, 10)
    const migrated = effectiveTextbookProgress(unit, previous)!
    expect(migrated.answers[item.id]).toEqual(previous.answers[item.id])
    expect(textbookUnitProgress(unit, migrated).completed).toBe(0)
    expect(() => answerTextbookItem(migrated, unit, items[1], items[1].answer, 11)).toThrow()
    const corrected = answerTextbookItem(migrated, unit, items[0], items[0].answer, 11)
    expect(corrected.answers[item.id]).toMatchObject({ attemptCount: 2, isFirstCorrect: false, firstAnsweredAt: 10 })
    expect(corrected.qf01Revision4Snapshot).toBe(JSON.stringify(previous))
  })

  it.each([1, 2, 3])('retains the actual revision %s origin through the existing revision 4 migration', revision => {
    const previous = revision === 3 ? completed(revision3) : revision === 2 ? completed(revision2)
      : { unitId: unit.unitId, unitRevision: 1, startedAt: 1, updatedAt: 2, answers: {}, extension: { retain: 'revision 1' } } as TextbookUnitProgress
    const original = JSON.stringify(previous)
    const migrated = effectiveTextbookProgress(unit, previous)!
    const archive = qf01Revision4ArchivedProgress(migrated)!
    expect(archive.unitRevision).toBe(4)
    expect(archive.qf01PreviousProgress).toBe(original)
    expect(qf01ArchivedProgress(migrated)).toEqual(previous)
    expect(migrated.migratedFromRevision).toBe(revision)
    expect(JSON.stringify(previous)).toBe(original)
  })

  it('keeps earlier revision 3 restart and completed-history records inside the revision 4 archive', () => {
    const finished = completed(revision3)
    const restarted = resetTextbookUnitProgress(revision3, finished, 100)!
    const previous = effectiveTextbookProgress(revision4, restarted)!
    const migrated = effectiveTextbookProgress(unit, previous)!
    expect(migrated.qf01Revision4Snapshot).toBe(JSON.stringify(previous))
    expect(qf01ArchivedProgress(migrated)).toEqual(restarted)
    expect(qf01ArchivedProgress(migrated)!.qf01Revision3ResetSnapshots).toEqual(restarted.qf01Revision3ResetSnapshots)
    expect(migrated.previousRevisionCompletedAt).toBe(finished.completedAt)
  })

  it('preserves existing revision 4 restarts and creates separate, repeatable revision 5 restarts', () => {
    const oldComplete = completed(revision4)
    const previous = resetTextbookUnitProgress(revision4, oldComplete, 100)!
    let current = answerTextbookItem(previous, unit, items[0], items[0].answer, 101)
    const beforeReset = JSON.stringify(current)
    const firstReset = resetTextbookUnitProgress(unit, current, 102)!
    expect(firstReset.qf01Revision4Snapshot).toBe(JSON.stringify(previous))
    expect(qf01Revision4ArchivedProgress(firstReset)!.qf01Revision4ResetSnapshots).toEqual(previous.qf01Revision4ResetSnapshots)
    expect(firstReset.answers).toEqual({})
    expect(JSON.parse(firstReset.qf01Revision5ResetSnapshots![0])).toEqual(JSON.parse(beforeReset))
    current = answerTextbookItem(firstReset, unit, items[0], items[0].answer, 103)
    const secondReset = resetTextbookUnitProgress(unit, current, 104)!
    expect(secondReset.qf01Revision5ResetSnapshots).toHaveLength(2)
    expect(secondReset.qf01Revision5ResetSnapshots![0]).toBe(firstReset.qf01Revision5ResetSnapshots![0])
    expect(effectiveTextbookProgress(unit, secondReset)).toBe(secondReset)
    expect(secondReset.previousRevisionCompletedAt).toBe(oldComplete.completedAt)
    expect(JSON.stringify(previous)).toBe(firstReset.qf01Revision4Snapshot)
  })

  it('retains sparse legacy answers inside a revision 4 restart without inventing another origin', () => {
    const original = completed(revision3)
    const revision4WithInheritedAnswers = effectiveTextbookProgress(revision4, original)!
    const previous = resetTextbookUnitProgress(revision4, revision4WithInheritedAnswers, 100)!
    const rawRestart = previous.qf01Revision4ResetSnapshots![0]
    expect(JSON.parse(rawRestart).qf01PreviousProgress).toBeUndefined()
    const migrated = effectiveTextbookProgress(unit, previous)!
    expect(qf01Revision4ArchivedProgress(migrated)!.qf01Revision4ResetSnapshots![0]).toBe(rawRestart)
    expect(qf01ArchivedProgress(migrated)).toEqual(original)
  })

  it('completes only after all current judgments, and keeps that completion when restarted', () => {
    const progress = completed(unit)
    expect(textbookUnitProgress(unit, progress)).toEqual({ completed: items.length, total: items.length, percent: 100 })
    expect(textbookSectionProgress(unit, progress, unit.sections[0].id)).toEqual({ completed: items.length, total: items.length })
    const reset = resetTextbookUnitProgress(unit, progress, 1000)!
    expect(reset.completedAt).toBeUndefined()
    expect(reset.previousRevisionCompletedAt).toBe(progress.completedAt)
    expect(JSON.parse(reset.qf01Revision5ResetSnapshots![0]).completedAt).toBe(progress.completedAt)
    expect(textbookUnitProgress(unit, reset).completed).toBe(0)
    expect(qf01Revision4ArchivedProgress(reset)).toBeUndefined()
  })

  it('blocks a forged answer beyond a missing prerequisite without changing any saved bytes', () => {
    const current = answerTextbookItem(undefined, unit, items[0], items[0].answer, 10)
    const bad = { ...current, answers: { ...current.answers, [items[2].id]: { ...current.answers[items[0].id], itemId: items[2].id, value: items[2].answer, firstValue: items[2].answer } } }
    const original = JSON.stringify(bad)
    expect(() => effectiveTextbookProgress(unit, bad)).toThrow()
    expect(() => answerTextbookItem(bad, unit, items[1], items[1].answer, 11)).toThrow()
    expect(() => resetTextbookUnitProgress(unit, bad, 11)).toThrow()
    expect(textbookUnitProgress(unit, bad).completed).toBe(0)
    expect(JSON.stringify(bad)).toBe(original)
  })

  it.each(['malformed', 'unknown-item', 'contradictory-answer', 'damaged-restart'])('rejects %s revision 4 input and retains the original object', kind => {
    const previous = clone(completed(revision4))
    if (kind === 'malformed') previous.updatedAt = previous.startedAt - 1
    if (kind === 'unknown-item') previous.answers['unknown'] = { ...previous.answers[oldItems[0].id], itemId: 'unknown' }
    if (kind === 'contradictory-answer') previous.answers[oldItems[0].id].value = oldItems[0].choices!.find(value => value !== oldItems[0].answer)!
    if (kind === 'damaged-restart') previous.qf01Revision4ResetSnapshots = ['{']
    const original = JSON.stringify(previous)
    expect(() => effectiveTextbookProgress(unit, previous)).toThrow()
    expect(() => resetTextbookUnitProgress(unit, previous, 100)).toThrow()
    expect(JSON.stringify(previous)).toBe(original)
  })

  it.each(['invalid-json', 'wrong-edition', 'missing-origin', 'bad-restart'])('retains damaged revision 5 data on %s failures', kind => {
    const current = clone(effectiveTextbookProgress(unit, completed(revision4))!)
    if (kind === 'invalid-json') current.qf01Revision4Snapshot = '{'
    if (kind === 'wrong-edition') current.qf01Revision4Snapshot = JSON.stringify(completed(revision3))
    if (kind === 'missing-origin') delete current.qf01Revision4Snapshot
    if (kind === 'bad-restart') current.qf01Revision5ResetSnapshots = ['{']
    const original = JSON.stringify(current)
    expect(() => effectiveTextbookProgress(unit, current)).toThrow()
    if (kind === 'invalid-json' || kind === 'wrong-edition') expect(() => qf01Revision4ArchivedProgress(current)).toThrow()
    else if (kind === 'missing-origin') expect(qf01Revision4ArchivedProgress(current)).toBeUndefined()
    else expect(qf01Revision4ArchivedProgress(current)).toEqual(completed(revision4))
    expect(() => answerTextbookItem(current, unit, items[firstNew], items[firstNew].answer, 100)).toThrow()
    expect(() => resetTextbookUnitProgress(unit, current, 100)).toThrow()
    expect(textbookUnitProgress(unit, current).completed).toBe(0)
    expect(JSON.stringify(current)).toBe(original)
  })

  it('opens the validated old snapshot when current revision 5 answers are damaged, without permitting current writes', () => {
    const original = completed(revision3)
    const previous = effectiveTextbookProgress(revision4, original)!
    const current = effectiveTextbookProgress(unit, previous)!
    const damaged = { ...current, answers: { ...current.answers, unknown: { invalid: true } } } as unknown as TextbookUnitProgress
    const raw = JSON.stringify(damaged)
    expect(qf01Revision4ArchivedProgress(damaged)).toEqual(previous)
    expect(qf01ArchivedProgress(damaged)).toEqual(original)
    expect(() => effectiveTextbookProgress(unit, damaged)).toThrow()
    expect(() => answerTextbookItem(damaged, unit, items[0], items[0].answer, 100)).toThrow()
    expect(() => resetTextbookUnitProgress(unit, damaged, 100)).toThrow()
    expect(() => qf01Revision4ArchivedProgress({ ...damaged, unitId: 'other-unit' })).toThrow()
    expect(JSON.stringify(damaged)).toBe(raw)
  })

  it('binds answers to the current catalog and rejects backward answer/reset times', () => {
    const forged = clone(unit)
    forged.sections[0].items[0].prompt += ' modified contract'
    const current = answerTextbookItem(undefined, unit, items[0], items[0].answer, 10)
    expect(() => effectiveTextbookProgress(forged, current)).toThrow()
    expect(() => answerTextbookItem(current, forged, forged.sections[0].items[1], forged.sections[0].items[1].answer, 11)).toThrow()
    expect(() => answerTextbookItem(current, unit, items[1], items[1].answer, 9)).toThrow()
    expect(() => resetTextbookUnitProgress(unit, current, 9)).toThrow()
    expect(qf01Revision4ArchivedProgress(current)).toBeUndefined()
    expect(qf01ArchivedProgress(current)).toBeUndefined()
  })
})
