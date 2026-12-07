import { describe, expect, it } from 'vitest'
import {
  quadraticExtremaRevision1ProblemsByUnit,
  quadraticExtremaRevision2ProblemsByUnit,
  quadraticExtremaRevision3ProblemsByUnit,
  quadraticExtremaRevision4ProblemsByUnit,
  quadraticExtremaRevision5ProblemsByUnit,
  quadraticExtremaRevision6ProblemsByUnit,
  quadraticExtremaUnits,
} from '../data/textbook/math/quadratic/quadraticExtrema'
import {
  answerTextbookItem,
  effectiveTextbookProgress,
  isQuadraticExtremaLaterRevision,
  isTextbookItemResolved,
  resetTextbookUnitProgress,
  type TextbookUnitProgress,
} from './textbook'

const [basics, applications, review] = quadraticExtremaUnits
const editions = {
  1: quadraticExtremaRevision1ProblemsByUnit,
  2: quadraticExtremaRevision2ProblemsByUnit,
  3: quadraticExtremaRevision3ProblemsByUnit,
  4: quadraticExtremaRevision4ProblemsByUnit,
  5: quadraticExtremaRevision5ProblemsByUnit,
  6: quadraticExtremaRevision6ProblemsByUnit,
}

function priorProgress(unitId: string, revision: keyof typeof editions, completed: boolean): TextbookUnitProgress {
  const allItems = editions[revision].get(unitId)!.flatMap(problem => problem.decisions.map(({ item }) => item))
  const savedItems = completed ? allItems : allItems.slice(0, 2)
  const answers = Object.fromEntries(savedItems.map((item, index) => {
    const resolved = completed || index === 0
    const alternate = item.acceptedAnswers[0]
    return [item.id, {
      itemId: item.id,
      value: resolved ? alternate ?? item.answer : item.choices![1],
      firstValue: item.choices![1],
      resolved,
      isFirstCorrect: false,
      attemptCount: resolved ? 2 : 1,
      firstAnsweredAt: 10 + index,
      lastAnsweredAt: 20 + index,
    }]
  }))
  return {
    unitId, unitRevision: revision, startedAt: 5, updatedAt: 200, answers,
    ...(completed ? { completedAt: 200 } : {}),
  }
}

