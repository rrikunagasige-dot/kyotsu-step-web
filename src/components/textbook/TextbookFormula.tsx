import { useState } from 'react'
import { InlineMath } from 'react-katex'
import type { TextbookUnitProgress } from '../../domain/textbook'
import { isTextbookItemResolved } from '../../domain/textbook'
import { normalizeTextbookMath } from '../../domain/textbookMath'
import { dataAnalysisChoiceDisplay, textbookDisplayLines } from '../../domain/textbookDisplayLines'
import type { TextbookReadingBlock, TextbookSection } from '../../domain/textbookSchema'
import { ConstructionMathRow, NeutralFrameProbe, type AxisMathRow, type NeutralFramePlan } from './ConstructionMathRow'
import { MathAxisSlot } from './MathAxisSlot'
import type { FrameEnvelope } from './axisGeometry'
import './construction-math-axis.css'

type FormulaBlock = Extract<TextbookReadingBlock, { type: 'formula' }>

type Props = {
  block: FormulaBlock
  section: TextbookSection
  progress: TextbookUnitProgress | undefined
  onOpen: (itemId: string) => void
  activeItemId?: string | null
}

function Da01AxisFormula({ block, rows, plan, alignTerms = false }: {
  block: FormulaBlock; rows: AxisMathRow[]; plan: NeutralFramePlan; alignTerms?: boolean
}) {
  const [envelope, setEnvelope] = useState<FrameEnvelope>()
  return (
    <div className={'reading-formula-line reading-da01-axis n08-axis-reader' + (alignTerms ? ' reading-aligned-axis' : '')}
      data-testid={'textbook-formula-' + block.id} data-latex-status="ok">
      <NeutralFrameProbe plan={plan} onMeasure={setEnvelope} />
      {envelope && <ConstructionMathRow id={block.id} rows={rows} envelope={envelope} number={block.equationNumber} />}
    </div>
  )
}

function Da01DenominatorFormula({ block, section, progress, onOpen, activeItemId }: Props) {
  const isNumerator = Boolean(block.numeratorChoiceId)
  const item = section.items.find(({ id }) => id === (block.numeratorChoiceId ?? block.denominatorChoiceId))
  const knownPart = block.parts.find(part => part.type === 'math')
  if (!item || !knownPart) return null

  const record = progress?.answers[item.id]
  const resolved = isTextbookItemResolved(item, record)
  const centerDenominator = block.exampleFrameId === 'da06-example-covariance'
  const leftLatex = block.denominatorLeftLatex
  const slot = leftLatex
    ? <span className="reading-da01-denominator-slot" data-testid={(resolved ? 'resolved-' : 'textbook-item-') + item.id}
        style={centerDenominator ? { display: 'grid', justifyItems: 'center' } : undefined}>
        <MathAxisSlot parentId={block.id} partId={item.id} label={item.prompt} panelId={'inline-choice-panel-' + item.id}
          valueLatex={resolved ? normalizeTextbookMath(item.answer) : undefined}
          editable={!resolved} active={activeItemId === item.id} wrong={!resolved && Boolean(record)} onActivate={() => onOpen(item.id)} />
      </span>
    : resolved
    ? <span data-testid={'resolved-' + item.id}><InlineMath math={normalizeTextbookMath(record?.value ?? item.answer)} /></span>
    : <span className="reading-da01-denominator-slot" data-testid={'textbook-item-' + item.id}
        style={centerDenominator ? { display: 'grid', justifyItems: 'center' } : undefined}>
        <MathAxisSlot parentId={block.id} partId={item.id} label={item.prompt} panelId={'inline-choice-panel-' + item.id}
          active={activeItemId === item.id} wrong={Boolean(record)} onActivate={() => onOpen(item.id)} />
      </span>
  const known = <InlineMath math={knownPart.latex} />
  const fraction = <span className="reading-da01-fraction">
    <span>{isNumerator ? slot : known}</span>
    <span>{isNumerator ? known : slot}</span>
  </span>
  const relation = leftLatex ? '=' : '\\phantom{=}'
  const knownPlan = { kind: 'math', latex: knownPart.latex } as const
  const slotPlan = { kind: 'part', partRef: item.id, candidates: item.choices ?? [item.answer] } as const
  const fractionPlan: NeutralFramePlan['left'] = isNumerator ? [[slotPlan], [knownPlan]] : [[knownPlan], [slotPlan]]
  const plan: NeutralFramePlan = {
    id: block.id,
    left: leftLatex ? [[{ kind: 'math', latex: leftLatex }]] : fractionPlan,
    relation: [[{ kind: 'math', latex: relation }]],
    right: leftLatex ? fractionPlan : [],
  }
  const rows: AxisMathRow[] = [{
    id: block.id + '-row',
    sourceNodeId: block.id,
    left: leftLatex ? <InlineMath math={leftLatex} /> : fraction,
    relation: <InlineMath math={relation} />,
    right: leftLatex ? fraction : null,
  }]
  return <Da01AxisFormula block={block} rows={rows} plan={plan} alignTerms={Boolean(leftLatex)} />
}

