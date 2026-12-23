import { stepIds } from './countingSteps'
import type { LearningSession } from '../../domain/attempts'
import { isLearningAnswerResolved } from '../../domain/learning'
import { countingResearchFigureState } from './countingResearchPresentation'
import { countingReviewNumber } from './countingReviewIdentity'

type Label = { ja: string; zh: string }
type Region = 'union' | 'left-only' | 'outside' | 'overlap' | 'except-overlap'
  | 'left' | 'nested' | 'covered' | 'nested-outside' | 'covered-zero'
type Result = {
  blankId: string
  label: Label
  from?: number
  through?: number
  referenceId?: string
  value?: string
  detail?: Label
  valueOnExpand?: boolean
}
type Subproblem = {
  blanks: readonly string[]
  results?: readonly Result[]
  region?: Region
  excluded?: { blankId: string; region: Region }
  figureStages?: readonly { blankId: string; region: Region }[]
}

const setLabels: Record<number, readonly [Label, Label]> = {
  12: [{ ja: '2の倍数', zh: '2的倍数' }, { ja: '9の倍数', zh: '9的倍数' }],
  13: [{ ja: '8の倍数', zh: '8的倍数' }, { ja: '12の倍数', zh: '12的倍数' }],
  14: [{ ja: 'Aの正解者', zh: '答对A的人' }, { ja: 'Bの正解者', zh: '答对B的人' }],
  15: [{ ja: '集合A', zh: '集合A' }, { ja: '集合B', zh: '集合B' }],
  17: [{ ja: '数学の合格者', zh: '数学合格者' }, { ja: '英語の合格者', zh: '英语合格者' }],
  18: [{ ja: 'Aを購読する世帯', zh: '订阅A的住户' }, { ja: 'Bを購読する世帯', zh: '订阅B的住户' }],
  19: [{ ja: '風邪薬を持つ人', zh: '带感冒药的人' }, { ja: '胃薬を持つ人', zh: '带胃药的人' }],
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
  15: [
    { blanks: ['neither-count'], region: 'outside' },
    { blanks: ['a-only-count'], region: 'left-only' },
    {
      blanks: ['a-count'], region: 'left',
      results: [{ blankId: 'a-only-count', label: { ja: '(2) Aだけの部分', zh: '(2) 只属于A的部分' } }],
    },
  ],
  16: [
    { blanks: ['range-total', 'multiples-eleven', 'non-eleven'] },
    {
      blanks: ['common-step', 'multiples-both', 'eleven-only'],
      results: [{ blankId: 'multiples-eleven', from: 2, label: { ja: '(1) 11の倍数', zh: '(1) 11的倍数' } }],
    },
  ],
  17: [
    { blanks: ['union-count', 'both-count'], region: 'overlap', figureStages: [{ blankId: 'union-count', region: 'union' }] },
    {
      blanks: ['math-only'], region: 'left-only',
      results: [{ blankId: 'both-count', label: { ja: '(1) 両方に合格した人数', zh: '(1) 两科都合格的人数' } }],
    },
  ],
  18: [
    { blanks: ['a-only-percent'], region: 'left-only' },
    { blanks: ['neither-percent', 'household-total'], region: 'outside',
      figureStages: [{ blankId: 'neither-percent', region: 'outside' }],
    },
  ],
  19: [
    { blanks: ['both-max', 'both-min'], region: 'covered', figureStages: [{ blankId: 'both-max', region: 'nested' }] },
    {
      blanks: ['neither-expression', 'neither-max', 'neither-min'],
      region: 'covered-zero',
      figureStages: [{ blankId: 'neither-max', region: 'nested-outside' }],
      results: [
        { blankId: 'both-max', from: 1, through: 1, label: { ja: '(1) 両方の最大人数', zh: '(1) 两种药都带的最大人数' } },
        { blankId: 'both-min', from: 2, label: { ja: '(1) 両方の最小人数', zh: '(1) 两种药都带的最小人数' } },
      ],
    },
  ],
  20: [
    { blanks: ['single-counts', 'pair-divisors', 'pair-counts', 'triple-count', 'triple-correction', 'union-total'] },
    {
      blanks: ['excluded-region', 'remaining-total'],
      results: [
        { blankId: 'single-counts', from: 1, label: { ja: '2の倍数だけを参照', zh: '只查看2的倍数' }, detail: { ja: '2×50＝100なので、2の倍数は50個。', zh: '2×50＝100，所以2的倍数有50个。' }, value: '50' },
        { blankId: 'pair-counts', referenceId: 'pair-ab-count', from: 1, label: { ja: '2と3の共通', zh: '2与3的共同倍数' }, detail: { ja: '6×16＝96。次の倍数は100を超える。', zh: '6×16＝96，下一个倍数超过100。' }, value: '16' },
        { blankId: 'pair-counts', referenceId: 'pair-ca-count', from: 1, label: { ja: '7と2の共通', zh: '7与2的共同倍数' }, detail: { ja: '14×7＝98。次の倍数は100を超える。', zh: '14×7＝98，下一个倍数超过100。' }, value: '7' },
        { blankId: 'triple-count', from: 1, label: { ja: '三つの共通', zh: '三个集合的交集' } },
      ],
    },
  ],
  21: [
    { blanks: ['pair-sum-rule', 'pair-sum-values', 'total-repetitions', 'visit-count-total', 'city-counts'] },
    {
      blanks: ['union-people', 'triple-equation', 'triple-people'],
      results: [{ blankId: 'visit-count-total', from: 1, label: { ja: '都市別の延べ人数', zh: '各城市人数之和' } }],
    },
  ],
  22: [{
    blanks: ['prefix-aa', 'prefix-ab', 'prefix-ac', 'prefix-ba', 'prefix-bb', 'prefix-bc', 'prefix-ca', 'prefix-cb'],
  }],
  23: [{ blanks: ['stop-length', 'four-throws', 'five-throws', 'stop-total'] }],
  24: [
    { blanks: ['two-total'] },
    { blanks: ['remaining-sum', 'three-total'] },
  ],
  25: [
    { blanks: ['sum-five-six'] },
    { blanks: ['sum-multiples', 'sum-multiples-total'] },
    { blanks: ['sum-at-most'] },
    { blanks: ['product-at-least'] },
  ],
  26: [{ blanks: ['route-repeat'] }, { blanks: ['route-distinct'] }],
  27: [
    { blanks: ['book-pairs'] },
    { blanks: ['expand-selection', 'expand-terms'] },
  ],
  28: [
    { blanks: ['exponent-zero', 'count-one', 'sum-one'] },
    { blanks: ['factor-two', 'count-two', 'sum-two'] },
    { blanks: ['factor-three', 'count-three', 'sum-three'] },
  ],
  29: [{ blanks: ['odd-complement', 'even-product'] }],
  30: [
    { blanks: ['distinct-rolls'] },
    {
      blanks: ['repeat-complement', 'repeated-rolls'],
      results: [{ blankId: 'distinct-rolls', from: 1, label: { ja: '全て異なる出方', zh: '点数各不相同的情况' } }],
    },
    { blanks: ['product-complement', 'product-three'] },
    { blanks: ['odd-sum-patterns', 'odd-sum-total'] },
  ],
  31: [
    { blanks: ['next-edges', 'rolling-paths'] },
    {
      blanks: ['position-unit', 'position-total'],
      results: [{ blankId: 'rolling-paths', from: 1, label: { ja: '転がし方の数', zh: '滚动路线数' } }],
    },
  ],
  32: [{ blanks: ['fruit-complement', 'fruit-total'] }],
  33: [{ blanks: ['loop-junction', 'loop-order', 'loop-total'] }],
  34: [
    { blanks: ['amount-unit', 'amount-one'] },
    { blanks: ['fifty-exchange', 'amount-two'] },
    { blanks: ['overlap-example', 'amount-three'] },
  ],
  35: [{ blanks: ['coin-equation', 'hundred-choices', 'payment-combinations'] }],
  36: [
    { blanks: ['permutation-meaning', 'permutation-five-three'] },
    { blanks: ['permutation-one'] },
    { blanks: ['permutation-all'] },
    { blanks: ['factorial-five'] },
    { blanks: ['permutation-variable'] },
  ],
  37: [
    { blanks: ['number-slots', 'number-order-total'] },
    { blanks: ['word-total'] },
  ],
  38: [
    { blanks: ['role-order', 'role-total'] },
    { blanks: ['seat-unit', 'seat-total'] },
  ],
  39: [
    { blanks: ['driver-all'] },
    { blanks: ['driver-restricted', 'driver-restricted-total'] },
  ],
  40: [
    { blanks: ['leading-digit', 'six-digit-total'] },
    { blanks: ['last-digit-five', 'six-digit-multiples'] },
  ],
  41: [
    { blanks: ['parity-last', 'three-digit-evens'] },
    { blanks: ['multiple-three-rule', 'multiple-three-groups', 'three-digit-multiples'] },
  ],
  42: [
    { blanks: ['threshold-prefix', 'threshold-total'] },
    { blanks: ['even-endings', 'even-threshold-total'] },
  ],
  43: [
    { blanks: ['adult-block', 'adult-block-total'] },
    { blanks: ['two-blocks', 'two-blocks-total'] },
    { blanks: ['children-at-ends', 'ends-total'] },
    { blanks: ['child-gaps', 'nonadjacent-children'] },
  ],
  44: [{ blanks: ['alternate-start', 'alternate-total'] }],
  45: [
    { blanks: ['consonant-complement', 'consonant-ends-total'] },
    { blanks: ['two-between-span', 'two-between-total'] },
  ],
  46: [
    { blanks: ['first-letter-block', 'second-letter-block', 'third-letter-block', 'lex-row'] },
    { blanks: ['lex-before', 'lex-rank'] },
  ],
  47: [{ blanks: ['rotation-rule', 'anchor-color', 'hexagon-total'] }],
  48: [{ blanks: ['circle-anchor', 'circle-total'] }],
  49: [{ blanks: ['repeat-digit', 'repeat-digit-total'] }],
  50: [{ blanks: ['hand-unit', 'hands-total'] }],
  51: [
    { blanks: ['fixed-length-total'] },
    {
      blanks: ['length-range', 'length-combine', 'variable-length-total'],
      results: [{ blankId: 'fixed-length-total', from: 1, label: { ja: '長さ6の記号列', zh: '长度为6的符号串' } }],
    },
  ],
  52: [{ blanks: ['empty-room', 'named-room-unit', 'room-groups-total'] }],
  53: [{ blanks: ['subset-element-choice', 'subset-empty', 'subset-total'] }],
  54: [
    { blanks: ['neighbor-block', 'neighbor-total'] },
    { blanks: ['opposite-place', 'opposite-total'] },
  ],
  55: [
    { blanks: ['child-block-count', 'child-block-total'] },
    { blanks: ['adult-circle-gaps', 'alternating-circle-total'] },
  ],
  56: [{ blanks: ['choose-ordered-line', 'circle-duplicate-count', 'choose-circle-total'] }],
  57: [{ blanks: ['rotate-necklace', 'necklace-reversal', 'necklace-total'] }],
  58: [{ blanks: ['cube-opposite-choice', 'cube-side-orbit', 'cube-total'] }],
  59: [{ blanks: ['prism-ordered-bases', 'prism-flip-coupling', 'prism-total'] }],
  60: [
    { blanks: ['first-digit-rules', 'three-digit-repeat'] },
    {
      blanks: ['short-lengths', 'up-to-three'],
      results: [{ blankId: 'three-digit-repeat', from: 1, label: { ja: '3桁の自然数', zh: '三位自然数' } }],
    },
    { blanks: ['threshold-three', 'threshold-tens', 'under-123'] },
  ],
  61: [
    { blanks: ['all-subsets'] },
    { blanks: ['fixed-elements', 'fixed-subsets'] },
  ],
  62: [
    { blanks: ['rooms-allowed-empty'] },
    {
      blanks: ['named-empty-cases', 'named-groups-total'],
      results: [{ blankId: 'rooms-allowed-empty', from: 1, label: { ja: '空室も含む部屋分け', zh: '允许空房的分配' } }],
    },
    {
      blanks: ['unnamed-group-pair', 'unnamed-groups-total'],
      results: [{
        blankId: 'named-groups-total',
        from: 1,
        label: { ja: '名前付き・両方1人以上', zh: '区分名称且两组各至少一人' },
        detail: { ja: '名前付き・両方1人以上の組分けは1022通り。', zh: '区分名称且两组各至少一人的分组有1022种。' },
      }],
    },
  ],
  63: [
    { blanks: ['three-rooms-total'] },
    {
      blanks: ['empty-categories', 'exactly-one-empty', 'exactly-two-empty', 'named-three-total'],
      results: [{ blankId: 'three-rooms-total', from: 1, label: { ja: '空の組を含む全配置', zh: '允许空组的全部分配' } }],
    },
  ],
  64: [
    { blanks: ['order-equivalence', 'choose-six-three'] },
    { blanks: ['choose-all-seven'] },
    { blanks: ['choose-one-seven'] },
    { blanks: ['choose-zero-five'] },
    { blanks: ['choose-complement', 'choose-large-value'] },
    { blanks: ['choose-symbolic'] },
  ],
  65: [
    { blanks: ['postcards-total'] },
    { blanks: ['heads-positions', 'heads-total'] },
  ],
  66: [
    { blanks: ['heptagon-triangles'] },
    { blanks: ['heptagon-quadrilaterals'] },
    { blanks: ['diagonal-omit', 'diagonal-total'] },
  ],
  67: [{ blanks: ['parallel-selection', 'parallelogram-total'] }],
  68: [
    { blanks: ['letters-identical', 'multiset-seven-total'] },
    { blanks: ['kumamoto-total'] },
  ],
  69: [
    { blanks: ['all-four-total'] },
    { blanks: ['two-of-each-total'] },
    {
      blanks: ['at-least-one-complement', 'at-least-one-total'],
      results: [{
        blankId: 'all-four-total',
        from: 1,
        label: { ja: '(1) 全体の選び方', zh: '(1) 全部选法' },
        valueOnExpand: true,
      }],
    },
    { blanks: ['both-fixed-count', 'both-fixed-total'] },
    { blanks: ['one-in-one-out', 'one-in-one-out-total'] },
  ],
  70: [
    { blanks: ['one-edge-third', 'one-edge-total'] },
    {
      blanks: ['shared-edge-types', 'two-shared-edges', 'no-shared-edges'],
      results: [{
        blankId: 'one-edge-total',
        from: 1,
        label: { ja: '(1) 辺を1本共有する三角形', zh: '(1) 恰好共一条边的三角形' },
        valueOnExpand: true,
      }],
    },
  ],
  71: [
    { blanks: ['odd-only'] },
    {
      blanks: ['mixed-complement', 'mixed-total'],
      results: [{
        blankId: 'odd-only',
        from: 1,
        label: { ja: '(1) 奇数だけの組', zh: '(1) 只含奇数的组合' },
        valueOnExpand: true,
      }],
    },
    {
      blanks: ['odd-sum-types', 'odd-sum-total'],
      results: [{
        blankId: 'odd-only',
        from: 1,
        label: { ja: '(1) 奇数だけの組', zh: '(1) 只含奇数的组合' },
        valueOnExpand: true,
      }],
    },
  ],
  72: [
    { blanks: ['unequal-two-groups'] },
    { blanks: ['unequal-three-groups'] },
    { blanks: ['named-six-six'] },
    {
      blanks: ['unnamed-swap', 'unnamed-six-six'],
      results: [{
        blankId: 'named-six-six',
        from: 1,
        label: { ja: '(3) 部屋A・Bへの分け方', zh: '(3) 分到A、B房间的方法' },
        valueOnExpand: true,
      }],
    },
    { blanks: ['eight-two-two-swap', 'eight-two-two-total'] },
    { blanks: ['four-triples-labels', 'four-triples-total'] },
  ],
  73: [
    { blanks: ['direction-count', 'all-paths'] },
    { blanks: ['via-r-unit', 'via-r-total'] },
    { blanks: ['through-order', 'via-both-total'] },
    {
      blanks: ['forbidden-edge-unit', 'avoid-edge-total'],
      results: [{
        blankId: 'all-paths',
        from: 1,
        label: { ja: '(1) 最短経路の全体', zh: '(1) 所有最短路径' },
        valueOnExpand: true,
      }],
    },
  ],
  74: [
    { blanks: ['even-positions', 'even-positions-total'] },
    { blanks: ['relative-slots', 'relative-order-total'] },
  ],
  75: [
    { blanks: ['strict-order', 'strict-total'] },
    {
      blanks: ['equality-case', 'weak-total'],
      results: [{
        blankId: 'strict-total',
        from: 1,
        label: { ja: '(1) a＞b＞c＞d の個数', zh: '(1) a＞b＞c＞d 的个数' },
        valueOnExpand: true,
      }],
    },
  ],
  76: [
    { blanks: ['three-e-sets', 'three-e-orders'] },
    { blanks: ['two-e-sets', 'two-e-orders'] },
    { blanks: ['distinct-sets', 'distinct-orders'] },
    {
      blanks: ['all-letter-sets', 'all-letter-orders'],
      results: [
        { blankId: 'three-e-sets', through: 0, label: { ja: '(1) Eが3個の組合せ', zh: '(1) 含3个E的组合' }, valueOnExpand: true },
        { blankId: 'two-e-sets', through: 0, label: { ja: '(2) Eが2個だけの組合せ', zh: '(2) 恰含2个E的组合' }, valueOnExpand: true },
        { blankId: 'distinct-sets', through: 0, label: { ja: '(3) 異なる4文字の組合せ', zh: '(3) 4个互异字母的组合' }, valueOnExpand: true },
        { blankId: 'three-e-orders', from: 1, through: 1, label: { ja: '(1) Eが3個の順列', zh: '(1) 含3个E的排列' }, valueOnExpand: true },
        { blankId: 'two-e-orders', from: 1, through: 1, label: { ja: '(2) Eが2個だけの順列', zh: '(2) 恰含2个E的排列' }, valueOnExpand: true },
        { blankId: 'distinct-orders', from: 1, through: 1, label: { ja: '(3) 異なる4文字の順列', zh: '(3) 4个互异字母的排列' }, valueOnExpand: true },
      ],
    },
  ],
  77: [
    { blanks: ['oriented-necklaces', 'paired-necklaces', 'all-necklaces'] },
    { blanks: ['red-gaps', 'gap-oriented', 'center-gap', 'gap-symmetric', 'gap-necklace-total'] },
  ],
  78: [
    { blanks: ['apple-separators', 'zero-share-example', 'apple-empty-total'] },
    { blanks: ['apple-remaining', 'apple-positive-total'] },
  ],
  79: [{ blanks: ['ballot-unit', 'vote-model', 'vote-total'] }],
  80: [
    { blanks: ['nonnegative-model', 'nonnegative-solutions'] },
    { blanks: ['positive-transform', 'positive-solutions'] },
  ],
  81: [
    { blanks: ['strict-order-unique', 'strict-die-total'] },
    { blanks: ['repeated-die-case', 'die-separators', 'weak-die-total'] },
  ],
}

