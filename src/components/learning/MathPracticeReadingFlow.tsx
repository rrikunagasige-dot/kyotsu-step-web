import { countingHeading, countingSentence } from '../../data/mathPractice/countingReading'
import { useLayoutEffect, useRef, useMemo, useState, type ReactNode } from 'react'
import { CountingEquation, CountingText, DivisorNotes } from './CountingEquation'
import { countingKey, countingExpression, countingUnit, countingCopy, countingSolution, countingLead, countingFeedback, type CountingLead } from '../../data/mathPractice/countingSteps'
import { CountingRule } from './CountingRule'
import { X } from 'lucide-react'
import { InlineMath } from 'react-katex'
import { MathPracticeContentRenderer, MathPracticeInlineText } from './MathPracticeRichText'
import { MathPracticeFigure } from './MathPracticeFigure'
import { QuadraticPracticeFigure } from './QuadraticPracticeFigure'
import { CountingPracticeFigure } from './CountingPracticeFigure'
import { CountingResearchFigure } from './CountingResearchFigure'
import { CountingSumProductFigure } from './CountingSumProductFigure'
import { CountingSumProductStepBFigure } from './CountingSumProductStepBFigure'
import { CountingPermutationsFigure } from './CountingPermutationsFigure'
import { CountingPermutationsStepBFigure } from './CountingPermutationsStepBFigure'
import { CountingCircularRepeatedFigure } from './CountingCircularRepeatedFigure'
import { CountingCircularSolidsFigure } from './CountingCircularSolidsFigure'
import { CountingRepeatedAssignmentsFigure } from './CountingRepeatedAssignmentsFigure'
import { CountingCombinationsFigure } from './CountingCombinationsFigure'
import { CountingCombinationGroupsRoutesFigure } from './CountingCombinationGroupsRoutesFigure'
import { CountingCombinationStringsNecklacesFigure } from './CountingCombinationStringsNecklacesFigure'
import { CountingRepeatedCombinationsFigure } from './CountingRepeatedCombinationsFigure'
import { CountingCrossTopicReviewFigure } from './CountingCrossTopicReviewFigure'
import { hasPracticeMathAxis, practiceAxisOutsideLines, PracticeMathAxis } from './PracticeMathAxis'
import type { LearningSession } from '../../domain/attempts'
import { isLearningAnswerResolved } from '../../domain/learning'
import type { ContentBlock, LearningBlank, Question } from '../../domain/questionSchema'
import { useI18n } from '../../i18n/runtime'
import { mathPracticeFigureState } from '../../data/mathPractice/figures'
import { countingPracticeProgress } from '../../data/mathPractice/countingPracticePresentation'
import { countingReviewNumber } from '../../data/mathPractice/countingReviewIdentity'
import { usesRevisedFunctionLayout } from '../../data/mathPractice/functionsBatchDRevision'
import { RaisedButton } from '../ui/Primitives'
import {
  isQuadraticPracticeQuestion,
  mathPracticeDependencyTargets,
  mathPracticeExternalDependencies,
  mathPracticeResultItems,
  mathPracticeTargetForBlank,
  mathPracticeTargetsForQuestion,
  mathPracticeUsesSubproblemCompression,
  type MathPracticeTarget,
} from '../../data/mathPractice/presentation'

function optionContent(question: Question, blankId: string, optionIds: string[]) {
  const blank = question.learning.blanks[blankId]
  return blank.options.filter((option) => optionIds.includes(option.id)).flatMap((option) => option.content)
}

function correctContent(question: Question, blankId: string) {
  const blank = question.learning.blanks[blankId]
  return optionContent(question, blankId, blank.correctOptionIds)
}

function digitGroupsLabel(content: readonly ContentBlock[], group: (digits: string) => string) {
  return content.flatMap((block) => block.type === 'text' ? block.text.split('・') : [])
    .map((digits) => group([...digits].join('、')))
    .join('。')
}

const countingFigures = [
  [27, CountingSumProductFigure],
  [35, CountingSumProductStepBFigure],
  [41, CountingPermutationsFigure],
  [46, CountingPermutationsStepBFigure],
  [53, CountingCircularRepeatedFigure],
  [59, CountingCircularSolidsFigure],
  [63, CountingRepeatedAssignmentsFigure],
  [69, CountingCombinationsFigure],
  [73, CountingCombinationGroupsRoutesFigure],
  [77, CountingCombinationStringsNecklacesFigure],
  [81, CountingRepeatedCombinationsFigure],
] as const

function QuadraticDerivationRow({ blank, control, latex }: {
  blank: LearningBlank
  control?: ReactNode
  latex?: string
}) {
  const expression = blank.derivation?.expression
  if (!expression && !control) return null
  const [prefix, suffix] = expression ?? []
  if (!expression) {
    return <div className="math-practice-reading-line math-practice-derivation-prompt">
      <span><MathPracticeInlineText value={blank.prompt} /></span>
      {control}
    </div>
  }
  return <div className="math-practice-derivation-equation">
    {latex === undefined ? <>
      {prefix && <InlineMath math={prefix} />}
      {control}
      {suffix && <InlineMath math={suffix} />}
    </> : <InlineMath math={[prefix, latex, suffix].filter(Boolean).join(' ')} />}
  </div>
}

function DerivationLines({ lines }: { lines?: string[] }) {
  return lines?.map((line, index) =>
    <p key={index}><MathPracticeInlineText value={line} /></p>,
  )
}

// The rule must not give away the operation the learner is choosing.
const ruleAfterChoice: Record<string, string> = {
  '37.2': 'derive-1-word-total',
  '39.1': 'derive-1-driver-all',
  '40.1': 'derive-1-six-digit-total',
  '51.1': 'derive-1-fixed-length-total',
  '55.2': 'derive-1-alternating-circle-total',
  '62.1': 'derive-1-rooms-allowed-empty',
  '63.1': 'derive-1-three-rooms-total',
  '66.1': 'derive-1-heptagon-triangles',
  '75.1': 'derive-1-strict-total',
  '29.1': 'derive-1-even-product',
}

