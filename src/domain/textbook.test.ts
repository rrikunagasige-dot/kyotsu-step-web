import { describe, expect, it } from 'vitest'
import { builtInTextbookUnits } from '../data/textbookUnits'
import {
  answerTextbookItem,
  dataAnalysisGuidedProgress,
  effectiveTextbookProgress,
  getTextbookChoices,
  groupTextbookUnitsByChapter,
  isDataAnalysisGuidedItem,
  isTextbookAnswerCorrect,
  isTextbookItemResolved,
  normalizeTextbookAnswer,
  resetTextbookUnitProgress,
  textbookUnitProgress,
  type TextbookUnitProgress,
} from './textbook'

import { mathNumbersN12Unit } from '../data/textbook/math/numbers/n12Lesson'
import { mathNumbersN01Unit, n01SourceToItemIds } from '../data/textbook/math/numbers/n01Lesson'
import { mathNumbersN03Unit, n03SourceToItemIds } from '../data/textbook/math/numbers/n03Lesson'
import { mathNumbersN09Unit } from '../data/textbook/math/numbers/n09Lesson'
import { mathDataAnalysisDa01Unit as mathDataAnalysisDa01UnitRedesign } from '../data/textbook/math/data-analysis/da01Lesson'
import { mathDataAnalysisDa02Unit as mathDataAnalysisDa02UnitRedesign } from '../data/textbook/math/data-analysis/da02Lesson'
import { mathDataAnalysisDa03Unit as mathDataAnalysisDa03UnitRedesign } from '../data/textbook/math/data-analysis/da03Lesson'
import { mathDataAnalysisDa04Unit as mathDataAnalysisDa04UnitRedesign } from '../data/textbook/math/data-analysis/da04Lesson'
import { mathDataAnalysisDa08Unit as mathDataAnalysisDa08UnitRedesign } from '../data/textbook/math/data-analysis/da08Lesson'
import { mathDataAnalysisDa09Unit as mathDataAnalysisDa09UnitRedesign } from '../data/textbook/math/data-analysis/da09Lesson'
import { mathDataAnalysisDa11Unit as mathDataAnalysisDa11UnitRedesign } from '../data/textbook/math/data-analysis/da11Lesson'
import { mathDataAnalysisDa10Unit as mathDataAnalysisDa10UnitRedesign } from '../data/textbook/math/data-analysis/da10Lesson'
import { mathDataAnalysisDa12Unit as mathDataAnalysisDa12UnitRedesign } from '../data/textbook/math/data-analysis/da12Lesson'
import { mathDataAnalysisDa06Unit as mathDataAnalysisDa06UnitRedesign } from '../data/textbook/math/data-analysis/da06Lesson'

function beforeChapterRedesign(unit: typeof mathDataAnalysisDa01UnitRedesign) {
  return {
    ...unit,
    revision: unit.revision - 1,
    sections: unit.sections.map(section => ({
      ...section,
      items: section.items.filter(item => !/-r062-|-redesign-/.test(item.id)),
    })),
  }
}

const mathDataAnalysisDa01Unit = beforeChapterRedesign(mathDataAnalysisDa01UnitRedesign)
const mathDataAnalysisDa02Unit = beforeChapterRedesign(mathDataAnalysisDa02UnitRedesign)
const mathDataAnalysisDa03Unit = beforeChapterRedesign(mathDataAnalysisDa03UnitRedesign)
const mathDataAnalysisDa04Unit = beforeChapterRedesign(mathDataAnalysisDa04UnitRedesign)
const mathDataAnalysisDa06Unit = beforeChapterRedesign(mathDataAnalysisDa06UnitRedesign)
const mathDataAnalysisDa08Unit = beforeChapterRedesign(mathDataAnalysisDa08UnitRedesign)
const mathDataAnalysisDa09Unit = beforeChapterRedesign(mathDataAnalysisDa09UnitRedesign)
const mathDataAnalysisDa10Unit = beforeChapterRedesign(mathDataAnalysisDa10UnitRedesign)
const mathDataAnalysisDa11Unit = beforeChapterRedesign(mathDataAnalysisDa11UnitRedesign)
const mathDataAnalysisDa12Unit = beforeChapterRedesign(mathDataAnalysisDa12UnitRedesign)

it.each([
  mathDataAnalysisDa01UnitRedesign, mathDataAnalysisDa02UnitRedesign, mathDataAnalysisDa03UnitRedesign,
  mathDataAnalysisDa04UnitRedesign, mathDataAnalysisDa06UnitRedesign, mathDataAnalysisDa08UnitRedesign,
  mathDataAnalysisDa09UnitRedesign, mathDataAnalysisDa10UnitRedesign, mathDataAnalysisDa11UnitRedesign,
  mathDataAnalysisDa12UnitRedesign,
])('opens new judgment slots while preserving prior history in $unitId', lesson => {
  const previous = beforeChapterRedesign(lesson)
  const saved = previous.sections[0].items.reduce<TextbookUnitProgress | undefined>(
    (progress, item, index) => answerTextbookItem(progress, previous, item, item.answer, index + 1), undefined,
  )!
  const migrated = effectiveTextbookProgress(lesson, saved)!
  expect(migrated.answers).toEqual(saved.answers)
  expect(migrated.archivedRevisions?.[String(previous.revision)]).toEqual(saved)
  expect(migrated.completedAt).toBeUndefined()
  const newItems = lesson.sections[0].items.filter(item => !saved.answers[item.id])
  expect(newItems).not.toHaveLength(0)
  expect(newItems.every(item => isDataAnalysisGuidedItem(lesson, item.id))).toBe(true)
  const resumed = JSON.parse(JSON.stringify(migrated)) as TextbookUnitProgress
  const complete = newItems.reduce((progress, item, index) =>
    answerTextbookItem(progress, lesson, item, item.answer, 100 + index), resumed)
  expect(complete.completedAt).toBe(99 + newItems.length)
})

