import { describe, expect, it } from 'vitest'
import type { Question } from '../../domain/questionSchema'
import * as adapter from './adapter'
import { mathPracticeTargetsForQuestion } from './presentation'

const quadraticQuestions = (locale: 'ja' | 'zh') => Object.entries(adapter)
  .filter(([name, list]) => name.startsWith('mathPracticeQuadratic') && name.endsWith('Zh') === (locale === 'zh') && Array.isArray(list))
  .flatMap(([, list]) => list as Question[])

describe('the chapter-wide derivation revision', () => {
  it('covers every new chapter question and every minor part in both languages', () => {
    for (const locale of ['ja', 'zh'] as const) {
      const questions = quadraticQuestions(locale)
      let partCount = 0
      expect(questions).toHaveLength(127)
      for (const question of questions) {
        for (const target of mathPracticeTargetsForQuestion(question.questionId)) {
          partCount++
          const steps = target.blankIds.map(id => question.learning.blanks[question.questionId + '-' + id])
          expect(steps.every(Boolean), question.questionId + '/' + target.id).toBe(true)
          expect(steps.some(step => step.derivation), question.questionId + '/' + target.id).toBe(true)
          for (const step of steps) {
            expect(step.prompt, step.id).not.toMatch(/^(使う条件は|求める結果は|先に確定する式や条件は|求める式や値は)？$/)
          }
        }
      }
      expect(partCount).toBe(309)
    }
  })

  it('ties the five added late-chapter decisions to existing scoring in each language', () => {
    const ids = [
      'math-practice-222-p1-include-left-boundary',
      'math-practice-quadratic-review-a-13-p2-remaining-constant',
      'math-practice-quadratic-review-a-16-p1-nonnegative-substitution',
      'math-practice-quadratic-review-b-22-p1-strict-overlap-left',
      'math-practice-quadratic-review-b-24-p1-discriminant-in-a',
    ]
    const languages = (['ja', 'zh'] as const).map(locale =>
      Object.assign({}, ...quadraticQuestions(locale).map(question => question.learning.blanks)) as Question['learning']['blanks'])
    for (const id of ids) {
      const [ja, zh] = languages.map(blanks => blanks[id])
      expect(ja.derivation?.expression).toBeDefined()
      expect(zh.correctOptionIds).toEqual(ja.correctOptionIds)
    }
  })
})
