import { acuteTrigA1ChapterId, acuteTrigA1UnitId } from './geometry/acuteTrigA1Lesson'
import { acuteTrigA4A5UnitId } from './geometry/acuteTrigA4A5Lesson'
import { b1SemicircleUnitId } from './geometry/b1SemicircleStudyLesson'
import { acuteTrigA2A3UnitId } from './geometry/acuteTrigA2A3Lesson'

export type MathTextbookPracticeLink = {
  topicId: string
  questionNumbers: readonly number[]
}

export type MathTextbookTopicCatalogEntry = {
  id: string
  chapterId: string
  label: { ja: string; zh: string }
  flow: { ja: string; zh: string }
  practiceLinks: readonly MathTextbookPracticeLink[]
  unitIds: readonly string[]
  learnerHeadings: readonly string[]
  availability?: 'partial' | 'planned'
  publishedLabel?: { ja: string; zh: string }
}

/**
 * 学習モードと練習モードを同じカリキュラム上で接続するための契約。
 *
 * ここでは練習モード実装を import しない。
 * 別チャットの practice 作業と runtime dependency を作らず、
 * setup 統合時に最新 practice taxonomy と照合する。
 */
export const mathTextbookTopics: readonly MathTextbookTopicCatalogEntry[] = [
  {
    id: 'acute-trig-a1',
    chapterId: acuteTrigA1ChapterId,
    label: { ja: '鋭角の三角比', zh: '锐角三角比' },
    flow: { ja: '辺の比が変わらない理由 → 三角比の定義 → 三つの例題', zh: '边长比保持不变的理由 → 三角比的定义 → 三道例题' },
    practiceLinks: [],
    unitIds: [acuteTrigA1UnitId],
    learnerHeadings: [],
  },
  {
    id: 'acute-trig-9-13',
    chapterId: acuteTrigA1ChapterId,
    label: { ja: '特殊角・三角比表・測量', zh: '特殊角、三角比表与测量' },
    flow: { ja: '特殊角 → 三角比表 → 測量', zh: '特殊角 → 三角比表 → 测量' },
    practiceLinks: [],
    unitIds: [acuteTrigA2A3UnitId],
    learnerHeadings: [],
  },
  {
    id: 'acute-trig-14-21',
    chapterId: acuteTrigA1ChapterId,
    label: { ja: '三角比の相互関係・余角', zh: '三角比的关系与余角' },
    flow: { ja: '相互関係 → 余角 → 節末問題', zh: '三角比关系 → 余角 → 节末问题' },
    practiceLinks: [],
    unitIds: [acuteTrigA4A5UnitId],
    learnerHeadings: [],
  },
  {
    id: 'trig-extension-22-29',
    chapterId: acuteTrigA1ChapterId,
    label: { ja: '三角比の拡張・上半円と補角', zh: '三角比的扩展、上半圆与补角' },
    flow: { ja: '上半円 → 三角比の値と範囲 → 補角', zh: '上半圆 → 三角比的值与范围 → 补角' },
    practiceLinks: [],
    unitIds: [b1SemicircleUnitId],
    learnerHeadings: [],
  },
  {
    id: 'quadratic-functions-foundation', chapterId: 'math-ch02-functions',
    label: { ja: '関数とグラフ', zh: '函数与图像' },
    availability: 'partial', publishedLabel: { ja: '関数の見方', zh: '理解函数' },
    flow: { ja: '関数の値 → 式全体の代入 → 定義域と値域', zh: '函数值 → 整体代入 → 定义域与值域' },
    practiceLinks: [], unitIds: ['math-quadratic-qf01'], learnerHeadings: [],
  },
  {
    id: 'numbers-polynomials',
    chapterId: 'math-ch01-numbers-expressions',
    label: { ja: '式を整える', zh: '整理代数式' },
    flow: { ja: '同類項と式の整理 → 展開と乗法公式 → 因数分解', zh: '同类项与化简 → 展开公式 → 因式分解' },
    practiceLinks: [],
    unitIds: ['math-numbers-expressions-n01', 'math-numbers-expressions-n02', 'math-numbers-expressions-n03', 'math-numbers-expressions-n04', 'math-numbers-expressions-n05', 'math-numbers-expressions-n06', 'math-numbers-expressions-ne01'],
    learnerHeadings: ['多項式の基本','乗法公式と因数分解','3次の展開と因数分解'],
  },
  {
    id: 'numbers-real',
    chapterId: 'math-ch01-numbers-expressions',
    label: { ja: '実数を扱う', zh: '认识实数' },
    flow: { ja: '小数と有理数 → 絶対値の意味 → 根号と実数', zh: '平方根与符号 → 数轴 → 根式计算与有理化' },
    practiceLinks: [],
    unitIds: ['math-numbers-expressions-n07', 'math-numbers-expressions-n08', 'math-numbers-expressions-n09', 'math-numbers-expressions-n10', 'math-numbers-expressions-ne02'],
    learnerHeadings: ['小数と有理数','絶対値の意味','根号と実数','二重根号'],
  },
  {
    id: 'numbers-inequalities',
    chapterId: 'math-ch01-numbers-expressions',
    label: { ja: '不等式を使う', zh: '运用不等式' },
    flow: { ja: '一次不等式 → 連立と整数条件 → 絶対値の方程式と不等式', zh: '范围交集 → 不等式组 → 整数条件' },
    practiceLinks: [],
    unitIds: ['math-numbers-expressions-n11', 'math-numbers-expressions-n12', 'math-numbers-expressions-n13', 'math-numbers-expressions-n14'],
    learnerHeadings: ['一次不等式','絶対値の方程式と不等式'],
  },
  {
    id: 'organize-sets',
    chapterId: 'math-ch03-sets-propositions',
    label: { ja: '集合を整理する', zh: '整理集合' },
    flow: {
      ja: '集合の表し方 → 共通部分・和集合 → 部分集合 → 補集合 → 集合の条件',
      zh: '集合的表示 → 交集・并集 → 子集 → 补集 → 集合条件',
    },
    practiceLinks: [
      {
        topicId: 'organize-sets',
        questionNumbers: [87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97],
      },
    ],
    unitIds: ['math-sets'],
    learnerHeadings: [
      '第1部　集合を表す',
      '第2部　集合どうしの関係を見る',
      '第3部　集合の外側まで考える',
    ],
  },
  {
    id: 'read-propositions',
    chapterId: 'math-ch03-sets-propositions',
    label: { ja: '条件から命題を読む', zh: '从条件理解命题' },
    flow: {
      ja: '真偽 → 必要条件・十分条件 → 条件の否定 → 「すべて」と「ある」',
      zh: '真假 → 必要条件・充分条件 → 条件的否定 → “所有”与“存在”',
    },
    practiceLinks: [
      {
        topicId: 'read-propositions',
        questionNumbers: [98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 109],
      },
    ],
    unitIds: ['math-propositions-reading', 'math-quantifiers-all-exists'],
    learnerHeadings: [],
  },
  {
    id: 'prove-propositions',
    chapterId: 'math-ch03-sets-propositions',
    label: { ja: '命題を証明する', zh: '证明命题' },
    flow: {
      ja: '逆・裏・対偶 → 証明しやすい向き → 対偶による証明 → 矛盾を使う証明',
      zh: '逆命题・否命题・逆否命题 → 选择易证明的方向 → 逆否证明 → 用矛盾证明',
    },
    practiceLinks: [
      {
        topicId: 'prove-propositions',
        questionNumbers: [108, 110, 111, 112, 113, 114, 115, 116, 117],
      },
    ],
    unitIds: ['math-propositions-proof'],
    learnerHeadings: [],
  },
  {
    id: 'counting-set-cardinality',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '集合と要素の個数', zh: '集合与元素个数' },
    flow: { ja: '重なりを数える → 集合図で整理する', zh: '数出重叠的元素 → 用集合图整理' },
    practiceLinks: [],
    unitIds: ['math-counting-c01'],
    learnerHeadings: [],
  },
  {
    id: 'counting-three-sets',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '研究　三つの集合の要素の個数', zh: '探究　三集合中的元素个数' },
    flow: { ja: '三つすべてに入る要素の数え方を追う', zh: '跟踪三个集合共有的元素' },
    practiceLinks: [], unitIds: ['math-counting-c02'], learnerHeadings: [],
  },
  {
    id: 'counting-tree-enumeration',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '樹形図と列挙', zh: '树状图与列举' },
    flow: { ja: '枝を止める位置を決める → さいころの目を順に列挙する', zh: '确定分支终点 → 按顺序列举骰子点数' },
    practiceLinks: [], unitIds: ['math-counting-c03'], learnerHeadings: [],
  },
  {
    id: 'counting-addition-principle',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '和の法則', zh: '加法原理' },
    flow: { ja: '重ならない場合に分ける → それぞれの数を足す', zh: '划分互不重叠的情况 → 相加' },
    practiceLinks: [], unitIds: ['math-counting-c04'], learnerHeadings: [],
  },
  {
    id: 'counting-multiplication-principle',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '積の法則', zh: '乘法原理' },
    flow: { ja: '各枝の次の候補を調べる → 約数の個数を数える', zh: '检查各分支的下一步选项 → 数约数' },
    practiceLinks: [], unitIds: ['math-counting-c05'], learnerHeadings: [],
  },
  {
    id: 'counting-section1-exercises',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '第1節の節末問題', zh: '第1节练习' },
    flow: { ja: '集合・硬貨・さいころで方法を選ぶ', zh: '在集合、硬币和骰子问题中选择方法' },
    practiceLinks: [], unitIds: ['math-counting-c06'], learnerHeadings: [],
  },
  {
    id: 'counting-set-ranges',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '補足　和集合と共通部分の範囲', zh: '补充　并集与交集的范围' },
    flow: { ja: '重なりが最大・最小になるときを考える', zh: '比较重叠最大与最小的情况' },
    practiceLinks: [], unitIds: ['math-counting-c06-e2'], learnerHeadings: [],
  },
  {
    id: 'counting-interval-multiples',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '補足　両端がある区間の倍数', zh: '补充　整数区间内的倍数' },
    flow: { ja: '両端を含めて倍数を数える', zh: '在包含两端的区间内数倍数' },
    practiceLinks: [], unitIds: ['math-counting-c06-e3'], learnerHeadings: [],
  },
  {
    id: 'counting-coin-values',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '補足　限られた硬貨から作る金額', zh: '补充　用有限硬币组成的金额' },
    flow: { ja: '枚数の組と異なる金額を対応づける', zh: '把硬币数量组合对应到金额' },
    practiceLinks: [], unitIds: ['math-counting-c06-e4'], learnerHeadings: [],
  },
  {
    id: 'counting-permutation',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '順列と階乗', zh: '排列与阶乘' },
    flow: { ja: '使ったものを戻さず順に並べる', zh: '在不放回的条件下排列' },
    practiceLinks: [], unitIds: ['math-counting-c07'], learnerHeadings: [],
  },
  {
    id: 'counting-circular',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '円順列', zh: '圆排列' },
    flow: { ja: '一人を基準に、回転で同じ並びをまとめる', zh: '固定一人，把旋转相同的排列视为同一种' },
    practiceLinks: [], unitIds: ['math-counting-c08'], learnerHeadings: [],
  },
  {
    id: 'counting-repeated-permutation',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '重複順列', zh: '可重复排列' },
    flow: { ja: '同じものを再使用し、先頭の条件も考える', zh: '允许重复选取，并检查首位限制' },
    practiceLinks: [], unitIds: ['math-counting-c09'], learnerHeadings: [],
  },
  {
    id: 'counting-combination',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '組合せ', zh: '组合' },
    flow: { ja: '同じ組の並べ方をまとめて数える', zh: '将同一组的不同顺序合并' },
    practiceLinks: [], unitIds: ['math-counting-c10'], learnerHeadings: [],
  },
  {
    id: 'counting-selection-groups',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '選抜とグループ分け', zh: '挑选与分组' },
    flow: { ja: '条件で選び、組の名前を区別するか決める', zh: '按条件挑选，并判断是否区分组名' },
    practiceLinks: [], unitIds: ['math-counting-c11'], learnerHeadings: [],
  },
  {
    id: 'counting-repeated-items-paths',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '同じものを含む順列・最短経路', zh: '含相同元素的排列与最短路径' },
    flow: { ja: '同じ記号の列と最短経路を対応づける', zh: '把重复符号序列对应到最短路径' },
    practiceLinks: [], unitIds: ['math-counting-c12'], learnerHeadings: [],
  },
  {
    id: 'counting-repeated-combination',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '研究　重複を許してとる組合せ', zh: '探究　可重复组合' },
    flow: { ja: '個数の組を丸と仕切りで表す', zh: '用圆点与隔板表示数量组合' },
    practiceLinks: [], unitIds: ['math-counting-c13'], learnerHeadings: [],
  },
  {
    id: 'counting-section2-exercises',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '第2節の節末問題', zh: '第2节练习' },
    flow: { ja: '回転・選抜・図形・組分けを数える', zh: '计算圆排列、挑选、图形与分组' },
    practiceLinks: [], unitIds: ['math-counting-c14'], learnerHeadings: [],
  },
  {
    id: 'counting-subsets',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '補足　部分集合を数える', zh: '补充　数子集' },
    flow: { ja: '各要素を入れるか一つずつ決める', zh: '逐个决定是否选取元素' },
    practiceLinks: [], unitIds: ['math-counting-c14-e2'], learnerHeadings: [],
  },
  {
    id: 'counting-adjacent-beads',
    chapterId: 'math-a-ch01-counting',
    label: { ja: '補足　同じ色の玉を並べる', zh: '补充　排列同色小球' },
    flow: { ja: '隣り合う赤い玉を一まとまりにする', zh: '把相邻的红色小球视为一组' },
    practiceLinks: [], unitIds: ['math-counting-c14-e6'], learnerHeadings: [],
  },
] as const