const unit = builtInTextbookUnits[0]
const firstItem = unit.sections[0].items[0]
const formulaItem = unit.sections[0].items.find((item) => item.id === 'a6')!

describe('DA01 guided examples revision', () => {
  it('keeps the seven original answers and does not credit the nine guided decisions', () => {
    const lesson = mathDataAnalysisDa01Unit
    const original = lesson.sections[0].items.filter(item => !isDataAnalysisGuidedItem(lesson, item.id))
    const additions = lesson.sections[0].items.filter(item => isDataAnalysisGuidedItem(lesson, item.id))
    const oldLesson = { ...lesson, revision: 1, sections: [{ ...lesson.sections[0], items: original }] }
    const oldProgress = original.reduce<TextbookUnitProgress | undefined>(
      (progress, item, index) => answerTextbookItem(progress, oldLesson, item, item.answer, index + 1),
      undefined,
    )!
    const migrated = effectiveTextbookProgress(lesson, oldProgress)!

    expect(migrated.unitRevision).toBe(3)
    expect(migrated.answers).toEqual(oldProgress.answers)
    expect(migrated.archivedRevisions?.['1'].answers).toEqual(oldProgress.answers)
    expect(migrated.previousRevisionCompletedAt).toBe(oldProgress.completedAt)
    expect(migrated.completedAt).toBeUndefined()
    expect(dataAnalysisGuidedProgress(lesson, migrated)).toEqual({
      original: { completed: 7, total: 7 },
      guided: { completed: 0, total: 9 },
    })

    const first = additions[0]
    const wrong = getTextbookChoices(lesson, first).find(value => value !== first.answer)!
    const attempted = answerTextbookItem(migrated, lesson, first, wrong, 8)
    expect(dataAnalysisGuidedProgress(lesson, attempted)?.guided.completed).toBe(0)
    const completed = additions.reduce(
      (progress, item, index) => answerTextbookItem(progress, lesson, item, item.answer, 9 + index),
      attempted,
    )
    expect(completed.answers[first.id].attemptCount).toBe(2)
    expect(completed.completedAt).toBe(17)
    expect(completed.previousRevisionCompletedAt).toBe(oldProgress.completedAt)

    const reset = resetTextbookUnitProgress(lesson, completed, 20)
    expect(reset?.answers).toEqual({})
    expect(reset?.archivedRevisions?.['1'].completedAt).toBe(oldProgress.completedAt)

    const v2Items = lesson.sections[0].items.filter(item => !item.id.startsWith('da01-r016-'))
    const v2 = { ...lesson, revision: 2, sections: [{ ...lesson.sections[0], items: v2Items }] }
    const v2Completed = v2Items.reduce<TextbookUnitProgress | undefined>(
      (progress, item, index) => answerTextbookItem(progress, v2, item, item.answer, index + 30),
      undefined,
    )!
    const fromV2 = effectiveTextbookProgress(lesson, v2Completed)!
    expect(fromV2.answers).toEqual(v2Completed.answers)
    expect(fromV2.archivedRevisions?.['2']).toEqual(v2Completed)
    expect(fromV2.previousRevisionCompletedAt).toBe(v2Completed.completedAt)
    expect(fromV2.completedAt).toBeUndefined()
    expect(dataAnalysisGuidedProgress(lesson, fromV2)?.guided).toEqual({ completed: 7, total: 9 })
  })
})

describe('Data analysis guided examples revision', () => {
  it.each([mathDataAnalysisDa02Unit, mathDataAnalysisDa03Unit, mathDataAnalysisDa04Unit, mathDataAnalysisDa06Unit, mathDataAnalysisDa09Unit, mathDataAnalysisDa10Unit, mathDataAnalysisDa11Unit, mathDataAnalysisDa12Unit])('keeps prior attempts and reopens guidance for $unitId', lesson => {
    const original = lesson.sections[0].items.filter(item => !isDataAnalysisGuidedItem(lesson, item.id))
    const guided = lesson.sections[0].items.filter(item => isDataAnalysisGuidedItem(lesson, item.id))
    const priorLesson = { ...lesson, revision: 1, sections: [{ ...lesson.sections[0], items: original }] }
    const first = original[0]
    const wrong = getTextbookChoices(priorLesson, first).find(choice => choice !== first.answer)!
    const attempted = answerTextbookItem(undefined, priorLesson, first, wrong, 1)
    const prior = original.reduce(
      (progress, item, index) => answerTextbookItem(progress, priorLesson, item, item.answer, index + 2),
      attempted,
    )
    const partial = effectiveTextbookProgress(lesson, attempted)!
    expect(partial.answers[first.id]).toEqual(attempted.answers[first.id])
    for (const item of guided) expect(partial.answers[item.id]).toBeUndefined()
    const migrated = effectiveTextbookProgress(lesson, prior)!
    expect(migrated.answers).toEqual(prior.answers)
    expect(migrated.archivedRevisions?.['1']).toEqual(prior)
    expect(migrated.completedAt).toBeUndefined()
    expect(dataAnalysisGuidedProgress(lesson, migrated)).toEqual({
      original: { completed: original.length, total: original.length },
      guided: { completed: 0, total: guided.length },
    })
    let completed = migrated
    for (const [index, item] of guided.entries()) {
      expect(completed.completedAt).toBeUndefined()
      completed = answerTextbookItem(completed, lesson, item, item.answer, 20 + index)
    }
    expect(completed.completedAt).toBe(19 + guided.length)
    const reloaded = JSON.parse(JSON.stringify(completed)) as TextbookUnitProgress
    expect(dataAnalysisGuidedProgress(lesson, reloaded)?.guided.completed).toBe(guided.length)
    const reset = resetTextbookUnitProgress(lesson, reloaded, 21)
    expect(reset?.answers).toEqual({})
    expect(reset?.archivedRevisions?.['1'].completedAt).toBe(prior.completedAt)
  })
})

