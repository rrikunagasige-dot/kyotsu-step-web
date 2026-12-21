// @vitest-environment jsdom
import { expect, it } from 'vitest'
import { countingPracticeProgress, isBuiltInCountingQuestionId } from '../data/mathPractice/countingPracticePresentation'
import { completedCountingReview, countingQuestionAtRevision } from '../data/mathPractice/adapter'
import { countingHeading, countingSentence } from '../data/mathPractice/countingReading'
import { countingExpression, countingUnit } from '../data/mathPractice/countingSteps'
import { countingRulesFirst } from '../data/mathPractice/countingRulesFirst'
import { countingRulesLast } from '../data/mathPractice/countingRulesLast'
import { activeBlankIds, answerLearningBlank, createLearningSession } from '../domain/learning'
import { getQuestionCatalog, migrateCountingSession, useAppStore } from './useAppStore'

const catalog = (lang: 'ja' | 'zh') => getQuestionCatalog([], lang).filter(q => isBuiltInCountingQuestionId(q.questionId))
const rules = { ...countingRulesFirst, ...countingRulesLast }

it('checks both locales, every gate, retry, and the order of all counting subproblems', () => {
  const ja = catalog('ja')
  expect(ja).toHaveLength(77)
  for (const language of ['ja','zh'] as const) {
    let total = 0
    let cards = 0
    let sentences = 0
    for (const q of catalog(language)) {
      const ids = activeBlankIds(q,'standard')
      expect(ids).toEqual(activeBlankIds(ja.find(x => x.questionId === q.questionId)!, 'standard'))
      let s = createLearningSession(q, 'standard', 0, 'test')
      for (const id of ids) {
        let progress = countingPracticeProgress(s)!
        if (progress.canAdvance) {
          s = { ...s, countingSubproblemIndex: progress.index + 1 }
          progress = countingPracticeProgress(s)!
        }
        if (progress.blankIds.length === 1) cards++
        expect(rules[progress.problemNo][progress.index]).toHaveLength(4)
        expect(progress.blankIds.at(-1), q.questionId).toBe(id)
        expect(s.activeBlankId).toBe(id)
        expect(countingHeading(progress.problemNo, language)).toMatch(/[？?]$/)
        const local = id.slice(q.questionId.length + 1)
        const sentence = countingSentence(local, language)
        if (progress.problemNo >= 12 && (!countingExpression(progress.problemNo, local) || sentence)) {
          expect(sentence, id).toMatch(/^[^□]+□[^□]+$/)
          sentences++
        }
        const b = q.learning.blanks[id]
        expect(b.correctOptionIds).toHaveLength(1)
        for (const option of b.options.filter(x => !b.correctOptionIds.includes(x.id))) {
          expect(option.wrongReason?.length).toBeGreaterThan(0)
          s = answerLearningBlank(s,q,id,[option.id],1)
          expect(countingPracticeProgress(s)?.blankIds).toEqual(progress.blankIds)
          expect(s.answers[id].resolved).toBe(false)
        }
        s = answerLearningBlank(s,q,id,b.correctOptionIds,2)
        expect(s.answers[id].resolved).toBe(true)
        total++
      }
      expect(s.completedAt).toBe(2)
      expect(countingPracticeProgress(s)!.index + 1).toBe(rules[countingPracticeProgress(s)!.problemNo].length)
    }
    expect(sentences).toBe(92)
    expect(cards).toBe(166)
    expect(total).toBe(475)
  }
})

it('restores all five published counting editions and keeps the first attempt after a retry', () => {
  let graded = 0
  for (const language of ['ja', 'zh'] as const) {
    const questions = catalog(language)
    expect(questions).toHaveLength(77)
    for (const current of questions) {
      expect(current.revision).toBe(language === 'ja' ? 6 : 5)
      for (const revision of [1, 2, 3, 4, 5]) {
        const prior = countingQuestionAtRevision(current, revision, language)
        expect(prior.questionId).toBe(current.questionId)
        expect(prior.revision).toBe(revision)
        let session = createLearningSession(prior, 'standard', 1, 'prior')
        for (const id of activeBlankIds(prior, 'standard')) {
          const blank = prior.learning.blanks[id]
          const wrong = blank.options.find(option => !blank.correctOptionIds.includes(option.id))!
          session = answerLearningBlank(session, prior, id, [wrong.id], 2)
          expect(migrateCountingSession(session)).toBe(session)
          const restored = migrateCountingSession(JSON.parse(JSON.stringify(session)))
          expect(restored.questionRevision).toBe(revision)
          expect(restored.activeBlankId).toBe(id)
          const saved = countingQuestionAtRevision(current, restored.questionRevision, language)
          session = answerLearningBlank(restored, saved, id, blank.correctOptionIds, 3)
          expect(session.answers[id]).toMatchObject({
            firstSelectedOptionIds: [wrong.id],
            lastSelectedOptionIds: blank.correctOptionIds,
            attemptCount: 2,
            isFirstCorrect: false,
            resolved: true,
          })
          graded++
        }
        expect(session.completedAt).toBe(3)
        expect(session.questionRevision).toBe(revision)
        expect(migrateCountingSession(session)).toBe(session)
      }
    }
  }
  expect(graded).toBe(4480)
})

