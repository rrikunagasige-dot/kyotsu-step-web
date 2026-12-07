import { validateTextbookUnits } from '../../../../domain/textbookSchema'
import approvedChoices from './quadraticExtremaChoices.json'
import { extremaSources } from './quadraticExtremaSteps'
import { extremaRevisionEdits } from './quadraticExtremaRevision2'
import { extremaRevision3Scripts } from './quadraticExtremaRevision3'
import { extremaRevision4ApplicationScript } from './quadraticExtremaRevision4'
import { quadraticExtremaP008 } from './quadraticExtremaP008'
import { repeatedReviewRows, reviewDenominator, reviewExpansion } from './quadraticExtremaP009'
import { reviewCalculationSteps, reviewQuestions } from './quadraticExtremaReviewPresentation'
import { s13Before, s13Overrides } from './quadraticExtremaReviewS13'
import { remainingReviewAdditions, remainingReviewEdits } from './quadraticExtremaRemainingReview'
import { reviewProse } from './quadraticExtremaReviewProse'
import { reviewEquationEdits } from './quadraticExtremaReviewEquations'
import type { TextbookItem } from '../../../../domain/textbookSchema'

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

type VisibleRow = readonly [prompt: string, expression?: string]
type ExtremaDecision = {
  prompt: string
  expression?: string
  beforeRows?: readonly VisibleRow[]
  afterRows?: readonly VisibleRow[]
  topic?: string
  proseHeading?: string | null
  spacing?: 'purpose' | 'ordinary'
  equationGroup?: string
  afterEquationGroup?: string
  item: TextbookItem
}