it.each([1, 2, 3, 4, 5, 6])('keeps DA02 revision %i answers and reopens only the added judgments', (revision) => {
  const lesson = mathDataAnalysisDa02Unit
  const section = lesson.sections[0]
  const added = section.items.filter(item => item.id === 'da02-r045-middle-values'
    || (revision <= 5 && item.id === 'da02-r044-new-mean')
    || (revision <= 4 && item.id.startsWith('da02-r041-'))
    || (revision <= 3 && item.id === 'da02-r037-subtotal-meaning')
    || (revision <= 2 && item.id === 'da02-r020-five-records')
    || (revision === 1 && item.id === 'da02-r005-first-frequency'))
  const oldItems = section.items.filter(item => !added.includes(item))
  const old = { ...lesson, revision, sections: [{ ...section, items: oldItems }] }
  const original = oldItems.find(item => item.id === 'da02-07')!
  const wrong = original.choices!.find(value => value !== original.answer)!
  const attempted = answerTextbookItem(undefined, old, original, wrong, 1)
  const saved = oldItems.reduce((progress, item, index) =>
    answerTextbookItem(progress, old, item, item.answer, index + 2), attempted)
  const migrated = effectiveTextbookProgress(lesson, saved)!
  expect(migrated.unitRevision).toBe(7)
  expect(migrated.answers).toEqual(saved.answers)
  expect(migrated.archivedRevisions?.[String(revision)]).toEqual(saved)
  expect(migrated.previousRevisionCompletedAt).toBe(saved.completedAt)
  expect(migrated.completedAt).toBeUndefined()
  expect(dataAnalysisGuidedProgress(lesson, migrated)?.guided).toEqual({ completed: [0, 1, 2, 3, 7, 8][revision - 1], total: 9 })
  for (const item of added) expect(migrated.answers[item.id]).toBeUndefined()
  const completed = added.reduce((progress, item, index) =>
    answerTextbookItem(progress, lesson, item, item.answer, index + 30), migrated)
  expect(completed.completedAt).toBe(29 + added.length)
  expect(completed.answers[original.id]).toEqual(saved.answers[original.id])
})

it('preserves an unresolved DA02 original answer when moving revision 4 to revision 7', () => {
  const unit = mathDataAnalysisDa02Unit
  const original = unit.sections[0].items.find(item => item.id === 'da02-01')!
  const saved = answerTextbookItem(undefined, { ...unit, revision: 4 }, original, '2', 7)
  const migrated = effectiveTextbookProgress(unit, saved)!
  expect(migrated.answers[original.id]).toEqual(saved.answers[original.id])
  expect(isTextbookItemResolved(original, migrated.answers[original.id])).toBe(false)
  expect(migrated.archivedRevisions?.['4']).toEqual(saved)
})

it.each([
  { lesson: {
    ...mathDataAnalysisDa03Unit,
    revision: 3,
    sections: mathDataAnalysisDa03Unit.sections.map(section => ({
      ...section, items: section.items.filter(item => !item.id.includes('-r053-')),
    })),
  }, originalId: 'da03-09', newGuides: 1 },
  { lesson: mathDataAnalysisDa04Unit, originalId: 'da04-07', newGuides: 1 },
  { lesson: mathDataAnalysisDa09Unit, originalId: 'da09-03', newGuides: 2 },
])('keeps revision 2 answers and reopens only the comparison judgments for $lesson.unitId',
  ({ lesson, originalId, newGuides }) => {
    const section = lesson.sections[0]
    const added = section.items.filter(item => item.id.includes('-r042-'))
    const previousItems = section.items.filter(item => !added.includes(item))
    const previousUnit = { ...lesson, revision: 2, sections: [{ ...section, items: previousItems }] }
    const original = previousItems.find(item => item.id === originalId)!
    const completed = previousItems.reduce<TextbookUnitProgress | undefined>(
      (progress, item, index) => answerTextbookItem(progress, previousUnit, item, item.answer, index + 1),
      undefined,
    )!
    const migrated = effectiveTextbookProgress(lesson, completed)!
    expect(added).toHaveLength(newGuides)
    for (const item of added) {
      expect(isDataAnalysisGuidedItem(previousUnit, item.id)).toBe(false)
      expect(isDataAnalysisGuidedItem(lesson, item.id)).toBe(true)
      expect(migrated.answers[item.id]).toBeUndefined()
    }
    expect(migrated.unitRevision).toBe(3)
    expect(migrated.answers).toEqual(completed.answers)
    expect(migrated.archivedRevisions?.['2']).toEqual(completed)
    expect(migrated.previousRevisionCompletedAt).toBe(completed.completedAt)
    expect(migrated.completedAt).toBeUndefined()
    expect(dataAnalysisGuidedProgress(lesson, migrated)?.guided).toEqual({ completed: 1, total: 1 + newGuides })

    const current = added.reduce((progress, item, index) =>
      answerTextbookItem(progress, lesson, item, item.answer, index + 30), migrated)
    expect(current.answers[originalId]).toEqual(completed.answers[originalId])
    expect(current.completedAt).toBe(29 + newGuides)

    const wrong = original.choices!.find(value => value !== original.answer)!
    const attempted = answerTextbookItem(undefined, previousUnit, original, wrong, 1)
    const resumed = effectiveTextbookProgress(lesson, attempted)!
    expect(resumed.answers[originalId]).toEqual(attempted.answers[originalId])
    expect(isTextbookItemResolved(original, resumed.answers[originalId])).toBe(false)
  })

