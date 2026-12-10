import type { LearningSession } from '../../domain/attempts'
import { isLearningAnswerResolved } from '../../domain/learning'

type Label = { ja: string; zh: string }
type Region = 'union' | 'left-only' | 'outside' | 'overlap' | 'except-overlap'
type Result = { blankId: string; label: Label; from?: number }
type Subproblem = {
  blanks: readonly string[]
  results?: readonly Result[]
  region?: Region
  excluded?: { blankId: string; region: Region }
}

const problems: Record<number, readonly Subproblem[]> = {
  12: [
    { blanks: ['two-count'] },
    { blanks: ['nine-count'] },
    { blanks: ['common-step', 'common-count'] },
    {
      blanks: ['union-count'],
      region: 'union',
      results: [
        { blankId: 'two-count', label: { ja: '(1) 2の倍数', zh: '(1) 2的倍数' } },
        { blankId: 'nine-count', label: { ja: '(2) 9の倍数', zh: '(2) 9的倍数' } },
        { blankId: 'common-count', label: { ja: '(3) 両方の倍数', zh: '(3) 共同的倍数' } },
      ],
    },
  ],
  13: [
    { blanks: ['eight-count'] },
    { blanks: ['twelve-count'] },
    { blanks: ['non-eight-count'], results: [{ blankId: 'eight-count', label: { ja: '(1) 8の倍数', zh: '(1) 8的倍数' } }] },
    {
      blanks: ['common-step', 'common-count', 'eight-only-count'],
      region: 'left-only',
      results: [{ blankId: 'eight-count', from: 2, label: { ja: '(1) 8の倍数', zh: '(1) 8的倍数' } }],
    },
    {
      blanks: ['union-region', 'neither-count'],
      region: 'outside',
      excluded: { blankId: 'union-region', region: 'union' },
      results: [
        { blankId: 'eight-count', from: 1, label: { ja: '(1) 8の倍数', zh: '(1) 8的倍数' } },
        { blankId: 'twelve-count', from: 1, label: { ja: '(2) 12の倍数', zh: '(2) 12的倍数' } },
        { blankId: 'common-count', from: 1, label: { ja: '(4) 両方の倍数', zh: '(4) 共同的倍数' } },
      ],
    },
    {
      blanks: ['common-region', 'not-both-count'],
      region: 'except-overlap',
      excluded: { blankId: 'common-region', region: 'overlap' },
      results: [{ blankId: 'common-count', from: 1, label: { ja: '(4) 両方の倍数', zh: '(4) 共同的倍数' } }],
    },
  ],
  14: [
    { blanks: ['union-count'], region: 'union' },
    { blanks: ['neither-count'], region: 'outside', results: [{ blankId: 'union-count', label: { ja: '(1) 少なくとも一方に正解', zh: '(1) 至少答对一道' } }] },
    { blanks: ['a-only-count'], region: 'left-only' },
  ],
}

export function countingPracticeQuestionId(problemNo: number) {
  return `math-a-counting-${String(problemNo).padStart(3, '0')}`
}

export function countingPracticeProblemNumber(questionId: string) {
  const match = /^math-a-counting-0(12|13|14)$/.exec(questionId)
  return match ? Number(match[1]) : null
}

export function countingPracticeProgress(session: LearningSession) {
  const problemNo = countingPracticeProblemNumber(session.questionId)
  if (problemNo === null) return null

  const subproblems = problems[problemNo]
  const savedIndex = session.countingSubproblemIndex ?? 0
  const index = Number.isInteger(savedIndex) && savedIndex >= 0 && savedIndex < subproblems.length ? savedIndex : 0
  const subproblem = subproblems[index]
  const fullId = (id: string) => `${session.questionId}-${id}`
  const resolved = (id: string) => isLearningAnswerResolved(session.answers[fullId(id)])
  const nextBlank = subproblem.blanks.findIndex((id) => !resolved(id))
  const complete = nextBlank === -1
  return {
    index,
    blankIds: subproblem.blanks.slice(0, complete ? undefined : nextBlank + 1).map(fullId),
    canAdvance: complete && index < subproblems.length - 1,
    results: (subproblem.results ?? [])
      .filter((result) => resolved(result.blankId) && (complete || nextBlank >= (result.from ?? 0)))
      .map((result) => ({ ...result, blankId: fullId(result.blankId) })),
    figure: subproblem.region && {
      variant: complete ? subproblem.region
        : subproblem.excluded && resolved(subproblem.excluded.blankId) ? subproblem.excluded.region : 'neutral' as const,
      excluded: !complete && Boolean(subproblem.excluded && resolved(subproblem.excluded.blankId)),
    },
  }
}