// These brief choices don't create graded answers. Only the following blank
// persists. A saved attempt at that blank can resume without repeating them.
function CountingLeadIn({ id, steps, attempted, children }: {
  id: string
  steps: CountingLead[] | undefined
  attempted: boolean
  children: ReactNode
}) {
  const { text } = useI18n()
  const [expanded, setExpanded] = useState(false)
  const [index, setIndex] = useState(0)
  const [wrong, setWrong] = useState({ choice: -1, attempts: 0 })
  const root = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef(false)
  useLayoutEffect(() => {
    if (!pendingFocus.current) return
    pendingFocus.current = false
    const next = root.current?.querySelector<HTMLElement>('[data-lead-question], .reading-inline-blank')
    next?.focus({ preventScroll: true })
    next?.scrollIntoView({ block: 'center' })
  }, [index])
  if (!steps) return children
  const done = attempted ? steps.length : index
  const step = steps[done]
  return <div ref={root} style={{ display: 'grid', gap: '0.65rem', minWidth: 0 }}>
    <div aria-live="polite" aria-relevant="additions">
      {steps.slice(0, done).map((it, i) => <p key={i} className="reading-paragraph" data-testid="counting-reason">
        <CountingText value={it.why} />
      </p>)}
    </div>
    {step ? <div className="reading-inline-choice-panel" data-testid="counting-lead" data-for={id} data-step={done} key={done}>
      <small>{text('式を作る前に · 採点外', '列式前想一想 · 不计分')}　{done+1} / {steps.length}</small>
      <p className="reading-paragraph" tabIndex={-1} data-lead-question="true"><CountingText value={step.question} /></p>
      <button type="button" className="reading-choice-option" data-testid="lead-toggle"
        aria-expanded={expanded} aria-controls={'lead-options-' + id}
        onClick={() => setExpanded(value => !value)}>
        <span aria-hidden="true">{expanded ? '−' : '＋'}</span>
        <strong>{expanded ? text('選択肢を閉じる', '收起选项') : text('選択肢を開く', '展开选项')}</strong>
      </button>
      <div id={'lead-options-' + id} hidden={!expanded}>
      <div role="status" aria-atomic="true">
        {wrong.attempts > 0 && <div className="reading-choice-hint">
          <strong>{text('もう一度', '再想一想')}</strong>
          <span data-testid="lead-first-hint"><CountingText value={step.first} /></span>
          {wrong.attempts > 1 && <p><CountingText value={step.again} /></p>}
        </div>}
      </div>
      <div role="group" aria-label={step.question} className="reading-choice-options reading-choice-options--math-wide">
        {step.options.map((label, i) => <button key={i} type="button" data-testid={'lead-choice-'+i}
          className={'reading-choice-option' + (wrong.choice === i ? ' reading-choice-option--wrong' : '')}
          onClick={event => {
            if (event.detail > 1) return
            if (i !== step.correct) {
              setWrong(old => ({ choice: i, attempts: old.attempts + 1 }))
              return
            }
            setExpanded(false)
            pendingFocus.current = true
            setWrong({ choice: -1, attempts: 0 })
            setIndex(index + 1)
          }}>
          {wrong.choice === i && <small style={{ gridColumn: '1 / -1' }}>
            {text('直前の選択 ×', '上次选择 ×')}
          </small>}
          <span>{i + 1}</span>
          <div className="math-practice-choice-content"><CountingText value={label} /></div>
        </button>)}
      </div>
      </div>
    </div> : children}
  </div>
}

