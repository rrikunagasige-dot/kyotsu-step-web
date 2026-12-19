import { useAppStore } from '../../../stores/useAppStore'
import type { LearningAttempt, LearningSession } from '../../../domain/attempts'
import type { Question } from '../../../domain/questionSchema'
import { byQuestion, dataQuestion, latestRuns, ready, questionKey, type Exercise } from './catalog'

export function openExercise(ex: Exercise, restartSessionId?: string) {
  const state = useAppStore.getState()
  const latest = latestRuns(state.learningSessions).get(ex.id)
  if (latest && !restartSessionId) return latest.sessionId
  if (latest && !latest.completedAt) {
    if (latest.sessionId === restartSessionId) state.restartDataSession(latest.sessionId)
    return latest.sessionId
  }
  return state.startLearning(questionKey(ex), 'detailed')
}

export function reviewExercise(ex: Exercise) {
  const state = useAppStore.getState()
  const latest = latestRuns(state.learningSessions).get(ex.id)
  if (latest && !latest.completedAt) return latest.sessionId
  return state.startLearning(questionKey(ex), 'selfCheck')
}

export function questionPath(ex: Exercise, inBookOrder = false) {
  return '/learning/session/' + openExercise(ex) + (inBookOrder ? '?order=book' : '')
}

// Only include data-analysis exercises that actually have a record in this browser.
export function withPracticeRecords(questions: Question[], records: LearningSession[]) {
  const ids = new Set(questions.map(q => q.questionId))
  const next: Question[] = []
  for (const run of records) {
    if (ids.has(run.questionId)) continue
    const q = dataQuestion(run.questionId, run.questionRevision)
    if (q && q.revision === run.questionRevision) {
      ids.add(q.questionId)
      next.push(q)
    }
  }
  return next.length ? questions.concat(next) : questions
}

export function practiceLink(id: string) {
  const ex = byQuestion.get(id)
  return ex ? '/learning/data-analysis/' + ex.id : '/learning/setup?question=' + id
}
export function canReview(id: string, language: string) {
  const ex = byQuestion.get(id)
  return !ex || (language === 'ja' && ready(ex))
}

// Tag lookups use a temporary, version-qualified blank key. Persisted attempts,
// source question IDs and history links stay unchanged.
export function practiceAnalysis(questions: Question[], records: LearningAttempt[]) {
  const ids = new Set(questions.map(q => q.questionId))
  const tagged = new Map<string, Question>()
  const seen = new Set<string>()
  const attempts = records.map(run => {
    const id = run.questionId
    if (ids.has(id) || !byQuestion.has(id)) return run
    const q = dataQuestion(id, run.questionRevision)
    if (!q || q.revision !== run.questionRevision) return { ...run, answers: {} }
    const prefix = q.revision + ':'
    if (!seen.has(prefix + id)) {
      const existing = tagged.get(id)
      const keys = Object.entries(q.learning.blanks).map(([key,b]) => [prefix + key, { ...b, id:prefix + key }])
      const skillTags = Array.from(new Set([...(existing?.taxonomy.skillTags ?? []), ...q.taxonomy.skillTags]))
      const base = existing && existing.revision > q.revision ? existing : q
      tagged.set(id, { ...base, taxonomy: { ...base.taxonomy, skillTags },
        learning: { ...base.learning, blanks: { ...existing?.learning.blanks, ...Object.fromEntries(keys) } } })
      seen.add(prefix + id)
    }
    const answers = Object.fromEntries(Object.values(run.answers).map(a =>
      [prefix + a.blankId, { ...a, blankId: prefix + a.blankId }]))
    return { ...run, answers }
  })
  return { catalog: questions.concat([...tagged.values()]), attempts }
}