const mathCountingBasicOrder: readonly string[] = [
  'math-counting-c01', 'math-counting-c03', 'math-counting-c04', 'math-counting-c05',
  'math-counting-c06', 'math-counting-c07', 'math-counting-c08', 'math-counting-c09',
  'math-counting-c10', 'math-counting-c11', 'math-counting-c12', 'math-counting-c14',
]

export const mathCountingEntryIds = mathTextbookTopics
  .filter((topic) => topic.chapterId === 'math-a-ch01-counting')
  .flatMap((topic) => topic.unitIds)

// The chapter-1 units are deliberately learner-visible as review previews.
export const mathNumbersReviewUnitIds = mathTextbookTopics
  .filter((topic) => topic.chapterId === 'math-ch01-numbers-expressions')
  .flatMap((topic) => topic.unitIds)

export function mathTextbookTopicForUnit(unitId: string) {
  return mathTextbookTopics.find((topic) => topic.unitIds.includes(unitId))
}


export const mathTextbookEntryTopics: readonly MathTextbookTopicCatalogEntry[] = mathTextbookTopics.flatMap(topic => topic.id === 'quadratic-functions-foundation' ? [topic,
  {
    id: 'quadratic-functions-extrema', chapterId: 'math-ch02-functions',
    label: { ja: '2次関数の最大・最小', zh: '二次函数的最大值与最小值' },
    flow: { ja: 'グラフと定義域から最大・最小を考える', zh: '根据图像与定义域求最大值和最小值' },
    availability: 'planned', practiceLinks: [], unitIds: [], learnerHeadings: [],
  },
  {
    id: 'quadratic-functions-equations-inequalities', chapterId: 'math-ch02-functions',
    label: { ja: '2次関数と方程式・不等式', zh: '二次函数与方程、不等式' },
    flow: { ja: 'グラフと方程式・不等式の関係を見る', zh: '观察图像与方程、不等式的关系' },
    availability: 'planned', practiceLinks: [], unitIds: [], learnerHeadings: [],
  },
 ] : [topic])

export function mathTextbookTopicHasAllUnits(topicId: string, availableUnitIds: readonly string[]) {
  const topic = mathTextbookEntryTopics.find((candidate) => candidate.id === topicId)
  if (!topic || topic.availability === 'planned' || topic.unitIds.length === 0) return false
  const available = new Set(availableUnitIds)
  return topic.unitIds.every((unitId) => available.has(unitId))
}

export function mathTextbookNextUnitId(unitId: string) {
  const countingIndex = mathCountingBasicOrder.indexOf(unitId)
  if (countingIndex >= 0) return mathCountingBasicOrder[countingIndex + 1]
  const topic = mathTextbookTopicForUnit(unitId)
  if (!topic) return undefined
  const index = topic.unitIds.indexOf(unitId)
  if (index < 0 || index >= topic.unitIds.length - 1) return undefined
  return topic.unitIds[index + 1]
}

