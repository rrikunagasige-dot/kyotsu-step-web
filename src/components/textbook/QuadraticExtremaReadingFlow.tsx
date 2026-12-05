import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { quadraticExtremaProblemsByUnit } from '../../data/textbook/math/quadratic/quadraticExtrema'
import { getTextbookChoices, isTextbookItemResolved, normalizeTextbookAnswer, type TextbookUnitProgress } from '../../domain/textbook'
import { normalizeTextbookMath } from '../../domain/textbookMath'
import type { TextbookItem, TextbookSection, TextbookUnit } from '../../domain/textbookSchema'
import { useAppStore } from '../../stores/useAppStore'
import { QuadraticExtremaFigures } from './QuadraticExtremaFigures'
import { TypesetFormula, TypesetInlineMath } from './TypesetFormula'
import './quadratic-extrema.css'

type Props = {
  unit: TextbookUnit
  section: TextbookSection
  progress?: TextbookUnitProgress
  onSummaryReached?: (value: boolean) => void
  onReviewAnswer?: (item: TextbookItem, choice: string) => void
}

const mathematical = /^[0-9a-z√²＋−+*/<≤>≥=()]+$/
const toLatex = (value: string) => normalizeTextbookMath(value).replace(/≤/g, '\\le ').replace(/≥/g, '\\ge ')

function InlineCopy({ value, id, unitId }: { value: string; id: string; unitId: string }) {
  return value.split(/\$([^$]+)\$/).map((part, index) => index % 2
    ? <TypesetInlineMath key={index} latex={toLatex(part)} sourceId={`${id}-${index}`} unitId={unitId} />
    : <Fragment key={index}>{part}</Fragment>)
}

function Value({ value, id, unitId }: { value: string; id: string; unitId: string }) {
  return mathematical.test(value)
    ? <TypesetInlineMath latex={toLatex(value)} sourceId={id} unitId={unitId} />
    : <>{value}</>
}