function ExponentChoiceFormula({ block, section, progress, onOpen, activeItemId }: Props) {
  const item = section.items.find(candidate => candidate.id === block.exponentChoiceId)
  const base = block.parts.find(part => part.type === 'math')
  if (!item || !base) return null
  const record = progress?.answers[item.id]
  const resolved = isTextbookItemResolved(item, record)
  return (
    <div className="reading-formula-line reading-exponent-choice n08-axis-reader" data-testid={'textbook-formula-' + block.id}>
      <InlineMath math={base.latex} />
      <sup data-testid={(resolved ? 'resolved-' : 'textbook-item-') + item.id}>
        <MathAxisSlot parentId={block.id} partId={item.id} label={item.prompt}
          panelId={'inline-choice-panel-' + item.id} valueLatex={resolved ? item.answer : undefined}
          editable={!resolved} active={activeItemId === item.id} wrong={!resolved && Boolean(record)}
          onActivate={() => onOpen(item.id)} />
      </sup>
    </div>
  )
}

/** Connect a lesson's math parts to the existing fixed-width construction rows. */
function ReadingAxisFormula({ block, section, progress, onOpen, activeItemId }: Props) {
  const plan: NeutralFramePlan = { id: block.id, left: [], relation: [], right: [] }
  const rows: AxisMathRow[] = []
  let unresolved = false

  const renderCell = (indexes: number[], key: 'left' | 'right') => {
    const widthParts: NeutralFramePlan['left'][number] = []
    const content = indexes.map(index => {
      const part = block.parts[index]
      if (part.type === 'math') {
        widthParts.push({ kind: 'math', latex: part.latex })
        if (part.latex === '\\quad') {
          return <span key={index} aria-hidden="true"><InlineMath math={part.latex} /></span>
        }
        return <InlineMath key={index} math={part.latex} />
      }
      if (part.type !== 'choice') return null
      const item = section.items.find(candidate => candidate.id === part.itemId)
      if (!item) return null
      const record = progress?.answers[item.id]
      const resolved = isTextbookItemResolved(item, record)
      const choiceLatex = (value: string) => {
        const display = dataAnalysisChoiceDisplay(item.id, value)?.[0]
        const latex = display && 'math' in display ? display.math : textbookDisplayLines(item.id, value)[0] ?? value
        return /[ぁ-んァ-ン一-龯]/.test(latex) && !latex.includes('\\')
          ? '\\text{' + latex + '}'
          : normalizeTextbookMath(latex)
      }
      widthParts.push({ kind: 'part', partRef: item.id, candidates: (item.choices ?? [item.answer]).map(choiceLatex) })
      if (!resolved) unresolved = true
      return (
        <span data-testid={(resolved ? 'resolved-' : 'textbook-item-') + item.id} key={index}>
          <MathAxisSlot parentId={block.id} partId={item.id} label={item.prompt} panelId={'inline-choice-panel-' + item.id}
            valueLatex={resolved ? choiceLatex(item.answer) : undefined} editable={!resolved}
            active={activeItemId === item.id} wrong={!resolved && Boolean(record)} onActivate={() => onOpen(item.id)} />
        </span>
      )
    })
    plan[key].push(widthParts)
    return content
  }

  for (const [index, row] of (block.axisRows ?? []).entries()) {
    if (unresolved) break
    const relation = row.relation ? normalizeTextbookMath(row.relation) : '\\phantom{=}'
    plan.relation.push([{ kind: 'math', latex: relation }])
    rows.push({
      id: block.id + '-row-' + (index + 1),
      sourceNodeId: block.id,
      left: renderCell(row.left, 'left'),
      relation: <InlineMath math={relation} />,
      right: renderCell(row.right, 'right'),
      continuation: row.continuation,
      hasSlots: [...row.left, ...row.right].some(index => block.parts[index].type === 'choice'),
    })
  }

  return <Da01AxisFormula block={unresolved ? { ...block, equationNumber: undefined } : block} rows={rows} plan={plan} alignTerms />
}

