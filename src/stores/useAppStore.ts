import { recordSign, scorePractice } from '../data/mathPractice/countingStepsV7'
import { countingQuestionAtRevision } from '../data/mathPractice/adapter'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { builtInQuestions, getBuiltInQuestion, japanesePracticeQuestions } from '../data/questions'
import { builtInQuestionsZh } from '../data/questions.zh'
import { acuteTrigA1UnitId } from '../data/textbook/math/geometry/acuteTrigA1Lesson'
import { acuteTrigA4A5UnitId } from '../data/textbook/math/geometry/acuteTrigA4A5Lesson'
import { acuteTrigA2A3UnitId } from '../data/textbook/math/geometry/acuteTrigA2A3Lesson'
import { countingPracticeProgress, isBuiltInCountingQuestionId } from '../data/mathPractice/countingPracticePresentation'
import { countingReviewNumber } from '../data/mathPractice/countingReviewIdentity'
import type { LearningAttempt, LearningSession, SimulationAttempt, SimulationSession } from '../domain/attempts'
import { activateLearningBlank, createLearningSession, recordExplanationOpen, recordExplanationRead, revisitLearningBlank, toLearningAttempt } from '../domain/learning'
import type { LearningVariant, Question } from '../domain/questionSchema'
import { answerTextbookItem, answerTextbookConstruction, answerTextbookConstructionV2, resetTextbookUnitProgress, textbookUnitProgress, type TextbookUnitProgress } from '../domain/textbook'
import { nestedStorageScope, nestedStoragePrefix, isLegacyNestedStorageKey, type NestedLedger } from '../domain/nestedLesson'
import type { TextbookUnit } from '../domain/textbookSchema'
import { scoreSimulation } from '../domain/scoring'
import { answerSimulationItem, createSimulationSession, setSimulationQuestion, toggleSimulationReview } from '../domain/simulation'
import type { AppLanguage } from '../i18n/types'

export type UserSettings = {
  displayName: string
  defaultSubject: Question['subject']
  reduceMotion: boolean
  showTimer: boolean
  language: AppLanguage
}