it('preserves the Japanese sixth edition when a learner switches to Chinese', () => {
  const japanese = new Map(catalog('ja').map(q => [q.questionId, q]))
  for (const chinese of catalog('zh')) {
    const saved = countingQuestionAtRevision(chinese, 6, 'zh')
    expect(saved).toEqual(japanese.get(chinese.questionId))
    expect(countingQuestionAtRevision(saved, 5, 'zh')).toEqual(chinese)
  }
})

it('keeps elementary rules readable and marks the conclusions, not the intermediate factors', () => {
  for (const row of Object.values(rules).flat()) {
    for (const value of row) expect(value).not.toMatch(/[Σ∏⋃]|max\(|min\(|I\(/)
  }
  expect(countingUnit(12, 'union-count', true, 'ja')).toBe('個')
  expect(countingUnit(14, 'a-only-count', true, 'ja')).toBe('人')
  expect(countingUnit(18, 'household-total', true, 'ja')).toBe('世帯')
  expect(countingUnit(28, 'count-three', false, 'ja')).toBe('個')
  expect(countingUnit(28, 'sum-three', true, 'ja')).toBe('')
  expect(countingUnit(66, 'derive-1-diagonal-total', false, 'ja')).toBe('')
  expect(countingUnit(46, 'lex-rank', true, 'ja')).toBe('')
  expect(countingUnit(46, 'lex-rank', true, 'zh')).toBe('')
  expect(countingUnit(66, 'diagonal-total', true, 'ja')).toBe('本')
})

it('replays original review choices and retains the original method on unfinished attempts', () => {
  for (const lang of ['ja', 'zh'] as const) {
    for (let no = 1; no <= 7; no++) {
      const original = completedCountingReview(no, lang)!
      const id = original.questionId
      expect(original.revision).toBe(1)
      expect(activeBlankIds(original, 'standard')).toEqual(['answer','reason','check'].map(key => id + '-' + key))
      let session = createLearningSession(original, 'standard', 0, 'old-review')
      for (const key of ['answer','reason']) {
        const blank = original.learning.blanks[id + '-' + key]
        session = answerLearningBlank(session, original, blank.id, blank.correctOptionIds, 1)
      }
      const migrated = migrateCountingSession(session)
      expect(migrated.activeBlankId).toBe(id + '-check')
      expect(migrated.answers[id + '-reason']).toEqual(session.answers[id + '-reason'])
      expect(migrated.answers[id + '-answer']).toEqual(session.answers[id + '-answer'])
      const done = { ...session, completedAt: 3 }
      expect(migrateCountingSession(done)).toBe(done)
    }
  }
})

it('restarts only the selected counting session and keeps completed attempts intact', () => {
  const initial = useAppStore.getState()
  try {
    for (const q of catalog('ja')) {
      const base = createLearningSession(q, 'standard', 1, 'current')
      const sibling = createLearningSession(q, 'standard', 2, 'other')
      const ids = activeBlankIds(q, base.variant)
      const blank = q.learning.blanks[ids[0]]
      const wrong = blank.options.find(x => !blank.correctOptionIds.includes(x.id))!
      const draft = answerLearningBlank(base, q, blank.id, [wrong.id], 3)
      useAppStore.setState({
        learningSessions: { other: sibling, current: draft }, learningAttempts: [], countingDraftArchive: undefined,
      })
      const store = useAppStore.getState
      expect(store().restartCounting('current')).toBe('current')
      const fresh = store().learningSessions.current
      expect(fresh).toEqual(createLearningSession(q, base.variant, fresh.startedAt, 'current'))
      expect(fresh.startedAt).toBeGreaterThan(3)
      expect(store().countingDraftArchive).toEqual([draft])
      expect(store().learningSessions.other).toBe(sibling)
      expect(store().learningAttempts).toEqual([])
      expect(store().startLearning(q.questionId, base.variant)).toBe('current')
      for (const id of ids) {
        if (countingPracticeProgress(store().learningSessions.current)?.canAdvance) store().advanceCountingSubproblem('current')
        store().answerLearning('current', id, q.learning.blanks[id].correctOptionIds)
      }
      const done = store().learningSessions.current
      expect(done.completedAt).toBeTruthy()
      expect(done.answers[blank.id].isFirstCorrect).toBe(true)
      const next = store().restartCounting('current')!
      expect(store().learningSessions[next].answers).toEqual({})
      expect(store().learningSessions.current).toBe(done)
      expect(store().learningSessions.other).toBe(sibling)
      expect(store().learningAttempts).toEqual([done])
      expect(store().countingDraftArchive).toEqual([draft])
      expect(store().restartCounting('missing')).toBeUndefined()
    }
  } finally {
    useAppStore.setState(initial, true)
  }
})
