// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest'
import { getBuiltInQuestion } from '../data/questions'
import { getQuestionCatalog, useAppStore } from './useAppStore'

const id = 'math-a-counting-review-01'
const answer = id + '-answer'
const reason = id + '-reason'
const check = id + '-check'

describe('counting cross-topic review progress', () => {
  beforeEach(() => useAppStore.setState({ learningSessions: {}, learningAttempts: [], customQuestions: [] }))

  it('keeps the review question ID reserved when a custom copy is stored', () => {
    const builtIn = getBuiltInQuestion(id)!
    const custom = { ...builtIn, title: '追加問題' }
    useAppStore.setState({ customQuestions: [custom] })

    expect(getQuestionCatalog([custom]).filter(question => question.questionId === id)).toEqual([builtIn])
    const sessionId = useAppStore.getState().startLearning(id, 'standard')
    expect(useAppStore.getState().learningSessions[sessionId].questionTitle).toBe(builtIn.title)
  })

  it('accepts reason, substitution, answer and check in order and records hint use and completion once', () => {
    const store = useAppStore.getState()
    const sessionId = store.startLearning(id, 'standard')
    const session = () => useAppStore.getState().learningSessions[sessionId]
    const select = (blankId: string, choice: string) => store.answerLearning(sessionId, blankId, [blankId + '-' + choice])

    select(answer, 'c')
    select(check, 'd')
    expect(session().answers).toEqual({})
    select(reason, 'a')
    select(answer, 'c')
    expect(session().answers[answer]).toBeUndefined()
    const step = id + '-derive-1-answer'
    store.answerLearning(sessionId, step, getBuiltInQuestion(id)!.learning.blanks[step].correctOptionIds)
    select(answer, 'a')
    expect(session().answers[answer]).toMatchObject({ isFirstCorrect: false, explanationOpened: false })
    store.openLearningExplanation(sessionId, answer)
    select(answer, 'c')
    expect(session().answers[answer]).toMatchObject({ isFirstCorrect: false, explanationOpened: true, resolved: true })
    expect(session().answers[check]).toBeUndefined()
    expect(store.startLearning(id, 'standard')).toBe(sessionId)

    select(reason, 'a')
    select(check, 'd')
    select(check, 'd')
    expect(session().completedAt).toBeDefined()
    expect(useAppStore.getState().learningAttempts).toEqual([session()])
  })
})
