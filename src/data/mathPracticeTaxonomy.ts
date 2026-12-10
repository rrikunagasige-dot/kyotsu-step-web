import type { Question } from '../domain/questionSchema'
import type { AppLanguage } from '../i18n/types'
import { countingPracticeProblemNumber } from './mathPractice/countingPracticePresentation'
import { countingReviewNumber } from './mathPractice/countingReviewIdentity'
import { quadraticReviewPosition } from './mathPractice/quadraticReviewIdentity'

export type MathPracticeTopicId =
  | 'organize-sets'
  | 'read-propositions'
  | 'prove-propositions'
  | 'quadratic-foundation'
  | 'counting-foundation'
  | 'counting-research'
  | 'counting-sum-product'
  | 'counting-permutations'
  | 'counting-circular-repeated'
  | 'counting-combinations'
  | 'counting-repeated-combinations'
  | 'counting-review'
  | 'counting-review-optional'
  | 'quadratic-graphs'
  | 'quadratic-extrema'
  | 'quadratic-determination'
  | 'quadratic-equations'
  | 'quadratic-intersections'
  | 'quadratic-inequalities'
  | 'quadratic-root-positions'
  | 'quadratic-absolute-values'
  | 'quadratic-review-a'
  | 'quadratic-review-b'

export type MathPracticeTopic = {
  id: MathPracticeTopicId
  label: { ja: string; zh: string }
  flow: { ja: string; zh: string }
  range: readonly [number, number]
}

export type MathPracticeDomain = {
  id: 'sets-and-propositions' | 'quadratic' | 'counting'
  course: '数学 I' | '数学 A'
  label: { ja: string; zh: string }
  topics: readonly MathPracticeTopic[]
}

export type MathCommonTestAreaId = 'quadratic' | 'data-analysis'

export const mathCommonTestAreas = [
  {
    id: 'quadratic',
    label: { ja: '二次関数', zh: '二次函数' },
    flow: { ja: '式・グラフ → 最大・最小 → 条件を読む', zh: '式与图像 → 最大最小 → 读取条件' },
    majorUnit: 'functions',
  },
  {
    id: 'data-analysis',
    label: { ja: 'データの分析', zh: '数据分析' },
    flow: { ja: '資料を読む → 代表値 → 判断する', zh: '读取资料 → 代表值 → 作出判断' },
    majorUnit: 'data-analysis',
  },
] as const satisfies readonly {
  id: MathCommonTestAreaId
  label: { ja: string; zh: string }
  flow: { ja: string; zh: string }
  majorUnit: string
}[]