// Only the explicitly numbered DA01 blocks use aligned display rows.
function da01EquationRows(latex: string) {
  return latex.replace(/^\\begin\{aligned\}|\\end\{aligned\}$/g, '').split('\\\\').map(line => {
    const row = line.trim()
    const [, left = '', relation = '', right = ''] = /^(.*?)&?(=|\\approx)\s*(.+)$/.exec(row) ?? []
    if (relation) return { left: left.trim(), relation, right }
    return { left: row, relation: '\\phantom{=}', right: '' }
  })
}

function Da01NumberedFormula({ block, latex }: { block: FormulaBlock; latex: string }) {
  const equations = da01EquationRows(latex)
  const plan: NeutralFramePlan = {
    id: block.id,
    left: equations.map(({ left }) => left ? [{ kind: 'math', latex: left }] : []),
    relation: equations.map(({ relation }) => [{ kind: 'math', latex: relation }]),
    right: equations.map(({ right }) => right ? [{ kind: 'math', latex: right }] : []),
  }
  const rows: AxisMathRow[] = equations.map(({ left, relation, right }, index) => ({
    id: block.id + '-row-' + (index + 1),
    sourceNodeId: block.id,
    left: left && <InlineMath math={left} />,
    relation: <InlineMath math={relation} />,
    right: right && <InlineMath math={right} />,
    continuation: index > 0 && !left,
  }))
  return <Da01AxisFormula block={block} rows={rows} plan={plan} />
}

// Display-only: one solved coefficient of 1 immediately before the simple factor x+….
// Keep the recorded answer as "1" and leave constants and other algebraic forms untouched.
function isSolvedUnitCoefficientBeforeX(
  block: FormulaBlock,
  index: number,
  section: TextbookSection,
  progress: TextbookUnitProgress | undefined,
): boolean {
  const part = block.parts[index]
  const next = block.parts[index + 1]
  if (part?.type !== 'choice' || next?.type !== 'math' || !/^x\+/.test(next.latex)) return false

  const item = section.items.find((candidate) => candidate.id === part.itemId)
  if (!item || item.answerType !== 'formula') return false

  const record = progress?.answers[item.id]
  return isTextbookItemResolved(item, record) && (record?.value ?? item.answer) === '1'
}