const reviewSubproblems: readonly Subproblem[] = [{ blanks: ['answer', 'reason', 'check'] }]

export function countingPracticeQuestionId(problemNo: number) {
  return `math-a-counting-${String(problemNo).padStart(3, '0')}`
}

export function countingPracticeProblemNumber(questionId: string) {
  const match = /^math-a-counting-0(1[2-9]|[2-7][0-9]|8[01])$/.exec(questionId)
  return match ? Number(match[1]) : null
}

export function isBuiltInCountingQuestionId(questionId: string): boolean {
  return countingPracticeProblemNumber(questionId) !== null || countingReviewNumber(questionId) !== null
}

export function isJapaneseCountingV6(session?: Pick<LearningSession, 'questionId' | 'questionRevision'>): boolean {
  return (session?.questionRevision === 6 || session?.questionRevision === 7) && isBuiltInCountingQuestionId(session.questionId)
}

export function countingPracticeProgress(session: LearningSession) {
  const reviewNo = countingReviewNumber(session.questionId)
  const problemNo = countingPracticeProblemNumber(session.questionId) ?? reviewNo
  if (problemNo === null) return null

  const subproblems = reviewNo === null ? problems[problemNo] : reviewSubproblems
  const savedIndex = session.countingSubproblemIndex ?? 0
  const index = Number.isInteger(savedIndex) && savedIndex >= 0 && savedIndex < subproblems.length ? savedIndex : 0
  const subproblem = subproblems[index]
  const fullId = (id: string) => `${session.questionId}-${id}`
  const resolved = (id: string) => isLearningAnswerResolved(session.answers[fullId(id)])
  const legacy = session.questionRevision === 1
  const original = reviewNo && !legacy ? ['reason', 'answer', 'check'] : subproblem.blanks
  const ids = legacy ? original : original.flatMap(id => stepIds(problemNo, id))
  const nextBlank = ids.findIndex((id) => !resolved(id))
  const complete = nextBlank === -1
  const stageIndex = original.filter(id => ids.indexOf(id) < (complete ? ids.length : nextBlank)).length
  const labels = setLabels[problemNo]
  const stage = subproblem.figureStages?.filter(({ blankId }) => resolved(blankId)).at(-1)
  return {
    problemNo,
    index,
    resultId: fullId(reviewNo ? 'answer' : original[original.length - 1]),
    blankIds: ids.slice(0, complete ? undefined : nextBlank + 1).map(fullId),
    canAdvance: complete && index < subproblems.length - 1,
    results: (subproblem.results ?? [])
      .filter((result) => resolved(result.blankId) && stageIndex >= (result.from ?? 0)
        && (result.through === undefined || stageIndex <= result.through))
      .map((result) => ({ ...result, id: fullId(result.referenceId ?? result.blankId), blankId: fullId(result.blankId) })),
    researchFigure: countingResearchFigureState(problemNo, index, id =>
      resolved([3, 4, 5, 6].includes(session.questionRevision) && id === 'triple-correction' ? 'derive-1-union-total' : id)),
    figure: subproblem.region && labels && {
      labels,
      variant: complete ? subproblem.region
        : subproblem.excluded && resolved(subproblem.excluded.blankId) ? subproblem.excluded.region : stage?.region ?? 'neutral' as const,
      excluded: !complete && Boolean(subproblem.excluded && resolved(subproblem.excluded.blankId)),
    },
  }
}
