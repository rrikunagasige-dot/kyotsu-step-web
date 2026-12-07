import { validateTextbookUnits, type TextbookItem } from '../../../../domain/textbookSchema'
import { quadraticEquationProblems, type EquationStep } from './quadraticEquationsProblems'

export const quadraticEquationUnitIds = [
  'math-quadratic-equations',
  'math-quadratic-x-intersections',
  'math-quadratic-inequalities',
  'math-quadratic-equations-review',
  'math-quadratic-line-intersections',
] as const

const units = [
  { title: '2次方程式', pages: [66, 67, 68, 69, 70, 71], role: 'concept', revision: 3 },
  { title: '2次関数のグラフと x 軸の共有点', pages: [72, 73], role: 'concept', revision: 2 },
  { title: '2次不等式とその解', pages: [75, 76, 77, 78, 79], role: 'concept', revision: 3 },
  { title: '節末問題', pages: [80], role: 'review', revision: 3 },
  { title: '参考 放物線と直線の共有点', pages: [74], role: 'concept', revision: 2 },
] as const

function decision(problemId: string, title: string, step: EquationStep, scaffoldLevel: TextbookItem['scaffoldLevel']) {
  const [key, prompt, expression, options, hint, after, heading, before] = step
  const choices = options.map(option => typeof option === 'string' ? option : option[0])
  const choiceLabels = Object.fromEntries(options.flatMap(option =>
    typeof option === 'string' ? [] : [[option[0], option[1]]]))
  const choiceAccessibleNames = Object.fromEntries(options.flatMap(option =>
    typeof option === 'string' || option[2] === undefined ? [] : [[option[0], option[2]]]))
  const id = problemId + '-' + key
  const item: TextbookItem = {
    id, label: title, prompt: prompt.replaceAll('$', ''),
    answer: choices[0], choices, choiceCount: choices.length, acceptedAnswers: [],
    answerType: 'text', hints: [hint], scaffoldLevel,
  }
  return { item, prompt, expression, choiceLabels, choiceAccessibleNames, afterRows: after, beforeRows: before, proseHeading: heading }
}

export const quadraticEquationProblemsByUnit = new Map<string, ReturnType<typeof toProblem>[]>()

function toProblem(problem: (typeof quadraticEquationProblems)[number], problemIndex: number) {
  const { id, label, title, question, given, result, steps } = problem
  return { id, label, title, question, given, result, figures: problem.figures, alternate: problem.alternate,
    decisions: steps.map((step, stepIndex) => decision(id, title, step,
      problemIndex === 0 && stepIndex === 0 ? 'strong' : 'medium')), reviewProse: true }
}

export const quadraticEquationUnits = validateTextbookUnits(units.flatMap(({title, pages, role, revision}, i) => {
  const unitId = quadraticEquationUnitIds[i]
  const problems = quadraticEquationProblems.filter(problem => problem.unit === i).map(toProblem)
  if (problems.length === 0) return []
  quadraticEquationProblemsByUnit.set(unitId, problems)
  return [{
    schemaVersion: '1.1', unitId, revision, status: 'review', subject: 'math-1a', title,
    chapter: {chapterId: 'math-ch02-functions', chapterNumber: '2', chapterTitle: '2次関数',
      unitCode: '2QF03-' + (i+1), orderInChapter: 6+i, sourcePages: [...pages]},
    source: {type: 'reference', label: '啓林館 深進数学Ⅰ 第2章 第3節',
      rightsNote: '教科書ガイドの印刷p.80〜98を参照し、解説と図を学習用に構成。'},
    objectives: [title + 'を、式と条件の根拠を確かめながら学ぶ。'],
    sections: [{
      id: 'lesson', number: '1', title, role,
      items: problems.flatMap(problem => problem.decisions.map(step => step.item)),
      readingFlow: problems.flatMap(problem => [
        {id: problem.id + '-heading', type: 'heading', text: problem.title},
        ...problem.decisions.map(({item}) => ({id: item.id + '-prompt', type: 'paragraph',
          parts: [{type: 'text', text: item.prompt}, {type: 'choice', itemId: item.id}]})),
      ]),
    }],
  }]
}))