it.each([
  { revision: 2, retained: 1 },
  { revision: 3, retained: 2 },
  { revision: 4, retained: 5 },
  { revision: 5, retained: 6 },
])('moves DA06 revision $revision to revision 6 without grading retired guides', ({ revision, retained }) => {
  const lesson = mathDataAnalysisDa06Unit
  const section = lesson.sections[0]
  const guideIntroducedAt: Record<string, number> = {
    'da06-r007-denominator': 2,
    'da06-r025-pair-count': 3,
    'da06-r027-positive-mean': 4,
    'da06-r027-negative-mean-sign': 4,
    'da06-r027-negative-sd-factor': 4,
    'da06-r038-square-mean-comparison': 5,
  }
  const retired = [
    { id: 'da06-r025-a-x-coordinate', answer: '1', choices: ['1', '2'] },
    { id: 'da06-r025-a-x-deviation', answer: '−1', choices: ['−1', '1', '0'] },
    { id: 'da06-r025-b-y-coordinate', answer: '3', choices: ['3', '2', '1'] },
  ].map(item => ({ ...section.items[0], ...item }))
  const oldItems = section.items.filter(item => !isDataAnalysisGuidedItem(lesson, item.id)
    || (guideIntroducedAt[item.id] ?? 6) <= revision)
  if (revision >= 3) oldItems.push(...retired)
  const old = { ...lesson, revision, sections: [{ ...section, items: oldItems }] }
  const denominator = oldItems.find(item => item.id === 'da06-r007-denominator')!
  const wrong = answerTextbookItem(undefined, old, denominator, '4/9', 1)
  const prior = oldItems.reduce((progress, item, index) =>
    answerTextbookItem(progress, old, item, item.answer, index + 2), wrong)
  const current = effectiveTextbookProgress(lesson, prior)!
  expect(current.unitRevision).toBe(6)
  expect(current.answers[denominator.id]).toEqual(prior.answers[denominator.id])
  expect(current.archivedRevisions?.[String(revision)]).toEqual(prior)
  expect(current.previousRevisionCompletedAt).toBe(prior.completedAt)
  expect(current.completedAt).toBeUndefined()
  for (const item of retired) expect(current.answers[item.id]).toBeUndefined()
  expect(Object.keys(current.answers)).toHaveLength(10 + retained)
  expect(dataAnalysisGuidedProgress(lesson, current)?.guided).toEqual({ completed: retained, total: 14 })
  const pending = section.items.filter(item => !isTextbookItemResolved(item, current.answers[item.id]))
  expect(pending[0].id).toBe('da06-r039-a-x-mean')
  const updated = pending.reduce((progress, item, index) =>
    answerTextbookItem(progress, lesson, item, item.answer, index + 40), current)
  expect(updated.completedAt).toBe(39 + pending.length)
  expect(updated.archivedRevisions?.[String(revision)]).toEqual(prior)
})
it.each([
  { lesson: mathDataAnalysisDa11Unit, revision: 2, prefixes: ['da11-r028-'], retained: 1, total: 2 },
  { lesson: mathDataAnalysisDa12Unit, revision: 2, prefixes: ['da12-r035-'], retained: 2, total: 3 },
])('retains all answers from revision $revision of $lesson.unitId', ({ lesson, revision, prefixes, retained, total }) => {
  const section = lesson.sections[0]
  const added = section.items.filter(item => prefixes.some(prefix => item.id.startsWith(prefix)))
  const oldItems = section.items.filter(item => !added.includes(item))
  const old = { ...lesson, revision, sections: [{ ...section, items: oldItems }] }
  const first = oldItems[0]
  const wrong = first.choices!.find(value => value !== first.answer)!
  const attempted = answerTextbookItem(undefined, old, first, wrong, 1)
  const prior = oldItems.reduce((progress, item, index) =>
    answerTextbookItem(progress, old, item, item.answer, index + 2), attempted)
  const current = effectiveTextbookProgress(lesson, prior)!
  expect(current.answers).toEqual(prior.answers)
  expect(current.archivedRevisions?.[String(revision)]).toEqual(prior)
  expect(current.previousRevisionCompletedAt).toBe(prior.completedAt)
  expect(current.completedAt).toBeUndefined()
  expect(dataAnalysisGuidedProgress(lesson, current)?.guided).toEqual({ completed: retained, total })
  const updated = added.reduce((progress, item, index) =>
    answerTextbookItem(progress, lesson, item, item.answer, index + 40), current)
  expect(updated.completedAt).toBe(39 + added.length)
  expect(updated.answers[first.id]).toEqual(prior.answers[first.id])
})

it('preserves an unresolved DA08 rate answer when opening the new revision 4 equation', () => {
  const unit = mathDataAnalysisDa08Unit
  const question = unit.sections[0].items.find(item => item.id === 'da08-06')!
  const prior = answerTextbookItem(undefined, { ...unit, revision: 3 }, question, '50パーセントポイント', 7)
  const current = effectiveTextbookProgress({ ...unit, revision: 4 }, prior)!
  expect(current.unitRevision).toBe(4)
  expect(current.answers[question.id]).toEqual(prior.answers[question.id])
  expect(isTextbookItemResolved(question, current.answers[question.id])).toBe(false)
  expect(current.archivedRevisions?.['3']).toEqual(prior)
  expect(current.answers['da08-r043-card-rate-difference-expression']).toBeUndefined()
})

