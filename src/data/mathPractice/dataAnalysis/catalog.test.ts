import { describe, expect, it } from 'vitest'
import { validateQuestionCatalog } from '../../../domain/questionSchema'
import { activeBlankIds, answerLearningBlank, createLearningSession } from '../../../domain/learning'
import { blankKey, byCode, byQuestion, dataQuestion, exercises, forTopic, optionKey, questionKey, topics } from './catalog'

describe('4STEP normal practice, chapter 5', () => {
  it('adapts the approved units without losing, repeating or reordering any step', () => {
    expect(exercises).toHaveLength(78)
    const numbers = new Set(exercises.map(ex => ex.ref['原本番号']))
    expect([...numbers]).toEqual([
      ...Array.from({ length: 41 }, (_, i) => String(316 + i)), 'A35','A36','A37','A38','B39','B40',
    ])
    expect(exercises.filter(ex => ex.pilot).map(ex => ex.id)).toEqual(['316.1', '316.2', '317.1', '317.2', '317.3', '321'])
    expect(topics.map(t => forTopic(t.id).length)).toEqual([53, 17, 8])
    expect(byCode.size).toBe(exercises.length)
    expect(byQuestion.size).toBe(exercises.length)
    const nodes = exercises.flatMap(ex => ex.nodes)
    expect(new Set(nodes.map(blankKey)).size).toBe(584)
    expect(nodes.flatMap(n => n.options)).toHaveLength(2313)
    const questions = validateQuestionCatalog(exercises.map(ex => dataQuestion(questionKey(ex))))
    questions.forEach((q, i) => {
      expect(q.questionId).toBe(questionKey(exercises[i]))
      expect(activeBlankIds(q, 'detailed')).toEqual(exercises[i].nodes.map(blankKey))
    })
  })

  it('scores every alternative, including every subset in a set-valued decision', () => {
    let subsets = 0
    for (const ex of exercises) {
      const q = dataQuestion(questionKey(ex))!
      let run = createLearningSession(q, 'detailed', 1, ex.id)
      for (const n of ex.nodes) {
        const id = blankKey(n)
        const blank = q.learning.blanks[id]
        expect(run.activeBlankId).toBe(id)
        const multi = n.kind === 'multi'
        const trials = multi
          ? Array.from({ length: 2 ** n.options.length }, (_, mask) =>
              n.options.flatMap((_, i) => mask & (1 << i) ? [i] : []))
          : n.options.map((_, i) => [i])
        if (multi) subsets += trials.length
        let correctCount = 0
        let firstError: string[] | undefined
        for (const trial of trials) {
          const ids = trial.map(optionKey).reverse()
          const expected = multi
            ? n.options.every((o, i) => Boolean(o.checked) === trial.includes(i))
            : n.options[trial[0]].value === n.correct
          const result = answerLearningBlank(run, q, id, ids, 2)
          expect(result.answers[id].resolved, n.id).toBe(expected)
          if (expected) {
            correctCount++
            expect(result.activeBlankId).not.toBe(id)
          } else {
            if (!firstError) firstError = ids
            expect(result.activeBlankId).toBe(id)
            expect(result.completedAt).toBeUndefined()
          }
        }
        expect(correctCount, n.id).toBe(1)
        expect(firstError).toBeDefined()
        const wrong = answerLearningBlank(run, q, id, firstError!, 3)
        run = answerLearningBlank(wrong, q, id, blank.correctOptionIds, 4)
        expect(run.answers[id]).toMatchObject({
          resolved: true, attemptCount: 2, firstSelectedOptionIds: firstError, isFirstCorrect: false,
        })
        expect(answerLearningBlank(run, q, id, firstError!, 5)).toBe(run)
      }
      expect(run.activeBlankId).toBeNull()
      expect(run.completedAt).toBe(4)
    }
    expect(subsets).toBe(248)
  })
})