describe('quadratic extrema revision 3 to 7 progress', () => {
  it('revises only the review to revision 7', () => {
    expect([basics.revision, applications.revision, review.revision]).toEqual([2, 4, 7])
    expect([basics, applications, review].filter(isQuadraticExtremaLaterRevision)).toEqual([applications, review])
  })

  it.each([
    { revision: 1, unit: applications, completed: false },
    { revision: 1, unit: review, completed: true },
    { revision: 2, unit: review, completed: false },
    { revision: 2, unit: applications, completed: true },
    { revision: 3, unit: applications, completed: false },
    { revision: 3, unit: applications, completed: true },
    { revision: 3, unit: review, completed: false },
    { revision: 4, unit: review, completed: false },
    { revision: 4, unit: review, completed: true },
    { revision: 5, unit: review, completed: false },
    { revision: 5, unit: review, completed: true },
    { revision: 6, unit: review, completed: false },
    { revision: 6, unit: review, completed: true },
  ] as const)('migrates revision $revision for $unit.unitId, previously completed: $completed', ({ revision, unit, completed }) => {
    const previous = priorProgress(unit.unitId, revision, completed)
    const revision1 = JSON.stringify(priorProgress(unit.unitId, 1, true))
    const revision2 = JSON.stringify(priorProgress(unit.unitId, 2, true))
    if (revision >= 2) previous.quadraticExtremaRevision1Snapshot = revision1
    if (revision >= 3) previous.quadraticExtremaRevision2Snapshot = revision2
    if (revision >= 4) previous.quadraticExtremaRevision3Snapshot = JSON.stringify(priorProgress(unit.unitId, 3, true))
    if (revision >= 5) previous.quadraticExtremaRevision4Snapshot = JSON.stringify(priorProgress(unit.unitId, 4, true))
    if (revision === 6) previous.quadraticExtremaRevision5Snapshot = JSON.stringify(priorProgress(unit.unitId, 5, true))
    if (revision >= 2 && !completed) previous.previousRevisionCompletedAt = 120

    const current = effectiveTextbookProgress(unit, previous)!
    expect(current.unitRevision).toBe(unit.revision)
    expect(current.migratedFromRevision).toBe(revision)
    expect(current.answers).toEqual(previous.answers)
    expect(current.completedAt).toBeUndefined()
    expect(current.previousRevisionCompletedAt).toBe(completed ? 200 : previous.previousRevisionCompletedAt)
    expect(current.quadraticExtremaRevision1Snapshot).toBe(revision === 1 ? JSON.stringify(previous) : revision1)
    expect(current.quadraticExtremaRevision2Snapshot).toBe(revision === 2 ? JSON.stringify(previous) : previous.quadraticExtremaRevision2Snapshot)
    expect(current.quadraticExtremaRevision3Snapshot).toBe(revision === 3 ? JSON.stringify(previous) : previous.quadraticExtremaRevision3Snapshot)
    expect(current.quadraticExtremaRevision4Snapshot).toBe(revision === 4 ? JSON.stringify(previous) : previous.quadraticExtremaRevision4Snapshot)
    expect(current.quadraticExtremaRevision5Snapshot).toBe(revision === 5 ? JSON.stringify(previous) : previous.quadraticExtremaRevision5Snapshot)
    expect(current.quadraticExtremaRevision6Snapshot).toBe(revision === 6 ? JSON.stringify(previous) : undefined)
    expect(effectiveTextbookProgress(unit, current)).toBe(current)

    const items = unit.sections.flatMap(section => section.items)
    const newItems = items.filter(item => item.id.includes(`-r${unit.revision}-`))
    expect(newItems.length).toBeGreaterThan(0)
    expect(newItems.every(item => current.answers[item.id] === undefined)).toBe(true)
    const newItem = newItems[0]
    const saved = answerTextbookItem(current, unit, newItem, newItem.answer, 300)
    expect(saved.answers[newItem.id].resolved).toBe(true)
    expect(saved.quadraticExtremaRevision1Snapshot).toBe(current.quadraticExtremaRevision1Snapshot)
    expect(saved.quadraticExtremaRevision2Snapshot).toBe(current.quadraticExtremaRevision2Snapshot)
    expect(saved.quadraticExtremaRevision3Snapshot).toBe(current.quadraticExtremaRevision3Snapshot)
    expect(saved.quadraticExtremaRevision4Snapshot).toBe(current.quadraticExtremaRevision4Snapshot)
    expect(saved.quadraticExtremaRevision5Snapshot).toBe(current.quadraticExtremaRevision5Snapshot)
    expect(saved.quadraticExtremaRevision6Snapshot).toBe(current.quadraticExtremaRevision6Snapshot)
  })

  it('keeps accepted alternatives resolved and completes only after the new decisions', () => {
    const previous = priorProgress(review.unitId, 2, true)
    const items = review.sections.flatMap(section => section.items)
    let current = effectiveTextbookProgress(review, previous)!
    const alternates = items.filter(item => item.acceptedAnswers.length > 0)
    expect(alternates.map(item => current.answers[item.id]?.value)).toEqual(expect.arrayContaining(['√20', '(a−2)²+1']))
    expect(alternates.every(item => isTextbookItemResolved(item, current.answers[item.id]))).toBe(true)
    expect(current.completedAt).toBeUndefined()

    for (const item of items.filter(candidate => !current.answers[candidate.id])) {
      current = answerTextbookItem(current, review, item, item.answer, 300)
    }
    expect(current.completedAt).toBe(300)
    expect(current.previousRevisionCompletedAt).toBe(200)
    expect(current.quadraticExtremaRevision2Snapshot).toBe(JSON.stringify(previous))

    const reset = resetTextbookUnitProgress(review, current, 400)!
    expect(reset.answers).toEqual({})
    expect(reset.completedAt).toBeUndefined()
    expect(reset.archivedRevisions?.['7-reset-400']?.completedAt).toBe(300)
    expect(reset.quadraticExtremaRevision2Snapshot).toBe(JSON.stringify(previous))
  })

  it.each([
    { unit: applications, revision: 3, oldCount: 10, newCount: 6, firstNewId: 'qf2-q18-r4-domain-positive' },
    { unit: review, revision: 3, oldCount: 91, newCount: 42, firstNewId: 'qf2-s1-1-r4-balance' },
    { unit: review, revision: 4, oldCount: 107, newCount: 26, firstNewId: 'qf2-s1-2-r5-cross-count' },
    { unit: review, revision: 5, oldCount: 109, newCount: 24, firstNewId: 'qf2-s1-2-r7-left-square' },
    { unit: review, revision: 6, oldCount: 116, newCount: 17, firstNewId: 'qf2-s1-2-r7-left-square' },
  ] as const)('resumes revision $revision for $unit.unitId at its first new decision', ({ unit, revision, oldCount, newCount, firstNewId }) => {
    const previous = priorProgress(unit.unitId, revision, true)
    const items = unit.sections.flatMap(section => section.items)
    let current = effectiveTextbookProgress(unit, previous)!
    expect(Object.keys(current.answers)).toHaveLength(oldCount)
    expect(current.answers).toEqual(previous.answers)
    const newItems = items.filter(item => !isTextbookItemResolved(item, current.answers[item.id]))
    expect(newItems).toHaveLength(newCount)
    expect(newItems[0].id).toBe(firstNewId)
    expect(newItems.every(item => current.answers[item.id] === undefined)).toBe(true)
    expect(current.completedAt).toBeUndefined()
    for (const item of newItems) current = answerTextbookItem(current, unit, item, item.answer, 300)
    expect(current.completedAt).toBe(300)
    expect(current.previousRevisionCompletedAt).toBe(200)

    const reset = resetTextbookUnitProgress(unit, current, 400)!
    expect(reset.answers).toEqual({})
    expect(reset.completedAt).toBeUndefined()
    expect(reset.archivedRevisions?.[`${unit.revision}-reset-400`]?.completedAt).toBe(300)
    expect(reset[`quadraticExtremaRevision${revision}Snapshot`]).toBe(JSON.stringify(previous))
  })

  it.each([{ unit: applications }, { unit: review }])('keeps a damaged revision 3 record for $unit.unitId', ({ unit }) => {
    const previous = priorProgress(unit.unitId, 3, false)
    const newItem = unit.sections.flatMap(section => section.items).find(item => item.id.includes('-r4-'))!
    previous.answers[newItem.id] = {
      ...Object.values(previous.answers)[0],
      itemId: newItem.id,
      value: newItem.answer,
    }

    expect(effectiveTextbookProgress(unit, previous)).toBeUndefined()
    expect(answerTextbookItem(previous, unit, newItem, newItem.answer, 300)).toBe(previous)
    expect(resetTextbookUnitProgress(unit, previous, 300)).toBe(previous)
  })

  it.each([5, '3'])('keeps an unsupported revision tag %s intact', unitRevision => {
    const previous = { ...priorProgress(applications.unitId, 3, false), unitRevision } as TextbookUnitProgress
    const item = applications.sections[0].items[0]

    expect(effectiveTextbookProgress(applications, previous)).toBeUndefined()
    expect(answerTextbookItem(previous, applications, item, item.answer, 300)).toBe(previous)
    expect(resetTextbookUnitProgress(applications, previous, 300)).toBe(previous)
  })
})