it.each([1, 2, 3, 4])('moves DA08 revision %i to revision 5 without reusing the old denominator answer', revision => {
  const current = mathDataAnalysisDa08Unit
  const section = {
    ...current.sections[0],
    items: current.sections[0].items.filter(item => !item.id.startsWith('da08-r060-')).map(item => item.id === 'da08-05'
      ? { ...item, answer: '1/32なので棄却する' } : item),
  }
  const lesson = { ...current, revision: 5, sections: [section] }
  const newCount = section.items.find(item => item.id === 'da08-r047-allocation-count')!
  const retired = { ...newCount, id: 'da08-r035-allocation-total', choices: ['70', '8', '4'] }
  const existingGuides: Record<string, number> = {
    'da08-r008-coin-exponent': 2,
    'da08-r035-test-decision': 3,
    'da08-r043-card-rate-difference-expression': 4,
  }
  const previousItems = section.items.filter(item => !isDataAnalysisGuidedItem(lesson, item.id)
    || (existingGuides[item.id] ?? 5) <= revision)
  const original = previousItems.find(item => item.id === 'da08-07')!
  if (revision >= 3) previousItems.splice(previousItems.indexOf(original) + 1, 0, retired)
  const previous = { ...lesson, revision, sections: [{ ...section, items: previousItems }] }
  const failed = answerTextbookItem(undefined, previous, original, '2通り', 1)
  const completed = previousItems.reduce((progress, item, index) =>
    answerTextbookItem(progress, previous, item, item.answer, index + 2), failed)
  const migrated = effectiveTextbookProgress(lesson, completed)!
  const { [retired.id]: retiredAnswer, ...retained } = completed.answers
  expect(migrated.answers).toEqual(retained)
  expect(migrated.answers[newCount.id]).toBeUndefined()
  expect(migrated.archivedRevisions?.[String(revision)]).toEqual(completed)
  if (revision >= 3) expect(migrated.archivedRevisions?.['4']?.answers[retired.id]).toEqual(retiredAnswer)
  expect(migrated.completedAt).toBeUndefined()
  expect(migrated.previousRevisionCompletedAt).toBe(completed.completedAt)
  expect(effectiveTextbookProgress(lesson, failed)?.answers[original.id]).toEqual(failed.answers[original.id])
  const pending = section.items.filter(item => !isTextbookItemResolved(item, migrated.answers[item.id]))
  const restored = pending.reduce((progress, item, index) =>
    answerTextbookItem(progress, lesson, item, item.answer, 40 + index), migrated)
  expect(restored.completedAt).toBe(39 + pending.length)
  expect(restored.answers[original.id]).toEqual(completed.answers[original.id])
})

it.each([1, 2, 3, 4, 5])('keeps DA08 revision %i history without resolving the new decisions', revision => {
  const unit = mathDataAnalysisDa08Unit
  const section = unit.sections[0]
  const introducedAt: Record<string, number> = {
    'da08-r008-coin-exponent': 2,
    'da08-r035-test-decision': 3,
    'da08-r043-card-rate-difference-expression': 4,
    'da08-r047-allocation-count': 5,
  }
  const oldItems = section.items.filter(item => !item.id.startsWith('da08-r060-') && (introducedAt[item.id] ?? 1) <= revision)
    .map(item => item.id === 'da08-05' ? { ...item, answer: '1/32なので棄却する' } : item)
  const previous = { ...unit, revision, sections: [{ ...section, items: oldItems }] }
  const [assumption, timing] = oldItems
  const obsolete = answerTextbookItem(undefined, previous, assumption, '表の確率は1', 1)
  expect(effectiveTextbookProgress(unit, obsolete)?.answers[assumption.id]).toBeUndefined()
  expect(effectiveTextbookProgress(unit, obsolete)?.archivedRevisions?.[String(revision)]).toEqual(obsolete)
  const wrong = answerTextbookItem(obsolete, previous, timing, '結果を見てから', 2)
  expect(effectiveTextbookProgress(unit, wrong)?.answers[timing.id]).toEqual(wrong.answers[timing.id])
  const saved = oldItems.reduce((progress, item, index) => answerTextbookItem(progress, previous, item, item.answer, index + 3), wrong)
  const migrated = effectiveTextbookProgress(unit, saved)!
  expect(migrated.archivedRevisions?.[String(revision)]).toEqual(saved)
  expect(migrated.answers[assumption.id]).toEqual(saved.answers[assumption.id])
  expect(migrated.answers['da08-05']).toBeUndefined()
  expect(migrated.completedAt).toBeUndefined()
  expect(dataAnalysisGuidedProgress(unit, migrated)).toEqual({
    original: { completed: 6, total: 7 }, guided: { completed: revision - 1, total: 13 },
  })
  const pending = section.items.filter(item => !isTextbookItemResolved(item, migrated.answers[item.id]))
  expect(pending[0].id).toBe('da08-r060-four-tail')
  const completed = pending.reduce((progress, item, index) => answerTextbookItem(progress, unit, item, item.answer, index + 40), migrated)
  expect(completed.completedAt).toBe(39 + pending.length)
  expect(completed.answers['da08-05'].value).toBe('棄却します')
  expect(resetTextbookUnitProgress(unit, completed, 100)?.archivedRevisions?.[String(revision)]).toEqual(saved)
})

