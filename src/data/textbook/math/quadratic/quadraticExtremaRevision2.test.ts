import { describe, expect, it } from 'vitest'
import { answerTextbookItem, effectiveTextbookProgress, type TextbookUnitProgress, normalizeTextbookAnswer } from '../../../../domain/textbook'
import { quadraticExtremaProblems, quadraticExtremaRevision1ProblemsByUnit, quadraticExtremaRevision4ProblemsByUnit, quadraticExtremaRevision5ProblemsByUnit, quadraticExtremaRevision6ProblemsByUnit, quadraticExtremaRevision7ProblemsByUnit, quadraticExtremaUnits } from './quadraticExtrema'
import { reviewProse } from './quadraticExtremaReviewProse'
import { reviewEquationEdits } from './quadraticExtremaReviewEquations'
import { repeatedReviewRows } from './quadraticExtremaP009'

const unit = quadraticExtremaUnits[0]

describe('第2タイトルの途中式', () => {
  it('問14(1)は平方の定数を求めてから、同じ数を引く判断に進む', () => {
    const steps = quadraticExtremaProblems.find(({ id }) => id === 'q14-1')!.decisions
    const squareIndex = steps.findIndex(({ item }) => item.id.endsWith('-square-added'))
    const [added, cancel] = steps.slice(squareIndex)
    expect(added.expression).toBe('(x−2)²=x²−4x+~')
    expect(added.item.answer).toBe('4')
    expect(cancel.expression).toBe('x²−4x=x²−4x+4~4')
    expect(cancel.item.answer).toBe('−')
    expect(cancel.afterRows?.some(([, expression]) => expression === 'x²−4x=(x−2)²−4')).toBe(true)
    for (const x of [-3, 0, 2, 7]) expect(x * x - 4 * x + 4 - 4).toBe((x - 2) ** 2 - 4)
  })

  it('問15(1)はくくり、半分、補正、分配、定数整理の順になっている', () => {
    const steps = quadraticExtremaProblems.find(({ id }) => id === 'q15-1')!.decisions
    expect(steps.slice(0, 5).map(({ item }) => item.answer)).toEqual(['6', '3', '9', '18', '20'])
    expect(steps[0].expression).toBe('y=−2(x²−~x)+2')
    expect(steps[1].expression).toBe('−6÷2=−~')
    expect(steps[2].expression).toBe('(−3)²=~')
    expect(steps[3].expression).toBe('y=−2(x−3)²+~+2')
    for (const x of [-1, 0, 2, 3]) {
      expect(-2 * x * x + 12 * x + 2).toBe(-2 * (x * x - 6 * x) + 2)
      expect(-2 * ((x - 3) ** 2 - 9) + 2).toBe(-2 * (x - 3) ** 2 + 18 + 2)
    }
  })
})

describe('第2タイトルの旧版保存', () => {
  const oldAnswers = quadraticExtremaRevision1ProblemsByUnit.get(unit.unitId)!
    .flatMap(({ decisions }) => decisions)
    .map(({ item }) => [item.id, {
      itemId: item.id, value: item.answer, resolved: true, isFirstCorrect: false,
      attemptCount: 2, firstAnsweredAt: 1, lastAnsweredAt: 2,
    }] as const)
  const legacy: TextbookUnitProgress = {
    unitId: unit.unitId, unitRevision: 1, startedAt: 1, updatedAt: 2, completedAt: 2,
    answers: Object.fromEntries(oldAnswers),
  }

  it('旧完了日時と全回答を保存し、追加した穴は未回答のまま引き継ぐ', () => {
    const migrated = effectiveTextbookProgress(unit, legacy)!
    expect(migrated.unitRevision).toBe(2)
    expect(migrated.answers).toEqual(legacy.answers)
    expect(migrated.completedAt).toBeUndefined()
    expect(migrated.previousRevisionCompletedAt).toBe(2)
    expect(JSON.parse(migrated.quadraticExtremaRevision1Snapshot!)).toEqual(legacy)
    expect(effectiveTextbookProgress(unit, migrated)).toBe(migrated)
    const item = unit.sections[0].items.find(candidate => candidate.id.endsWith('-r2-square-added'))!
    const updated = answerTextbookItem(legacy, unit, item, item.answer, 3)
    expect(updated.quadraticExtremaRevision1Snapshot).toBe(migrated.quadraticExtremaRevision1Snapshot)
    expect(updated.answers[item.id].resolved).toBe(true)
    expect(updated.completedAt).toBeUndefined()
  })

  it('読めない旧版データを解答操作で上書きしない', () => {
    const damaged = { ...legacy, answers: { unintended: legacy.answers[oldAnswers[0][0]] } }
    expect(effectiveTextbookProgress(unit, damaged)).toBeUndefined()
    const item = unit.sections[0].items[0]
    expect(answerTextbookItem(damaged, unit, item, item.answer, 3)).toBe(damaged)
  })
})

