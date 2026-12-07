import { describe, expect, it } from 'vitest'
import { answerTextbookItem, effectiveTextbookProgress, getTextbookChoices, isTextbookItemResolved, normalizeTextbookAnswer, textbookUnitProgress } from '../../../../domain/textbook'
import { quadraticEquationProblemsByUnit, quadraticEquationUnits } from './quadraticEquations'

describe('問19(1) 因数分解と実数解', () => {
  const unit = quadraticEquationUnits[0]
  const problem = quadraticEquationProblemsByUnit.get(unit.unitId)![0]
  const steps = problem.decisions

  it('和・積から因数を選び、積を0にする条件を経て両方の根を求める', () => {
    expect(steps.map(({ item }) => item.id)).toEqual([
      'qf3-19-1-factors', 'qf3-19-1-condition', 'qf3-19-1-left-root', 'qf3-19-1-right-root',
    ])
    expect(steps[0].beforeRows?.[0][1]).toBe('(x+A)(x+B)=x^2+(A+B)x+AB')
    expect(steps[0].expression).toBe('(A,B)=~')
    expect(steps[0].item.answer).toBe('(3,−5)')
    expect(3 + (-5)).toBe(-2)
    expect(3 * (-5)).toBe(-15)
    expect(steps[1].item.answer).toBe('x+3=0 または x−5=0')
    expect(steps.slice(2).map(({ item }) => item.answer)).toEqual(['−3', '5'])
    for (const x of [-3, 5]) expect(x*x - 2*x - 15).toBe(0)
  })

  it('誤答で進まず、4判断の正答が保存される', () => {
    let progress = answerTextbookItem(undefined, unit, steps[0].item, '(−3,5)', 1)
    expect(textbookUnitProgress(unit, progress).completed).toBe(0)
    for (const [index, { item }] of steps.entries()) progress = answerTextbookItem(progress, unit, item, item.answer, index + 2)
    expect(textbookUnitProgress(unit, progress).completed).toBe(steps.length)
    expect(progress.answers[steps[0].item.id].attemptCount).toBe(2)
  })
})

const sourceOrder = [
  ['19-1','19-2','19-3','19-4','20-1','20-2','20-3','20-4','21-1','21-2',
    '22-1','22-2','22-3','22-4','23','24','25'],
  ['26-1','26-2','26-3'],
  ['27-1','27-2','27-3','27-4','27-5','27-6','28-1','28-2','28-3','28-4','29-1','29-2','29-3','29-4',
    '30-1','30-2','30-3','30-4','30-5','30-6','31','32-1','32-2'],
  ['s1-1','s1-2','s2','s3','s4-1','s4-2','s5','s6','s7-1','s7-2','s7-3'],
  ['reference-1','reference-2'],
]

it('全56小問を原資料の順で必修4単元と任意参考へ対応させる', () => {
  expect(quadraticEquationUnits.map(unit=>quadraticEquationProblemsByUnit.get(unit.unitId)!.map(problem=>problem.id)))
    .toEqual(sourceOrder.map(ids=>ids.map(id=>'qf3-'+id)))
})

const addedDecisions = new Set([
  'qf3-20-4-subtract-left', 'qf3-27-2-zero-product',
  'qf3-32-2-second-scale', 'qf3-s2-complete-square-add',
])

it('4判断だけを追加し、旧236判断の完了日と回答を保持する', () => {
  expect(quadraticEquationUnits.map(unit => unit.sections[0].items.length)).toEqual([80, 9, 95, 47, 9])
  for (const unit of quadraticEquationUnits.filter(unit => unit.revision === 2)) {
    const section = unit.sections[0]
    const originalItems = section.items.filter(item => !addedDecisions.has(item.id))
    const original = { ...unit, revision: 1, sections: [{ ...section, items: originalItems }] }
    const oldProgress = originalItems.reduce<ReturnType<typeof effectiveTextbookProgress>>(
      (saved, item, i) => answerTextbookItem(saved, original, item, item.answer, i + 1), undefined)!
    expect(oldProgress.completedAt).toBeDefined()
    const snapshot = JSON.stringify(oldProgress)
    const upgraded = effectiveTextbookProgress(unit, oldProgress)!
    expect(JSON.stringify(oldProgress)).toBe(snapshot)
    expect(upgraded.answers).toEqual(oldProgress.answers)
    expect(upgraded.previousRevisionCompletedAt).toBe(oldProgress.completedAt)
    expect(upgraded.completedAt).toBeUndefined()
    const additions = section.items.filter(item => addedDecisions.has(item.id))
    const first = additions[0]
    const wrong = getTextbookChoices(unit, first).find(choice => choice !== first.answer)!
    const wrongAttempt = answerTextbookItem(upgraded, unit, first, wrong, 500)
    expect(isTextbookItemResolved(first, wrongAttempt.answers[first.id])).toBe(false)
    expect(wrongAttempt.completedAt).toBeUndefined()
    const current = additions.reduce(
      (saved, item, i) => answerTextbookItem(saved, unit, item, item.answer, 501 + i), wrongAttempt)
    expect(current.completedAt).toBe(500 + additions.length)
    expect(current.previousRevisionCompletedAt).toBe(oldProgress.completedAt)
    for (const [id, saved] of Object.entries(oldProgress.answers)) expect(current.answers[id]).toEqual(saved)
  }
})

it('問28(3)と問29(3)では右辺を打ち消す数を答える前に示さない', () => {
  const unit = quadraticEquationUnits[2]
  const problems = quadraticEquationProblemsByUnit.get(unit.unitId)!
  for (const [problemId, answer] of [['qf3-28-3', '9'], ['qf3-29-3', '2']] as const) {
    const step = problems.find(problem => problem.id === problemId)!.decisions[0]
    expect(step.item.answer).toBe(answer)
    expect(step.prompt).not.toContain(answer)
    expect(step.beforeRows).toBeUndefined()
  }
})

for (const unit of quadraticEquationUnits) {
  const problems = quadraticEquationProblemsByUnit.get(unit.unitId)!
  for (const problem of problems) {
    it(problem.label+' の各判断が誤答から正答まで採点・保存される', () => {
      let progress: Parameters<typeof answerTextbookItem>[0]
      for (const [i, step] of problem.decisions.entries()) {
        const item=unit.sections[0].items.find(choice=>choice.id===step.item.id)!
        const choices=getTextbookChoices(unit,item)
        expect(choices.map(normalizeTextbookAnswer)).toHaveLength(new Set(choices.map(normalizeTextbookAnswer)).size)
        expect(choices).toContain(item.answer)
        if (step.expression) expect(step.expression.split('~'),step.item.id).toHaveLength(2)
        const wrong=choices.find(value=>value!==item.answer)!
        progress=answerTextbookItem(progress,unit,item,wrong,2*i+1)
        expect(isTextbookItemResolved(item,progress.answers[item.id])).toBe(false)
        progress=answerTextbookItem(progress,unit,item,item.answer,2*i+2)
        expect(isTextbookItemResolved(item,progress.answers[item.id])).toBe(true)
        expect(progress.answers[item.id].attemptCount).toBe(2)
      }
      expect(textbookUnitProgress(unit,progress).completed).toBe(problem.decisions.length)
      for(const f of problem.figures ?? []){
        const gate=problem.decisions.findIndex(d=>d.item.id===problem.id+'-'+f.after)
        expect(gate).toBeGreaterThanOrEqual(0)
        if(f.solutionAfter)expect(problem.decisions.findIndex(d=>d.item.id===problem.id+'-'+f.solutionAfter)).toBeGreaterThan(gate)
      }
    })
  }
}