export const mathPracticeTaxonomy: readonly MathPracticeDomain[] = [
  {
    id: 'sets-and-propositions',
    course: '数学 I',
    label: { ja: '集合と命題', zh: '集合与命题' },
    topics: [
      {
        id: 'organize-sets',
        label: { ja: '集合を整理する', zh: '整理集合' },
        flow: {
          ja: '集合の表し方 → 部分集合 → 共通部分・和集合 → 補集合 → 集合の条件',
          zh: '集合的表示 → 子集 → 交集・并集 → 补集 → 集合条件',
        },
        range: [87, 97],
      },
      {
        id: 'read-propositions',
        label: { ja: '条件から命題を読む', zh: '从条件理解命题' },
        flow: {
          ja: '真偽 → 条件の否定 → 必要条件・十分条件 → 「すべて」と「ある」 → 関数の条件',
          zh: '真假 → 条件的否定 → 必要条件・充分条件 → “所有”与“存在” → 函数条件',
        },
        range: [98, 120],
      },
      {
        id: 'prove-propositions',
        label: { ja: '命題を証明する', zh: '证明命题' },
        flow: {
          ja: '同値 → 逆・裏・対偶 → 対偶による証明 → 無理数 → 背理法',
          zh: '等价 → 逆命题・否命题・逆否命题 → 逆否证明 → 无理数 → 反证法',
        },
        range: [108, 117],
      },
    ],
  },
  {
    id: 'quadratic',
    course: '数学 I',
    label: { ja: '二次関数', zh: '二次函数' },
    topics: [{
      id: 'quadratic-foundation',
      label: { ja: '関数とグラフ', zh: '函数与图像' },
      flow: { ja: '座標 → グラフと値域 → 直線の式', zh: '坐标 → 图像和值域 → 直线方程' },
      range: [124, 128],
    }, {
      id: 'quadratic-graphs',
      label: { ja: '2次関数のグラフ', zh: '二次函数的图像' },
      flow: { ja: '放物線 → 平方完成 → 移動と対称', zh: '抛物线 → 配方 → 平移与对称' },
      range: [129, 143],
    }, {
      id: 'quadratic-extrema',
      label: { ja: '2次関数の最大と最小', zh: '二次函数的最大值与最小值' },
      flow: { ja: '頂点と端 → 動く区間 → 応用と置換', zh: '顶点与端点 → 移动区间 → 应用与换元' },
      range: [144, 164],
    }, {
      id: 'quadratic-determination',
      label: { ja: '2次関数の決定', zh: '二次函数的确定' },
      flow: { ja: '通過点 → 頂点と軸 → 3点と平行移動', zh: '经过的点 → 顶点与轴 → 三点与平移' },
      range: [165, 173],
    }, {
      id: 'quadratic-equations',
      label: { ja: '2次方程式', zh: '二次方程' },
      flow: { ja: '因数分解と解の公式 → 判別式 → 係数と共通解', zh: '因式分解和求根公式 → 判别式 → 系数与公共解' },
      range: [174, 183],
    }, {
      id: 'quadratic-intersections',
      label: { ja: 'グラフと共有点', zh: '图像与交点' },
      flow: { ja: '横軸との交点 → 接点 → 放物線と直線', zh: '与横轴的交点 → 切点 → 抛物线与直线' },
      range: [184, 196],
    }, {
      id: 'quadratic-inequalities',
      label: { ja: 'グラフと2次不等式', zh: '图像与二次不等式' },
      flow: { ja: '零点と符号 → 共通範囲 → 実数解と整数', zh: '零点与符号 → 公共范围 → 实数解与整数' },
      range: [197, 216],
    }, {
      id: 'quadratic-root-positions',
      label: { ja: '根の位置と最大・最小', zh: '根的位置与最大最小值' },
      flow: { ja: '条件の組合せ → 根の配置 → 区間の最小値', zh: '条件组合 → 根的分布 → 区间最小值' },
      range: [217, 231],
    }, {
      id: 'quadratic-absolute-values',
      label: { ja: '絶対値を含む関数のグラフ', zh: '含绝对值的函数图像' },
      flow: { ja: '符号の境目 → 折り返し → 交点と最大値', zh: '符号分界 → 翻折 → 交点与最大值' },
      range: [232, 237],
    }, {
      id: 'quadratic-review-a',
      label: { ja: '章末演習A', zh: '章末练习A' },
      flow: { ja: '値域・決定 → 方程式 → 不等式・絶対値', zh: '值域与确定函数 → 方程 → 不等式与绝对值' },
      range: [13, 19],
    }, {
      id: 'quadratic-review-b',
      label: { ja: '章末演習B', zh: '章末练习B' },
      flow: { ja: '最大値 → 根の条件 → グラフの比較', zh: '最大值 → 根的条件 → 比较图像' },
      range: [20, 25],
    }],
  },
  {
    id: 'counting',
    course: '数学 A',
    label: { ja: '場合の数', zh: '计数' },
    topics: [{
      id: 'counting-foundation',
      label: { ja: '集合の要素の個数', zh: '集合的元素个数' },
      flow: { ja: '倍数 → 共通部分と和集合 → 補集合', zh: '倍数 → 交集与并集 → 补集' },
      range: [12, 19],
    }, {
      id: 'counting-research',
      label: { ja: '研究｜3つの集合', zh: '研究｜三个集合' },
      flow: { ja: '倍数 → 3つの集合の重なり → 旅行者の人数', zh: '倍数 → 三个集合的重叠 → 旅行人数' },
      range: [20, 21],
    }, {
      id: 'counting-sum-product',
      label: { ja: '数え上げと和・積の法則', zh: '列举与加法、乘法原理' },
      flow: { ja: '列挙 → 場合に分ける → 順に選ぶ', zh: '列举 → 分类 → 逐步选择' },
      range: [22, 35],
    }, {
      id: 'counting-permutations',
      label: { ja: '順列', zh: '排列' },
      flow: { ja: '順に並べる → 位置を先に決める', zh: '按顺序排列 → 先确定位置' },
      range: [36, 46],
    }, {
      id: 'counting-circular-repeated',
      label: { ja: '円順列・重複順列', zh: '圆排列与可重复排列' },
      flow: { ja: '回転で重なる並び → 重複を許す選択', zh: '旋转后重合的排列 → 允许重复的选择' },
      range: [47, 63],
    }, {
      id: 'counting-combinations',
      label: { ja: '組合せと同じものを含む順列', zh: '组合与含相同元素的排列' },
      flow: { ja: '選び方を決める → 同じ並びをまとめる', zh: '确定选取方式 → 合并相同排列' },
      range: [64, 77],
    }, {
      id: 'counting-repeated-combinations',
      label: { ja: '研究｜重複を許す選び方', zh: '研究｜允许重复的选法' },
      flow: { ja: '個数を分ける → 丸と仕切りで数える', zh: '分配个数 → 用圆点和隔线计数' },
      range: [78, 81],
    }, {
      id: 'counting-review',
      label: { ja: '章内確認', zh: '章节检查' },
      flow: { ja: '答え → 根拠 → 検算', zh: '答案 → 理由 → 验算' },
      range: [1, 7],
    }, {
      id: 'counting-review-optional',
      label: { ja: '確認｜問題6（任意）', zh: '检查｜第6题（选做）' },
      flow: { ja: '答え → 根拠 → 検算', zh: '答案 → 理由 → 验算' },
      range: [6, 6],
    }],
  },
] as const

