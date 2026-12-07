import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { quadraticExtremaProblemsByUnit, quadraticExtremaRevision1ProblemsByUnit, quadraticExtremaRevision2ProblemsByUnit, quadraticExtremaRevision3ProblemsByUnit, quadraticExtremaRevision4ProblemsByUnit, quadraticExtremaRevision5ProblemsByUnit, quadraticExtremaRevision6ProblemsByUnit } from '../../data/textbook/math/quadratic/quadraticExtrema'
import { getTextbookChoices, isTextbookItemResolved, normalizeTextbookAnswer, type TextbookUnitProgress } from '../../domain/textbook'
import { normalizeTextbookMath } from '../../domain/textbookMath'
import type { TextbookItem, TextbookSection, TextbookUnit } from '../../domain/textbookSchema'
import { useAppStore } from '../../stores/useAppStore'
import { hasQuadraticExtremaFigure, QuadraticExtremaFigures } from './QuadraticExtremaFigures'
import { NumberedEquation } from './NumberedEquation'
import { ReadingStageFrame } from './ReadingStageFrame'
import { readingLayoutBlockAttributes, readingLayoutChainAttributes, type ReadingLayoutProfile } from './readingLayoutPolicy'
import { TypesetFormula, TypesetInlineMath } from './TypesetFormula'
import type { EquationFigure } from '../../data/textbook/math/quadratic/quadraticEquationsProblems'
import { QuadraticEquationFigure } from './QuadraticEquationFigure'
import './quadratic-extrema.css'

type Props = {
  unit: TextbookUnit
  section: TextbookSection
  progress?: TextbookUnitProgress
  onSummaryReached?: (value: boolean) => void
  onReviewAnswer?: (item: TextbookItem, choice: string) => void
  readOnly?: boolean
  guidedProblems?: readonly Problem[]
}

type Row = readonly [prompt: string, expression?: string]
type Decision = {
  item: TextbookItem
  prompt: string
  expression?: string
  beforeRows?: readonly Row[]
  afterRows?: readonly Row[]
  topic?: string
  proseHeading?: string | null
  spacing?: 'ordinary' | 'purpose'
  equationGroup?: string
  afterEquationGroup?: string
  choiceLabels?: Readonly<Record<string, string>>
  choiceAccessibleNames?: Readonly<Record<string, string>>
}
type Problem = {
  id: string
  label: string
  title: string
  question: string
  given?: string
  result: string
  decisions: readonly Decision[]
  closingRows?: readonly Row[]
  reviewProse?: boolean
  figures?: readonly EquationFigure[]
  alternate?: readonly Row[]
}
type AnswerRecord = TextbookUnitProgress['answers'][string]
type EquationRow = { id: string; group?: string }
type EquationLayout = {
  groups: ReadonlyMap<string, string>
  numbers: ReadonlyMap<string, number>
}

const mathematical = /^[0-9a-z√²³＋−+*/·÷<≤>≥＝＜＞=()-]+$/
const toLatex = (value: string) => normalizeTextbookMath(value.replaceAll('＋', '+').replaceAll('＜', '<').replaceAll('＞', '>').replaceAll('＝', '='))
  .replace(/≤/g, '\\le ').replace(/≥/g, '\\ge ')
const comparisonAfter: Record<string, number> = { 'q15-1': 3, 'q15-2': 2, 'q15-3': 3 }
const reviewFigureAfter = new Map<string, number>([
  ['qf2-s1-1-3', 1], ['qf2-s1-2-4', 1], ['qf2-s1-3-endpoints', 1], ['qf2-s2-5', 1], ['qf2-s3-9', 1],
  ['qf2-s4-4', 1], ['qf2-s4-5', 2], ['qf2-s4-9', 3], ['qf2-s4-10', 4], ['qf2-s4-11', 5],
  ['qf2-s5-2-3', 1], ['qf2-s5-2-4', 2], ['qf2-s5-2-5', 3], ['qf2-s6-7', 1],
])
const purposeStarts = new Set([
  'q14-1-5', 'q14-2-4', 'q15-1-3', 'q15-2-2', 'q15-3-3', 'q15-4-2', 'q15-5-3',
  'q16-2', 'q16-4', 'q17-2', 'q18-2', 'q18-3', 'q18-5', 's1-1-2', 's1-2-4', 's1-3-2',
  's2-4', 's3-2', 's3-4', 's3-6', 's4-2', 's4-7', 's5-2-3', 's6-3', 's6-4', 's6-7',
].map(id => 'qf2-' + id))
const q18Layout: ReadingLayoutProfile = {
  id: 'qf2:q18:r4',
  spacingByBlock: {
    'q18-question': 'ordinary',
    'q18-fold': 'ordinary',
    ...Object.fromEntries(quadraticExtremaProblemsByUnit.get('math-quadratic-extrema-applications')!
      .flatMap(problem => problem.decisions.map(({ item, spacing }) => [item.id, spacing ?? 'ordinary']))),
    'q18-graph': 'ordinary',
    'q18-conclusion': 'purpose',
  },
}