it('135件の既存ID・正答・互換解を維持し、新しい穴の候補は重複させない', () => {
  const original = [...quadraticExtremaRevision1ProblemsByUnit.values()].flat().flatMap(({ decisions }) => decisions)
  const current = new Map(quadraticExtremaProblems.flatMap(({ decisions }) => decisions).map(({ item }) => [item.id, item]))
  expect(original).toHaveLength(135)
  for (const { item } of original) {
    expect(current.get(item.id)).toMatchObject({ answer: item.answer, acceptedAnswers: item.acceptedAnswers })
  }
  for (const item of current.values()) {
    if (!item.id.includes('-r2-')) continue
    expect(new Set(item.choices?.map(normalizeTextbookAnswer)).size).toBe(item.choices?.length)
  }
})

describe('第2タイトルの節末第5版', () => {
  const current = [...quadraticExtremaRevision5ProblemsByUnit.values()].flat().flatMap(problem => problem.decisions)
  const previous = [...quadraticExtremaRevision4ProblemsByUnit.values()].flat().flatMap(problem => problem.decisions)
  const byId = new Map(current.map(step => [step.item.id, step]))

  it('未承認の採点変更を加えず、同じ式の補足行だけを外す', () => {
    expect(previous).toHaveLength(200)
    expect(current).toHaveLength(202)
    for (const { item } of previous) {
      expect(byId.get(item.id)?.item).toMatchObject({
        answer: item.answer, acceptedAnswers: item.acceptedAnswers, choices: item.choices,
      })
    }
    for (const [suffix, index] of Object.entries(repeatedReviewRows)) {
      const id = 'qf2-' + suffix
      const oldRows = previous.find(step => step.item.id === id)!.afterRows!
      expect(oldRows[index][1], id).toBeTruthy()
      expect(byId.get(id)?.afterRows?.map(([copy, formula]) => ({ copy, formula })), id)
        .toEqual(oldRows.filter((_, row) => row !== index).map(([copy, formula]) => ({ copy, formula })))
    }
  })

  it('節末1(2)で交差項を確かめてから、補正と分配を行う', () => {
    const steps = quadraticExtremaProblems.find(({ id }) => id === 's1-2')!.decisions
    const [denominator, cross, balance, distribute] = steps.slice(2, 6)
    expect([denominator, cross, balance, distribute].map(step => step.item.answer)).toEqual(['9', '2', '−', '−1/3'])
    expect(cross.expression?.split('~')).toHaveLength(2)
    expect(balance.expression?.split('~')).toHaveLength(2)
    expect(denominator.afterRows?.every(([, formula]) => !formula)).toBe(true)
    expect(cross.afterRows?.every(([, formula]) => !formula)).toBe(true)
    for (const x of [-2, -1, -1 / 3, 0]) {
      expect((x + 1 / 3) ** 2).toBeCloseTo(x ** 2 + 2 * x / 3 + 1 / 9)
      expect(3 * ((x + 1 / 3) ** 2 - 1 / 9) - 1).toBeCloseTo(3 * x ** 2 + 2 * x - 1)
    }
  })
})