export function MathPracticeReadingFlow({ question, session, onSelect, onAdvanceSubproblem, onOpenHint }: {
  question: Question
  session: LearningSession
  onSelect: (blankId: string, optionId: string) => void
  onAdvanceSubproblem: () => void
  onOpenHint: (blankId: string) => void
}) {
  const { language, text } = useI18n()
  const [openBlankId, setOpenBlankId] = useState<string | null>(null)
  const [expandedDependencyId, setExpandedDependencyId] = useState<string | null>(null)
  const [openReviewHintId, setOpenReviewHintId] = useState<string | null>(null)
  const [review, setReview] = useState<{ sessionId: string; target: MathPracticeTarget } | null>(null)
  const interactive = useMemo(() => new Set(question.learning.variants[session.variant]), [question.learning.variants, session.variant])
  const counting = countingPracticeProgress(session)
  const countingReviewNo = countingReviewNumber(question.questionId)
  const isCountingReview = countingReviewNo !== null
  const CountingFigure = counting && counting.problemNo >= 22
    ? countingFigures.find(([last]) => counting.problemNo <= last)?.[1]
    : undefined

  const isQuadraticPractice = isQuadraticPracticeQuestion(question.questionId)
  const usesDerivationLayout = isQuadraticPractice || usesRevisedFunctionLayout(question.questionId)
  const firstUnresolvedIndex = isQuadraticPractice && session.completedAt ? -1 : question.learning.solutionFlow.findIndex((block) =>
    block.type === 'blank' &&
    interactive.has(block.blankId) &&
    !isLearningAnswerResolved(session.answers[block.blankId]),
  )
  const visibleThrough = firstUnresolvedIndex === -1
    ? question.learning.solutionFlow.length - 1
    : firstUnresolvedIndex

  const unresolvedBlankId = firstUnresolvedIndex >= 0 && question.learning.solutionFlow[firstUnresolvedIndex]?.type === 'blank'
    ? question.learning.solutionFlow[firstUnresolvedIndex].blankId
    : null
  const targets = mathPracticeTargetsForQuestion(question.questionId)
  const reviewTarget = review?.sessionId === session.sessionId ? review.target : null
  const currentTarget = reviewTarget ?? mathPracticeTargetForBlank(
    question.questionId,
    unresolvedBlankId ?? targets.at(-1)?.blankIds.at(-1),
  )
  const usesSubproblemCompression = mathPracticeUsesSubproblemCompression(question.questionId)

  const resolvedLocalBlankIds = useMemo(() => {
    const prefix = `${question.questionId}-`
    const visible = counting ? new Set(counting.blankIds) : null
    return new Set(
      question.learning.solutionFlow.slice(0, isQuadraticPractice ? visibleThrough + 1 : undefined).flatMap((block) => {
        if (block.type !== 'blank' || (visible && !visible.has(block.blankId)) || !isLearningAnswerResolved(session.answers[block.blankId])) return []
        return [block.blankId.startsWith(prefix) ? block.blankId.slice(prefix.length) : block.blankId]
      }),
    )
  }, [counting, isQuadraticPractice, question.questionId, question.learning.solutionFlow, session.answers, visibleThrough])

  const figureId = currentTarget
    ? mathPracticeFigureState(question.questionId, currentTarget.id, resolvedLocalBlankIds)
    : null

  const targetIdForFlowIndex = (index: number) => {
    const block = question.learning.solutionFlow[index]
    if (!block) return null
    if (block.type === 'blank') return mathPracticeTargetForBlank(question.questionId, block.blankId)?.id ?? null
    const previous = question.learning.solutionFlow[index - 1]
    if (isQuadraticPractice && previous?.type === 'blank') {
      return mathPracticeTargetForBlank(question.questionId, previous.blankId)?.id ?? null
    }

    for (let cursor = index + 1; cursor < question.learning.solutionFlow.length; cursor += 1) {
      const next = question.learning.solutionFlow[cursor]
      if (next.type !== 'blank') continue
      const target = mathPracticeTargetForBlank(question.questionId, next.blankId)
      if (target) return target.id
    }

    for (let cursor = index - 1; cursor >= 0; cursor -= 1) {
      const previous = question.learning.solutionFlow[cursor]
      if (previous.type !== 'blank') continue
      const target = mathPracticeTargetForBlank(question.questionId, previous.blankId)
      if (target) return target.id
    }
    return null
  }

  const flowEntries = question.learning.solutionFlow.map((block, index) => ({ block, index }))
  const renderedEntries = counting
    ? flowEntries.filter(({ block }) => block.type === 'blank' && counting.blankIds.includes(block.blankId))
      .sort((a,b) => a.block.type === 'blank' && b.block.type === 'blank' ? counting.blankIds.indexOf(a.block.blankId) - counting.blankIds.indexOf(b.block.blankId) : 0)
    : usesSubproblemCompression && currentTarget
    ? flowEntries.filter(({ index }) =>
        targetIdForFlowIndex(index) === currentTarget.id &&
        index <= visibleThrough,
      )
    : flowEntries.filter(({ index }) => index <= visibleThrough)

  const revised = counting && session.questionRevision >= 2
  const current = !!counting && session.questionRevision === 3
  const finished = current && counting.blankIds.every(id => isLearningAnswerResolved(session.answers[id]))
  const solution = finished && countingSolution(counting.problemNo, counting.index, language)
  const copyFor = (id: string) => current ? countingCopy(counting.problemNo, localId(id), language) : undefined
  const figureReady = (id: string) => {
    if (!current) return resolvedLocalBlankIds.has(id)
    const wait: Record<string, string> = {
      'odd-sum-types': 'derive-1-odd-sum-total',
      'unnamed-swap': 'derive-1-unnamed-six-six',
      'eight-two-two-swap': 'derive-1-eight-two-two-total',
      'necklace-reversal': 'derive-1-necklace-total',
      'prism-flip-coupling': 'derive-1-prism-total',
      'threshold-tens': 'derive-1-under-123',
      'parity-last': 'derive-1-three-digit-evens',
    }
    return resolvedLocalBlankIds.has(wait[id] ?? id)
  }
  const atQuestion = current && !finished
  const introduceMultiples = current && [12,13].includes(counting.problemNo) && counting.index < 2
  const ruleChoice = current && !isCountingReview
    ? ruleAfterChoice[counting.problemNo + '.' + (counting.index + 1)] : undefined
  const postponeRule = atQuestion && !introduceMultiples && (isCountingReview ||
    (ruleChoice && !resolvedLocalBlankIds.has(ruleChoice)) ||
    (counting.problemNo === 56 && !resolvedLocalBlankIds.has('circle-duplicate-count')) ||
    (counting.problemNo === 58 && !resolvedLocalBlankIds.has('cube-side-orbit')) ||
    (counting.problemNo === 34 && counting.index === 0) || [12,13,15,18,19,20,21,22,25,26,30,36,41,42,43,45,46,48,54,57,59,60,64,68,69,70,71,72,73,74,77,78,79,81].includes(counting.problemNo))
  const accessible = (s: string) => !current ? s : s
    .replace(/\$?\{\}_\{([^}]+)\}\\mathrm\{([CP])\}_\{([^}]+)\}\$?/g, '$2($1,$3)')
    .replace(/([PC])\(([^,()]+),([^()]+)\)/g, (_, op, n, r) =>
      text(n+'個から'+r+'個'+(op==='C'?'選ぶ組合せ':'を順に並べる順列'), '从'+n+'个中选'+r+'个的'+(op==='C'?'组合':'排列')))
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, language === 'ja' ? '$2分の$1' : '$2分之$1')
    .replace(/[\\${}_]/g, '').replace(/\^/g, text('の累乗 ', '的幂 '))

  const localId = (id: string) => id.slice(question.questionId.length + 1)
  const expressionFor = (id: string) => {
    if (!revised) return undefined
    const row = copyFor(id)?.[1]
    if (!row) return countingExpression(counting.problemNo, localId(id))
    return row === '□' || /[ぁ-ヿ一-龥]/.test(row) ? undefined : row
  }
  const equationEntry = revised && !postponeRule && renderedEntries.find(({ block }) => block.type === 'blank'
    && (isCountingReview ? localId(block.blankId) !== 'reason'
      : counting.problemNo === 28 ? !['exponent-zero', 'derive-1-count-one'].includes(localId(block.blankId))
      : Boolean(expressionFor(block.blankId))))
  // A fully verbal solution still needs its general rule, once its last answer has been confirmed.
  const ruleEntry = equationEntry || (finished && renderedEntries.find(({ block }) => block.type === 'blank'))
  const dependencyTargets = currentTarget
    ? mathPracticeDependencyTargets(question.questionId, currentTarget.id)
    : []

  const externalDependencies = currentTarget
    ? mathPracticeExternalDependencies(question.questionId, currentTarget.id)
    : []

  const fullBlankId = (localBlankId: string) => `${question.questionId}-${localBlankId}`
  const dependencyResultResolved = (target: MathPracticeTarget) => {
    const results = mathPracticeResultItems(target)
    return results.length > 0 && results.every((result) =>
      isLearningAnswerResolved(session.answers[fullBlankId(result.blankId)]),
    )
  }

  const entriesForTarget = (target: MathPracticeTarget) =>
    flowEntries.filter(({ index }) => targetIdForFlowIndex(index) === target.id)

  const renderQuadraticAnswer = (blank: LearningBlank, key: string, showAnswerId = false) => {
    const content = correctContent(question, blank.id)
    const first = content[0]
    const latex = first?.type === 'text' ? /^\$([^$]+)\$$/.exec(first.text)?.[1] : undefined
    const inlineFormula = content.length === 1 && latex !== undefined && blank.derivation?.expression
    const useAxis = Boolean(inlineFormula) && hasPracticeMathAxis(blank)
    const lines = useAxis ? practiceAxisOutsideLines(blank) : blank.derivation
    return <div className="math-practice-derivation-step" key={key} data-testid={showAnswerId ? `answer-${blank.id}` : undefined}>
      <DerivationLines lines={lines?.before} />
      {inlineFormula
        ? useAxis
          ? <PracticeMathAxis blank={blank} value={latex} onActivate={() => {}} />
          : <QuadraticDerivationRow blank={blank} latex={latex} />
        : <div className="math-practice-reading-line math-practice-derivation-prompt">
            <span><MathPracticeInlineText value={blank.prompt} /></span>
            <div className="reading-inline-answer math-practice-inline-answer">
              <MathPracticeContentRenderer blocks={content} assets={question.assets} />
            </div>
          </div>}
      <DerivationLines lines={lines?.after} />
    </div>
  }

  const renderResolvedTarget = (target: MathPracticeTarget) => (
    <div className="math-practice-dependency-detail" data-testid={`math-practice-dependency-detail-${target.id}`}>
      {entriesForTarget(target).map(({ block }) => {
        if (block.type === 'content') {
          return (
            <div className="math-practice-reading-content" key={block.id}>
              <MathPracticeContentRenderer blocks={block.content} assets={question.assets} />
            </div>
          )
        }
        const blank = question.learning.blanks[block.blankId]
        if (usesDerivationLayout) return renderQuadraticAnswer(blank, block.id)
        return (
          <div className="math-practice-reading-line" key={block.id}>
            <span><MathPracticeInlineText value={blank.prompt} /></span>
            <div className="reading-inline-answer math-practice-inline-answer">
              <MathPracticeContentRenderer blocks={correctContent(question, block.blankId)} assets={question.assets} />
            </div>
          </div>
        )
      })}
    </div>
  )

  const regionLabels = {
    neutral: '',
    union: text('AとBの和集合', 'A和B的并集'),
    'left-only': text('Aだけの部分', '只属于A的部分'),
    outside: text('AにもBにも入らない部分', '既不属于A也不属于B的部分'),
    overlap: text('AとBの共通部分', 'A和B的交集'),
    'except-overlap': text('AとBの共通部分の外', 'A和B交集以外的部分'),
    left: text('集合A全体', '整个集合A'),
    nested: text('共通部分が最大。Aの全員がBにも入る。', '交集最大。A中的所有人也属于B。'),
    covered: text('共通部分が最小。AとBを合わせると全体になる。', '交集最小。A和B的并集覆盖全集。'),
    'nested-outside': text('共通部分が最大のとき、どちらも持たない人が最も多い。', '交集最大时，两种药都不带的人最多。'),
    'covered-zero': text('全員が少なくとも一方を持つため、どちらも持たない人は0人。', '人人至少带一种药，两种都不带的人数为0。'),
  }

  const countingFiguresForStep = counting && <>
      {counting?.figure && (
        <CountingPracticeFigure
          percentages={!!revised && counting.problemNo === 18}
          leftLabel={counting.figure.labels[0][language]}
          rightLabel={counting.figure.labels[1][language]}
          variant={counting.figure.variant}
          regionLabel={counting.figure.excluded
            ? text(`除く領域 ${regionLabels[counting.figure.variant]}`, `排除的区域 ${regionLabels[counting.figure.variant]}`)
            : regionLabels[counting.figure.variant]}
        />
      )}
      {counting?.researchFigure && (
        <CountingResearchFigure
          labels={[
            counting.researchFigure.labels[0][language],
            counting.researchFigure.labels[1][language],
            counting.researchFigure.labels[2][language],
          ]}
          highlighted={counting.researchFigure.highlighted}
          values={counting.researchFigure.values?.map(({ label, ...value }) => ({ ...value, label: label[language] }))}
          description={counting.researchFigure.description?.[language]}
        />
      )}

      {counting && CountingFigure && !(revised && counting.problemNo === 28) && (
        <CountingFigure
          current={current}
          revised={!!revised}
          problemNo={counting.problemNo}
          subproblemIndex={counting.index}
          resolved={figureReady}
          language={language}
        />
      )}

      {countingReviewNo !== null && (!revised || resolvedLocalBlankIds.has('answer')) && (
        <CountingCrossTopicReviewFigure
          problemNo={countingReviewNo}
          resolved={figureReady}
          language={language}
        />
      )}

  </>
  return (
    <>
      {currentTarget && (
        <aside className="math-practice-target-anchor" data-testid="math-practice-current-target">
          <span>{currentTarget.kicker[language]}</span>
          {currentTarget.label && <strong><MathPracticeInlineText value={currentTarget.label[language]} /></strong>}
          {currentTarget.latex && (
            <strong className="math-practice-target-anchor__math">
              <InlineMath math={currentTarget.latex} />
            </strong>
          )}
        </aside>
      )}

      {usesSubproblemCompression && dependencyTargets.some(dependencyResultResolved) && (
        <div className="math-practice-dependency-links" data-testid="math-practice-dependency-links">
          <span className="math-practice-dependency-links__label">{text('前の小問から使う結果', '使用前面小题的结果')}</span>
          {dependencyTargets.filter(dependencyResultResolved).map((dependency) => {
            const results = mathPracticeResultItems(dependency)
            const expanded = expandedDependencyId === dependency.id
            const linkLabel = dependency.resultLinkLabel?.[language] ?? results[0]?.label[language]
            return (
              <div className="math-practice-dependency-item" key={dependency.id}>
                <div className="math-practice-dependency-summary">
                  <button
                    type="button"
                    className="math-practice-dependency-link"
                    data-testid={`math-practice-dependency-${dependency.id}`}
                    aria-expanded={expanded}
                    onClick={() => setExpandedDependencyId(expanded ? null : dependency.id)}
                  >
                    {linkLabel}
                  </button>
                  <span className="math-practice-dependency-result">
                    {results.map((result) => {
                      const resultBlankId = fullBlankId(result.blankId)
                      return (
                        <span className="math-practice-dependency-result__item" key={result.blankId}>
                          {result.latexPrefix && <InlineMath math={result.latexPrefix} />}
                          <MathPracticeContentRenderer blocks={correctContent(question, resultBlankId)} assets={question.assets} />
                        </span>
                      )
                    })}
                  </span>
                </div>
                {expanded && renderResolvedTarget(dependency)}
              </div>
            )
          })}
        </div>
      )}

      {usesSubproblemCompression && externalDependencies.length > 0 && (
        <div className="math-practice-dependency-links" data-testid="math-practice-external-dependencies">
          <span className="math-practice-dependency-links__label">{text('前に使える結果', '前面可用的结果')}</span>
          {externalDependencies.map((dependency) => {
            const expansionId = `external:${dependency.id}`
            const expanded = expandedDependencyId === expansionId
            return (
              <div className="math-practice-dependency-item" key={dependency.id}>
                <div className="math-practice-dependency-summary">
                  <button
                    type="button"
                    className="math-practice-dependency-link"
                    data-testid={`math-practice-external-dependency-${dependency.id}`}
                    aria-expanded={expanded}
                    onClick={() => setExpandedDependencyId(expanded ? null : expansionId)}
                  >
                    {dependency.label[language]}
                  </button>
                  <span className="math-practice-dependency-result">
                    <span className="math-practice-dependency-result__item">
                      <InlineMath math={dependency.resultLatex} />
                    </span>
                  </span>
                </div>
                {expanded && (
                  <div
                    className="math-practice-dependency-detail"
                    data-testid={`math-practice-external-dependency-detail-${dependency.id}`}
                  >
                    <MathPracticeInlineText value={dependency.detail[language]} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {counting && counting.results.length > 0 && (
        <div className="math-practice-dependency-links" data-testid="math-practice-dependency-links">
          <span className="math-practice-dependency-links__label">{text('前の小問から使う結果', '使用前面小题的结果')}</span>
          {counting.results.map((result) => {
            const key = `counting:${counting.index}:${result.id}`
            const expanded = expandedDependencyId === key
            return (
              <div className="math-practice-dependency-item" key={key}>
                <div className="math-practice-dependency-summary">
                  <button
                    type="button"
                    className="math-practice-dependency-link"
                    data-testid={`counting-dependency-${result.id}`}
                    aria-expanded={expanded}
                    onClick={() => setExpandedDependencyId(expanded ? null : key)}
                  >
                    {result.label[language]}
                  </button>
                  {!result.valueOnExpand && (
                    <span className="math-practice-dependency-result">
                      {result.value ?? <MathPracticeContentRenderer blocks={correctContent(question, result.blankId)} assets={question.assets} />}
                    </span>
                  )}
                </div>
                {expanded && (
                  <div className="math-practice-dependency-detail" data-testid={`counting-detail-${result.id}`}>
                    {result.detail?.[language] ?? <MathPracticeContentRenderer blocks={question.learning.blanks[result.blankId].explanation} assets={question.assets} />}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {figureId && <MathPracticeFigure figureId={figureId} />}
      {isQuadraticPractice && currentTarget && (
        <QuadraticPracticeFigure questionId={question.questionId} targetId={currentTarget.id} resolved={resolvedLocalBlankIds} />
      )}
      {!revised && countingFiguresForStep}
      <article className={`math-practice-reading-flow${revised ? ' textbook-reading-flow counting-paper counting-reading' : usesDerivationLayout ? ' math-practice-derivation' : ''}`} data-testid="math-practice-reading-flow">
      {revised && <h3 className="reading-subheading">{countingHeading(counting.problemNo, language)}</h3>}
      {revised && !isCountingReview && !atQuestion && countingFiguresForStep}
      {current && counting.problemNo === 56 && postponeRule && <>
        <p>{text('異なるn人からr人を選び、一列に並べる。先頭から順に候補が1人ずつ減る。','从n个不同的人中选r人排成一行。每排一人，剩余的人数就少一人。')}</p>
        <CountingEquation id="line-permutations" rule expression="P(n,r)＝n×(n−1)×…×(n−r＋1)" />
      </>}
      {current && counting.problemNo === 22 && <p>{text('先頭を一つ決めると、2枚目にはどの文字が残るか。', '确定首字母后，第二个位置还可用哪些字母？')}</p>}
      {renderedEntries.map(({ block }) => {
        if (block.type === 'content') {
          return (
            <div className="math-practice-reading-content" key={block.id}>
              <MathPracticeContentRenderer blocks={block.content} assets={question.assets} />
            </div>
          )
        }

        const blank = question.learning.blanks[block.blankId]
        const expression = expressionFor(block.blankId)
        const unit = revised
          ? countingUnit(counting.problemNo, localId(block.blankId), block.blankId === counting.resultId, language)
          : ''
        const notes = revised && counting.problemNo === 28 &&
          <DivisorNotes id={localId(block.blankId)} ja={language === 'ja'} answered={isLearningAnswerResolved(session.answers[block.blankId])} />
        const stepRule = ruleEntry && ruleEntry.block === block && counting &&
          (current && counting.problemNo === 46 && counting.index === 0
            ? <section className="counting-rule" data-testid="counting-rule">
                <p className="reading-paragraph"><CountingText value={text(
                  '今の組での順位をkとする。次の1文字を固定した後に残る文字数をmとすると、各組にm!列ある。目標の前にある列はk−1列。丸ごと飛ばす組の数をq、次の組で目標より前にある列の数をrとする。',
                  '设当前组内的名次为k。固定下一位字母后还有m个字母，每组有m!项。目标之前共有k−1项。设跳过的完整组数为q，下一组中排在目标之前的项数为r。'
                )} /></p>
                <div className="counting-equation"><CountingText value="k−1＝q×m!＋r" /></div>
                <p className="reading-paragraph"><CountingText value={text(
                  '0≦r＜m!。未使用の文字を辞書順に並べ、q組を飛ばす。次の組ではr＋1番目を探す。',
                  '0≤r＜m!。将未用字母按字典顺序排列，跳过q组，在下一组中找第r＋1项。'
                )} /></p>
              </section>
            : <CountingRule no={counting.problemNo} index={counting.index} language={language} resolved={resolvedLocalBlankIds} />)
        const divisorRule = revised && counting.problemNo === 28 && /^derive-\d+-(sum|count)-/.test(localId(block.blankId))
          && localId(block.blankId) !== 'derive-1-count-one'
          ? localId(block.blankId).includes('-sum-')
            ? text('正の約数の総和', '正因数之和') + '＝(1＋p＋…＋pᵃ)(1＋q＋…＋qᵇ)' + (counting.index === 2 ? '(1＋r＋…＋rᶜ)' : '')
            : text('正の約数の個数', '正因数的个数') + '＝(a＋1)(b＋1)' + (counting.index === 2 ? '(c＋1)' : '')
          : null
        const prompt = <span className={expression ? 'counting-question' : undefined}>{revised
          ? <CountingText value={blank.prompt} /> : <MathPracticeInlineText value={blank.prompt} />}</span>
        const authored = copyFor(block.blankId)?.[1]
        const sentence = authored ? (!expression && authored !== '□' ? authored : undefined) :
          revised ? countingSentence(localId(block.blankId), language) : undefined
        const [before, after] = sentence?.split('□') ?? []
        const inSentence = (slot: ReactNode) => <p className="reading-paragraph counting-sentence">
          <CountingText value={before} />{slot}<CountingText value={after} />
        </p>
        const answer = session.answers[block.blankId]
        const guideKey = current ? countingKey(counting.problemNo) + '-' + localId(block.blankId) : ''
        const bookSplit = guideKey === 'R5-derive-1-answer' && !session.completedAt
        const lead = guideKey ? countingLead[language][guideKey] : undefined
        const isInteractive = interactive.has(block.blankId)
        const readsDigitGroups = block.blankId === 'math-a-counting-041-multiple-three-groups'
        const readsLetters = block.blankId === 'math-a-counting-046-lex-row'
        const hasReadingLabel = readsDigitGroups || readsLetters
        const readingLabel = (content: readonly ContentBlock[]) => readsDigitGroups
          ? digitGroupsLabel(content, (digits) => text(`${digits}の組`, `${digits}为一组`))
          : content.flatMap((item) => item.type === 'text' ? [...item.text] : []).join('、')

        if (usesDerivationLayout && (!isInteractive || session.completedAt || isLearningAnswerResolved(answer))) {
          return renderQuadraticAnswer(blank, block.id, isInteractive && isLearningAnswerResolved(answer))
        }

        if (!isInteractive) {
          return (
            <div className="math-practice-reading-line" key={block.id}>
              <span><MathPracticeInlineText value={blank.prompt} /></span>
              <div className="reading-inline-answer math-practice-inline-answer">
                <MathPracticeContentRenderer blocks={correctContent(question, block.blankId)} assets={question.assets} />
              </div>
            </div>
          )
        }

        if (isLearningAnswerResolved(answer)) {
          const content = correctContent(question, block.blankId)
          const filled = sentence ? (
            <span className="reading-inline-answer" role={hasReadingLabel ? 'group' : undefined}
              aria-label={hasReadingLabel ? readingLabel(content) : undefined}>
              {content.map(part => part.type === 'text'
                ? <CountingText key={part.id} value={part.text} />
                : <MathPracticeContentRenderer key={part.id} blocks={[part]} assets={question.assets} />)}
            </span>
          ) : (
              <div
                className="reading-inline-answer math-practice-inline-answer"
                role={hasReadingLabel ? 'group' : undefined}
                aria-label={hasReadingLabel ? readingLabel(content) : undefined}
              >
                {hasReadingLabel
                  ? <div aria-hidden="true"><MathPracticeContentRenderer blocks={content} assets={question.assets} /></div>
                  : <MathPracticeContentRenderer blocks={content} assets={question.assets} />}
              </div>
          )
          // Keep the condition for these follow-up examples when the question becomes a filled sentence.
          const keepPrompt = current && sentence && [
            'math-a-counting-025-derive-1-product-at-least',
            'math-a-counting-034-amount-unit',
            'math-a-counting-036-permutation-variable',
            'math-a-counting-074-even-positions',
            'math-a-counting-079-ballot-unit',
          ].includes(block.blankId)
          const line = (
            <div className="math-practice-reading-line" data-testid={`answer-${block.blankId}`} key={block.id}>
              {sentence ? inSentence(filled) : expression ? <CountingEquation id={block.blankId} expression={expression} unit={unit}
                answer={content.length === 1 && content[0].type === 'text' ? content[0].text : undefined}>{filled}</CountingEquation> : <>{prompt}{filled}</>}
            </div>
          )
          return counting ? (
            <div className="math-practice-reading-block" key={block.id}>
              {stepRule}
              {revised && isCountingReview && localId(block.blankId) === 'check' && countingFiguresForStep}
              {notes}
              {divisorRule && <CountingEquation id={block.blankId} expression={divisorRule} rule />}
              {!session.completedAt && lead?.map((it, i) => <p key={i} className="reading-paragraph"><CountingText value={it.why} /></p>)}
              {keepPrompt && <div className="counting-intent">{prompt}</div>}
              {line}
              {bookSplit && <p className="reading-paragraph" data-testid="book-product-why">{text(
                '数学の本の選び方を一つ決めるごとに、物理の本のどの選び方も組み合わせられます。同じ内訳では掛け、数学の冊数が違う組は重ならないので足します。',
                '每选定一组数学书，都能搭配任意一组符合册数的物理书。同一分法内用乘法，数学书册数不同的两类互不重叠，所以相加。'
              )}</p>}
              {current && copyFor(block.blankId) ? <p className="reading-paragraph">
                <CountingText value={copyFor(block.blankId)![2][blank.options.findIndex(o => blank.correctOptionIds.includes(o.id))][1]} />
              </p> : !block.blankId.includes('-derive-') && <MathPracticeContentRenderer blocks={blank.explanation} assets={question.assets} />}
            </div>
          ) : line
        }

        const isWrong = Boolean(answer)
        const isOpen = (isCountingReview && !current) || openBlankId === block.blankId
        const reviewHintOpen = openReviewHintId === block.blankId
        const selectedIds = answer?.lastSelectedOptionIds ?? answer?.firstSelectedOptionIds ?? []
        const selectedWrongOption = blank.options.find((option) => selectedIds.includes(option.id))
        const feedback = guideKey && selectedWrongOption ? countingFeedback[guideKey]?.[selectedWrongOption.id.slice(block.blankId.length + 1)] : undefined
        const nextHint = feedback && (answer?.attemptCount ?? 1) > 1 ? feedback[language === 'ja' ? 1 : 3] : undefined
        const hintBlocks = selectedWrongOption?.wrongReason?.length
          ? selectedWrongOption.wrongReason
          : counting ? [] : blank.explanation
        let choiceGroupLabel = sentence?.replace('□', '【　】') ?? blank.prompt
        if (block.blankId === 'math-a-counting-036-permutation-meaning') {
          choiceGroupLabel = text('左の添字5、P、右の添字3', '左下标5，P，右下标3')
        } else if (block.blankId === 'math-a-counting-064-choose-symbolic') {
          choiceGroupLabel = text('左の添字n＋1、C、右の添字n−1', '左下标n＋1、C、右下标n−1')
        }

        const control = (
          <button
            type="button"
            data-testid={`blank-${block.blankId}`}
            className={`reading-inline-blank${isWrong ? ' reading-inline-blank--wrong' : ''}`}
            aria-expanded={isOpen}
            aria-label={revised ? accessible(blank.prompt) : undefined}
            aria-invalid={revised ? isWrong : undefined}
            aria-describedby={usesDerivationLayout && blank.derivation?.expression ? `prompt-${blank.id}` : undefined}
            onClick={() => setOpenBlankId(isOpen ? null : block.blankId)}
          >
            {isWrong && !revised && <X size={14} aria-hidden="true" />}
            {revised && <strong>{isWrong ? '×' : text('選択', '选择')}</strong>}
            {!revised && <strong>{isWrong ? text('もう一度', '重新选择') : text('選択', '选择')}</strong>}
          </button>
        )
        const slot = isCountingReview && !current ? (expression && <span className="counting-review-slot" aria-label={blank.prompt} />) : control
        const toggleChoice = () => setOpenBlankId(isOpen ? null : block.blankId)
        const useAxis = usesDerivationLayout && hasPracticeMathAxis(blank)

        return (
          <div className="math-practice-reading-block" key={block.id}>
            {!lead && stepRule}
            {revised && isCountingReview && localId(block.blankId) === 'check' && countingFiguresForStep}
            {atQuestion && !isCountingReview && (
              ['cube-side-orbit','cube-total','prism-total','all-necklaces','gap-necklace-total'].includes(localId(block.blankId))
                ? <details className="counting-recall">
                    <summary>{text('直前の図を見直す','回看上一步的图')}</summary>
                    {countingFiguresForStep}
                  </details> : countingFiguresForStep
            )}
            <CountingLeadIn key={session.sessionId + ':' + block.blankId} id={guideKey} steps={lead} attempted={Boolean(answer)}>
            {lead && stepRule}
            {notes}
            {current && sentence && (copyFor(block.blankId) || ['amount-unit','forbidden-edge-unit'].includes(localId(block.blankId))) && <div className="counting-intent">{prompt}</div>}
            {divisorRule && <div className="counting-intent">{prompt}</div>}
            {divisorRule && <CountingEquation id={block.blankId} expression={divisorRule} rule />}
            {bookSplit ? <div data-testid="book-split">
              <p className="reading-paragraph">{text(
                '数学の本を1冊か2冊選びます。数学の本の組を一つ決めたら、物理の本は何通り選べますか。数学の組を替えるとどうなりますか。',
                '数学书可以选1本或2本。固定一组数学书，物理书有多少种选法？换一组数学书又怎样？'
              )}</p>
              <div className="math-practice-reading-line">{prompt}{slot}</div>
            </div> : sentence ? inSentence(slot) : usesDerivationLayout ? <div className="math-practice-derivation-step">
              <DerivationLines lines={useAxis ? practiceAxisOutsideLines(blank).before : blank.derivation?.before} />
              {blank.derivation?.expression && <p id={`prompt-${blank.id}`}><MathPracticeInlineText value={blank.prompt} /></p>}
              {useAxis
                ? <PracticeMathAxis blank={blank} active={isOpen} wrong={isWrong} onActivate={toggleChoice} />
                : <QuadraticDerivationRow blank={blank} control={control} />}
            </div> : <div className="math-practice-reading-line">
              {!divisorRule && (current || !expression?.startsWith('＝')) && prompt}
              {expression ? <CountingEquation id={block.blankId} expression={expression} unit={unit}>{slot}</CountingEquation> : slot}
            </div>}

            {isOpen && (
              <div className="reading-inline-choice-panel" id={`choice-panel-${block.blankId}`} data-testid={`inline-choice-panel-${block.blankId}`}>
                {revised && !isCountingReview && <div className="reading-inline-choice-panel__head">
                  <span><CountingText value={sentence?.replace('□', '【　】') ?? blank.prompt} /></span>
                </div>}
                {!counting && <div className="reading-inline-choice-panel__head">
                  <span><MathPracticeInlineText value={blank.prompt} /></span>
                </div>}

                {isCountingReview && isWrong && (
                  <div className="reading-inline-choice-panel__head">
                    <strong role="status">{text('不正解', '答错了')}</strong>
                    <button
                      type="button"
                      className="math-practice-dependency-link"
                      data-testid={`counting-review-hint-toggle-${block.blankId}`}
                      aria-expanded={reviewHintOpen}
                      onClick={() => {
                        if (!reviewHintOpen) onOpenHint(block.blankId)
                        setOpenReviewHintId(reviewHintOpen ? null : block.blankId)
                      }}
                    >
                      {reviewHintOpen ? text('ヒントを閉じる', '收起提示') : text('ヒントを見る', '查看提示')}
                    </button>
                  </div>
                )}

                {isWrong && (!isCountingReview || reviewHintOpen) && (
                  <div className="reading-choice-hint" role="status" aria-atomic="true" data-testid={`math-practice-hint-${block.blankId}`}>
                    <strong>{text('ヒント', '提示')}</strong>
                    <MathPracticeContentRenderer blocks={hintBlocks} assets={question.assets} />
                    {nextHint && <p data-testid="counting-next-hint"><CountingText value={nextHint} /></p>}
                  </div>
                )}

                <div
                  className="reading-choice-options"
                  role="group"
                  aria-label={accessible(choiceGroupLabel)}
                >
                  {blank.options.map((option, index) => (
                    <button
                      type="button"
                      key={option.id}
                      data-testid={`option-${option.id}`}
                      className={feedback && selectedIds.includes(option.id)
                        ? 'reading-choice-option reading-choice-option--wrong' : 'reading-choice-option'}
                      aria-label={feedback && selectedIds.includes(option.id) && option.content[0]?.type === 'text'
                        ? text('直前の選択、不正解。', '上次选择，错误。') + accessible(option.content[0].text) : hasReadingLabel ? `${'ABCD'[index]}。${readingLabel(option.content)}`
                        : revised && option.content[0]?.type === 'text' ? (isCountingReview ? 'ABCD'[index] + ' ' : '') + accessible(option.content[0].text) : undefined}
                      onClick={() => {
                        const mayReview = isQuadraticPractice && currentTarget
                          && currentTarget !== targets.at(-1)
                          && block.blankId === fullBlankId(currentTarget.blankIds.at(-1) ?? '')
                          && blank.correctOptionIds.includes(option.id)
                        if (mayReview) setReview({ sessionId: session.sessionId, target: currentTarget })
                        if (isCountingReview) setOpenReviewHintId(null)
                        onSelect(block.blankId, option.id)
                        if (!counting || blank.correctOptionIds.includes(option.id)) setOpenBlankId(null)
                      }}
                    >
                      {feedback && selectedIds.includes(option.id) && <small style={{ gridColumn: '1 / -1' }}>
                        {text('直前の選択 ×', '上次选择 ×')}
                      </small>}
                      <span>{counting && (!revised || isCountingReview) ? 'ABCD'[index] : index + 1}</span>
                      <div className="math-practice-choice-content">{revised && option.content.length === 1 && option.content[0].type === 'text'
                        ? <CountingText value={option.content[0].text} />
                        : <MathPracticeContentRenderer blocks={option.content} assets={question.assets} />}</div>
                      {unit && !isCountingReview && <small>{unit}</small>}
                    </button>
                  ))}
                </div>
              </div>
            )}
            </CountingLeadIn>
          </div>
        )
      })}
      {revised && counting.problemNo === 22 && resolvedLocalBlankIds.has('prefix-cb') && <p>
        3＋3＋2＋3＋2＋2＋2＋2＝19<br />
        aaa・aab・aac・aba・abb・abc・aca・acb・baa・bab・bac・bba・bbc・bca・bcb・caa・cab・cba・cbb
      </p>}
      {solution && <section className="counting-model" data-testid="counting-model">
        <h4>{text('解答を読み返す', '回顾解答')}</h4>
        {solution.slice(0, 3).map((value,i) => <p key={i} className="reading-paragraph"><CountingText value={value} /></p>)}
        {session.completedAt && <details><summary>{text('確かめ方','验证方法')}</summary>
          <p className="reading-paragraph"><CountingText value={solution[3]} /></p></details>}
      </section>}
      </article>
      {reviewTarget && (
        <button type="button" className="primary-button" data-testid="quadratic-next-subproblem" onClick={() => setReview(null)}>
          {text('次の小問へ', '进入下一小题')}
        </button>
      )}
      {counting?.canAdvance && (
        <RaisedButton data-testid="counting-next-subproblem" onClick={onAdvanceSubproblem}>
          {text('次の小問', '下一小题')}
        </RaisedButton>
      )}
    </>
  )
}