it.each([
  { lesson: mathDataAnalysisDa03Unit, originalId: 'da03-02', newGuides: 2 },
  { lesson: mathDataAnalysisDa10Unit, originalId: 'da10-03', newGuides: 1 },
])('retains completed and unfinished answers across the new judgments of $lesson.unitId', ({ lesson, originalId, newGuides }) => {
  const section = lesson.sections[0]
  const added = section.items.filter(item => item.id.includes('-r053-'))
  const olderItems = section.items.filter(item => !added.includes(item))
  const previous = { ...lesson, revision: lesson.revision - 1, sections: [{ ...section, items: olderItems }] }
  const original = olderItems.find(item => item.id === originalId)!
  const wrong = original.choices!.find(value => value !== original.answer)!
  const attempted = answerTextbookItem(undefined, previous, original, wrong, 3)
  const completed = olderItems.reduce((progress, item, index) =>
    answerTextbookItem(progress, previous, item, item.answer, index + 4), attempted)
  expect(added).toHaveLength(newGuides)
  for (const saved of [attempted, completed]) {
    const migrated = effectiveTextbookProgress(lesson, saved)!
    expect(migrated.answers).toEqual(saved.answers)
    expect(migrated.archivedRevisions?.[String(previous.revision)]).toEqual(saved)
    expect(migrated.completedAt).toBeUndefined()
    expect(migrated.previousRevisionCompletedAt).toBe(saved.completedAt)
    for (const item of added) {
      expect(isDataAnalysisGuidedItem(previous, item.id)).toBe(false)
      expect(isDataAnalysisGuidedItem(lesson, item.id)).toBe(true)
      expect(migrated.answers[item.id]).toBeUndefined()
    }
    const resumed = added.reduce((progress, item, index) =>
      answerTextbookItem(progress, lesson, item, item.answer, index + 40), migrated)
    expect(resumed.answers[originalId]).toEqual(saved.answers[originalId])
    expect(resumed.completedAt).toBe(saved.completedAt ? 39 + added.length : undefined)
  }
})

describe('textbook learning state', () => {
  it('groups published textbook units into ordered chapters', () => {
    const publishedUnits = builtInTextbookUnits.filter((candidate) => candidate.status === 'published')
    const chapters = groupTextbookUnitsByChapter(publishedUnits)
    expect(chapters).toHaveLength(2)
    expect(chapters[0]).toMatchObject({
      chapterId: 'physics-ch01-motion',
      chapterNumber: '1',
      chapterTitle: '物体の運動',
    })
    expect(chapters[0].units.map((candidate) => candidate.chapter?.unitCode)).toEqual(['1A', '1B', '1C', '1D', '1E', '1F', '1G'])
    expect(chapters[1]).toMatchObject({
      chapterId: 'math-ch03-sets-propositions',
      chapterNumber: '3',
      chapterTitle: '集合と命題',
    })
    expect(chapters[1].units.map((candidate) => candidate.unitId)).toEqual(['math-sets'])
  })

  it('normalizes spacing, unicode minus and vector marks for formula entry', () => {
    expect(normalizeTextbookAnswer(' r₂ − r₁ ')).toBe(normalizeTextbookAnswer('r2-r1'))
    expect(isTextbookAnswerCorrect(formulaItem, formulaItem.answer.replace(/ /g, ''))).toBe(true)
  })

  it('builds stable scaffolded options while preserving the correct answer', () => {
    const choices = getTextbookChoices(unit, firstItem)
    expect(firstItem.scaffoldLevel).toBe('strong')
    expect(choices).toContain(firstItem.answer)
    expect(choices).toHaveLength(2)
    expect(getTextbookChoices(unit, firstItem)).toEqual(choices)

    const medium = builtInTextbookUnits.flatMap((candidate) => candidate.sections[0].items)
      .find((item) => item.scaffoldLevel === 'medium')!
    const light = builtInTextbookUnits.flatMap((candidate) => candidate.sections[0].items)
      .find((item) => item.scaffoldLevel === 'light')!
    const mediumUnit = builtInTextbookUnits.find((candidate) => candidate.sections[0].items.some((item) => item.id === medium.id))!
    const lightUnit = builtInTextbookUnits.find((candidate) => candidate.sections[0].items.some((item) => item.id === light.id))!

    expect(getTextbookChoices(mediumUnit, medium)).toHaveLength(3)
    expect(getTextbookChoices(lightUnit, light)).toHaveLength(4)
    expect(getTextbookChoices(mediumUnit, medium)).toContain(medium.answer)
    expect(getTextbookChoices(lightUnit, light)).toContain(light.answer)
  })

  it('keeps a wrong choice unresolved and resolves only after a correct retry', () => {
    const wrong = firstItem.choices!.find((choice) => choice !== firstItem.answer)!
    const wrongProgress = answerTextbookItem(undefined, unit, firstItem, wrong, 1000)
    const wrongRecord = wrongProgress.answers[firstItem.id]

    expect(wrongRecord.isFirstCorrect).toBe(false)
    expect(wrongRecord.firstValue).toBe(wrong)
    expect(wrongRecord.value).toBe(wrong)
    expect(wrongRecord.resolved).toBe(false)
    expect(wrongRecord.attemptCount).toBe(1)
    expect(isTextbookItemResolved(firstItem, wrongRecord)).toBe(false)
    expect(textbookUnitProgress(unit, wrongProgress).completed).toBe(0)

    const correctedProgress = answerTextbookItem(wrongProgress, unit, firstItem, firstItem.answer, 2000)
    const correctedRecord = correctedProgress.answers[firstItem.id]

    expect(correctedRecord.isFirstCorrect).toBe(false)
    expect(correctedRecord.firstValue).toBe(wrong)
    expect(correctedRecord.value).toBe(firstItem.answer)
    expect(correctedRecord.resolved).toBe(true)
    expect(correctedRecord.attemptCount).toBe(2)
    expect(isTextbookItemResolved(firstItem, correctedRecord)).toBe(true)
    expect(textbookUnitProgress(unit, correctedProgress).completed).toBe(1)
  })

  it('ignores stale progress when the textbook revision changes', () => {
    const stale = {
      unitId: unit.unitId,
      unitRevision: unit.revision - 1,
      startedAt: 10,
      updatedAt: 20,
      answers: {
        [firstItem.id]: {
          itemId: firstItem.id,
          value: firstItem.answer,
          firstValue: firstItem.answer,
          isFirstCorrect: true,
          resolved: true,
          attemptCount: 1,
          firstAnsweredAt: 10,
          lastAnsweredAt: 20,
        },
      },
    }

    expect(textbookUnitProgress(unit, stale).completed).toBe(0)

    const refreshed = answerTextbookItem(stale, unit, firstItem, firstItem.answer, 1000)
    expect(refreshed.unitRevision).toBe(unit.revision)
    expect(refreshed.startedAt).toBe(1000)
    expect(Object.keys(refreshed.answers)).toEqual([firstItem.id])
  })

  it('rejects resolved-wrong records while preserving first-correct records', () => {
    const wrong = firstItem.choices!.find((choice) => choice !== firstItem.answer)!
    const legacyWrong = {
      itemId: firstItem.id,
      value: wrong,
      firstValue: wrong,
      isFirstCorrect: false,
      resolved: true,
      attemptCount: 1,
      firstAnsweredAt: 1,
      lastAnsweredAt: 1,
    }
    const legacyCorrect = {
      ...legacyWrong,
      value: firstItem.answer,
      firstValue: firstItem.answer,
      isFirstCorrect: true,
    }

    expect(isTextbookItemResolved(firstItem, legacyWrong)).toBe(false)
    expect(isTextbookItemResolved(firstItem, legacyCorrect)).toBe(true)
  })
})