function InlineCopy({ value, id, unitId, stackedFraction }: { value: string; id: string; unitId: string; stackedFraction?: boolean }) {
  return value.split(/\$([^$]+)\$/).map((part, index) => index % 2
    ? <TypesetInlineMath key={index} latex={toLatex(stackedFraction
      ? part.replace(/(?<![\d\\])(\d+)\/(\d+)(?!\d)/g, '\\frac{$1}{$2}')
      : part)} sourceId={id + '-' + index} unitId={unitId} />
    : <Fragment key={index}>{part}</Fragment>)
}

function Value({ value, id, unitId, stackedFraction }: { value: string; id: string; unitId: string; stackedFraction?: boolean }) {
  const fraction = stackedFraction ? /^([−-]?)(\d+)\/(\d+)$/.exec(value) : null
  return mathematical.test(value)
    ? <TypesetInlineMath latex={fraction
      ? (fraction[1] ? '-' : '') + '\\frac{' + fraction[2] + '}{' + fraction[3] + '}'
      : toLatex(value)} sourceId={id} unitId={unitId} />
    : <>{value}</>
}

function readArchive(serialized: string | undefined, unitId: string, revision: number) {
  if (!serialized) return undefined
  try {
    const old = JSON.parse(serialized) as Partial<TextbookUnitProgress> | null
    if (old?.unitId === unitId && old.unitRevision === revision && old.answers && typeof old.answers === 'object') return old
  } catch {
    // A malformed archive cannot prevent the current lesson from opening.
  }
  return undefined
}

function HistoryDetails({ label, renderContents, testId, initiallyOpen = false, preview }: {
  label: string; renderContents: () => ReactNode; testId?: string; initiallyOpen?: boolean; preview?: ReactNode
}) {
  const [open, setOpen] = useState(initiallyOpen)
  return <>{!open && preview}<details className={testId ? "extrema-history" : undefined} data-testid={testId}
    open={open} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>{label}</summary>
    {open && renderContents()}
  </details></>
}

function readingRows(problem: Problem, visible: readonly Decision[], complete: boolean) {
  const rows: EquationRow[] = []
  let group: string | undefined
  const add = (id: string, expression?: string, explicitGroup?: string) => {
    if (!expression) return
    if (explicitGroup) {
      rows.push({ id, group: explicitGroup })
      return
    }
    // Function transformations share their y-column. Substitutions, auxiliary
    // algebra and comparisons keep independent alignment.
    if (/^y\s*=.*[xt]/.test(expression)) {
      group ??= id
      rows.push({ id, group })
    } else {
      rows.push({ id })
    }
  }
  const addRows = (id: string, rows?: readonly Row[], explicitGroup?: string) =>
    rows?.forEach(([, expression], index) => add(id + '-' + index, expression, explicitGroup))
  add(problem.id + '-given', problem.given)
  // The original expression belongs to the problem statement.
  group = undefined
  visible.forEach((decision, index) => {
    const id = decision.item.id
    if (decision.topic || purposeStarts.has(id)) group = undefined
    addRows(id + '-before', decision.beforeRows, decision.equationGroup)
    add(id, decision.expression, decision.equationGroup)
    if (complete || index < visible.length - 1) addRows(id + '-after', decision.afterRows, decision.afterEquationGroup ?? decision.equationGroup)
  })
  if (complete) addRows(problem.id + '-closing', problem.closingRows)
  return rows
}

function equationNumbers(problems: readonly Problem[]) {
  const numbers = new Map<string, number>()
  for (const problem of problems) {
    for (const row of readingRows(problem, problem.decisions, true)) {
      const key = row.group ?? row.id
      if (!numbers.has(key)) numbers.set(key, numbers.size + 1)
    }
  }
  return numbers
}

function equationLayout(rows: readonly EquationRow[], stableNumbers?: ReadonlyMap<string, number>): EquationLayout {
  const groups = new Map<string, string>()
  const numbers = new Map<string, number>()
  const shown = new Set<string>()
  for (const { id, group } of rows) {
    if (group) groups.set(id, group)
    const key = group ?? id
    if (shown.has(key)) continue
    shown.add(key)
    const number = stableNumbers?.get(key)
    if (number !== undefined) numbers.set(id, number)
  }
  return { groups, numbers }
}

