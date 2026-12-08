import { describe, expect, it } from 'vitest'
import { answerTextbookItem, effectiveTextbookProgress, getTextbookChoices, isTextbookItemResolved, normalizeTextbookAnswer, textbookUnitProgress } from '../../../../domain/textbook'
import { quadraticEquationProblemsByUnit, quadraticEquationUnits } from './quadraticEquations'
import p021 from './quadraticEquationsP021.fixture.json'

describe('問19(1) 因数分解と実数解', () => {
  const unit = quadraticEquationUnits[0]
  const problem = quadraticEquationProblemsByUnit.get(unit.unitId)![0]
  const steps = problem.decisions

  it('和・積から因数を選び、積を0にする条件を経て両方の根を求める', () => {
    expect(steps.map(({ item }) => item.id)).toEqual([
      'qf3-19-1-constant-product', 'qf3-19-1-linear-sum',
      'qf3-19-1-trial-one-fifteen', 'qf3-19-1-trial-three-five',
      'qf3-19-1-factors', 'qf3-19-1-condition', 'qf3-19-1-left-root', 'qf3-19-1-right-root',
    ])
    expect(steps[0].beforeRows?.[0][1]).toBe('(x+A)(x+B)=x^2+(A+B)x+AB')
    expect(steps.slice(0, 4).map(({ expression, item }) => [expression, item.answer])).toEqual([
      ['AB=~', '−15'], ['A+B=~', '−2'], ['1+(-15)=~', '−14'], ['3+(-5)=~', '−2'],
    ])
    expect(JSON.stringify(steps.slice(0, 4))).not.toContain('(x+3)(x-5)=0')
    expect(steps[4].expression).toBe('(A,B)=~')
    expect(steps[4].item.answer).toBe('(3,−5)')
    expect(steps[4].afterRows?.[0][1]).toBe('(x+3)(x-5)=0')
    expect(3 + (-5)).toBe(-2)
    expect(3 * (-5)).toBe(-15)
    expect(steps[5].item.answer).toBe('x+3=0 または x−5=0')
    expect(steps.slice(6).map(({ item }) => item.answer)).toEqual(['−3', '5'])
    for (const x of [-3, 5]) expect(x*x - 2*x - 15).toBe(0)
  })

  it('最初の途中判断の誤答で進まず、各段階の正答が保存される', () => {
    let progress = answerTextbookItem(undefined, unit, steps[0].item, '15', 1)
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

const p021Additions = new Set([
  'qf3-20-4-subtract-left', 'qf3-27-2-zero-product',
  'qf3-32-2-second-scale', 'qf3-s2-complete-square-add',
])

it('P-021の全240判断のID、正答、完了日と保存回答を保持する', () => {
  const priorSteps = new Map<string, string[][]>(Object.entries(p021))
  expect([...priorSteps.values()].flat()).toHaveLength(240)
  expect(quadraticEquationUnits.map(unit => unit.sections[0].items.length)).toEqual([97, 12, 121, 60, 13])
  for (const unit of quadraticEquationUnits) {
    const section = unit.sections[0]
    const approvedItems = new Map(quadraticEquationProblemsByUnit.get(unit.unitId)!.flatMap(({ id }) =>
      priorSteps.get(id)!.map(([key, answer]) => [id + '-' + key, answer] as const)))
    const originalItems = section.items.filter(item => approvedItems.has(item.id))
    const moved = 'qf3-s3-height'
    expect(originalItems.filter(item => item.id !== moved).map(item => [item.id, item.answer]))
      .toEqual([...approvedItems].filter(([id]) => id !== moved))
    const oldById = new Map(originalItems.map(item => [item.id, item]))
    const oldOrder = [...approvedItems.keys()].map(id => oldById.get(id)!)
    expect(oldOrder.map(item => [item.id, item.answer])).toEqual([...approvedItems])
    const original = { ...unit, revision: unit.revision - 1, sections: [{ ...section, items: oldOrder }] }
    const oldProgress = oldOrder.reduce<ReturnType<typeof effectiveTextbookProgress>>(
      (saved, item, i) => answerTextbookItem(saved, original, item, item.answer, i + 1), undefined)!
    expect(oldProgress.completedAt).toBeDefined()
    const snapshot = JSON.stringify(oldProgress)
    const upgraded = effectiveTextbookProgress(unit, oldProgress)!
    expect(JSON.stringify(oldProgress)).toBe(snapshot)
    expect(upgraded.answers).toEqual(oldProgress.answers)
    expect(upgraded.previousRevisionCompletedAt).toBe(oldProgress.completedAt)
    expect(upgraded.archivedRevisions?.[original.revision]?.completedAt).toBe(oldProgress.completedAt)
    expect(upgraded.completedAt).toBeUndefined()
    const additions = section.items.filter(item => !approvedItems.has(item.id))
    expect(additions.length).toBeGreaterThan(0)
    for (const item of additions) expect(upgraded.answers[item.id]).toBeUndefined()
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

    if (unit.revision === 3) {
      const firstEditionItems = oldOrder.filter(item => !p021Additions.has(item.id))
      const firstEdition = { ...original, revision: 1, sections: [{ ...section, items: firstEditionItems }] }
      const firstSaved = answerTextbookItem(undefined, firstEdition, firstEditionItems[0], firstEditionItems[0].answer, 1)
      const direct = effectiveTextbookProgress(unit, firstSaved)!
      expect(direct.unitRevision).toBe(3)
      expect(direct.answers).toEqual(firstSaved.answers)
      expect(direct.archivedRevisions?.['1']?.answers).toEqual(firstSaved.answers)
    }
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

it('節末3は縦座標と判別式の順に判断し、問30(6)は代入前に図で上下を明かさない', () => {
  const review = quadraticEquationProblemsByUnit.get(quadraticEquationUnits[3].unitId)!.find(problem => problem.id === 'qf3-s3')!
  const [height, discriminant] = review.decisions
  expect([height.item.id, discriminant.item.id]).toEqual(['qf3-s3-height', 'qf3-s3-tangent'])
  expect(height.beforeRows).toBeUndefined()
  expect(height.afterRows?.[0]?.[1]).toBe('4x^2+2(m-1)x-m+4=0')
  expect(JSON.stringify(discriminant.beforeRows)).not.toContain('0なら')
  expect(discriminant.afterRows?.[0]?.[0]).toContain('0なら')
  const inequality = quadraticEquationProblemsByUnit.get(quadraticEquationUnits[2].unitId)!.find(problem => problem.id === 'qf3-30-6')!
  expect(inequality.figures?.[0]?.after).toBe('check-at-zero')
  expect(inequality.figures?.[0]?.solutionAfter).toBe('interval')
})

it('任意参考の図注は図の見方を伝え、結論の座標を重複表示しない', () => {
  const references = quadraticEquationProblemsByUnit.get(quadraticEquationUnits[4].unitId)!
  expect(references).toHaveLength(2)
  for (const reference of references) {
    const figure = reference.figures?.[0]
    expect(figure?.description).toContain('実線は放物線、破線は直線')
    expect(figure?.description).not.toMatch(/\d/)
    expect(reference.id + '-' + figure?.after).toBe(reference.decisions.at(-1)?.item.id)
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


it.each([
  ['qf3-27-3', 'x=\\frac{-b\\pm\\sqrt D}{2a}', 'x=\\frac{-1\\pm\\sqrt{17}}{2\\cdot1}'],
  ['qf3-27-4', 'x=\\frac{-b\'\\pm\\sqrt E}{a}', 'x=\\frac{-(-1)\\pm\\sqrt7}{2}'],
  ['qf3-27-6', 'x=\\frac{-b\\pm\\sqrt D}{2a}', 'x=\\frac{-5\\pm\\sqrt{13}}{2\\cdot1}'],
  ['qf3-30-2', 'x=\\frac{-b\'\\pm\\sqrt E}{a}', 'x=\\frac{-(-2)\\pm\\sqrt6}{1}'],
])('%sの境界は公式と係数を先に、数値代入の結果を選択後に出す', (id, symbolicFormula, substitutedFormula) => {
  const inequalities = quadraticEquationUnits[2]
  const problem = quadraticEquationProblemsByUnit.get(inequalities.unitId)!.find(candidate => candidate.id === id)!
  const boundary = problem.decisions.find(({ item }) => item.id === id + '-boundary')!
  expect(boundary.expression).toBe('x=~')
  expect(boundary.beforeRows?.map(row => row[1])).toEqual([symbolicFormula])
  expect(boundary.afterRows?.[0]?.[1]).toBe(substitutedFormula)
})
