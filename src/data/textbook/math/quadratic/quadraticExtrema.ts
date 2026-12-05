import { validateTextbookUnits } from '../../../../domain/textbookSchema'
import approvedChoices from './quadraticExtremaChoices.json'
import { extremaSources } from './quadraticExtremaSteps'

const titles = ['2次関数の最大・最小', '最大・最小の応用', '節末問題'] as const

export const quadraticExtremaUnitIds = [
  'math-quadratic-extrema-basics',
  'math-quadratic-extrema-applications',
  'math-quadratic-extrema-review',
] as const

const approvedByLabel = new Map(approvedChoices.problems.map(group => [group.source, group.decisions]))
const strongDecisionCount: Record<string, number> = { 'q14-1': 5, q18: 3, 's1-1': 2 }
const endpointDecisionAfter: Record<string, number> = { 'q15-1': 5, 'q15-3': 5, 's1-3': 4 }
const endpointChoices = ['右端で最大、左端で最小', '左端で最大、右端で最小', '両端で同じ値になる']
const endpointPrompt = '定義域の中で値がどう変わるかを考え、最大値と最小値を取る端点を選びます。'

export const quadraticExtremaProblems = extremaSources.map(problem => {
  const approved = approvedByLabel.get(problem.label)
  if (!approved || problem.steps.length !== approved.length) throw new Error(`第2タイトルの判断数が一致しません。${problem.label}`)

  const decisions = problem.steps.map(([prompt, expression], index) => {
    const { answer, distractors, hint } = approved[index]
    if (expression && expression.split('~').length !== 2) throw new Error(`途中式の空欄が一つではありません。${problem.label}`)
    const id = `qf2-${problem.id}-${index + 1}`
    const acceptedAnswers = answer === '2√5' ? ['√20'] : answer === 'a²−4a+5' ? ['(a−2)²+1'] : []
    const choices = [answer, ...distractors]
    return {
      expression,
      prompt,
      item: { id, label: problem.title, prompt: prompt.replaceAll('$', ''), answer, acceptedAnswers, choices,
        choiceCount: choices.length, answerType: 'text', hints: [hint],
        scaffoldLevel: index < (strongDecisionCount[problem.id] ?? 0) ? 'strong' : 'medium' },
    }
  })
  const after = endpointDecisionAfter[problem.id]
  if (after !== undefined) {
    decisions.splice(after, 0, {
      expression: undefined,
      prompt: endpointPrompt,
      item: { id: `qf2-${problem.id}-endpoints`, label: problem.title, prompt: endpointPrompt,
        answer: endpointChoices[0], acceptedAnswers: [], choices: endpointChoices, choiceCount: endpointChoices.length,
        answerType: 'text', scaffoldLevel: 'medium', hints: ['軸が区間のどちら側にあるかを確かめ、左端から右端へ値がどう変わるかを考えます。'] },
    })
  }
  return { ...problem, decisions }
})

const groups = [
  quadraticExtremaProblems.filter(problem => problem.id.startsWith('q') && problem.id !== 'q18'),
  quadraticExtremaProblems.filter(problem => problem.id === 'q18'),
  quadraticExtremaProblems.filter(problem => problem.id.startsWith('s')),
]

export const quadraticExtremaProblemsByUnit = new Map<string, typeof quadraticExtremaProblems>(
  quadraticExtremaUnitIds.map((id, i) => [id, groups[i]]),
)

export const quadraticExtremaUnits = validateTextbookUnits(quadraticExtremaUnitIds.map((unitId, index) => ({
  schemaVersion: '1.1', unitId, revision: 1, status: 'review', subject: 'math-1a', title: titles[index],
  chapter: { chapterId: 'math-ch02-functions', chapterNumber: '2', chapterTitle: '2次関数',
    unitCode: `2QF02-${index + 1}`, orderInChapter: 3 + index, sourcePages: [[60, 61, 62, 63], [64], [65]][index] },
  source: { type: 'reference', label: '啓林館 深進数学Ⅰ 第2章 第2節', rightsNote: '教科書ガイドの印刷p.70〜79を参照し、説明と図は学習用に構成。' },
  objectives: [
    '軸・頂点と定義域を結び付け、最大値と最小値を求める。',
    '断面の長さから定義域と面積の式を作り、面積が最大になる位置を求める。',
    '境界条件と単位を確認し、最大値と最小値の考え方を使う。',
  ].slice(index, index + 1),
  sections: [{ id: 'lesson', number: '1', title: titles[index], role: index === 2 ? 'review' : 'concept',
    items: groups[index].flatMap(problem => problem.decisions.map(step => step.item)),
    readingFlow: groups[index].flatMap(problem => [
      { id: `${problem.id}-heading`, type: 'heading', text: problem.title },
      ...problem.decisions.map(({ item }) => ({ id: `${item.id}-prompt`, type: 'paragraph',
        parts: [{ type: 'text', text: item.prompt }, { type: 'choice', itemId: item.id }] })),
    ]),
  }],
})))
