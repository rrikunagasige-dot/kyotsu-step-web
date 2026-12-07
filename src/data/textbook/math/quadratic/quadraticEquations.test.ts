import { describe, expect, it } from 'vitest'
import { answerTextbookItem, getTextbookChoices, isTextbookItemResolved, normalizeTextbookAnswer, textbookUnitProgress } from '../../../../domain/textbook'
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