function Formula({ expression, id, unitId, layout, slot }: {
  expression: string; id: string; unitId: string; layout: EquationLayout; slot?: ReactNode
}) {
  const hasSlot = slot !== undefined
  const itemIds = useMemo(() => ({ 0: id }), [id])
  const group = layout.groups.get(id)
  const number = layout.numbers.get(id)
  const exponentSlot = hasSlot && expression.includes('^{~}')
  const fractionSlot = hasSlot ? /\\frac\{(\d+|~)\}\{(\d+|~)\}/g : undefined
  const fraction = fractionSlot && Array.from(expression.matchAll(fractionSlot)).find(([, top, bottom]) => top === '~' || bottom === '~')
  const choice = fraction ? <span className="extrema-fraction-slot">
    <span>{fraction[1] === '~' ? slot : <TypesetInlineMath latex={fraction[1]} sourceId={id + '-numerator'} unitId={unitId} />}</span>
    <span>{fraction[2] === '~' ? slot : <TypesetInlineMath latex={fraction[2]} sourceId={id + '-denominator'} unitId={unitId} />}</span>
  </span> : slot
  const slottedExpression = fraction ? expression.replace(fraction[0], '§0§')
    : exponentSlot ? expression.replace('^{~}', '§0§') : expression.replace('~', '§0§')
  const body = <TypesetFormula source={toLatex(hasSlot ? slottedExpression : expression)} sourceId={id} unitId={unitId}
    alignmentGroup={group} parts={hasSlot ? [<span className={exponentSlot ? "reading-formula-wrap-group extrema-exponent-slot" : "reading-formula-wrap-group"}>{choice}</span>] : undefined}
    itemIds={hasSlot ? itemIds : undefined} keepEquationStart
    keepTerminalZero={id === 'qf3-25-given' || id.startsWith('qf3-s3-')} />
  return <div className="extrema-equation">
    {number === undefined ? body : <NumberedEquation number={number} logical>{body}</NumberedEquation>}
  </div>
}

function Supplement({ rows, id, unitId, layout, stackedFraction }: {
  rows?: readonly Row[]; id: string; unitId: string; layout: EquationLayout; stackedFraction?: boolean
}) {
  return rows?.map(([prompt, expression], index) => {
    if (!prompt && !expression) return null
    const key = id + '-' + index
    return <div className="extrema-step" key={key}>
      {prompt && <p className="reading-paragraph"><InlineCopy value={prompt} id={key + '-prompt'} unitId={unitId} stackedFraction={stackedFraction} /></p>}
      {expression && <Formula expression={expression} id={key} unitId={unitId} layout={layout} />}
    </div>
  })
}

function ProblemStatement({ problem, unitId, layout, equations = false }: {
  problem: Problem; unitId: string; layout: EquationLayout; equations?: boolean
}) {
  const exercise = problem.label.startsWith('節末')
  const label = exercise ? problem.label.replace(/^節末/u, '節末問題 ') : '例題 ' + problem.label
  return <div className="extrema-problem-statement" data-testid={'qf2-problem-statement-' + problem.id}>
    {equations && !exercise
      ? <p className="extrema-example-heading" data-testid="qf2-problem-label">
        <span className="reading-role-marker reading-role-marker--example extrema-example-badge">例題</span>
        {' '}{problem.label}
      </p>
      : <p className={`reading-role-marker reading-role-marker--${exercise ? 'check' : 'example'}`} data-testid="qf2-problem-label">{label}</p>}
    <p className="reading-paragraph"><InlineCopy value={problem.question} id={problem.id + '-question'} unitId={unitId} stackedFraction={problem.reviewProse} /></p>
    {problem.given && <Formula expression={problem.given} id={problem.id + '-given'} unitId={unitId} layout={layout} />}
  </div>
}

function FigureSet({ problem, unitId, completed, complete, intervalOnly = false, resolvedIds, part, placement }: {
  problem: Problem; unitId: string; completed: number; complete: boolean; intervalOnly?: boolean; resolvedIds?: ReadonlySet<string>
  part?: 'diagram' | 'graph'; placement?: 'setup' | number
}) {
  if (!hasQuadraticExtremaFigure(problem.id)) return null
  return <div className="extrema-figure-set">
    <QuadraticExtremaFigures problem={problem.id} unitId={unitId} completed={completed} revealed={complete}
      intervalOnly={intervalOnly} resolvedIds={resolvedIds} part={part} placement={placement}
      reviewProse={problem.reviewProse}
      describeEndpointExample={problem.id === 's4' && problem.decisions.some(({ item }) => item.id === 'qf2-s4-r4-distance')} />
  </div>
}

function oldCompleted(decisions: readonly Decision[]) {
  return decisions.filter(({ item }) => !item.id.includes('-r2-')).length
}

function viewportLimits(header: HTMLElement | null) {
  return { top: Math.max(0, header?.getBoundingClientRect().bottom ?? 0) + 12, bottom: window.innerHeight - 12 }
}

function reveal(target: HTMLElement, header: HTMLElement | null, context?: HTMLElement | null) {
  const { top, bottom } = viewportLimits(header)
  const box = target.getBoundingClientRect()
  const contextTop = context?.getBoundingClientRect().top ?? box.top
  if (context && box.bottom - contextTop <= bottom - top) {
    if (contextTop < top) window.scrollBy({ top: contextTop - top, behavior: 'instant' })
    else if (box.bottom > bottom) window.scrollBy({ top: box.bottom - bottom, behavior: 'instant' })
    return
  }
  if (box.top < top || box.top > bottom - 44) window.scrollBy({ top: box.top - top, behavior: 'instant' })
  else if (box.bottom > bottom && box.height <= bottom - top) window.scrollBy({ top: box.bottom - bottom, behavior: 'instant' })
}