describe('N12 P-003 revision-3 start-over with historical archive', () => {
  const lesson = mathNumbersN12Unit
  const getItem = (id: string) => lesson.sections[0].items.find(item => item.id === id)!
  const oldAnswer = (id: string, value: string, resolved = true) => ({
    itemId: id, value, firstValue: value, isFirstCorrect: resolved, resolved,
    attemptCount: resolved ? 1 : 2, firstAnsweredAt: 100, lastAnsweredAt: 200,
  })
  const oldProgress = (revision: 1 | 2): TextbookUnitProgress => ({
    unitId: lesson.unitId,
    unitRevision: revision,
    startedAt: 50,
    updatedAt: 200,
    completedAt: 300,
    ...(revision === 2 ? { migratedFromRevision: 1, previousRevisionCompletedAt: 280 } : {}),
    answers: {
      'n12-01': oldAnswer('n12-01', getItem('n12-01').answer),
      'n12-01a': oldAnswer('n12-01a', '-7<2x'),
      'n12-02': oldAnswer('n12-02', getItem('n12-02').answer),
      'n12-03': oldAnswer('n12-03', '一つ目を満たすから適する', false),
      ...(revision === 2 ? { 'n12-p002-q01-coef': oldAnswer('n12-p002-q01-coef', '2') } : {}),
    },
  })

  it.each([1, 2] as const)('archives every v%d answer and presents zero of 35 as complete', (revision) => {
    const previous = oldProgress(revision)
    const projection = effectiveTextbookProgress(lesson, previous)!
    expect(projection.unitRevision).toBe(3)
    expect(projection.migratedFromRevision).toBe(revision)
    expect(projection.completedAt).toBeUndefined()
    expect(projection.answers).toEqual({})
    expect(projection.archivedRevisions?.[revision].answers).toEqual(previous.answers)
    expect(projection.archivedRevisions?.[revision].completedAt).toBe(300)
    expect(projection.archivedRevisions?.[revision].answers['n12-03'].attemptCount).toBe(2)
    expect(textbookUnitProgress(lesson, previous)).toEqual({ completed: 0, total: 35, percent: 0 })
    expect(effectiveTextbookProgress(lesson, projection)).toBe(projection)
    expect(effectiveTextbookProgress(lesson, previous)).toEqual(projection)
  })

  it('preserves prior v2 records after first response, after reload-style reads, and after another response', () => {
    const v2 = oldProgress(2)
    const first = getItem('n12-p002-q01-coef')
    const afterFirst = answerTextbookItem(v2, lesson, first, first.answer, 500)
    expect(afterFirst.unitRevision).toBe(3)
    expect(afterFirst.answers[first.id].value).toBe('2')
    expect(afterFirst.answers['n12-01']).toBeUndefined()
    expect(afterFirst.archivedRevisions?.['2'].answers['n12-01']).toEqual(v2.answers['n12-01'])
    expect(afterFirst.archivedRevisions?.['2'].answers['n12-01a']).toEqual(v2.answers['n12-01a'])
    expect(textbookUnitProgress(lesson, afterFirst).completed).toBe(1)

    const reloaded = effectiveTextbookProgress(lesson, afterFirst)!
    expect(reloaded).toBe(afterFirst)
    const second = getItem('n12-p002-q01-const')
    const afterSecond = answerTextbookItem(reloaded, lesson, second, second.answer, 600)
    expect(afterSecond.answers[first.id].value).toBe('2')
    expect(afterSecond.answers[second.id].value).toBe('-7')
    expect(afterSecond.archivedRevisions).toEqual(afterFirst.archivedRevisions)
    expect(textbookUnitProgress(lesson, afterSecond).completed).toBe(2)
  })

  it('manual restart wipes only current N12 answers while retaining old version archive', () => {
    const v2 = oldProgress(2)
    const first = getItem('n12-p002-q01-coef')
    const active = answerTextbookItem(v2, lesson, first, first.answer, 500)
    const restarted = resetTextbookUnitProgress(lesson, active, 700)!
    expect(restarted.answers).toEqual({})
    expect(restarted.startedAt).toBe(700)
    expect(restarted.unitRevision).toBe(3)
    expect(restarted.archivedRevisions).toEqual(active.archivedRevisions)
    expect(restarted.completedAt).toBeUndefined()
    expect(textbookUnitProgress(lesson, restarted).completed).toBe(0)
    expect(resetTextbookUnitProgress(lesson, v2, 701)?.archivedRevisions?.['2'].answers)
      .toEqual(v2.answers)
  })

  it('keeps ordinary other-unit revision invalidation and historical P-002 migration', () => {
    const stale = oldProgress(1)
    expect(effectiveTextbookProgress(unit, { ...stale, unitId: unit.unitId, unitRevision: unit.revision - 1 }))
      .toBeUndefined()
    expect(resetTextbookUnitProgress(unit, stale, 1000)).toBeUndefined()
    const historicalV2 = { ...lesson, revision: 2 }
    const p002 = effectiveTextbookProgress(historicalV2, stale)!
    expect(p002.unitRevision).toBe(2)
    expect(p002.answers).toEqual(stale.answers)
    expect(p002.previousRevisionCompletedAt).toBe(300)
  })
})