describe('第2タイトルの題目と途中式の追補', () => {
  const normalize = (latex: string) => latex.replaceAll('²', '^2').normalize('NFKC').replaceAll('−', '-').replace(/\s/gu, '')

  it('全19小問の題目で原式は一度だけ示す', () => {
    expect(quadraticExtremaProblems).toHaveLength(19)
    for (const { id, question, given } of quadraticExtremaProblems) {
      if (!given) continue
      const inline = [...question.matchAll(/\$([^$]+)\$/g)].map(match => normalize(match[1]))
      expect(inline.some(expression => expression.includes(normalize(given))), id).toBe(false)
    }
  })

  it('節末1(3)の両端で通分と代入の途中が回答より先に出る', () => {
    const problem = quadraticExtremaRevision5ProblemsByUnit.get(quadraticExtremaUnits[2].unitId)!.find(({ id }) => id === 's1-3')!
    const [right, rightValue, left, leftValue] = problem.decisions.slice(-4)
    expect(right.expression).toBe('3-3/4=12/4-3/4=~')
    expect(left.expression).toBe('1-3/4=4/4-3/4=~')
    expect(rightValue.expression).toContain('81/8+15/8=~')
    expect(leftValue.expression).toContain('1/8+15/8=~')
    expect([right, rightValue, left, leftValue].map(({ item }) => item.answer)).toEqual(['9/4', '12', '1/4', '2'])
    expect((81 + 15) / 8).toBe(12)
    expect((1 + 15) / 8).toBe(2)
  })

  it('節末6の最終式は距離の二乗から正の平方根へつなぐ', () => {
    const problem = quadraticExtremaProblems.find(({ id }) => id === 's6')!
    const [squared, factor, positiveRoot, distance] = problem.decisions.slice(-4)
    expect(squared.expression).toMatch(/^PQ\^2=/)
    expect(factor.item.answer).toBe('4')
    expect(positiveRoot.expression).toBe('\\sqrt{2^2}=~')
    expect(positiveRoot.item.answer).toBe('2')
    expect(distance.expression).toBe('PQ=\\sqrt{2^2\\cdot5}=~\\;\\mathrm{cm}')
    expect(distance.item.answer).toBe('2√5')
    expect(distance.item.acceptedAnswers).toContain('√20')
  })
})

it('節末1(3)の新設7判断は全て途中式に置き、既存202判断の採点を維持する', () => {
  const previous = [...quadraticExtremaRevision5ProblemsByUnit.values()].flat().flatMap(problem => problem.decisions)
  const current = [...quadraticExtremaRevision6ProblemsByUnit.values()].flat().flatMap(problem => problem.decisions)
  const answers = (steps: typeof previous) => new Map(steps.map(({ item }) => [item.id, [item.answer, item.choices, item.acceptedAnswers]]))
  const currentAnswers = answers(current)
  expect(previous).toHaveLength(202)
  expect(current).toHaveLength(209)
  for (const [id, contract] of answers(previous)) expect(currentAnswers.get(id)).toEqual(contract)
  const inserted = current.filter(({ item }) => item.id.startsWith('qf2-s1-3-r6-'))
  expect(inserted.map(({ item }) => item.answer)).toEqual(['2', '−', '15', '12', '81', '4', '16'])
  expect(inserted.every(({ expression }) => expression?.split('~').length === 2)).toBe(true)
  expect((9 / 4) ** 2).toBe(81 / 16)
  expect((1 / 4) ** 2).toBe(1 / 16)
})

it('対象7小問に17件の途中判断を追加し、旧版209件の採点契約を保つ', () => {
  const previous = [...quadraticExtremaRevision6ProblemsByUnit.values()].flat().flatMap(problem => problem.decisions)
  const current = quadraticExtremaProblems.flatMap(problem => problem.decisions)
  const byId = new Map(current.map(step => [step.item.id, step.item]))
  expect(byId.size).toBe(226)
  expect(previous).toHaveLength(209)
  for (const { item } of previous) {
    expect(byId.get(item.id)).toMatchObject({ answer: item.answer, choices: item.choices, acceptedAnswers: item.acceptedAnswers })
  }
  const expected = {
    's1-2': ['4', '−4'], s2: ['＋'], s3: ['−', '1', '−', '3'], s4: ['−', '＞', '0'],
    's5-1': ['0'], 's5-2': ['＞', '0', '−2'], s6: ['100', '0', '2'],
  }
  for (const [id, answers] of Object.entries(expected)) {
    const problem = quadraticExtremaProblems.find(problem => problem.id === id)!
    const added = problem.decisions.filter(step => step.item.id.includes('-r7-'))
    expect(added.map(step => step.item.answer),id).toEqual(answers)
    expect(added.every(step => step.expression?.split('~').length === 2),id).toBe(true)
  }
})