export function TextbookFormula(props: Props) {
  const { block, section, progress, onOpen } = props
  if (block.denominatorChoiceId || block.numeratorChoiceId) return <Da01DenominatorFormula {...props} />
  if (block.exponentChoiceId) return <ExponentChoiceFormula {...props} />
  if (block.axisRows) return <ReadingAxisFormula {...props} />
  const firstPart = block.parts[0]
  if (block.equationNumber !== undefined && firstPart?.type === 'math') {
    return <Da01NumberedFormula block={block} latex={firstPart.latex} />
  }

  const n12Formula = section.items.some((item) => item.id === 'n12-01')
  return (
    <div
      className={`reading-formula-line${n12Formula ? ' reading-formula-line--n12' : ''}`}
      data-testid={`textbook-formula-${block.id}`}
      data-latex-status="ok"
    >
      <div className="reading-formula-expression">
        {block.parts.map((part, index) => {
          const key = `${block.id}-part-${index}`

          if (part.type === 'math') {
            const followsUnitCoefficient = isSolvedUnitCoefficientBeforeX(block, index - 1, section, progress)
            const latex = followsUnitCoefficient ? part.latex.slice(1) : part.latex
            const arrow = '\\quad\\Longrightarrow\\quad'
            const arrowAt = n12Formula ? latex.indexOf(arrow) : -1
            if (arrowAt >= 0) {
              const left = latex.slice(0, arrowAt)
              const right = latex.slice(arrowAt + arrow.length)
              return (
                <span className="reading-formula-n12-transform" key={key}>
                  {left && <span className="reading-formula-math"><InlineMath math={left} /></span>}
                  <span className="reading-formula-n12-arrow" aria-label="次の式へ">↓</span>
                  {right && <span className="reading-formula-math"><InlineMath math={right} /></span>}
                </span>
              )
            }
            return <span className="reading-formula-math" key={key}><InlineMath math={latex} /></span>
          }

          if (part.type === 'text') {
            return <span className="reading-formula-text" key={key}>{part.text}</span>
          }

          if (part.type === 'term') {
            return <strong className="reading-term reading-formula-term" key={key}>{part.text}</strong>
          }

          const item = section.items.find((candidate) => candidate.id === part.itemId)
          if (!item) {
            return <span className="reading-formula-missing" key={key}>□</span>
          }

          const record = progress?.answers[item.id]
          const resolved = isTextbookItemResolved(item, record)

          if (resolved) {
            const value = record?.value ?? item.answer
            const showCoefficientAsX = isSolvedUnitCoefficientBeforeX(block, index, section, progress)
            const displayPart = item.id === 'da04-05' || item.id === 'da06-02'
              ? dataAnalysisChoiceDisplay(item.id, item.answer)?.[0]
              : undefined
            const resolvedMath = item.id === 'da06-04'
              ? textbookDisplayLines(item.id, item.answer)[0]
              : undefined
            return (
              <span
                className="reading-formula-answer"
                data-testid={`resolved-${item.id}`}
                aria-label={showCoefficientAsX ? '係数は1（式ではx）' : undefined}
                key={key}
              >
                {displayPart && 'math' in displayPart
                  ? <InlineMath math={displayPart.math} />
                  : resolvedMath
                  ? <InlineMath math={normalizeTextbookMath(resolvedMath)} />
                  : item.answerType === 'formula'
                  ? (() => {
                    const lines = textbookDisplayLines(item.id, value)
                    return lines.length > 1
                      ? <span className="reading-formula-n12-answer-lines">
                          {lines.map((line, i) =>
                            <span key={i}><InlineMath math={normalizeTextbookMath(line)} /></span>)}
                        </span>
                      : <InlineMath math={showCoefficientAsX ? 'x' : normalizeTextbookMath(lines[0] ?? value)} />
                  })()
                  : value}
              </span>
            )
          }

          const wrong = Boolean(record)
          const localToken = ['n12-p002-', 'n12-p003-', 'n09-p001-', 'n01-r3-', 'n03-r3-', 'da06-r027-'].some(prefix => item.id.startsWith(prefix))
            || ['da06-example-covariance', 'da06-example-correlation'].includes(block.exampleFrameId ?? '')
            || item.id === 'da11-r028-previous-y-mean'
          return (
            <button
              type="button"
              className={`reading-formula-choice${wrong ? ' reading-formula-choice--wrong' : ''}${localToken ? ' reading-formula-choice--token' : ''}`}
              data-testid={`textbook-item-${item.id}`}
              aria-label={item.prompt}
              onClick={() => onOpen(item.id)}
              key={key}
            >
              {wrong ? '×' : '選択'}
            </button>
          )
        })}
      </div>
    </div>
  )
}