const originalProblems = extremaSources.map(problem => {
  const approved = approvedByLabel.get(problem.label)
  if (!approved || problem.steps.length !== approved.length) throw new Error(`第2タイトルの判断数が一致しません。${problem.label}`)

  const decisions: ExtremaDecision[] = problem.steps.map(([prompt, expression], index) => {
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

const revision2Problems = originalProblems.map(problem => {
  const edits = extremaRevisionEdits[problem.id]
  const decisions = problem.decisions.flatMap(decision => {
    const location = decision.item.id.slice(`qf2-${problem.id}-`.length)
    const override = edits?.overrides?.[location]
    const prompt = override?.prompt ?? decision.prompt
    const additions: ExtremaDecision[] = (edits?.before?.[location] ?? []).map(row => {
      const choices = [row.answer, ...row.distractors]
      return {
        prompt: row.prompt,
        expression: row.expression,
        beforeRows: row.beforeRows,
        afterRows: row.afterRows,
        item: {
          id: `qf2-${problem.id}-r2-${row.id}`, label: edits?.title ?? problem.title,
          prompt: row.prompt.replaceAll('$', ''), answer: row.answer, acceptedAnswers: [],
          choices, choiceCount: choices.length, answerType: 'text', hints: [row.hint],
          scaffoldLevel: decision.item.scaffoldLevel,
        },
      }
    })
    return [...additions, {
      ...decision, ...override, prompt,
      item: { ...decision.item, label: edits?.title ?? problem.title, prompt: prompt.replaceAll('$', '') },
    }]
  })
  return {
    ...problem,
    title: edits?.title ?? problem.title,
    question: edits?.question ?? problem.question,
    result: edits?.result ?? problem.result,
    closingRows: edits?.closingRows,
    decisions,
  }
})

const revision3Problems = revision2Problems.map(problem => {
  const script = extremaRevision3Scripts[problem.id]
  if (!script) return problem

  const prefix = `qf2-${problem.id}-`
  const previous = new Map(problem.decisions.map(decision => [decision.item.id, decision]))
  const decisions: ExtremaDecision[] = script.steps.map(step => {
    const id = prefix + step.id
    const { prompt, afterRows, hint, topic } = step
    const prior = previous.get(id)
    if (prior) {
      previous.delete(id)
      return {
        prompt, expression: step.expression ?? prior.expression, topic, afterRows,
        item: { ...prior.item, prompt: prompt.replaceAll('$', ''), hints: hint ? [hint] : prior.item.hints },
      }
    }

    if (!step.id.startsWith('r3-') || !step.answer || !step.distractors || !hint || !step.expression) {
      throw new Error(`第3版の判断を組み立てられません。${id}`)
    }
    const choices = [step.answer, ...step.distractors]
    return {
      prompt, expression: step.expression, topic, afterRows,
      item: {
        id, label: problem.title, prompt: prompt.replaceAll('$', ''), answer: step.answer, acceptedAnswers: [],
        choices, choiceCount: choices.length, answerType: 'text', hints: [hint], scaffoldLevel: 'medium',
      },
    }
  })
  if (previous.size) throw new Error(`第3版の台本に既存の判断がありません。${problem.id}`)
  return { ...problem, question: script.question, result: script.result ?? problem.result, closingRows: script.closingRows, decisions }
})

const revision4ApplicationProblems = revision3Problems.map(problem => {
  if (problem.id !== 'q18') return problem

  const script = extremaRevision4ApplicationScript
  const previous = new Map(problem.decisions.map(decision => [decision.item.id, decision.item]))
  const decisions: ExtremaDecision[] = script.steps.map(step => {
    const id = 'qf2-q18-' + step.id
    if (step.expression.split('~').length !== 2) throw new Error('問18の空欄が一つではありません。' + id)
    const prompt = step.prompt.replaceAll('$', '').replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '$1/$2')
    const presentation = {
      prompt: step.prompt,
      expression: step.expression,
      afterRows: step.afterRows,
      spacing: step.spacing ?? 'ordinary' as const,
      equationGroup: step.equationGroup ?? id,
    }
    const prior = previous.get(id)
    if (prior) {
      previous.delete(id)
      return { ...presentation, item: { ...prior, prompt, hints: [step.hint] } }
    }
    if (!step.id.startsWith('r4-') || !step.answer || !step.distractors) {
      throw new Error('問18の第4版の判断を組み立てられません。' + id)
    }
    const choices = [step.answer, ...step.distractors]
    return {
      ...presentation,
      item: {
        id, label: problem.title, prompt, answer: step.answer, acceptedAnswers: [],
        choices, choiceCount: choices.length, answerType: 'text', hints: [step.hint], scaffoldLevel: 'medium',
      },
    }
  })
  if (previous.size) throw new Error('問18の第4版台本に既存の判断がありません。')
  return { ...problem, question: script.question, result: script.result, decisions }
})

type P008Patch = (typeof quadraticExtremaP008)[number]
const p008PatchesByAnchor = new Map<string, P008Patch[]>()
for (const patch of quadraticExtremaP008) {
  const id = patch.beforeId ?? patch.id
  const patches = p008PatchesByAnchor.get(id)
  if (patches) patches.push(patch)
  else p008PatchesByAnchor.set(id, [patch])
}

function p008PromptText(prompt: string) {
  return prompt.replaceAll('$', '')
    .replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '$1/$2')
    .replaceAll('\\le', '≤').replaceAll('\\ge', '≥')
    .replaceAll('\\cdot', '×').replaceAll('\\div', '÷')
    .replaceAll('\\lvert', '|').replaceAll('\\rvert', '|')
}

const revision4Problems = revision4ApplicationProblems.map(problem => {
  let changed = false
  const decisions = problem.decisions.flatMap(decision => {
    const patches = p008PatchesByAnchor.get(decision.item.id)
    if (!patches) return [decision]

    changed = true
    const next: ExtremaDecision[] = patches.map(patch => {
      const presentation = {
        prompt: patch.prompt,
        expression: patch.expression ?? undefined,
        afterRows: patch.afterRows,
      }
      const prompt = p008PromptText(patch.prompt)
      if (patch.beforeId === undefined) {
        return {
          ...decision,
          ...presentation,
          beforeRows: patch.beforeRows ?? decision.beforeRows,
          topic: patch.topic ?? decision.topic,
          item: { ...decision.item, prompt, hints: patch.hint ? [patch.hint] : decision.item.hints },
        }
      }
      return {
        ...presentation,
        beforeRows: patch.beforeRows,
        topic: patch.topic,
        equationGroup: patch.equationGroup,
        item: {
          id: patch.id, label: problem.title, prompt, answer: patch.answer, acceptedAnswers: [],
          choices: [...patch.choices], choiceCount: patch.choices.length,
          answerType: 'text', hints: [patch.hint], scaffoldLevel: 'medium',
        },
      }
    })
    if (patches.every(patch => patch.beforeId !== undefined)) next.push(decision)
    return next
  })
  return changed ? { ...problem, decisions } : problem
})

const revision5Problems = revision4Problems.map(problem => {
  if (!problem.id.startsWith('s')) return problem

  const decisions = problem.decisions.flatMap((decision): ExtremaDecision[] => {
    const id = decision.item.id
    if (id === 'qf2-s1-2-r3-denominator') {
      const additions = reviewExpansion.map(step => ({
        prompt: step.prompt,
        expression: step.expression,
        afterRows: step.afterRows,
        item: {
          ...decision.item, id: step.id, prompt: p008PromptText(step.prompt), answer: step.choices[0],
          choices: step.choices, choiceCount: step.choices.length, acceptedAnswers: [], hints: [step.hint],
        },
      }))
      return [{
        ...decision, ...reviewDenominator,
        item: { ...decision.item, prompt: p008PromptText(reviewDenominator.prompt) },
      }, ...additions]
    }

    const repeatedIndex = repeatedReviewRows[id.slice('qf2-'.length)]
    const calculation = reviewCalculationSteps[id]
    if (calculation) {
      const prompt = calculation.prompt ?? decision.prompt
      return [{ ...decision, ...calculation, prompt, item: { ...decision.item, prompt: p008PromptText(prompt) } }]
    }
    const afterRows = repeatedIndex === undefined ? decision.afterRows : decision.afterRows?.filter((_, index) => index !== repeatedIndex)
    if (problem.id === 's1-1') {
      // The duplicated half-coefficient expression took up one number before
      // these references. Keep the previous references in the edition archive.
      const updateReference = (copy: string) => copy.replace(/式\(([78])\)/gu, (_, digit: string) => `式(${Number(digit) - 1})`)
      const prompt = updateReference(decision.prompt)
      return [{
        ...decision, prompt,
        afterRows: afterRows?.map(([copy, expression]) => [updateReference(copy), expression]),
        item: { ...decision.item, prompt: p008PromptText(prompt) },
      }]
    }
    return repeatedIndex === undefined ? [decision] : [{ ...decision, afterRows }]
  })

  return {
    ...problem, decisions,
    question: problem.id === 's1-2'
      ? '次の二次関数について、$-2\\le x\\le0$ での最大値・最小値と、それを取る $x$ を求めましょう。'
      : reviewQuestions[problem.id] ?? problem.question,
  }
})

const revision6Problems = revision5Problems.map(problem => {
  if (problem.id !== 's1-3') return problem
  const decisions = problem.decisions.flatMap((decision): ExtremaDecision[] => {
    const key = decision.item.id.slice('qf2-s1-3-'.length)
    const patch = s13Overrides[key]
    const prompt = patch?.prompt ?? decision.prompt
    const existing = patch
      ? { ...decision, ...patch, prompt, item: { ...decision.item, prompt: p008PromptText(prompt) } }
      : decision
    const extra = s13Before[key]
    if (!extra) return [existing]
    return [{
      prompt: extra.prompt, expression: extra.expression, afterRows: extra.afterRows,
      topic: decision.topic,
      item: {
        ...decision.item, id: 'qf2-s1-3-r6-' + extra.id,
        prompt: p008PromptText(extra.prompt), answer: extra.choices[0], acceptedAnswers: [],
        choices: extra.choices, choiceCount: extra.choices.length, hints: [extra.hint],
      },
    }, { ...existing, topic: undefined }]
  })
  return { ...problem, decisions }
})

const revision7Problems = revision6Problems.map(problem => {
  const affected = problem.decisions.some(({ item }) =>
    remainingReviewEdits[item.id] || remainingReviewAdditions.some(step => step.before === item.id))
  if (!affected) return problem

  const decisions = problem.decisions.flatMap((decision): ExtremaDecision[] => {
    const patch = remainingReviewEdits[decision.item.id]
    const prompt = patch?.prompt ?? decision.prompt
    const existing = patch
      ? { ...decision, ...patch, prompt, item: { ...decision.item, prompt: p008PromptText(prompt) } }
      : decision
    const additions = remainingReviewAdditions.filter(step => step.before === decision.item.id)
    if (!additions.length) return [existing]
    const steps: ExtremaDecision[] = additions.map((step, index) => ({
      prompt: step.prompt, expression: step.expression, afterRows: step.afterRows,
      topic: index === 0 ? decision.topic : undefined,
      item: {
        ...decision.item, id: step.id, prompt: p008PromptText(step.prompt),
        answer: step.choices[0], choices: step.choices, choiceCount: step.choices.length,
        acceptedAnswers: [], hints: [step.hint],
      },
    }))
    return [...steps, { ...existing, topic: undefined }]
  })
  return { ...problem, decisions }
})

export const quadraticExtremaProblems = revision7Problems.map(problem => {
  const copy = reviewProse[problem.id]
  if (!copy) return problem
  const decisions = problem.decisions.map(decision => {
    const id = decision.item.id
    const [text, defaultHint, after, proseHeading] = copy.steps[id]
    const edit = reviewEquationEdits[problem.id]?.[id.slice(`qf2-${problem.id}-`.length)]
    const prompt = edit?.prompt ?? text
    // Keep supplemental formulas at their original row indices for equation numbering.
    const afterRows: VisibleRow[] = (decision.afterRows ?? []).map(([, formula]) => ['', formula])
    if (after) afterRows.push([after])
    return {
      ...decision, prompt, proseHeading: edit?.heading ?? proseHeading,
      expression: edit?.expression ?? decision.expression,
      equationGroup: edit?.equationGroup ?? decision.equationGroup,
      afterEquationGroup: edit?.afterEquationGroup ?? decision.afterEquationGroup,
      beforeRows: edit?.beforeRows ?? decision.beforeRows,
      afterRows: edit?.afterRows ?? afterRows,
      item: { ...decision.item, prompt: p008PromptText(prompt), hints: [edit?.hint ?? defaultHint] },
    }
  })
  return {
    ...problem, decisions, reviewProse: true,
    question: copy.question, result: copy.result.at(-1)!,
    closingRows: copy.result.slice(0, -1).map((paragraph): VisibleRow => [paragraph]),
  }
})

function byUnit<T extends { id: string }>(problems: readonly T[]) {
  const groups = [
    problems.filter(problem => problem.id.startsWith('q') && problem.id !== 'q18'),
    problems.filter(problem => problem.id === 'q18'),
    problems.filter(problem => problem.id.startsWith('s')),
  ]
  return new Map<string, T[]>(quadraticExtremaUnitIds.map((id, index) => [id, groups[index]]))
}

export const quadraticExtremaProblemsByUnit = byUnit(quadraticExtremaProblems)
export const quadraticExtremaRevision1ProblemsByUnit = byUnit(originalProblems)
export const quadraticExtremaRevision2ProblemsByUnit = byUnit(revision2Problems)
export const quadraticExtremaRevision3ProblemsByUnit = byUnit(revision3Problems)
export const quadraticExtremaRevision4ProblemsByUnit = byUnit(revision4Problems)
export const quadraticExtremaRevision5ProblemsByUnit = byUnit(revision5Problems)
export const quadraticExtremaRevision6ProblemsByUnit = byUnit(revision6Problems)
export const quadraticExtremaRevision7ProblemsByUnit = byUnit(revision7Problems)

export const quadraticExtremaUnits = validateTextbookUnits(quadraticExtremaUnitIds.map((unitId, index) => ({
  schemaVersion: '1.1', unitId, revision: [2, 4, 7][index], status: 'review', subject: 'math-1a', title: titles[index],
  chapter: { chapterId: 'math-ch02-functions', chapterNumber: '2', chapterTitle: '2次関数',
    unitCode: `2QF02-${index + 1}`, orderInChapter: 3 + index, sourcePages: [[60, 61, 62, 63], [64], [65]][index] },
  source: { type: 'reference', label: '啓林館 深進数学Ⅰ 第2章 第2節', rightsNote: '教科書ガイドの印刷p.70〜79を参照し、説明と図は学習用に構成。' },
  objectives: [
    '軸・頂点と定義域を結び付け、最大値と最小値を求める。',
    '断面の長さから定義域と面積の式を作り、面積が最大になる位置を求める。',
    '境界条件と単位を確認し、最大値と最小値の考え方を使う。',
  ].slice(index, index + 1),
  sections: [{ id: 'lesson', number: '1', title: titles[index], role: index === 2 ? 'review' : 'concept',
    items: quadraticExtremaProblemsByUnit.get(unitId)!.flatMap(problem => problem.decisions.map(step => step.item)),
    readingFlow: quadraticExtremaProblemsByUnit.get(unitId)!.flatMap(problem => [
      { id: `${problem.id}-heading`, type: 'heading', text: problem.title },
      ...problem.decisions.map(({ item }) => ({ id: `${item.id}-prompt`, type: 'paragraph',
        parts: [{ type: 'text', text: item.prompt }, { type: 'choice', itemId: item.id }] })),
    ]),
  }],
})))