export function QuadraticExtremaReadingFlow({ unit, section, progress, onSummaryReached, onReviewAnswer, readOnly = false, guidedProblems }: Props) {
  const answer = useAppStore(state => state.answerTextbook)
  const problems: readonly Problem[] = guidedProblems ?? quadraticExtremaProblemsByUnit.get(unit.unitId)!
  const numbers = useMemo(() => equationNumbers(problems), [problems])
  const archive = readArchive(progress?.quadraticExtremaRevision1Snapshot, unit.unitId, 1)
  const revision2Archive = readArchive(progress?.quadraticExtremaRevision2Snapshot, unit.unitId, 2)
  const revision3Archive = readArchive(progress?.quadraticExtremaRevision3Snapshot, unit.unitId, 3)
  const revision4Archive = readArchive(progress?.quadraticExtremaRevision4Snapshot, unit.unitId, 4)
  const revision5Archive = readArchive(progress?.quadraticExtremaRevision5Snapshot, unit.unitId, 5)
  const revision6Archive = readArchive(progress?.quadraticExtremaRevision6Snapshot, unit.unitId, 6)
  const legacyProblems: readonly Problem[] = quadraticExtremaRevision1ProblemsByUnit.get(unit.unitId) ?? []
  const revision2Problems: readonly Problem[] = quadraticExtremaRevision2ProblemsByUnit.get(unit.unitId) ?? []
  const revision2Numbers = useMemo(() => equationNumbers(revision2Problems), [revision2Problems])
  const revision3Problems: readonly Problem[] = quadraticExtremaRevision3ProblemsByUnit.get(unit.unitId) ?? []
  const revision3Numbers = useMemo(() => equationNumbers(revision3Problems), [revision3Problems])
  const revision4Problems: readonly Problem[] = quadraticExtremaRevision4ProblemsByUnit.get(unit.unitId) ?? []
  const revision4Numbers = useMemo(() => equationNumbers(revision4Problems), [revision4Problems])
  const revision5Problems: readonly Problem[] = quadraticExtremaRevision5ProblemsByUnit.get(unit.unitId) ?? []
  const revision5Numbers = useMemo(() => equationNumbers(revision5Problems), [revision5Problems])
  const revision6Problems: readonly Problem[] = quadraticExtremaRevision6ProblemsByUnit.get(unit.unitId) ?? []
  const revision6Numbers = useMemo(() => equationNumbers(revision6Problems), [revision6Problems])
  const revisedApplication = unit.revision === 4 && unit.unitId === 'math-quadratic-extrema-applications'
  const [activeId, setActiveId] = useState<string>()
  const root = useRef<HTMLDivElement>(null)
  const header = useRef<HTMLElement | null>(null)
  const focusFrame = useRef<number | undefined>(undefined)
  const items = new Map(section.items.map(item => [item.id, item]))
  const resolved = (id: string) => isTextbookItemResolved(items.get(id)!, progress?.answers[id])
  const firstIncomplete = problems.findIndex(problem => problem.decisions.some(({ item }) => !resolved(item.id)))
  const frontier = firstIncomplete < 0 ? problems.length - 1 : firstIncomplete
  const [cursor, setCursor] = useState(frontier)
  const index = Math.min(cursor, frontier)
  const problem = problems[index]
  const first = problem.decisions.findIndex(({ item }) => !resolved(item.id))
  const complete = first < 0
  const unitComplete = !readOnly && complete && index === problems.length - 1

  useEffect(() => { onSummaryReached?.(unitComplete) }, [onSummaryReached, unitComplete])
  useEffect(() => {
    const flow = root.current
    header.current = flow?.closest('.app-frame')?.querySelector<HTMLElement>('.top-header') ?? null
    const measure = () => flow?.style.setProperty('--extrema-header-clearance', viewportLimits(header.current).top + 'px')
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
    if (header.current) observer?.observe(header.current)
    window.addEventListener('resize', measure)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
      if (focusFrame.current !== undefined) cancelAnimationFrame(focusFrame.current)
    }
  }, [])

  function focusAfterRender(find: (stage: HTMLElement) => HTMLElement | null | undefined, focus = true, context?: HTMLElement) {
    if (focusFrame.current !== undefined) cancelAnimationFrame(focusFrame.current)
    focusFrame.current = requestAnimationFrame(() => {
      focusFrame.current = undefined
      const stage = root.current?.querySelector<HTMLElement>('.math-textbook-stage--current')
      const target = stage && find(stage)
      if (!target) return
      if (focus) target.focus({ preventScroll: true })
      const decision = guidedProblems && target.matches('.extrema-slot')
        ? target.closest<HTMLElement>('.extrema-decision')
        : null
      reveal(target, header.current, context ?? decision)
    })
  }

  function select(item: TextbookItem, value: string, position: number, choiceIndex: number) {
    if (onReviewAnswer) onReviewAnswer(item, value)
    else answer(unit, item.id, value)
    const correct = [item.answer, ...item.acceptedAnswers].some(candidate => normalizeTextbookAnswer(candidate) === normalizeTextbookAnswer(value))
    if (!correct) {
      focusAfterRender(stage => stage.querySelector<HTMLElement>('[data-testid="textbook-choice-' + item.id + '-' + choiceIndex + '"]'))
      return
    }
    setActiveId(undefined)
    focusAfterRender(stage => {
      const next = problem.decisions.slice(position + 1).find(({ item: candidate }) =>
        stage.querySelector('[data-testid="textbook-item-' + candidate.id + '"]'))
      return next ? stage.querySelector<HTMLElement>('[data-testid="textbook-item-' + next.item.id + '"]')
        : stage.querySelector<HTMLElement>('[data-testid="qf2-problem-result"]')
    })
  }

  function renderDecision(decision: Decision, position: number, layout: EquationLayout, mode: 'current' | 'history' | 'archive' | 'solution', record?: AnswerRecord, profile?: ReadingLayoutProfile) {
    const id = decision.item.id
    const heading = decision.proseHeading === undefined ? decision.topic : decision.proseHeading
    const editable = mode === 'current'
    const item = editable ? items.get(id)! : decision.item
    const done = mode === 'solution' || isTextbookItemResolved(item, record)
    const chosen = mode === 'solution' ? item.answer : done ? record?.value : undefined
    const stackedFraction = (unit.revision === 7 || Boolean(guidedProblems)) && mode !== 'archive'
    const displayChoice = (value: string, id: string) => decision.choiceLabels?.[value]
      ? <InlineCopy value={decision.choiceLabels[value]} id={id} unitId={unit.unitId} stackedFraction={stackedFraction} />
      : <Value value={value} id={id} unitId={unit.unitId} stackedFraction={stackedFraction} />
    const slot: ReactNode = chosen !== undefined
      ? <span className="extrema-answer" data-testid={'resolved-' + id}>{displayChoice(chosen, id)}</span>
      : editable ? <button type="button" className="extrema-slot reading-inline-blank" data-testid={'textbook-item-' + id}
        aria-label={item.prompt} aria-expanded={activeId === id} aria-controls={activeId === id ? id + '-choices' : undefined}
        onFocus={event => reveal(event.currentTarget, header.current,
          guidedProblems ? event.currentTarget.closest<HTMLElement>('.extrema-decision') : undefined)}
        onClick={event => {
          const opening = activeId !== id
          const slot = event.currentTarget
          setActiveId(opening ? id : undefined)
          focusAfterRender(stage => {
            const panel = opening ? stage.querySelector<HTMLElement>('[data-testid="inline-choice-panel-' + id + '"]') : null
            const bounds = viewportLimits(header.current)
            return panel && panel.getBoundingClientRect().bottom - slot.getBoundingClientRect().top <= bounds.bottom - bounds.top ? panel : slot
          }, false, guidedProblems ? slot.closest<HTMLElement>('.extrema-decision') ?? slot : slot)
        }}>選択</button>
        : <span className="extrema-unanswered">未回答</span>

    return <div className="extrema-decision" key={id} {...readingLayoutBlockAttributes(profile, id)}
      data-extrema-spacing={!profile && (decision.proseHeading === undefined ? decision.topic || purposeStarts.has(id) : heading) ? 'purpose' : undefined}>
      {!profile && heading && <h3 className="extrema-topic"><InlineCopy value={heading} id={id + '-topic'} unitId={unit.unitId} stackedFraction={stackedFraction} /></h3>}
      <Supplement rows={decision.beforeRows} id={id + '-before'} unitId={unit.unitId} layout={layout} stackedFraction={stackedFraction} />
      <div className="extrema-step">
        <p className="reading-paragraph extrema-decision-prompt"><InlineCopy value={decision.prompt} id={id + '-prompt'} unitId={unit.unitId} stackedFraction={stackedFraction} /></p>
        {decision.expression ? <Formula expression={decision.expression} id={id} unitId={unit.unitId} layout={layout} slot={slot} /> : slot}
      </div>
      {editable && activeId === id && !done && <div className="reading-inline-choice-panel extrema-choice-panel"
        id={id + '-choices'} data-testid={'inline-choice-panel-' + id}>
        {record && <div className="reading-choice-hint" data-testid={'textbook-hint-' + id} role="status">
          <strong>ヒント</strong><p><InlineCopy value={item.hints[0] ?? ''} id={id + '-hint'} unitId={unit.unitId} stackedFraction={stackedFraction} /></p>
        </div>}
        <div className="extrema-options" role="group" aria-label={item.prompt}>
          {getTextbookChoices(unit, item).map((choice, choiceIndex) => {
            const wrong = record && normalizeTextbookAnswer(record.value) === normalizeTextbookAnswer(choice)
            return <button type="button" className="reading-choice-option" key={choice}
              aria-label={decision.choiceAccessibleNames?.[choice] ?? choice}
              data-extrema-math={mathematical.test(choice) || undefined} aria-invalid={wrong || undefined}
              data-testid={'textbook-choice-' + id + '-' + choiceIndex}
              onFocus={event => reveal(event.currentTarget, header.current)}
              onClick={() => select(item, choice, position, choiceIndex)}>
              <strong>{displayChoice(choice, id + '-choice-' + choiceIndex)}</strong>
            </button>
          })}
        </div>
      </div>}
      {mode === 'archive' && !done && record && <p className="reading-paragraph">前回の選択 <Value value={record.value} id={id + '-old-attempt'} unitId={unit.unitId} /></p>}
      {done && <Supplement rows={decision.afterRows} id={id + '-after'} unitId={unit.unitId} layout={layout} stackedFraction={stackedFraction} />}
    </div>
  }

  function problemConclusion(p: Problem, id: string) {
    return <>
      <Supplement rows={p.closingRows} id={id + '-closing'} unitId={unit.unitId} layout={layout} stackedFraction={p.reviewProse} />
      <p className="reading-paragraph"><InlineCopy value={p.result} id={id + '-result'} unitId={unit.unitId} stackedFraction={p.reviewProse} /></p>
      {p.alternate && <HistoryDetails label="別の解き方" renderContents={() =>
        <Supplement rows={p.alternate} id={id+'-alternate'} unitId={unit.unitId} layout={layout} stackedFraction />} />}
    </>
  }

  function reviewFigureAfterAnswer(p: Problem, id: string, ids?: ReadonlySet<string>) {
    const authoredFigure = p.figures?.find(figure=>p.id+'-'+figure.after === id)
    if (authoredFigure && ids?.has(id)) return <QuadraticEquationFigure figure={authoredFigure}
      showSolution={authoredFigure.solutionAfter !== undefined && ids.has(p.id+'-'+authoredFigure.solutionAfter)} />
    const placement = reviewFigureAfter.get(id)
    if (!p.reviewProse || placement === undefined || !ids?.has(id)) return null
    return <QuadraticExtremaFigures problem={p.id} unitId={unit.unitId} completed={ids.size}
      revealed={false} resolvedIds={ids} placement={placement} reviewProse
      describeEndpointExample={p.id === 's4'} />
  }

  function recordedProblem(p: Problem, mode: 'history' | 'archive' | 'solution', archiveRevision = 1) {
    const archivedProgress = [undefined, archive, revision2Archive, revision3Archive, revision4Archive, revision5Archive, revision6Archive][archiveRevision]
    const saved = mode === 'archive'
      ? archivedProgress?.answers
      : progress?.answers
    const isComplete = mode !== 'archive' || p.decisions.every(({ item }) => isTextbookItemResolved(item, saved?.[item.id]))
    const last = mode === 'archive' && !isComplete ? p.decisions.map(({ item }) => Boolean(saved?.[item.id])).lastIndexOf(true) : p.decisions.length - 1
    const visible = p.decisions.slice(0, last + 1)
    const missing = visible.findIndex(({ item }) => !isTextbookItemResolved(item, saved?.[item.id]))
    const known = oldCompleted(missing < 0 ? visible : visible.slice(0, missing))
    const archivedNumbers = [undefined, undefined, revision2Numbers, revision3Numbers, revision4Numbers, revision5Numbers, revision6Numbers][archiveRevision]
    const layout = equationLayout(readingRows(p, visible, isComplete), mode === 'archive' ? archivedNumbers : numbers)
    const reviewedIds = (mode === 'archive' ? archiveRevision >= 3 : unit.revision >= 3 || guidedProblems)
      ? new Set(visible.filter(({ item }) => mode === 'solution' || isTextbookItemResolved(item, saved?.[item.id])).map(({ item }) => item.id))
      : undefined
    const reviewConclusion = isComplete && p.reviewProse
    const recordId = mode + '-' + p.id
    return <section key={p.id} className="extrema-history-entry" data-testid={mode === 'history' ? 'recorded-results-' + p.id : mode + '-results-' + p.id}>
      <h3>{p.title}</h3>
      {isComplete && !reviewConclusion && <p><InlineCopy value={p.result} id={recordId + '-summary'} unitId={unit.unitId} /></p>}
      <HistoryDetails label="全文を見る"
        preview={reviewConclusion && <div data-testid="qf2-history-conclusion-preview">{problemConclusion(p, recordId + '-preview')}</div>}
        renderContents={() =>
        <div className="extrema-recording math-textbook-stage-detail">
          {mode === 'archive' && archiveRevision === 1 ? <>
            <p className="reading-paragraph"><InlineCopy value={p.question} id={mode + '-' + p.id + '-question'} unitId={unit.unitId} /></p>
            {p.given && <Formula expression={p.given} id={p.id + '-given'} unitId={unit.unitId} layout={layout} />}
          </> : <ProblemStatement problem={p} unitId={unit.unitId} layout={layout} equations={Boolean(guidedProblems)} />}
          <FigureSet problem={p} unitId={unit.unitId} completed={isComplete ? oldCompleted(p.decisions) : known} complete={isComplete}
            resolvedIds={reviewedIds} placement={p.reviewProse ? 'setup' : undefined} />
          {visible.map((decision, position) => <Fragment key={decision.item.id}>
            {renderDecision(decision, position, layout, mode, saved?.[decision.item.id])}
            {reviewFigureAfterAnswer(p, decision.item.id, reviewedIds)}
          </Fragment>)}
          {!isComplete && last < p.decisions.length - 1 && <p className="reading-paragraph">残りの判断は未回答です。</p>}
          {reviewConclusion
            ? <div data-testid="qf2-history-conclusion">{problemConclusion(p, recordId)}</div>
            : isComplete && <Supplement rows={p.closingRows} id={p.id + '-closing'} unitId={unit.unitId} layout={layout} />}
        </div>
      } />
    </section>
  }

  const previous = problems.slice(0, index + (complete ? 1 : 0))
  const visible = problem.decisions.slice(0, complete ? undefined : first + 1)
  const resolvedIds = unit.revision >= 3 || guidedProblems ? new Set(visible.filter(({ item }) => resolved(item.id)).map(({ item }) => item.id)) : undefined
  const completed = oldCompleted(complete ? problem.decisions : visible.slice(0, -1))
  const layout = equationLayout(readingRows(problem, visible, complete), numbers)
  const comparisonGate = comparisonAfter[problem.id]
  let previousSteps = 0

  return <div className="textbook-reading-flow extrema-flow" ref={root} data-testid="textbook-reading-flow"
    data-typeset-theme="true" data-quadratic-extrema="1" data-quadratic-equations={guidedProblems ? '' : undefined}>
    {guidedProblems && typeof progress?.previousRevisionCompletedAt === 'number' &&
      Number.isFinite(progress.previousRevisionCompletedAt) && Math.abs(progress.previousRevisionCompletedAt) <= 8.64e15 &&
      <p data-testid="qf3-previous-completion">
        旧版の完了日 {new Intl.DateTimeFormat('ja-JP').format(progress.previousRevisionCompletedAt)}
      </p>}
    {archive && <HistoryDetails label="第1版の学習記録" testId="qf2-revision1-history" renderContents={() => <>
      {typeof archive.completedAt === 'number' && Number.isFinite(archive.completedAt) && Math.abs(archive.completedAt) <= 8.64e15 &&
        <p>第1版の完了日 {new Intl.DateTimeFormat('ja-JP').format(archive.completedAt)}</p>}
      {legacyProblems.map(p => recordedProblem(p, 'archive'))}
    </>} />}
    {revision2Archive && <HistoryDetails label="第2版の学習記録" testId="qf2-revision2-history" renderContents={() => <>
      {typeof revision2Archive.completedAt === 'number' && Number.isFinite(revision2Archive.completedAt) && Math.abs(revision2Archive.completedAt) <= 8.64e15 &&
        <p>第2版の完了日 {new Intl.DateTimeFormat('ja-JP').format(revision2Archive.completedAt)}</p>}
      {revision2Problems.map(p => recordedProblem(p, 'archive', 2))}
    </>} />}
    {revision3Archive && <HistoryDetails label="第3版の学習記録" testId="qf2-revision3-history" renderContents={() => <>
      {typeof revision3Archive.completedAt === 'number' && Number.isFinite(revision3Archive.completedAt) && Math.abs(revision3Archive.completedAt) <= 8.64e15 &&
        <p>第3版の完了日 {new Intl.DateTimeFormat('ja-JP').format(revision3Archive.completedAt)}</p>}
      {revision3Problems.map(p => recordedProblem(p, 'archive', 3))}
    </>} />}
    {revision4Archive && <HistoryDetails label="第4版の学習記録" testId="qf2-revision4-history" renderContents={() => <>
      {typeof revision4Archive.completedAt === 'number' && Number.isFinite(revision4Archive.completedAt) && Math.abs(revision4Archive.completedAt) <= 8.64e15 &&
        <p>第4版の完了日 {new Intl.DateTimeFormat('ja-JP').format(revision4Archive.completedAt)}</p>}
      {revision4Problems.map(p => recordedProblem(p, 'archive', 4))}
    </>} />}
    {revision5Archive && <HistoryDetails label="第5版の学習記録" testId="qf2-revision5-history" renderContents={() => <>
      {typeof revision5Archive.completedAt === 'number' && Number.isFinite(revision5Archive.completedAt) && Math.abs(revision5Archive.completedAt) <= 8.64e15 &&
        <p>第5版の完了日 {new Intl.DateTimeFormat('ja-JP').format(revision5Archive.completedAt)}</p>}
      {revision5Problems.map(p => recordedProblem(p, 'archive', 5))}
    </>} />}
    {revision6Archive && <HistoryDetails label="第6版の学習記録" testId="qf2-revision6-history" renderContents={() => <>
      {typeof revision6Archive.completedAt === 'number' && Number.isFinite(revision6Archive.completedAt) && Math.abs(revision6Archive.completedAt) <= 8.64e15 &&
        <p>第6版の完了日 {new Intl.DateTimeFormat('ja-JP').format(revision6Archive.completedAt)}</p>}
      {revision6Problems.map(p => recordedProblem(p, 'archive', 6))}
    </>} />}
    {readOnly ? <HistoryDetails label="教材を読む" testId="qf2-readonly-lesson" initiallyOpen
      renderContents={() => problems.map(p => recordedProblem(p, 'solution'))} /> : <>
      {previous.length > 0 && <HistoryDetails label="これまでの学習" testId="qf2-history"
        renderContents={() => previous.map(p => recordedProblem(p, 'history'))} />}
      {revisedApplication ? <section className="math-textbook-stage math-textbook-stage--current extrema-q18"
        data-testid="math-textbook-stage-q18" data-reading-layout-scope="w050-compact-reading-v1" data-reading-layout-profile={q18Layout.id}>
        <ReadingStageFrame header={undefined}>
          <div data-reading-layout-body>
            <div className="reading-derivation-chain" data-derivation-id="q18"
              {...readingLayoutChainAttributes(q18Layout, 'q18-question')}>
              <div {...readingLayoutBlockAttributes(q18Layout, 'q18-question')} data-testid="qf2-problem-statement-q18">
                <h2 tabIndex={-1} className="reading-role-marker reading-role-marker--example" data-testid="qf2-problem-label">例題 問18</h2>
                <p className="reading-paragraph"><InlineCopy value={problem.question} id="q18-question" unitId={unit.unitId} /></p>
              </div>
              <div {...readingLayoutBlockAttributes(q18Layout, 'q18-fold')}>
                <p className="reading-paragraph">折る位置までを <TypesetInlineMath latex="x" sourceId="q18-start-x" unitId={unit.unitId} /> cm とします。</p>
                <FigureSet problem={problem} unitId={unit.unitId} completed={completed} complete={complete}
                  resolvedIds={resolvedIds} part="diagram" />
              </div>
              {visible.map((decision, position) => <Fragment key={decision.item.id}>
                {renderDecision(decision, position, layout, 'current', progress?.answers[decision.item.id], q18Layout)}
                {decision.item.id === 'qf2-q18-5' && resolvedIds?.has(decision.item.id) &&
                  <div {...readingLayoutBlockAttributes(q18Layout, 'q18-graph')}>
                    <FigureSet problem={problem} unitId={unit.unitId} completed={completed} complete={complete}
                      resolvedIds={resolvedIds} part="graph" />
                  </div>}
              </Fragment>)}
              {complete && <div className="extrema-result" data-testid="qf2-problem-result" tabIndex={-1}
                {...readingLayoutBlockAttributes(q18Layout, 'q18-conclusion')}>
                <p className="reading-paragraph"><InlineCopy value={problem.result} id="q18-result" unitId={unit.unitId} /></p>
              </div>}
            </div>
          </div>
        </ReadingStageFrame>
      </section> : <section className="math-textbook-stage math-textbook-stage--current" data-testid={'math-textbook-stage-' + problem.id}>
        <ReadingStageFrame
          header={guidedProblems
            ? <ProblemStatement problem={problem} unitId={unit.unitId} layout={layout} equations />
            : <div className="math-textbook-stage-active-title"><h2 tabIndex={-1}>{problem.title}</h2></div>}
          prelude={guidedProblems
            ? <div className="math-textbook-stage-active-title"><h2 tabIndex={-1}>{problem.title}</h2></div>
            : <ProblemStatement problem={problem} unitId={unit.unitId} layout={layout} />}
          references={(!comparisonGate || completed < comparisonGate) &&
            <FigureSet problem={problem} unitId={unit.unitId} completed={completed} complete={complete}
              intervalOnly={Boolean(comparisonGate)} resolvedIds={resolvedIds} placement={problem.reviewProse ? 'setup' : undefined} />}
          conclusion={complete && <div className="extrema-result" data-testid="qf2-problem-result" tabIndex={-1}>
            {problemConclusion(problem, problem.id)}
          </div>}
          navigation={complete && index < problems.length - 1 && <button type="button" className="math-textbook-next-stage"
            data-testid="math-textbook-next-stage" onClick={() => {
              setCursor(index + 1)
              setActiveId(undefined)
              focusAfterRender(stage => stage.querySelector('h2'))
            }}>次へ</button>}
        >
        <div className="extrema-body">
          {visible.map((decision, position) => {
            const isOld = !decision.item.id.includes('-r2-')
            if (isOld) previousSteps++
            return <Fragment key={decision.item.id}>
              {renderDecision(decision, position, layout, 'current', progress?.answers[decision.item.id])}
              {reviewFigureAfterAnswer(problem, decision.item.id, resolvedIds)}
              {isOld && previousSteps === comparisonGate && completed >= comparisonGate &&
                <FigureSet problem={problem} unitId={unit.unitId} completed={completed} complete={complete} />}
            </Fragment>
          })}
        </div>
        </ReadingStageFrame>
      </section>}
    </>}
  </div>
}