it('全9小問で承認済みの文章・式の変更を適用し、全133判断の識別子・採点・穴を保つ', () => {
  const original = quadraticExtremaRevision7ProblemsByUnit.get(quadraticExtremaUnits[2].unitId)!
  const problems = quadraticExtremaProblems.filter(problem => problem.id.startsWith('s'))
  expect(Object.keys(reviewProse)).toEqual(problems.map(({ id }) => id))
  expect(problems.flatMap(p => p.decisions)).toHaveLength(133)
  for (const [index, problem] of problems.entries()) {
    const previous = original[index]
    expect(problem.given).toBe(previous.given)
    expect(problem.decisions.map(({ item }) => item.id)).toEqual(Object.keys(reviewProse[problem.id].steps))
    const prefix = 'qf2-' + problem.id + '-'
    const edits = reviewEquationEdits[problem.id]
    expect(Object.keys(edits).every(id => problem.decisions.some(d => d.item.id === prefix + id))).toBe(true)
    for (const [step, decision] of problem.decisions.entries()) {
      const before = previous.decisions[step]
      const { id, answer, choices, acceptedAnswers } = before.item
      const [prompt, hint, after, heading] = reviewProse[problem.id].steps[id]
      const edit = edits[id.slice(prefix.length)]
      expect(decision).toMatchObject({
        prompt: edit?.prompt ?? prompt, proseHeading: edit?.heading ?? heading,
        item: { id, answer, choices, acceptedAnswers, hints: [edit?.hint ?? hint] },
      })
      expect(decision.expression, id).toBe(edit?.expression ?? before.expression)
      expect(decision.expression?.split('~').length, id).toBe(before.expression ? 2 : undefined)
      expect(decision.topic, id).toBe(before.topic)
      expect(decision.equationGroup, id).toBe(edit?.equationGroup ?? before.equationGroup)
      expect(decision.beforeRows, id).toEqual(edit?.beforeRows ?? before.beforeRows)
      const expectedRows: Array<readonly [string, string?]> = (before.afterRows ?? []).map(([, formula]) => ['', formula])
      if (after) expectedRows.push([after])
      expect(decision.afterRows, id).toEqual(edit?.afterRows ?? expectedRows)
    }
  }
})

it('次の答えを出す前に通分、消去、時間の条件を示し、既に完成した式を繰り返さない', () => {
  const steps = new Map(quadraticExtremaProblems.flatMap(p => p.decisions.map(d => [d.item.id, d] as const)))
  const equation = (id: string) => steps.get(id)?.expression
  const before = (id: string) => steps.get(id)?.beforeRows?.map(row => row[1])
  const after = (id: string) => steps.get(id)?.afterRows?.flatMap(([, math]) => math ? [math] : [])
  expect(equation('qf2-s1-1-r2-square-added')).toBe('u^2=(-4)^2=~')
  expect(after('qf2-s1-1-r3-distribute')).toEqual([])
  expect(equation('qf2-s1-2-r4-common-denominator')).toContain('\\frac{~}{3}')
  expect(equation('qf2-s1-2-3')).toBe('C=-\\frac13-\\frac33=-~')
  expect(after('qf2-s1-2-3')).toEqual(['f(x)=3(x+\\frac13)^2-\\frac43'])
  expect(after('qf2-s3-r4-eliminate-b')).toEqual(['(3a+b)-(-a+b)=-3-5'])
  expect(equation('qf2-s3-6')).toBe('4a=-3-5=~')
  expect(before('qf2-s4-r4-equal-endpoints')).toEqual(['f(a)=f(0)', '2a(1-a)=0'])
  expect(after('qf2-s5-2-r2-expanded-linear')).toEqual([])
  expect(before('qf2-s6-r4-time-inequality')).toEqual(['PC\\ge0', 'CQ\\le CD'])
  expect(equation('qf2-s6-5')).toBe('PQ^2=~t^2-40t+100')
  expect(after('qf2-s6-5')).toEqual([])
})