describe('W-MATH-005/P-002: N01/N03-only v1 to v2 answer preservation', () => {
  const cases = [
    { lesson: mathNumbersN01Unit, source: n01SourceToItemIds,
      tokens: ['n01-r3-q07-x2coef', 'n01-r3-q07-xcoef', 'n01-r3-q07-const'], total: 18 },
    { lesson: mathNumbersN03Unit, source: n03SourceToItemIds,
      tokens: ['n03-r3-q10-p1', 'n03-r3-q10-p2', 'n03-r3-q10-p3', 'n03-r3-q10-p4'], total: 17 },
  ]

  for (const { lesson, source, tokens, total } of cases) {
    it(lesson.unitId + ': preserves all original completion and attempts, while seven-hole family is unanswered', () => {
      const ids = Object.values(source).flat()
      const answers = Object.fromEntries(ids.map(id => {
        const item = lesson.sections[0].items.find(candidate => candidate.id === id)!
        return [id, {
          itemId: id, value: item.answer, firstValue: item.answer, isFirstCorrect: true,
          resolved: true, attemptCount: 3, firstAnsweredAt: 100, lastAnsweredAt: 200,
        }]
      }))
      const old: TextbookUnitProgress = {
        unitId: lesson.unitId, unitRevision: 1, startedAt: 80,
        updatedAt: 200, completedAt: 300, answers,
      }
      const migrated = effectiveTextbookProgress(lesson, old)!
      expect(migrated.unitRevision).toBe(2)
      expect(migrated.migratedFromRevision).toBe(1)
      expect(migrated.previousRevisionCompletedAt).toBe(300)
      expect(migrated.completedAt).toBeUndefined()
      expect(migrated.answers).toEqual(old.answers)
      expect(migrated.startedAt).toBe(80)
      expect(textbookUnitProgress(lesson, old)).toMatchObject({ completed: ids.length, total })
      expect(effectiveTextbookProgress(lesson, migrated)).toBe(migrated)
      for (const id of tokens) expect(migrated.answers[id]).toBeUndefined()

      let active = old
      tokens.forEach((id, index) => {
        const item = lesson.sections[0].items.find(candidate => candidate.id === id)!
        active = answerTextbookItem(active, lesson, item, item.answer, 400 + index)
      })
      expect(textbookUnitProgress(lesson, active)).toMatchObject({ completed: total, total, percent: 100 })
      expect(active.completedAt).toBeDefined()
      expect(active.previousRevisionCompletedAt).toBe(300)
      expect(active.answers[ids[0]].attemptCount).toBe(3)
      expect(effectiveTextbookProgress(lesson, active)).toBe(active)
    })

    it(lesson.unitId + ': wrong old answers and unrelated revision never become solved', () => {
      const id = Object.values(source).flat()[0]
      const item = lesson.sections[0].items.find(candidate => candidate.id === id)!
      const wrong = {
        itemId: id, value: 'wrong', firstValue: 'wrong',
        isFirstCorrect: false, resolved: true,
        attemptCount: 2, firstAnsweredAt: 100, lastAnsweredAt: 200,
      }
      const old: TextbookUnitProgress = {
        unitId: lesson.unitId, unitRevision: 1, startedAt: 100, updatedAt: 200,
        answers: { [id]: wrong },
      }
      const migrated = effectiveTextbookProgress(lesson, old)!
      expect(migrated.answers[id]).toEqual(wrong)
      expect(textbookUnitProgress(lesson, old).completed).toBe(0)
      const corrected = answerTextbookItem(old, lesson, item, item.answer, 400)
      expect(corrected.answers[id].firstValue).toBe('wrong')
      expect(corrected.answers[id].attemptCount).toBe(3)
      expect(textbookUnitProgress(lesson, corrected).completed).toBe(1)
      expect(effectiveTextbookProgress(lesson, { ...old, unitRevision: 0 })).toBeUndefined()
      expect(effectiveTextbookProgress(lesson, { ...old, unitId: 'math-numbers-expressions-n02' })).toBeUndefined()
    })
  }

  it('keeps already-released N09 restart and N12 35-stage archive behavior', () => {
    const n09old: TextbookUnitProgress = {
      unitId: mathNumbersN09Unit.unitId, unitRevision: 1, startedAt: 10, updatedAt: 20,
      completedAt: 30, answers: {},
    }
    const n09 = effectiveTextbookProgress(mathNumbersN09Unit, n09old)!
    expect(n09.answers).toEqual({})
    expect(n09.archivedRevisions?.['1'].completedAt).toBe(30)
    expect(textbookUnitProgress(mathNumbersN09Unit, n09old).total).toBe(18)

    const n12old: TextbookUnitProgress = { ...n09old, unitId: mathNumbersN12Unit.unitId, unitRevision: 2 }
    const n12 = effectiveTextbookProgress(mathNumbersN12Unit, n12old)!
    expect(n12.unitRevision).toBe(3)
    expect(n12.answers).toEqual({})
    expect(n12.archivedRevisions?.['2'].completedAt).toBe(30)
    expect(textbookUnitProgress(mathNumbersN12Unit, n12old).total).toBe(35)
  })
})