const countingTopics = mathPracticeTaxonomy.find((domain) => domain.id === 'counting')?.topics ?? []

export function isCountingMathPracticeTopic(id: string | null): id is MathPracticeTopicId {
  return countingTopics.some((topic) => topic.id === id)
}

function problemNumber(questionId: string) {
  const match = /^math-practice-(\d{3})$/.exec(questionId)
  return match ? Number(match[1])
    : quadraticReviewPosition(questionId)?.number ?? countingPracticeProblemNumber(questionId) ?? countingReviewNumber(questionId)
}

export function mathPracticeTopicForQuestion(question: Pick<Question, 'subject' | 'questionId'>): MathPracticeTopicId | null {
  if (question.subject !== 'math-1a') return null
  const countingReview = countingReviewNumber(question.questionId)
  if (countingReview !== null) return countingReview === 6 ? 'counting-review-optional' : 'counting-review'
  const countingNumber = countingPracticeProblemNumber(question.questionId)
  if (countingNumber !== null) {
    return countingTopics.find(({ range: [first, last] }) => countingNumber >= first && countingNumber <= last)?.id ?? null
  }
  const review = quadraticReviewPosition(question.questionId)
  if (review) return review.section
  const number = problemNumber(question.questionId)
  if (number === null) return null

  if (number >= 124 && number <= 128) return 'quadratic-foundation'
  if (number >= 129 && number <= 143) return 'quadratic-graphs'
  if (number >= 144 && number <= 164) return 'quadratic-extrema'
  if (number >= 165 && number <= 173) return 'quadratic-determination'
  if (number >= 174 && number <= 183) return 'quadratic-equations'
  if (number >= 184 && number <= 196) return 'quadratic-intersections'
  if (number >= 197 && number <= 216) return 'quadratic-inequalities'
  if (number >= 217 && number <= 231) return 'quadratic-root-positions'
  if (number >= 232 && number <= 237) return 'quadratic-absolute-values'
  if (number >= 87 && number <= 97) return 'organize-sets'
  if (
    (number >= 98 && number <= 107) ||
    number === 109 ||
    (number >= 118 && number <= 120)
  ) return 'read-propositions'
  if (number === 108 || (number >= 110 && number <= 117)) return 'prove-propositions'
  return null
}

export function mathPracticeTopicLabel(topicId: MathPracticeTopicId, language: AppLanguage) {
  for (const domain of mathPracticeTaxonomy) {
    const topic = domain.topics.find((candidate) => candidate.id === topicId)
    if (topic) return topic.label[language]
  }
  return topicId
}

export function mathPracticeTopicFlow(topicId: MathPracticeTopicId, language: AppLanguage) {
  for (const domain of mathPracticeTaxonomy) {
    const topic = domain.topics.find((candidate) => candidate.id === topicId)
    if (topic) return topic.flow[language]
  }
  return ''
}

export function buildMathPracticeTopicSummary(questions: Question[]) {
  const counts = Object.fromEntries(
    mathPracticeTaxonomy.flatMap((domain) => domain.topics.map((topic) => [topic.id, 0])),
  ) as Record<MathPracticeTopicId, number>

  let unclassified = 0
  for (const question of questions) {
    if (question.subject !== 'math-1a' || question.status !== 'published') continue
    const topicId = mathPracticeTopicForQuestion(question)
    if (topicId) counts[topicId] += 1
    else unclassified += 1
  }
  return { counts, unclassified }
}

export function mathPracticeProblemNumber(questionId: string) {
  return problemNumber(questionId)
}

export function mathPracticeQuestionsForTopic(
  questions: Question[],
  topicId: MathPracticeTopicId,
) {
  return questions
    .filter((question) =>
      question.subject === 'math-1a' &&
      question.status === 'published' &&
      mathPracticeTopicForQuestion(question) === topicId,
    )
    .sort((left, right) =>
      (problemNumber(left.questionId) ?? Number.MAX_SAFE_INTEGER) -
      (problemNumber(right.questionId) ?? Number.MAX_SAFE_INTEGER),
    )
}


export function mathCommonTestAreaForQuestion(
  question: Pick<Question, 'subject' | 'questionId' | 'taxonomy'>,
): MathCommonTestAreaId | null {
  if (question.subject !== 'math-1a' || question.questionId.startsWith('math-practice-')) return null
  return mathCommonTestAreas.find((area) => area.majorUnit === question.taxonomy.majorUnit)?.id ?? null
}

export function buildMathCommonTestSummary(questions: Question[]) {
  const counts = Object.fromEntries(mathCommonTestAreas.map((area) => [area.id, 0])) as Record<MathCommonTestAreaId, number>
  for (const question of questions) {
    const area = mathCommonTestAreaForQuestion(question)
    if (area && question.status === 'published') counts[area] += 1
  }
  return counts
}
