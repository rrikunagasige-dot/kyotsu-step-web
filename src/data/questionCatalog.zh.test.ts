import { describe, expect, it } from 'vitest'
import { builtInQuestions } from './questions'
import { builtInQuestionsZh } from './questions.zh'
import { getQuestionCatalog } from '../stores/useAppStore'

function gradingSignature(question: (typeof builtInQuestions)[number]) {
  return {
    questionId: question.questionId,
    revision: question.revision,
    subject: question.subject,
    status: question.status,
    taxonomy: question.taxonomy,
    difficulty: question.difficulty,
    assets: question.assets.map(({ id, type, src }) => ({ id, type, src })),
    presentation: question.learning.presentation,
    flowType: question.learning.flowType,
    finalBlankId: question.learning.finalBlankId,
    variants: question.learning.variants,
    blanks: Object.values(question.learning.blanks).map((blank) => ({
      id: blank.id,
      answerType: blank.answerType,
      optionIds: blank.options.map((option) => option.id),
      correctOptionIds: blank.correctOptionIds,
      knowledgeTags: blank.knowledgeTags,
      skillTag: blank.skillTag,
      shortPracticeQuestionId: blank.shortPracticeQuestionId,
    })),
    simulationItems: question.simulation.items.map((item) => ({
      id: item.id,
      answerType: item.answerType,
      optionIds: item.options?.map((option) => option.id),
      correctOptionIds: item.correctOptionIds,
      correctValue: item.correctValue,
      tolerance: item.tolerance,
      score: item.score,
      estimatedSeconds: item.estimatedSeconds,
      knowledgeTags: item.knowledgeTags,
      skillTags: item.skillTags,
    })),
    relatedQuestions: question.relatedQuestions,
  }
}

describe('independently authored Chinese question catalog', () => {
  it('matches every Japanese question and preserves all grading logic', () => {
    expect(builtInQuestionsZh.map(gradingSignature)).toEqual(builtInQuestions.map(gradingSignature))
  })

  it('contains complete Chinese content instead of Japanese text fallbacks', () => {
    const serialized = JSON.stringify(builtInQuestionsZh)
    const kana = [...new Set(serialized.match(/[ぁ-んァ-ン]/g) ?? [])]
    expect(kana).toEqual([])
    expect(builtInQuestionsZh.map((question) => question.title)).toEqual([
      '通过对话理解二次函数最大值',
      '通过对话读取频数分布表与平均数',
      '计算推导型｜速度–时间图像',
      '现象分析型｜串联与并联电路候选比较',
      '关系式分析型｜负电荷与磁场',
      '87｜素数与集合',
      '88｜集合的表示',
      '89｜子集',
      '90｜集合的包含关系',
      '91｜列出所有子集',
      '92｜交集与并集',
      '93｜三个集合',
      '94｜补集',
      '95｜由区域信息还原集合',
      '96｜三个集合的复合运算',
      '97｜由交集确定常数',
      '98｜命题与真假',
      '99｜蕴含命题的真假',
      '100｜反例',
      '101｜条件的否定',
      '102｜“且”与“或”',
      '103｜复合条件的否定',
      '104｜必要条件与充分条件',
      '105｜命题的真假',
      '106｜用集合表示条件',
      '107｜判断必要与充分条件',
      '108｜证明等价',
      '109｜“所有”与“存在”的否定',
      '110｜逆命题、逆否命题与否命题',
      '111｜用逆否命题证明',
      '112｜无理数的证明',
      '113｜平方根与无理数',
      '114｜倍数命题的证明',
      '115｜反证法',
      '116｜有理数与无理数',
      '117｜含无理数的等式',
      '118｜什么是函数',
      '119｜函数值',
      '120｜由文字建立函数',
      '124｜坐标与象限',
      '125｜绘制直线与抛物线',
      '126｜图像、值域与最值',
      '127｜根据点确定直线',
      '128｜根据值域求常数',
      '129｜抛物线的开口方向',
      '130｜点的平移',
      '131｜放物线的竖直平移',
      '132｜放物线的水平平移',
      '133｜放物线的水平与竖直平移',
      '134｜配方',
      '135｜配方与绘图',
      '136｜点的对称变换',
      '137｜用顶点比较平移',
      '138｜平移后的方程',
      '139｜平移至通过原点',
      '140｜图像的对称变换',
      '141｜逆推图像变换',
      '142｜关于水平直线对称',
      '143｜分段函数图像',
      '144｜全体实数上的最大值与最小值',
      '145｜比较闭区间的候选点',
      '146｜开端点与可取得的函数值',
      '147｜由最小值确定常数',
      '148｜右端移动的区间',
      '149｜固定区间中移动对称轴',
      '150｜开口向下的抛物线与移动的轴',
      '151｜M(a) 的表达式与图像',
      '152｜由负数条件确定对称轴位置',
      '153｜将解代回对应的分类范围',
      '154｜用最大值与最小值确定系数',
      '155｜将最小值视为另一个变量的函数',
      '156｜区间内函数值都为负的条件',
      '157｜移动宽度固定的区间',
      '158｜分别绘制 M(a) 与 m(a)',
      '159｜长方形与以对角线为边的正方形',
      '160｜抛物线与直线之间的三角形',
      '161｜同时移动的两点之间的最短距离',
      '162｜利用约束式消去一个变量',
      '163｜将非负条件保留在定义域中',
      '164｜换元后的取值范围与原来的自变量',
      '165｜根据经过的点确定系数',
      '166｜用顶点和经过的点确定式子',
      '167｜根据轴和两个点确定式子',
      '168｜用极值确定顶点和式子',
      '169｜逐步消元求解三元方程组',
      '170｜根据三个点建立三元方程组',
      '171｜利用平移中不变的系数',
      '172｜使两条抛物线共享顶点',
      '173｜根据顶点所在的曲线确定抛物线',
      '12｜2 和 9 的倍数',
      '13｜8 和 12 的倍数',
      '14｜问答题的答对人数',
      '15｜根据区域求元素个数',
      '16｜包含两端的区间内的倍数',
      '17｜两门考试的通过人数',
      '18｜根据订阅比例求家庭户数',
      '19｜交集人数的最大值和最小值',
    ])
  })

  it('selects the requested language without changing stable question IDs', () => {
    const japanese = getQuestionCatalog([], 'ja')
    const chinese = getQuestionCatalog([], 'zh')
    expect(chinese[0].title).toBe('通过对话理解二次函数最大值')
    expect(japanese[0].title).toBe('会話で考える二次関数の最大値')
    expect(chinese.map((question) => question.questionId)).toEqual(japanese.map((question) => question.questionId))
  })
})