export function QuadraticExtremaReadingFlow({ unit, section, progress, onSummaryReached, onReviewAnswer }: Props) {
  const answer = useAppStore(state => state.answerTextbook)
  const problems = quadraticExtremaProblemsByUnit.get(unit.unitId)!
  const [activeId, setActiveId] = useState<string>()
  const root = useRef<HTMLDivElement>(null)
  const stageHeading = useRef<HTMLHeadingElement>(null)
  const result = useRef<HTMLDivElement>(null)
  const items = new Map(section.items.map(item => [item.id, item]))
  const resolved = (id: string) => isTextbookItemResolved(items.get(id)!, progress?.answers[id])
  const firstIncomplete = problems.findIndex(problem => problem.decisions.some(({ item }) => !resolved(item.id)))
  const frontier = firstIncomplete < 0 ? problems.length - 1 : firstIncomplete
  const [cursor, setCursor] = useState(frontier)
  const index = Math.min(cursor, frontier)
  const problem = problems[index]
  const first = problem.decisions.findIndex(({ item }) => !resolved(item.id))
  const complete = first < 0
  const unitComplete = complete && index === problems.length - 1

  useEffect(() => { onSummaryReached?.(unitComplete) }, [onSummaryReached, unitComplete])

  function select(item: TextbookItem, value: string, position: number) {
    if (onReviewAnswer) onReviewAnswer(item, value)
    else answer(unit, item.id, value)
    const correct = [item.answer, ...item.acceptedAnswers].some(candidate => normalizeTextbookAnswer(candidate) === normalizeTextbookAnswer(value))
    if (!correct) return
    setActiveId(undefined)
    requestAnimationFrame(() => {
      const nextId = problem.decisions[position + 1]?.item.id
      const nextSlot = nextId ? root.current?.querySelector<HTMLElement>(`[data-testid="textbook-item-${nextId}"]`) : undefined
      ;(nextSlot ?? result.current)?.focus()
    })
  }

  function renderDecision(decision: (typeof problem.decisions)[number], position: number, recorded = false) {
    const { expression } = decision
    const item = items.get(decision.item.id)!
    const record = progress?.answers[item.id]
    const done = recorded || resolved(item.id)
    const chosen = done ? record?.value ?? item.answer : undefined
    const slot: ReactNode = done ? <span className="extrema-answer" data-testid={`resolved-${item.id}`}>
      <Value value={chosen!} id={item.id} unitId={unit.unitId} />
    </span> : <button type="button" className="extrema-slot reading-inline-blank" data-testid={`textbook-item-${item.id}`}
      aria-label={item.prompt} aria-expanded={activeId === item.id} aria-controls={activeId === item.id ? `${item.id}-choices` : undefined}
      onClick={() => setActiveId(old => old === item.id ? undefined : item.id)}>選択</button>

    return <div className="extrema-decision" key={item.id}>
      <p className="reading-paragraph"><InlineCopy value={decision.prompt} id={`${item.id}-prompt`} unitId={unit.unitId} /></p>
      {expression ? <div className="extrema-equation">
        <TypesetFormula source={toLatex(expression.replace('~', '§0§'))} sourceId={item.id} unitId={unit.unitId}
          parts={[slot]} itemIds={{ 0: item.id }} keepEquationStart />
      </div> : slot}
      {activeId === item.id && !done && <div className="reading-inline-choice-panel extrema-choice-panel"
        id={`${item.id}-choices`} data-testid={`inline-choice-panel-${item.id}`}>
        {record && <div className="reading-choice-hint" data-testid={`textbook-hint-${item.id}`} role="status">
          <strong>ヒント</strong><p>{item.hints[0]}</p>
        </div>}
        <div className="extrema-options" role="group" aria-label={item.prompt}>
          {getTextbookChoices(unit, item).map((choice, i) => {
            const wrong = record && normalizeTextbookAnswer(record.value) === normalizeTextbookAnswer(choice)
            return <button type="button" className="reading-choice-option" key={choice} aria-label={choice}
              aria-invalid={wrong || undefined} data-testid={`textbook-choice-${item.id}-${i}`}
              onClick={() => select(item, choice, position)}>
              <strong><Value value={choice} id={`${item.id}-choice-${i}`} unitId={unit.unitId} /></strong>
            </button>
          })}
        </div>
      </div>}
    </div>
  }

  const previous = problems.slice(0, index + (complete ? 1 : 0))
  return <div className="textbook-reading-flow extrema-flow" ref={root} data-testid="textbook-reading-flow" data-typeset-theme="true" data-quadratic-extrema="1">
    {previous.length > 0 && <details className="extrema-history" data-testid="qf2-history">
      <summary>これまでの学習</summary>
      {previous.map(p => <section key={p.id} className="extrema-history-entry" data-testid={`recorded-results-${p.id}`}>
        <h3>{p.title}</h3>
        <p><InlineCopy value={p.result} id={`${p.id}-summary`} unitId={unit.unitId} /></p>
        <details><summary>全文を見る</summary>
          <p><InlineCopy value={p.question} id={`${p.id}-recorded-question`} unitId={unit.unitId} /></p>
          {p.given && <TypesetFormula source={toLatex(p.given)} sourceId={`${p.id}-recorded-given`} unitId={unit.unitId} />}
          <QuadraticExtremaFigures problem={p.id} unitId={unit.unitId} completed={p.decisions.length} revealed />
          {p.decisions.map((d, i) => renderDecision(d, i, true))}
        </details>
      </section>)}
    </details>}
    <section className="math-textbook-stage math-textbook-stage--current" data-testid={`math-textbook-stage-${problem.id}`}>
      <h2 ref={stageHeading} tabIndex={-1}>{problem.title}</h2>
      <p className="reading-paragraph"><InlineCopy value={problem.question} id={`${problem.id}-question`} unitId={unit.unitId} /></p>
      {problem.given && <TypesetFormula source={toLatex(problem.given)} sourceId={`${problem.id}-given`} unitId={unit.unitId} />}
      <QuadraticExtremaFigures problem={problem.id} unitId={unit.unitId} completed={complete ? problem.decisions.length : first} revealed={complete} />
      {problem.decisions.slice(0, complete ? undefined : first + 1).map((decision, position) => renderDecision(decision, position))}
      {complete && <div className="extrema-result" ref={result} data-testid="qf2-problem-result" tabIndex={-1}>
        <InlineCopy value={problem.result} id={`${problem.id}-result`} unitId={unit.unitId} />
      </div>}
      {complete && index < problems.length - 1 && <button type="button" className="math-textbook-next-stage"
        data-testid="math-textbook-next-stage" onClick={() => {
          setCursor(index + 1)
          setActiveId(undefined)
          requestAnimationFrame(() => stageHeading.current?.focus())
        }}>次へ</button>}
    </section>
  </div>
}
