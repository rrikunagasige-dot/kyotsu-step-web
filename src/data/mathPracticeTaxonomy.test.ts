import { describe, expect, it } from 'vitest'
import type { Question } from '../domain/questionSchema'
import {
  buildMathCommonTestSummary,
  buildMathPracticeTopicSummary,
  mathCommonTestAreaForQuestion,
  mathPracticeProblemNumber,
  mathPracticeQuestionsForTopic,
  mathPracticeTaxonomy,
  mathPracticeTopicForQuestion,
} from './mathPracticeTaxonomy'
import { mathPracticeCountingCrossTopicReviewQuestions, mathPracticeCountingQuestions, mathPracticePilotQuestions, mathPracticeQuadraticDeterminationQuestions, mathPracticeQuadraticExtremaQuestions, mathPracticeQuadraticGraphQuestions, mathPracticeQuadraticQuestions } from './mathPractice/adapter'

describe('math practice title architecture', () => {
  it('keeps the published Math I topics and lists counting separately in Math A', () => {
    expect(mathPracticeTaxonomy.map((domain) => domain.label.ja)).toEqual([
      '集合と命題',
      '二次関数',
      '場合の数',
    ])
    expect(mathPracticeTaxonomy.flatMap((domain) => domain.topics.map((topic) => topic.label.ja))).toEqual([
      '集合を整理する',
      '条件から命題を読む',
      '命題を証明する',
      '関数とグラフ',
      '2次関数のグラフ',
      '2次関数の最大と最小',
      '2次関数の決定',
      '2次方程式',
      'グラフと共有点',
      'グラフと2次不等式',
      '根の位置と最大・最小',
      '絶対値を含む関数のグラフ',
      '章末演習A',
      '章末演習B',
      '集合の要素の個数',
      '研究｜3つの集合',
      '数え上げと和・積の法則',
      '順列',
      '円順列・重複順列',
      '組合せと同じものを含む順列',
      '研究｜重複を許す選び方',
      '章内確認',
      '確認｜問題6（任意）',
    ])
  })

  it('opens the quadratic topic in source order and keeps it out of Common-Test practice', () => {
    const ordered = mathPracticeQuestionsForTopic(mathPracticeQuadraticQuestions, 'quadratic-foundation')
    expect(ordered.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual([124, 125, 126, 127, 128])
    expect(ordered.every((question) => mathCommonTestAreaForQuestion(question) === null)).toBe(true)
    const graphs = mathPracticeQuestionsForTopic(mathPracticeQuadraticGraphQuestions, 'quadratic-graphs')
    expect(graphs.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual(Array.from({length: 15}, (_, i) => 129 + i))
    expect(graphs.every((question) => mathCommonTestAreaForQuestion(question) === null)).toBe(true)
    const extrema = mathPracticeQuestionsForTopic(mathPracticeQuadraticExtremaQuestions, 'quadratic-extrema')
    expect(extrema.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual(Array.from({ length: 21 }, (_, i) => 144 + i))
    expect(extrema.every((question) => mathCommonTestAreaForQuestion(question) === null)).toBe(true)
    const determination = mathPracticeQuestionsForTopic(mathPracticeQuadraticDeterminationQuestions, 'quadratic-determination')
    expect(determination.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual(Array.from({ length: 9 }, (_, i) => 165 + i))
    expect(determination.every((question) => mathCommonTestAreaForQuestion(question) === null)).toBe(true)
    expect(mathPracticeTopicForQuestion({ subject: 'math-1a', questionId: 'math-practice-quadratic-review-a-13' })).toBe('quadratic-review-a')
    expect(mathPracticeTopicForQuestion({ subject: 'math-1a', questionId: 'math-practice-quadratic-review-b-21' })).toBe('quadratic-review-b')
    expect(mathPracticeTopicForQuestion({ subject: 'math-1a', questionId: 'math-practice-quadratic-review-a-21' })).toBe(null)
  })

  it('keeps the optional research questions separate from regular counting practice', () => {
    const questions = mathPracticeQuestionsForTopic(mathPracticeCountingQuestions, 'counting-foundation')
    expect(questions.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual([12, 13, 14, 15, 16, 17, 18, 19])
    const research = mathPracticeQuestionsForTopic(mathPracticeCountingQuestions, 'counting-research')
    expect(research.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual([20, 21])
    const sumProduct = mathPracticeQuestionsForTopic(mathPracticeCountingQuestions, 'counting-sum-product')
    expect(sumProduct.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual(
      Array.from({ length: 14 }, (_, index) => 22 + index),
    )
    const permutations = mathPracticeQuestionsForTopic(mathPracticeCountingQuestions, 'counting-permutations')
    expect(permutations.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual(
      Array.from({ length: 11 }, (_, index) => 36 + index),
    )
    const circular = mathPracticeQuestionsForTopic(mathPracticeCountingQuestions, 'counting-circular-repeated')
    expect(circular.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual(
      Array.from({ length: 17 }, (_, index) => 47 + index),
    )
    const combinations = mathPracticeQuestionsForTopic(mathPracticeCountingQuestions, 'counting-combinations')
    expect(combinations.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual(
      Array.from({ length: 14 }, (_, index) => 64 + index),
    )
    const repeatedCombinations = mathPracticeQuestionsForTopic(mathPracticeCountingQuestions, 'counting-repeated-combinations')
    expect(repeatedCombinations.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual([78, 79, 80, 81])
    const counting = [...questions, ...research, ...sumProduct, ...permutations, ...circular, ...combinations, ...repeatedCombinations]
    expect(counting).toHaveLength(mathPracticeCountingQuestions.length)
    expect(counting.every((question) => mathCommonTestAreaForQuestion(question) === null && !question.simulation.items.length)).toBe(true)
    const review = mathPracticeQuestionsForTopic(mathPracticeCountingCrossTopicReviewQuestions, 'counting-review')
    const optional = mathPracticeQuestionsForTopic(mathPracticeCountingCrossTopicReviewQuestions, 'counting-review-optional')
    expect(review.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual([1, 2, 3, 4, 5, 7])
    expect(optional.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual([6])
    expect([...review, ...optional].every((question) => question.practiceOnly && question.source.type === 'original'
      && mathCommonTestAreaForQuestion(question) === null)).toBe(true)
  })

  it('maps the reviewed problem-number ranges to those themes', () => {
    const sample = (problemNo: number) => ({
      subject: 'math-1a' as const,
      questionId: `math-practice-${String(problemNo).padStart(3, '0')}`,
    })

    expect(mathPracticeTopicForQuestion(sample(87))).toBe('organize-sets')
    expect(mathPracticeTopicForQuestion(sample(97))).toBe('organize-sets')
    expect(mathPracticeTopicForQuestion(sample(98))).toBe('read-propositions')
    expect(mathPracticeTopicForQuestion(sample(107))).toBe('read-propositions')
    expect(mathPracticeTopicForQuestion(sample(108))).toBe('prove-propositions')
    expect(mathPracticeTopicForQuestion(sample(109))).toBe('read-propositions')
    expect(mathPracticeTopicForQuestion(sample(110))).toBe('prove-propositions')
    expect(mathPracticeTopicForQuestion(sample(117))).toBe('prove-propositions')
    expect(mathPracticeTopicForQuestion(sample(118))).toBe('read-propositions')
    expect(mathPracticeTopicForQuestion(sample(120))).toBe('read-propositions')
  })

  it('keeps the reviewed set/proposition batches while completing the proof theme through 117', () => {
    const summary = buildMathPracticeTopicSummary(mathPracticePilotQuestions)
    expect(summary.counts['organize-sets']).toBe(11)
    expect(summary.counts['read-propositions']).toBe(14)
    expect(summary.counts['prove-propositions']).toBe(9)
    expect(summary.unclassified).toBe(0)
  })

  it('keeps proposition pilots in source order starting from 98', () => {
    const ordered = mathPracticeQuestionsForTopic(mathPracticePilotQuestions, 'read-propositions')
    expect(ordered.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual([98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 109, 118, 119, 120])
  })

  it('opens the proof theme with problem 108 as its first reviewed question', () => {
    const ordered = mathPracticeQuestionsForTopic(mathPracticePilotQuestions, 'prove-propositions')
    expect(ordered.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual([108, 110, 111, 112, 113, 114, 115, 116, 117])
  })

  it('separates the old Common-Test math samples from 4STEP practice', () => {
    const commonTestSamples = [
      {
        subject: 'math-1a' as const,
        questionId: 'math-quadratic-01',
        status: 'published' as const,
        taxonomy: { majorUnit: 'functions' },
      },
      {
        subject: 'math-1a' as const,
        questionId: 'math-statistics-01',
        status: 'published' as const,
        taxonomy: { majorUnit: 'data-analysis' },
      },
    ] as unknown as Question[]

    expect(mathCommonTestAreaForQuestion(commonTestSamples[0])).toBe('quadratic')
    expect(mathCommonTestAreaForQuestion(commonTestSamples[1])).toBe('data-analysis')
    expect(buildMathCommonTestSummary(commonTestSamples).quadratic).toBe(1)
    expect(buildMathCommonTestSummary(commonTestSamples)['data-analysis']).toBe(1)
  })

  it('keeps theme questions in source problem-number order for 1,2,3… navigation', () => {
    const ordered = mathPracticeQuestionsForTopic(mathPracticePilotQuestions, 'organize-sets')
    expect(ordered.map((question) => mathPracticeProblemNumber(question.questionId))).toEqual(
      Array.from({ length: 11 }, (_, index) => 87 + index),
    )
  })
})
