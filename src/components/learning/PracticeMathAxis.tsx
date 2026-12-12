import { useCallback, useMemo, useState } from 'react'
import { InlineMath } from 'react-katex'
import type { LearningBlank } from '../../domain/questionSchema'
import { ConstructionMathRow, NeutralFrameProbe, type NeutralFramePlan } from '../textbook/ConstructionMathRow'
import { MathAxisSlot } from '../textbook/MathAxisSlot'
import type { FrameEnvelope } from '../textbook/axisGeometry'
import '../textbook/construction-math-axis.css'

const relationPattern = /\\(?:leq?|geq?|neq|ne)(?![a-z])|[=<>]/
const latexText = (text: string) => /^\$([^$]+)\$$/.exec(text)?.[1]

function splitFormula(latex: string) {
  let depth = 0
  for (let index = 0; index < latex.length; index++) {
    const char = latex[index]
    if (char === '{' && latex[index - 1] !== '\\') depth++
    if (char === '}' && latex[index - 1] !== '\\') depth--
    if (depth !== 0 || index === 0) continue
    const match = relationPattern.exec(latex.slice(index))
    if (match?.index === 0) return [latex.slice(0, index), match[0], latex.slice(index + match[0].length)] as const
  }
  return null
}

function formulaLine(line: string) {
  const latex = latexText(line)
  return latex === undefined ? null : splitFormula(latex)
}

function formulaRows(line: string) {
  const initial = formulaLine(line)
  if (!initial) return []
  const [left, relation, right] = initial
  if (relation !== '=' || /\\(?:quad|iff|implies|Rightarrow)\b|,/.test(right)) return [initial]
  const rows: (readonly [string, string, string])[] = []
  let remaining = right
  let rowLeft = left
  for (let next = splitFormula(remaining); next?.[1] === '='; next = splitFormula(remaining)) {
    rows.push([rowLeft, '=', next[0]])
    rowLeft = ''
    remaining = next[2]
  }
  rows.push([rowLeft, '=', remaining])
  return rows
}

export function practiceAxisOutsideLines(blank: LearningBlank) {
  const before = blank.derivation?.before ?? []
  const after = blank.derivation?.after ?? []
  const firstFormula = before.reduce((start, line, index) => formulaLine(line) ? start : index + 1, 0)
  const firstProse = after.findIndex(line => !formulaLine(line))
  return { before: before.slice(0, firstFormula), after: firstProse === -1 ? [] : after.slice(firstProse) }
}

export function PracticeMathAxis({ blank, active, wrong, value, onActivate }: {
  blank: LearningBlank
  active?: boolean
  wrong?: boolean
  value?: string
  onActivate: () => void
}) {
  const slotPlan = useMemo(() => {
    const [prefix, suffix = ''] = blank.derivation?.expression ?? []
    if (prefix === undefined) return null
    const candidates = blank.options.flatMap(option => {
      const block = option.content[0]
      const candidate = block?.type === 'text' ? latexText(block.text) : undefined
      return candidate === undefined ? [] : [candidate]
    })
    if (candidates.length !== blank.options.length) return null
    const split = splitFormula(prefix)
    const relationSlot = !split && candidates.every(candidate => {
      const match = relationPattern.exec(candidate)
      return match?.[0] === candidate
    })
    if (!split && !relationSlot) return null
    const [left, relation, right] = split ?? [prefix, '', '']
    const id = 'practice-axis-' + blank.id
    const part = { kind: 'part' as const, partRef: blank.id, candidates }
    const math = (latex: string) => ({ kind: 'math' as const, latex })
    const preceding = (blank.derivation?.before ?? []).slice(practiceAxisOutsideLines(blank).before.length)
    const allAfter = blank.derivation?.after ?? []
    const following = value === undefined ? [] : allAfter.slice(0, allAfter.length - practiceAxisOutsideLines(blank).after.length)
    const precedingRows = preceding.flatMap(formulaRows)
    const otherRows = [...precedingRows, ...following.flatMap(formulaRows)]
    const plan: NeutralFramePlan = {
      id,
      left: [[math(left)], ...otherRows.map(row => [math(row[0])])],
      relation: [[relationSlot ? part : math(relation)], ...otherRows.map(row => [math(row[1])])],
      right: [
        relationSlot ? [math(suffix)] : [right && math(right), part, suffix && math(suffix)].filter(item => item !== ''),
        ...otherRows.map(row => [math(row[2])]),
      ],
    }
    return { plan, left, relation, right, suffix, relationSlot, otherRows, precedingCount: precedingRows.length }
  }, [blank, value])
  const [measured, setMeasured] = useState<FrameEnvelope>()
  const onMeasure = useCallback((next: FrameEnvelope) => setMeasured(previous =>
    previous && JSON.stringify(previous) === JSON.stringify(next) ? previous : next), [])

  if (!slotPlan) return null
  const { plan, left, relation, right, suffix, relationSlot, otherRows, precedingCount } = slotPlan
  const slot = <MathAxisSlot
    parentId={plan.id}
    partId={blank.id}
    label={blank.prompt}
    panelId={'choice-panel-' + blank.id}
    controlTestId={'blank-' + blank.id}
    valueLatex={value}
    active={active}
    wrong={wrong}
    editable={value === undefined}
    onActivate={onActivate}
  />
  const rows = otherRows.map(([rowLeft, rowRelation, rowRight], index) => ({
    id: plan.id + '-line-' + index,
    sourceNodeId: blank.id,
    left: rowLeft ? <InlineMath math={rowLeft} /> : null,
    relation: <InlineMath math={rowRelation} />,
    right: <InlineMath math={rowRight} />,
    continuation: !rowLeft,
  }))
  return <div className="practice-axis-reader math-practice-derivation-equation">
    <NeutralFrameProbe plan={plan} onMeasure={onMeasure} />
    {measured?.id === plan.id && <ConstructionMathRow
      id={plan.id}
      envelope={measured}
      responsiveFont
      rows={[...rows.slice(0, precedingCount), {
        id: plan.id,
        sourceNodeId: blank.id,
        left: <InlineMath math={left} />,
        relation: relationSlot ? slot : <InlineMath math={relation} />,
        right: relationSlot ? <InlineMath math={suffix} /> : <>
          {right && <InlineMath math={right} />}{slot}{suffix && <InlineMath math={suffix} />}
        </>,
        hasSlots: true,
      }, ...rows.slice(precedingCount)]}
    />}
  </div>
}

export function hasPracticeMathAxis(blank: LearningBlank) {
  const expression = blank.derivation?.expression
  if (!expression) return false
  const split = splitFormula(expression[0])
  return blank.options.every(option => {
    const label = option.content[0]
    const latex = label?.type === 'text' ? latexText(label.text) : undefined
    return latex !== undefined && (split !== null || relationPattern.exec(latex)?.[0] === latex)
  })
}