type AppState = {
  learningSessions: Record<string, LearningSession>
  learningAttempts: LearningAttempt[]
  countingDraftArchive?: LearningSession[]
  restartCounting: (sessionId: string) => string | undefined
  simulationSessions: Record<string, SimulationSession>
  simulationAttempts: SimulationAttempt[]
  textbookProgress: Record<string, TextbookUnitProgress>
  customQuestions: Question[]
  settings: UserSettings
  startLearning: (questionId: string, variant: LearningVariant) => string
  saveCountingCheckpoint: (session: LearningSession, checkpoint?: string) => void
  recordCountingSign: (sessionId: string, choice: number, step?: number) => void
  answerLearning: (sessionId: string, blankId: string, selectedOptionIds: string[]) => void
  advanceCountingSubproblem: (sessionId: string) => void
  activateLearning: (sessionId: string, blankId: string) => void
  openLearningExplanation: (sessionId: string, blankId: string) => void
  closeLearningExplanation: (sessionId: string, blankId: string, readMs: number) => void
  revisitLearning: (sessionId: string, blankId: string) => void
  answerTextbook: (unit: TextbookUnit, itemId: string, value: string) => void
  answerConstructionV2: (unit: TextbookUnit, parentId: string, partId: string, choiceId: string, eventId: string) => void
  answerConstruction: (unit: TextbookUnit, parentId: string, partId: string, value: string, eventId: string) => void
  resetTextbookUnit: (unitId: string, unit?: TextbookUnit) => void
  syncNestedTextbook: (unit: TextbookUnit, ledger: NestedLedger, resetAt?: number, oldArchive?: TextbookUnitProgress) => void
  startSimulation: (questionIds: string[], timeMode: SimulationSession['timeMode']) => string
  answerSimulation: (sessionId: string, itemId: string, selectedOptionIds: string[], numericValue?: number) => void
  toggleSimulationReview: (sessionId: string, itemId: string) => void
  goToSimulationQuestion: (sessionId: string, index: number) => void
  submitSimulation: (sessionId: string, timedOut?: boolean) => void
  setCustomQuestions: (questions: Question[]) => void
  setSettings: (settings: Partial<UserSettings>) => void
  resetProgress: () => void
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function findQuestion(state: Pick<AppState, 'customQuestions' | 'settings'>, questionId: string, revision?: number) {
  if (isBuiltInCountingQuestionId(questionId)) {
    const language = revision === 6 || revision === 7 ? 'ja' : state.settings.language
    const item = language === 'zh'
      ? builtInQuestionsZh.find((candidate) => candidate.questionId === questionId)
      : getBuiltInQuestion(questionId)
    if (!item || revision === undefined) return item
    const saved = countingQuestionAtRevision(item, revision, language)
    return saved.revision === revision ? saved : undefined
  }
  return state.customQuestions.find((question) => question.questionId === questionId) ?? getBuiltInQuestion(questionId)
}

export const useAppStore = create<AppState>()(persist((set, get) => ({
  learningSessions: {},
  learningAttempts: [],
  simulationSessions: {},
  simulationAttempts: [],
  textbookProgress: {},
  customQuestions: [],
  settings: { displayName: '学習者', defaultSubject: 'math-1a', reduceMotion: false, showTimer: true, language: 'ja' },
  startLearning: (questionId, variant) => {
    const state = get()
    const question = findQuestion(state, questionId) ?? builtInQuestions[0]
    const isCountingReview = countingReviewNumber(question.questionId) !== null
    if (isBuiltInCountingQuestionId(question.questionId)) {
      const saved = Object.values(state.learningSessions).reverse().find((session) =>
        session.questionId === question.questionId && session.questionRevision === question.revision && !session.completedAt
        && (!isCountingReview || session.variant === variant),
      )
      if (saved) return saved.sessionId
    }
    const sessionId = makeId('learn')
    const session = createLearningSession(question, variant, Date.now(), sessionId)
    set((state) => ({ learningSessions: { ...state.learningSessions, [sessionId]: session } }))
    return sessionId
  },
  restartCounting: (sessionId) => {
    const state = get()
    const current = state.learningSessions[sessionId]
    if (!current || !isBuiltInCountingQuestionId(current.questionId)) return
    const question = findQuestion(state, current.questionId, current.questionRevision)
    if (!question || question.revision !== current.questionRevision) return

    // Keep unfinished attempts out of the resume list and completed results at their original URLs.
    const nextId = current.completedAt ? makeId('learn') : sessionId
    // Distinguish a reset from a reload even when both starts fall in one millisecond.
    const now = Date.now()
    const startedAt = (current.questionRevision === 6 || current.questionRevision === 7) && now === current.startedAt ? now + 1 : now
    const fresh = createLearningSession(question, current.variant, startedAt, nextId)
    const keepDraft = !current.completedAt && Object.keys(current.answers).length > 0
    set({
      learningSessions: { ...state.learningSessions, [nextId]: fresh },
      countingDraftArchive: keepDraft ? [...(state.countingDraftArchive ?? []), current] : state.countingDraftArchive,
    })
    return nextId
  },
  saveCountingCheckpoint: (session, checkpoint) => {
    if (session.questionRevision !== 7 || session.completedAt != null ||
        !isBuiltInCountingQuestionId(session.questionId) ||
        session.countingCheckpoint === checkpoint ||
        get().learningSessions[session.sessionId] !== session) return
    set(state => ({
      learningSessions: {
        ...state.learningSessions,
        [session.sessionId]: { ...session, countingCheckpoint: checkpoint },
      },
    }))
  },
  recordCountingSign: (sessionId, choice, step) => set(state => {
    const s = state.learningSessions[sessionId]
    if (!s) return state
    const next = recordSign(s, choice, step)
    return next === s ? state : { learningSessions: { ...state.learningSessions, [sessionId]: next } }
  }),
  answerLearning: (sessionId, blankId, selectedOptionIds) => set((state) => {
    const session = state.learningSessions[sessionId]
    const question = session ? findQuestion(state, session.questionId, session.questionRevision) : undefined
    if (!session || !question) return state
    const counting = countingPracticeProgress(session)
    if (counting && !counting.blankIds.includes(blankId)) return state
    let updated = scorePractice(session, question, blankId, selectedOptionIds, Date.now())
    if (updated === session) return state
    if (session.countingCheckpoint && updated.answers[blankId]?.resolved) {
      updated = { ...updated, countingCheckpoint: undefined }
    }
    const attempt = toLearningAttempt(updated)
    const alreadySaved = state.learningAttempts.some((candidate) => candidate.sessionId === sessionId)
    return {
      learningSessions: { ...state.learningSessions, [sessionId]: updated },
      learningAttempts: attempt && !alreadySaved ? [...state.learningAttempts, attempt] : state.learningAttempts,
    }
  }),
  advanceCountingSubproblem: (sessionId) => set((state) => {
    const session = state.learningSessions[sessionId]
    const counting = session && countingPracticeProgress(session)
    if (!counting?.canAdvance) return state
    return {
      learningSessions: {
        ...state.learningSessions,
        [sessionId]: { ...session, countingSubproblemIndex: counting.index + 1 },
      },
    }
  }),
  activateLearning: (sessionId, blankId) => set((state) => {
    const session = state.learningSessions[sessionId]
    const question = session ? findQuestion(state, session.questionId, session.questionRevision) : undefined
    if (!session || !question) return state
    return { learningSessions: { ...state.learningSessions, [sessionId]: activateLearningBlank(session, question, blankId) } }
  }),
  openLearningExplanation: (sessionId, blankId) => set((state) => {
    const session = state.learningSessions[sessionId]
    if (!session) return state
    return { learningSessions: { ...state.learningSessions, [sessionId]: recordExplanationOpen(session, blankId) } }
  }),
  closeLearningExplanation: (sessionId, blankId, readMs) => set((state) => {
    const session = state.learningSessions[sessionId]
    if (!session) return state
    return { learningSessions: { ...state.learningSessions, [sessionId]: recordExplanationRead(session, blankId, readMs) } }
  }),
  revisitLearning: (sessionId, blankId) => set((state) => {
    const session = state.learningSessions[sessionId]
    if (!session) return state
    return { learningSessions: { ...state.learningSessions, [sessionId]: revisitLearningBlank(session, blankId) } }
  }),
  answerTextbook: (unit, itemId, value) => set((state) => {
    const item = unit.sections.flatMap((section) => section.items).find((candidate) => candidate.id === itemId)
    if (!item) return state
    const updated = answerTextbookItem(state.textbookProgress[unit.unitId], unit, item, value, Date.now())
    return { textbookProgress: { ...state.textbookProgress, [unit.unitId]: updated } }
  }),
  answerConstruction: (unit, parentId, partId, value, eventId) => set(state => {
    const updated = answerTextbookConstruction(state.textbookProgress[unit.unitId], unit, parentId, partId, value, eventId, Date.now())
    return updated ? { textbookProgress: { ...state.textbookProgress, [unit.unitId]: updated } } : state
  }),
  answerConstructionV2: (unit, parentId, partId, choiceId, eventId) => set(state => {
    const updated=answerTextbookConstructionV2(state.textbookProgress[unit.unitId],unit,parentId,partId,choiceId,eventId,Date.now())
    return updated ? {textbookProgress:{...state.textbookProgress,[unit.unitId]:updated}} : state
  }),
  resetTextbookUnit: (unitId, unit) => set((state) => {
    const next = { ...state.textbookProgress }
    const archivedReset = unit ? resetTextbookUnitProgress(unit, next[unitId], Date.now()) : undefined
    if (archivedReset) next[unitId] = archivedReset
    else delete next[unitId]
    return { textbookProgress: next }
  }),
  syncNestedTextbook: (unit, ledger, resetAt, oldArchive) => set(state => {
    if (unit.constructionLessonVersion !== 'n0910/1' || ledger.unitId !== unit.unitId || ledger.revision !== unit.revision || ledger.compiledHash !== unit.nestedContract?.compiledHash) return state
    const previous = state.textbookProgress[unit.unitId]
    if (previous?.nestedResetAt !== undefined && (resetAt === undefined || resetAt < previous.nestedResetAt)) return state
    const archives = { ...previous?.archivedRevisions }
    if (previous && previous.unitRevision !== unit.revision) {
      const snapshot = { ...previous }; delete snapshot.archivedRevisions
      archives[String(previous.unitRevision)] = structuredClone(snapshot)
    }
    if (oldArchive && oldArchive.unitId === unit.unitId && oldArchive.unitRevision < unit.revision) {
      Object.assign(archives, oldArchive.archivedRevisions ?? {})
      const snapshot = { ...oldArchive }; delete snapshot.archivedRevisions
      archives[String(oldArchive.unitRevision)] = structuredClone(snapshot)
    }
    const next: TextbookUnitProgress = { unitId: unit.unitId, unitRevision: unit.revision, startedAt: ledger.startedAt, updatedAt: ledger.updatedAt, answers: {}, nestedProgress: structuredClone(ledger), archivedRevisions: archives,
      ...(resetAt !== undefined ? { nestedResetAt: resetAt } : {}), ...(oldArchive?.completedAt !== undefined ? { previousRevisionCompletedAt: oldArchive.completedAt } : previous?.previousRevisionCompletedAt !== undefined ? { previousRevisionCompletedAt: previous.previousRevisionCompletedAt } : {}) }
    const complete = textbookUnitProgress(unit, next)
    if (complete.total && complete.completed === complete.total) next.completedAt = previous?.unitRevision === unit.revision ? previous.completedAt ?? ledger.updatedAt : ledger.updatedAt
    return { textbookProgress: { ...state.textbookProgress, [unit.unitId]: next } }
  }),
  startSimulation: (questionIds, timeMode) => {
    const state = get()
    const questions = questionIds.map((id) => findQuestion(state, id))
      .filter((question): question is Question => Boolean(question?.simulation.items.length))
    if (!questions.length) throw new Error('選択した問題が見つかりません')
    const sessionId = makeId('sim')
    const session = createSimulationSession(questions, timeMode, Date.now(), sessionId)
    set((current) => ({ simulationSessions: { ...current.simulationSessions, [sessionId]: session } }))
    return sessionId
  },
  answerSimulation: (sessionId, itemId, selectedOptionIds, numericValue) => set((state) => {
    const session = state.simulationSessions[sessionId]
    if (!session) return state
    return { simulationSessions: { ...state.simulationSessions, [sessionId]: answerSimulationItem(session, itemId, selectedOptionIds, numericValue, Date.now()) } }
  }),
  toggleSimulationReview: (sessionId, itemId) => set((state) => {
    const session = state.simulationSessions[sessionId]
    if (!session) return state
    return { simulationSessions: { ...state.simulationSessions, [sessionId]: toggleSimulationReview(session, itemId, Date.now()) } }
  }),
  goToSimulationQuestion: (sessionId, index) => set((state) => {
    const session = state.simulationSessions[sessionId]
    if (!session) return state
    return { simulationSessions: { ...state.simulationSessions, [sessionId]: setSimulationQuestion(session, index) } }
  }),
  submitSimulation: (sessionId, timedOut = false) => set((state) => {
    const session = state.simulationSessions[sessionId]
    if (!session || session.submittedAt) return state
    const questions = session.questionIds.map((id) => findQuestion(state, id)).filter((question): question is Question => Boolean(question))
    if (questions.length !== session.questionIds.length) return state
    const submittedAt = Date.now()
    const submittedSession = { ...session, submittedAt, timedOut }
    const attempt: SimulationAttempt = { ...submittedSession, submittedAt, result: scoreSimulation(submittedSession, questions) }
    return {
      simulationSessions: { ...state.simulationSessions, [sessionId]: submittedSession },
      simulationAttempts: [...state.simulationAttempts, attempt],
    }
  }),
  setCustomQuestions: (questions) => set({ customQuestions: questions }),
  setSettings: (partial) => set((state) => ({ settings: { ...state.settings, ...partial } })),
  resetProgress: () => {
    if (typeof localStorage !== 'undefined') {
      const scope = nestedStorageScope()
      const geometryCursorPrefixes = [acuteTrigA1UnitId, acuteTrigA2A3UnitId, acuteTrigA4A5UnitId]
        .map(unitId => `${scope}:textbook:${unitId}:r`)
      for (const key of Object.keys(localStorage)) {
        const isGeometryCursor = geometryCursorPrefixes.some(prefix =>
          key.startsWith(prefix) && /^\d+:screen$/.test(key.slice(prefix.length)))
        if (isGeometryCursor || key.startsWith(nestedStoragePrefix()) || isLegacyNestedStorageKey(key)) localStorage.removeItem(key)
      }
    }
    set({ learningSessions: {}, learningAttempts: [], countingDraftArchive: undefined, simulationSessions: {}, simulationAttempts: [], textbookProgress: {} })
  },
}), {
  // Review deployments use an isolated key; ordinary builds retain the existing history.
  name: import.meta.env.VITE_STORAGE_NAMESPACE || 'kyotsu-step-store',
  version: 1,
  partialize: (state) => ({
    learningSessions: state.learningSessions,
    learningAttempts: state.learningAttempts,
    countingDraftArchive: state.countingDraftArchive,
    simulationSessions: state.simulationSessions,
    simulationAttempts: state.simulationAttempts,
    textbookProgress: state.textbookProgress,
    customQuestions: state.customQuestions,
    settings: state.settings,
  }),
  merge: (persistedState, currentState) => {
    const persisted = persistedState as Partial<AppState>
    return {
      ...currentState,
      ...persisted,
      learningSessions: Object.fromEntries(Object.entries(persisted.learningSessions ?? currentState.learningSessions)
        .map(([id, session]) => [id, migrateCountingSession(session)])),
      settings: { ...currentState.settings, ...persisted.settings },
    }
  },
}))

export function migrateCountingSession(session: LearningSession): LearningSession {
  // Resume in the original catalog. A matching option id alone does not imply equal meaning.
  return session
}

export function getQuestionCatalog(customQuestions: Question[] = [], language: AppLanguage = 'ja') {
  return [
    ...(language === 'zh' ? builtInQuestionsZh : japanesePracticeQuestions),
    ...customQuestions.filter((question) => !isBuiltInCountingQuestionId(question.questionId)),
  ]
}
