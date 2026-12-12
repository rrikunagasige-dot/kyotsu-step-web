import { InlineMath } from 'react-katex'
import { Check, LockKeyhole, RotateCcw, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { TextbookFigure } from '../components/textbook/TextbookFigure'
import { TextbookFormula } from '../components/textbook/TextbookFormula'
import { ErrorState, ProgressBar, RaisedButton, StatusBadge } from '../components/ui/Primitives'
import { textbookRepository } from '../repositories/textbookRepository'
import { dataAnalysisGuidedProgress, effectiveTextbookProgress, getTextbookChoices, isDataAnalysisGuidedItem, isTextbookAnswerCorrect, isTextbookItemResolved, normalizeTextbookAnswer, textbookSectionProgress, textbookUnitProgress, type TextbookAnswerRecord, type TextbookUnitProgress } from '../domain/textbook'
import type { TextbookItem, TextbookReadingBlock, TextbookReadingPart, TextbookSection, TextbookUnit } from '../domain/textbookSchema'
import { useAppStore } from '../stores/useAppStore'
import { useI18n } from '../i18n/runtime'
import { normalizeTextbookMath } from '../domain/textbookMath'
import { dataAnalysisChoiceDisplay, textbookChoiceAccessibleName, textbookDisplayLines, type TextbookChoiceDisplayPart } from '../domain/textbookDisplayLines'
import { chapter1ChunkForUnitCode, chapter1Localized, chapter1NextUnit } from '../data/textbook/ch01/chapter1Architecture'
import { mathTextbookNextUnitId, mathTextbookTopicForUnit } from '../data/textbook/math'
import { partitionMathSetReadingFlow, requiredMathSetContext } from '../data/textbook/math/presentation'

const dataAnalysisCompletionNotes = new Map([
  ['math-data-analysis-da04', {
    ja: 'ここまでは一つの変量の分布の特徴を見ました。次は、同じ人やものから得た二つの値を組にして見ます。',
    zh: '前面学习了一个变量的分布特征。接下来把同一个人或事物的两个数值配对来观察。',
  }],
  ['math-data-analysis-da07', {
    ja: '関係が見えたとき、データからどこまで言えるでしょうか。次は、観測した結果をどのように判断するか考えます。',
    zh: '发现关系后，能从数据中得出什么结论？接下来思考如何判断观察到的结果。',
  }],
  ['math-data-analysis-da11', {
    ja: '本編が終わりました。学習設定の「探究」では、今日の見方を別のデータで使います。',
    zh: '正文学习结束。在学习设置的“探究”中，你将把今天学到的方法应用到其他数据。',
  }],
])

const dataAnalysisGraphPrompts = new Map<string, [ja: string, zh: string]>([
  ['da01-04', ['横軸の階級と棒の高さを対応させよう。', '把横轴上的组与柱子的高度对应起来。']],
  ['da02-r045-middle-values', ['変更前と変更後の列で、それぞれ3番目の値を読もう。', '分别读取修改前和修改后数列中的第3个数。']],
  ['da02-08', ['同じ行の度数と階級値に目を向けよう。', '观察同一行的频数和组中值。']],
  ['da05-03', ['散布図の左から右へ、点の高さの変化を見よう。', '从左到右观察散点图中点的高度变化。']],
  ['da05-05', ['並べ替え後の散布図で、横軸に沿って点を左からたどろう。', '在重新排序后的散点图上，沿横轴从左到右观察各点。']],
  ['da05-06', ['図Aと図Bの中央付近も見比べよう。', '也比较一下图A和图B中央附近的点。']],
  ['da05-07', ['散布図の端から端まで、点の並びを見渡そう。', '从一端看到另一端，观察散点图中点的整体排列。']],
  ['da06-05', ['相関係数が表す向きと強さを分けて考えよう。', '分别思考相关系数表示的方向和强度。']],
])

function interactionPrompt(item: TextbookItem, text: (ja: string, zh: string) => string, subject: TextbookUnit['subject']) {
  const cue = subject === 'math-1a' ? dataAnalysisGraphPrompts.get(item.id) : undefined
  if (cue) return text(...cue)
  if (item.id === 'da01-r004-b-first' || item.id === 'da01-r004-b-second') {
    return text('横軸の階級と縦軸の人数を対応させよう。', '将横轴的组距与纵轴的人数对应起来。')
  }
  if (item.id === 'da02-r005-first-frequency') {
    return text('度数分布表で、階級値12.5分と同じ行の人数を読もう。', '在频数分布表中，读取组中值为12.5分钟的那一行的人数。')
  }
  switch (item.purpose) {
    case 'concept-formation': return text('図や本文から意味を考えよう。', '根据图和正文思考含义。')
    case 'representation-link': return text('図・言葉・式のつながりを考えよう。', '思考图、文字和公式之间的联系。')
    case 'definition': return text('意味から関係を作ろう。', '从含义出发建立关系。')
    case 'solution-planning': return text('次に何を考えるべきか選ぼう。', '选择下一步应该思考什么。')
    case 'transfer': return text('ここまでの考え方を使ってみよう。', '用前面学过的思路来判断。')
    case 'relation-selection': return text('ここで使う関係を選ぼう。', '选择这里应该使用的关系。')
    case 'physical-condition': return text('この場面で成り立つ物理条件を考えよう。', '思考这个情境下成立的物理条件。')
    case 'graph-reading': return text('グラフが表している物理量を読もう。', '读取图像所表示的物理量。')
    case 'elimination': return text('どの関係を使って変数を消すか考えよう。', '思考用哪个关系消去变量。')
    case 'factorization': return text('次の式変形の意味を考えよう。', '思考下一步式变形的意义。')
    case 'causal-reasoning': return subject === 'math-1a'
      ? text('条件や理由のつながりをたどろう。', '沿着条件与理由的联系思考。')
      : text('変化の因果関係をたどろう。', '沿着变化的因果关系思考。')
    default: return item.prompt
  }
}

function readingGroupItemIds(blocks: TextbookReadingBlock[], section: TextbookSection) {
  return blocks.flatMap((block) => {
    if (block.type === 'paragraph' || block.type === 'formula') {
      return block.parts.filter((part) => part.type === 'choice').map((part) => part.itemId)
    }
    if (block.type === 'figure') {
      return section.figures
        .find((figure) => figure.id === block.figureId)
        ?.overlays.filter((overlay) => overlay.interactive !== false).map((overlay) => overlay.itemId) ?? []
    }
    return []
  })
}

function groupReadingFlow(blocks: TextbookReadingBlock[]) {
  const groups: TextbookReadingBlock[][] = []
  let current: TextbookReadingBlock[] = []

  for (const block of blocks) {
    if (block.type === 'heading' && current.some((candidate) => candidate.type === 'heading')) {
      groups.push(current)
      current = []
    }
    current.push(block)
  }
  if (current.length) groups.push(current)
  return groups
}

function usesMathChoiceDisplay(item: TextbookItem): boolean {
  return item.answerType === 'formula' || item.id === 'da02-07' || item.id === 'da06-04' || item.id === 'da08-03' || item.id === 'da09-01' || item.id === 'da12-01'
}

function normalizeChoiceDisplay(item: TextbookItem, latex: string): string {
  return item.id === 'da02-07' ? latex : normalizeTextbookMath(latex)
}

function renderDataAnalysisChoiceParts(parts: readonly TextbookChoiceDisplayPart[]) {
  return parts.map((part, index) => {
    if ('math' in part) return <InlineMath key={index} math={part.math} />
    if (parts.length === 1) return part.text
    return <span key={index} style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>{part.text}</span>
  })
}

function renderResolvedChoice(item: TextbookItem, record: TextbookAnswerRecord) {
  const varianceEquation = item.id === 'da09-01'
  const displayParts = dataAnalysisChoiceDisplay(item.id, item.answer)
  const useCanonicalValue = varianceEquation || item.id === 'da12-01' || item.id === 'da02-07'
  const displayValue = useCanonicalValue ? item.answer : record.value
  const keepAnswerTogether = item.id === 'da01-05' || item.id === 'da06-07'
  return (
    <span className={`reading-inline-answer${keepAnswerTogether ? ' reading-inline-answer--quantity' : ''}`}
      data-testid={`resolved-${item.id}`}
      style={varianceEquation ? { display: 'block', marginBlockStart: '.35rem' } : undefined}>
      {displayParts ? renderDataAnalysisChoiceParts(displayParts) : usesMathChoiceDisplay(item)
        ? (() => {
          const lines = textbookDisplayLines(item.id, displayValue)
          return lines.length > 1
            ? <span className="reading-formula-n12-answer-lines">
                {lines.map((line, i) => <span key={i}><InlineMath math={normalizeTextbookMath(line)} /></span>)}
              </span>
            : <InlineMath math={normalizeChoiceDisplay(item, ['da01-06', 'da02-07', 'da06-04', 'da08-03', 'da09-01', 'da12-01'].includes(item.id) ? lines[0] ?? displayValue : displayValue)} />
        })()
        : <>{record.value}</>}
    </span>
  )
}

function renderActiveChoice(
  item: TextbookItem,
  isWrong: boolean,
  onOpen: (itemId: string) => void,
  text: (ja: string, zh: string) => string,
) {
  return (
    <button
      type="button"
      data-testid={`textbook-item-${item.id}`}
      className={`reading-inline-blank${isWrong ? ' reading-inline-blank--wrong' : ''}`}
      onClick={() => onOpen(item.id)}
      aria-label={item.prompt}
    >
      {isWrong && <X size={14} aria-hidden="true" />}
      <strong>{isWrong ? text('もう一度', '重新选择') : text('選択', '选择')}</strong>
    </button>
  )
}

function renderPart(
  part: TextbookReadingPart,
  section: TextbookSection,
  progress: TextbookUnitProgress | undefined,
  onOpen: (itemId: string) => void,
  text: (ja: string, zh: string) => string,
): ReactNode {
  if (part.type === 'text') return part.text
  if (part.type === 'term') return <strong className="reading-term">{part.text}</strong>
  if (part.type === 'math') return <InlineMath math={part.latex} />

  const item = section.items.find((candidate) => candidate.id === part.itemId)
  if (!item) return null
  const record = progress?.answers[item.id]
  if (isTextbookItemResolved(item, record)) return renderResolvedChoice(item, record!)
  return renderActiveChoice(item, Boolean(record), onOpen, text)
}

export function TextbookReadingFlow({ unit, section, progress, onSummaryReached, onReviewAnswer, reviewMarks }: {
  unit: TextbookUnit
  section: TextbookSection
  progress: TextbookUnitProgress | undefined
  onSummaryReached?: (reached: boolean) => void
  /** Isolated preview: grade the real item without touching persisted learner progress. */
  onReviewAnswer?: (item: TextbookItem, choice: string) => void
  /** Never passed by the ordinary learner route; visual annotations only. */
  reviewMarks?: Readonly<Record<string, number>>
}) {
  const { text, language } = useI18n()
  const answerTextbook = useAppStore((state) => state.answerTextbook)
  const [activeItemId, setActiveItemId] = useState<string | null>(null)
  const groups = useMemo(() => groupReadingFlow(section.readingFlow), [section.readingFlow])
  const currentProgress = progress?.unitRevision === unit.revision ? progress : undefined
  const resumedUnit = useRef<string | null>(null)
  const retryFocus = useRef<{ unitId: string; sectionId: string; itemId: string } | null>(null)

  useLayoutEffect(() => {
    const pending = retryFocus.current
    retryFocus.current = null
    if (!pending || activeItemId || pending.unitId !== unit.unitId || pending.sectionId !== section.id) return
    const slot = document.querySelector(`[data-testid="textbook-item-${pending.itemId}"]`)
    const control = slot instanceof HTMLButtonElement ? slot : slot?.querySelector('button')
    control?.focus({ preventScroll: true })
  }, [activeItemId, section.id, unit.unitId])

  const firstIncompleteGroup = groups.findIndex((group) => {
    const itemIds = readingGroupItemIds(group, section)
    return itemIds.length > 0 && itemIds.some((itemId) => {
      const item = section.items.find((candidate) => candidate.id === itemId)
      return !item || !isTextbookItemResolved(item, currentProgress?.answers[itemId])
    })
  })
  const visibleGroupCount = firstIncompleteGroup === -1 ? groups.length : firstIncompleteGroup + 1
  const visibleGroups = groups.slice(0, visibleGroupCount)

  useEffect(() => {
    if (resumedUnit.current === unit.unitId) return
    if (onReviewAnswer || !dataAnalysisGuidedProgress(unit, currentProgress)) return
    const answers = currentProgress?.answers
    if (!answers || Object.keys(answers).length === 0) {
      resumedUnit.current = unit.unitId
      return
    }
    const first = section.items.find(item => !isTextbookItemResolved(item, answers[item.id]))
    const frame = window.requestAnimationFrame(() => {
      resumedUnit.current = unit.unitId
      if (!first || !isDataAnalysisGuidedItem(unit, first.id)) return
      const target = document.querySelector<HTMLElement>(`[data-testid="textbook-item-${first.id}"]`)
      const control = target?.matches('button') ? target : target?.querySelector('button')
      control?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'center' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [unit, section, currentProgress, onReviewAnswer])


  // The published math-sets lesson alone uses explicitly authored presentation stages.
  // This changes no readingFlow text, answer key, source order, image or stored progress.
  const compactStages = useMemo(
    () => unit.subject === 'math-1a' && unit.unitId === 'math-sets' && unit.status === 'published' && section.id === 'lesson'
      ? partitionMathSetReadingFlow(section.readingFlow)
      : null,
    [unit.subject, unit.unitId, unit.status, section.id, section.readingFlow],
  )
  const [compactCursor, setCompactCursor] = useState(0)
  const [showPastHistory, setShowPastHistory] = useState(false)
  const [expandedPastStages, setExpandedPastStages] = useState<readonly string[]>([])
  const [expandAllPast, setExpandAllPast] = useState(false)
  const [expandedReference, setExpandedReference] = useState<string | null>(null)
  const compactKey = 'math-textbook-compact-v1:' + unit.unitId + ':r' + unit.revision
  const firstIncompleteCompactIndex = compactStages?.findIndex(stage => {
    const itemIds = readingGroupItemIds([...stage.blocks], section)
    return itemIds.some(id => {
      const item = section.items.find(candidate => candidate.id === id)
      return !item || !isTextbookItemResolved(item, currentProgress?.answers[id])
    })
  }) ?? -1
  const maxAvailableCompactIndex = compactStages
    ? firstIncompleteCompactIndex === -1 ? compactStages.length - 1 : firstIncompleteCompactIndex
    : 0
  const activeCompactIndex = Math.min(compactCursor, maxAvailableCompactIndex)
  const allMathSetItemsResolved = compactStages !== null && currentProgress !== undefined &&
    section.items.every(item => isTextbookItemResolved(item, currentProgress.answers[item.id]))

  useEffect(() => {
    if (!compactStages) return
    const stored = window.localStorage.getItem(compactKey)
    const candidate = stored !== null ? Number(stored) : Math.max(0, maxAvailableCompactIndex - 1)
    const safe = Number.isInteger(candidate) && candidate >= 0
      ? Math.min(candidate, maxAvailableCompactIndex)
      : 0
    // A reset may make the saved stage unreachable; discard that stale cursor.
    if (stored !== null && Number(stored) > maxAvailableCompactIndex) {
      window.localStorage.setItem(compactKey, String(safe))
    }
    setCompactCursor(safe)
  }, [compactKey, maxAvailableCompactIndex, compactStages])

  useEffect(() => {
    if (compactStages) {
      onSummaryReached?.(allMathSetItemsResolved && activeCompactIndex === compactStages.length - 1)
    }
  }, [compactStages, activeCompactIndex, allMathSetItemsResolved, onSummaryReached])

  const goToNextCompactStage = () => {
    if (!compactStages) return
    const next = Math.min(activeCompactIndex + 1, maxAvailableCompactIndex)
    setCompactCursor(next)
    setShowPastHistory(false)
    setExpandedReference(null)
    setExpandedPastStages([])
    setExpandAllPast(false)
    window.localStorage.setItem(compactKey, String(next))
    window.requestAnimationFrame(() => {
      const nextSection = document.querySelector<HTMLElement>('[data-testid="math-textbook-stage-' + compactStages[next].id + '"]')
      nextSection?.focus({ preventScroll: true })
      nextSection?.scrollIntoView({ block: 'start', behavior: 'auto' })
    })
  }

  const activeItem = activeItemId ? section.items.find((item) => item.id === activeItemId) : undefined
  const activeRecord = activeItem ? currentProgress?.answers[activeItem.id] : undefined
  const activeChoices = activeItem ? getTextbookChoices(unit, activeItem) : []
  // Wide mathematical alternatives must not be forced into two narrow cards.
  // This is a presentation-only decision; original answer/choice strings are preserved.
  const wideMathChoices = unit.subject === 'math-1a'
    && activeItem !== undefined && usesMathChoiceDisplay(activeItem)
    && activeChoices.some(choice => choice.length > 27 || choice.includes('\\quad'))
  const singleColumnChoices = unit.unitId === 'math-data-analysis-da06'
    && (activeItem?.id.startsWith('da06-r039-') || activeItem?.id === 'da06-10')
  let activeHint: string | undefined
  if (activeItem && activeRecord && !isTextbookItemResolved(activeItem, activeRecord) && activeRecord.attemptCount > 0) {
    const lastAnswer = normalizeTextbookAnswer(activeRecord.value)
    const wrongChoiceHint = activeRecord.attemptCount === 1 && activeItem.wrongChoiceHints
      ? Object.entries(activeItem.wrongChoiceHints).find(([choice]) => normalizeTextbookAnswer(choice) === lastAnswer)?.[1]
      : undefined
    activeHint = wrongChoiceHint ?? activeItem.hints[Math.min(activeRecord.attemptCount - 1, activeItem.hints.length - 1)]
  }
  const continuousLesson = unit.sections.length === 1 && section.id === 'lesson'

  const visibleBlocksInGroup = (group: TextbookReadingBlock[]) => {
    const firstBlockedIndex = group.findIndex((block) => {
      const itemIds = readingGroupItemIds([block], section)
      return itemIds.some((itemId) => {
        const item = section.items.find((candidate) => candidate.id === itemId)
        return !item || !isTextbookItemResolved(item, currentProgress?.answers[itemId])
      })
    })
    return firstBlockedIndex === -1 ? group : group.slice(0, firstBlockedIndex + 1)
  }

  const selectChoice = (choice: string, fromFocusedControl: boolean) => {
    if (!activeItem || isTextbookItemResolved(activeItem, activeRecord)) return
    if (unit.chapter?.chapterId === 'math-ch05-data-analysis' && fromFocusedControl
      && !isTextbookAnswerCorrect(activeItem, choice)) {
      retryFocus.current = { unitId: unit.unitId, sectionId: section.id, itemId: activeItem.id }
    }
    if (onReviewAnswer) onReviewAnswer(activeItem, choice)
    else answerTextbook(unit, activeItem.id, choice)
    setActiveItemId(null)
  }

  const blockContainsActiveItem = (block: TextbookReadingBlock) => {
    if (!activeItemId) return false
    if (block.type === 'paragraph' || block.type === 'formula') {
      return block.parts.some((part) => part.type === 'choice' && part.itemId === activeItemId)
    }
    if (block.type === 'figure') {
      return Boolean(
        section.figures
          .find((figure) => figure.id === block.figureId)
          ?.overlays.some((overlay) => overlay.itemId === activeItemId),
      )
    }
    return false
  }

  const renderInlineChoicePanel = (block: TextbookReadingBlock) => {
    if (!activeItem || !blockContainsActiveItem(block)) return null
    const prompt = interactionPrompt(activeItem, text, unit.subject)
    return (
      <div className="reading-inline-choice-panel" id={`inline-choice-panel-${activeItem.id}`} data-testid={`inline-choice-panel-${activeItem.id}`}>
        <div className="reading-inline-choice-panel__head">
          <span>{prompt}</span>
        </div>
        {activeHint && (
          <div className="reading-choice-hint" data-testid={`textbook-hint-${activeItem.id}`}>
            <strong>{text('ヒント', '提示')}</strong>
            <span>{activeHint}</span>
          </div>
        )}
        <div
          className={['reading-choice-options', wideMathChoices && 'reading-choice-options--math-wide',
            singleColumnChoices && 'reading-choice-options--single'].filter(Boolean).join(' ')}
          role="group"
          aria-label={prompt}
        >
          {activeChoices.map((choice, index) => {
            const displayParts = dataAnalysisChoiceDisplay(activeItem.id, choice)
            const isLastWrongChoice = unit.subject === 'math-1a'
              && Boolean(activeRecord)
              && !isTextbookItemResolved(activeItem, activeRecord)
              && normalizeTextbookAnswer(choice) === normalizeTextbookAnswer(activeRecord?.value ?? '')
            return (
            <button
              type="button"
              aria-label={textbookChoiceAccessibleName(activeItem.id, choice)}
              aria-invalid={isLastWrongChoice || undefined}
              key={choice}
              data-testid={`textbook-choice-${activeItem.id}-${index}`}
              className={`reading-choice-option${isLastWrongChoice ? ' reading-choice-option--wrong' : ''}`}
              onClick={event => selectChoice(choice, event.detail === 0 && document.activeElement === event.currentTarget)}
            >
              <span>{index + 1}</span>
              <strong>
                {displayParts ? renderDataAnalysisChoiceParts(displayParts) : usesMathChoiceDisplay(activeItem)
                  ? (
                    <span className="reading-choice-formula-lines">
                      {textbookDisplayLines(activeItem.id, choice).flatMap(value => value.split('\\quad')).map((line, lineIndex) => (
                        <span className="reading-choice-formula-line" key={lineIndex}>
                          <InlineMath math={normalizeChoiceDisplay(activeItem, line.trim())} />
                        </span>
                      ))}
                    </span>
                  )
                  : choice}
              </strong>
              {activeItem.unit && <small>{activeItem.unit}</small>}
            </button>
            )
          })}
        </div>
      </div>
    )
  }

  const renderBlock = (block: TextbookReadingBlock) => {
    if (block.type === 'heading') {
      const splitAt = block.id === 'da06-example-correlation-heading' ? '相関係数'
        : unit.unitId === 'math-data-analysis-da06' && block.id === 'unit-scale' ? '係数の範囲'
        : ''
      const phraseStart = splitAt ? block.text.indexOf(splitAt) : -1
      const headingText = phraseStart > 0 ? <>
        <span className="reading-heading-phrase">{block.text.slice(0, phraseStart)}</span><wbr />
        <span className="reading-heading-phrase">{block.text.slice(phraseStart)}</span>
      </> : block.text
      if (block.exampleLabel) {
        return (
          <h3 className="reading-subheading reading-subheading--example" key={block.id}>
            <span className="reading-example-label">{block.exampleLabel}</span>{' '}
            <span className="reading-example-title">{headingText}</span>
          </h3>
        )
      }
      const style = ['da03-example-outlier-fences-heading', 'da08-example-four-tosses-heading'].includes(block.id)
        ? { textWrap: 'balance' }
        : undefined
      return <h3 className="reading-subheading" key={block.id} style={style}>{headingText}</h3>
    }
    if (block.type === 'marker') {
      return (
        <div
          className={`reading-role-marker reading-role-marker--${block.kind}`}
          data-testid={`reading-role-${block.kind}-${block.id}`}
          key={block.id}
        >
          {block.text}
        </div>
      )
    }
    if (block.type === 'dialogue') {
      const speaker = block.speaker === 'hanako'
        ? text('花子', '花子')
        : block.speaker === 'taro'
          ? text('太郎', '太郎')
          : text('先生', '老师')
      return (
        <aside className="reading-dialogue" data-speaker={block.speaker} key={block.id}>
          <strong>{speaker}：</strong>
          <span>「{block.text}」</span>
        </aside>
      )
    }
    if (block.type === 'note') return <aside className="reading-note" key={block.id}>{block.text}</aside>

    if (block.type === 'figure') {
      const figure = section.figures.find((candidate) => candidate.id === block.figureId)
      if (!figure) return null
      return (
        <div className="reading-block-with-choice" key={block.id}>
          <TextbookFigure figure={figure} items={section.items} progress={currentProgress} onOpen={setActiveItemId} />
          {renderInlineChoicePanel(block)}
        </div>
      )
    }

    if (block.type === 'formula') {
      const settledDenominator = unit.unitId === 'math-data-analysis-da01'
        ? ({
          'da01-b-rate-decimal': 'da01-r004-b-total',
          'da01-b-rate-percent': 'da01-r004-b-total',
          'da01-07-rate': 'da01-r016-cumulative-total',
        } as Readonly<Record<string, string>>)[block.id]
        : undefined
      return (
        <div className="reading-block-with-choice" data-testid={settledDenominator ? 'resolved-' + settledDenominator : undefined} key={block.id}>
          <TextbookFormula block={block} section={section} progress={currentProgress} onOpen={setActiveItemId} activeItemId={activeItemId} />
          {renderInlineChoicePanel(block)}
        </div>
      )
    }

    const content = block.parts.map((part, index) => (
      <span key={`${block.id}-part-${index}`}>
        {renderPart(part, section, currentProgress, setActiveItemId, text)}
      </span>
    ))

    const classValueItem = block.id === 'ask-da02-06'
      ? section.items.find(item => item.id === 'da02-06')
      : undefined
    const classValueResolved = classValueItem
      && isTextbookItemResolved(classValueItem, currentProgress?.answers[classValueItem.id])

    return (
      <div className="reading-block-with-choice" key={block.id}>
        <p className="reading-paragraph">{classValueResolved ? (
          <>
            {content.slice(0, -2)}
            <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
              {content.slice(-2)}
            </span>
          </>
        ) : content}</p>
        {renderInlineChoicePanel(block)}
      </div>
    )
  }

  const renderBlockWithReviewMark = (block: TextbookReadingBlock) => {
    if ((block.type === 'paragraph' || block.type === 'figure') && block.hideAfterItemId) {
      const item = section.items.find(candidate => candidate.id === block.hideAfterItemId)
      if (item && isTextbookItemResolved(item, currentProgress?.answers[item.id])) {
        const legacyAnswer = currentProgress?.archivedRevisions?.['1']?.answers[item.id]
        const da03FenceItem = block.type === 'figure' && unit.unitId === 'math-data-analysis-da03'
          ? section.items.find(candidate => candidate.id === 'da03-r005-fence-distance')
          : undefined
        const useLegacyFenceFigures = da03FenceItem && isTextbookItemResolved(item, legacyAnswer)
          && currentProgress?.answers[item.id]?.firstAnsweredAt === legacyAnswer?.firstAnsweredAt
        const distanceResolved = da03FenceItem
          && isTextbookItemResolved(da03FenceItem, currentProgress?.answers[da03FenceItem.id])
        const showLegacyFigure = useLegacyFenceFigures
          && ((block.id === 'full-box' && !distanceResolved) || (block.id === 'outlier-fences' && distanceResolved))
        const da12DistanceItem = block.type === 'figure' && block.id === 'points-and-center'
          && unit.unitId === 'math-data-analysis-da12'
          ? section.items.find(candidate => candidate.id === 'da12-r012-distance-from-one')
          : undefined
        const showLegacyDa12Points = da12DistanceItem && isTextbookItemResolved(item, legacyAnswer)
          && currentProgress?.answers[item.id]?.value === legacyAnswer?.value
          && currentProgress?.answers[item.id]?.firstAnsweredAt === legacyAnswer?.firstAnsweredAt
          && !isTextbookItemResolved(da12DistanceItem, currentProgress?.answers[da12DistanceItem.id])
        if (!showLegacyFigure && !showLegacyDa12Points) return null
      }
    }
    const mark = reviewMarks?.[block.id]
    if (!mark) return renderBlock(block)
    return (
      <div className="review-marked-block" data-testid={`review-mark-${block.id}`} key={block.id}>
        <span className="review-marked-block__label" aria-label={`確認 ${mark}`}>
          確認{String.fromCharCode(0x2460 + mark - 1)}
        </span>
        {renderBlock(block)}
      </div>
    )
  }

  const renderVisibleBlocks = (stagedBlocks: TextbookReadingBlock[], insideExample = false): ReactNode[] => {
    const blocks = stagedBlocks.filter((block) => {
      if (block.type !== 'formula' || !block.hideAfterItemId) return true
      const item = section.items.find(candidate => candidate.id === block.hideAfterItemId)
      return !item || !isTextbookItemResolved(item, currentProgress?.answers[item.id])
    })
    const rendered: ReactNode[] = []
    let index = 0

    while (index < blocks.length) {
      const block = blocks[index]
      if (!insideExample && 'exampleFrameId' in block && block.exampleFrameId) {
        const frameId = block.exampleFrameId
        const frame: TextbookReadingBlock[] = []
        while (index < blocks.length) {
          const candidate = blocks[index]
          if (!('exampleFrameId' in candidate) || candidate.exampleFrameId !== frameId) break
          frame.push(candidate)
          index += 1
        }
        rendered.push(
          <div className="reading-da01-example-frame" data-testid={frameId} role="group"
            aria-label={block.type === 'heading' ? [block.exampleLabel, block.text].filter(Boolean).join(' ') : undefined} key={frameId}>
            {renderVisibleBlocks(frame, true)}
          </div>,
        )
        continue
      }
      const derivationId =
        block.type === 'paragraph' || block.type === 'formula' || block.type === 'note'
          ? block.derivationId
          : undefined

      if (derivationId) {
        const run: TextbookReadingBlock[] = []
        while (index < blocks.length) {
          const candidate = blocks[index]
          const candidateId =
            candidate.type === 'paragraph' || candidate.type === 'formula' || candidate.type === 'note'
              ? candidate.derivationId
              : undefined
          if (candidateId !== derivationId) break
          run.push(candidate)
          index += 1
        }

        rendered.push(
          <div className="reading-derivation-chain" data-derivation-id={derivationId} key={`derivation-${derivationId}`}>
            {run.map((entry) => (
              <div
                className={`reading-derivation-step reading-derivation-step--${entry.type}`}
                key={entry.id}
              >
                {renderBlockWithReviewMark(entry)}
              </div>
            ))}
          </div>,
        )
        continue
      }

      rendered.push(renderBlockWithReviewMark(block))
      index += 1
    }

    return rendered
  }

  return (
    <article className="textbook-reading-flow" data-testid="textbook-reading-flow" tabIndex={unit.unitId === 'math-numbers-expressions-n12' ? -1 : undefined}>
      {compactStages ? (
        <div className="math-textbook-compact-flow" data-testid="math-textbook-compact-flow">
          {activeCompactIndex > 0 && (
            <div className="math-textbook-history">
              <button
                type="button"
                className="math-textbook-history-toggle"
                data-testid="math-textbook-history-toggle"
                aria-expanded={showPastHistory}
                onClick={() => {
                  setShowPastHistory(value => !value)
                  setExpandAllPast(false)
                  setExpandedPastStages([])
                }}
              >
                <span>{text('これまでの学習', '之前的学习')}（{activeCompactIndex}{text('段階', '阶段')}）</span>
                <span aria-hidden="true">{showPastHistory ? '▲' : '▼'}</span>
              </button>
              {showPastHistory && (
                <button
                  type="button"
                  className="math-textbook-expand-all"
                  data-testid="math-textbook-expand-all"
                  aria-expanded={expandAllPast}
                  onClick={() => setExpandAllPast(value => !value)}
                >
                  {expandAllPast ? text('過去の学習を閉じる', '收起之前的学习') : text('過去の学習をすべて見る', '查看全部已学内容')}
                </button>
              )}
            </div>
          )}
          {compactStages.map((stage, index) => {
            if (index > activeCompactIndex || (index < activeCompactIndex && !showPastHistory)) return null
            const completedBefore = index < activeCompactIndex
            const expanded = expandAllPast || expandedPastStages.includes(stage.id)
            const stageItemIds = readingGroupItemIds([...stage.blocks], section)
            const currentQuestionId = stageItemIds.find(id => {
              const item = section.items.find(candidate => candidate.id === id)
              return !item || !isTextbookItemResolved(item, currentProgress?.answers[id])
            }) ?? null
            const neededContextIds = completedBefore ? [] : requiredMathSetContext(currentQuestionId)
            const stageAnswered = stageItemIds.every(id => {
              const item = section.items.find(candidate => candidate.id === id)
              return Boolean(item && isTextbookItemResolved(item, currentProgress?.answers[id]))
            })
            return (
              <section
                key={stage.id}
                className={'math-textbook-stage' + (completedBefore ? ' math-textbook-stage--past' : ' math-textbook-stage--current')}
                data-testid={'math-textbook-stage-' + stage.id}
                tabIndex={completedBefore ? undefined : -1}
              >
                {completedBefore ? (
                  <>
                    <div className="math-textbook-stage-summary">
                      <span className="math-textbook-stage-summary__name">
                        <Check size={16} aria-hidden="true" />
                        {stage.label[language]}
                      </span>
                      <button
                        type="button"
                        className="math-textbook-stage-toggle"
                        data-testid={'math-textbook-toggle-' + stage.id}
                        aria-expanded={expanded}
                        aria-controls={'math-textbook-stage-detail-' + stage.id}
                        onClick={() => setExpandedPastStages(current => current.includes(stage.id)
                          ? current.filter(id => id !== stage.id)
                          : [...current, stage.id])}
                      >
                        {expanded ? text('閉じる', '收起') : text('全文を見る', '查看全文')}
                      </button>
                    </div>
                    {expanded && (
                      <div className="math-textbook-stage-detail" id={'math-textbook-stage-detail-' + stage.id}>
                        {renderVisibleBlocks([...stage.blocks])}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <header className="math-textbook-stage-active-title">
                      <strong>{stage.label[language]}</strong>
                      <small>{index + 1} / {compactStages.length}</small>
                    </header>
                    {neededContextIds.length > 0 && (
                      <div className="math-textbook-stage-references" data-testid="math-textbook-stage-references" data-for-item={currentQuestionId ?? undefined}>
                        <strong className="math-textbook-stage-references__title">{text('この問題で使う条件', '本题需要的条件')}</strong>
                        {neededContextIds.map(blockId => {
                          const source = section.readingFlow.find(block => block.id === blockId)
                          if (!source) return null
                          const isFigure = source.type === 'figure'
                          const open = expandedReference === blockId
                          return (
                            <div className="math-textbook-stage-reference" key={blockId} data-testid={'math-textbook-context-' + blockId}>
                              {isFigure ? (
                                // This pre-existing, already-learned complement diagram is necessary
                                // for d08–d10. Keep other figures optional to avoid long pages.
                                blockId === 'figure-d-complement' ? (
                                  <div className="math-textbook-stage-reference-content math-textbook-stage-reference-content--figure" data-testid={'math-textbook-reference-' + blockId}>
                                    {renderBlock(source)}
                                  </div>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      data-testid={'math-textbook-reference-' + blockId}
                                      aria-expanded={open}
                                      onClick={() => setExpandedReference(open ? null : blockId)}
                                    >
                                      {open ? text('図を閉じる', '收起图形') : text('前に学んだ図を見る', '查看之前学过的图形')}
                                    </button>
                                    {open && <div className="math-textbook-stage-reference-content">{renderBlock(source)}</div>}
                                  </>
                                )
                              ) : (
                                <div className="math-textbook-stage-reference-content" data-testid={'math-textbook-reference-' + blockId}>
                                  {renderBlock(source)}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                    {renderVisibleBlocks(visibleBlocksInGroup([...stage.blocks]))}
                    {stageAnswered && index < compactStages.length - 1 && (
                      <div className="math-textbook-next-stage-panel">
                        <span>{text('ここまでの本文と図を確認したら、次へ進めます。', '读完本段正文和图后，可以继续下一段。')}</span>
                        <button
                          type="button"
                          className="math-textbook-next-stage"
                          data-testid="math-textbook-next-stage"
                          onClick={goToNextCompactStage}
                        >
                          {text('次へ', '下一步')}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </section>
            )
          })}
        </div>
      ) : visibleGroups.map((group, groupIndex) => {
        const groupItemIds = readingGroupItemIds(group, section)
        const completed = groupItemIds.length > 0 && groupItemIds.every((itemId) => {
          const item = section.items.find((candidate) => candidate.id === itemId)
          return Boolean(item && isTextbookItemResolved(item, currentProgress?.answers[itemId]))
        })
        return (
          <section className="reading-subsection" data-testid={`reading-subsection-${groupIndex}`} key={group[0]?.id ?? groupIndex}>
            {renderVisibleBlocks(visibleBlocksInGroup(group))}
            {!continuousLesson && completed && groupIndex < groups.length - 1 && (
              <div className="reading-subsection-complete">
                <Check size={16} aria-hidden="true" />
                <span>{text('この小節を完了しました。次の小節へ進めます。', '本小节已完成，可以继续下一小节。')}</span>
              </div>
            )}
          </section>
        )
      })}
    </article>
  )
}

export function TextbookUnitPage() {
  const { unitId = '' } = useParams()
  const [unit, setUnit] = useState<TextbookUnit | null | undefined>(undefined)
  const [selectedSectionIndex, setSelectedSectionIndex] = useState(0)
  const [visibleThroughIndex, setVisibleThroughIndex] = useState(0)
  const [mathSummaryReached, setMathSummaryReached] = useState(false)
  const [n12RestartEpoch, setN12RestartEpoch] = useState(0)
  const initializedUnitRef = useRef<string | null>(null)
  const savedProgress = useAppStore((state) => state.textbookProgress[unitId])
  const progress = useMemo(() => unit ? effectiveTextbookProgress(unit, savedProgress) : savedProgress, [unit, savedProgress])
  useEffect(() => setMathSummaryReached(false), [unitId])
  const resetTextbookUnit = useAppStore((state) => state.resetTextbookUnit)
  const { language, text } = useI18n()

  useEffect(() => {
    let active = true
    textbookRepository.getById(unitId).then((value) => {
      if (active) setUnit(value ?? null)
    })
    return () => { active = false }
  }, [unitId])

  const firstIncompleteIndex = useMemo(() => {
    if (!unit) return 0
    const index = unit.sections.findIndex((section) => textbookSectionProgress(unit, progress, section.id).completed < section.items.length)
    return index === -1 ? unit.sections.length - 1 : index
  }, [progress, unit])

  useEffect(() => {
    if (!unit || initializedUnitRef.current === unitId) return
    initializedUnitRef.current = unitId
    setSelectedSectionIndex(firstIncompleteIndex)
    setVisibleThroughIndex(firstIncompleteIndex)
  }, [firstIncompleteIndex, unit, unitId])

  if (unit === undefined) return <div className="state-panel"><span className="state-panel__mark">…</span><h2>{text('教材を読み込んでいます', '正在加载教材')}</h2></div>
  if (!unit) return <ErrorState title={text('教材が見つかりません', '找不到教材')} body={text('この教材は削除されたか、まだ公開されていません。', '该教材可能已被删除或尚未发布。')} action={<Link className="raised-link" to="/learning/setup">{text('学習設定へ戻る', '返回学习设置')}</Link>} />

  const summary = textbookUnitProgress(unit, progress)
  const guidedProgress = dataAnalysisGuidedProgress(unit, progress)
  const continuousLesson = unit.sections.length === 1 && unit.sections[0]?.id === 'lesson'
  const unitCode = unit.chapter?.unitCode
  const legacyPrefix = unitCode?.slice(-1)
  const displayTitle = legacyPrefix && unit.title.startsWith(`${legacyPrefix} `)
    ? unit.title.slice(legacyPrefix.length + 1)
    : unit.title
  const chapterChunk = unit.subject === 'physics' ? chapter1ChunkForUnitCode(unitCode) : undefined
  const mathNumbersChunk = unit.chapter?.chapterId === 'math-ch01-numbers-expressions'
    ? mathTextbookTopicForUnit(unit.unitId)
    : undefined
  const majorTitle = chapterChunk
    ? chapter1Localized(chapterChunk.title, language)
    : mathNumbersChunk?.label[language] ?? displayTitle
  const nextChapter1Unit = unit.subject === 'physics' ? chapter1NextUnit(unitCode) : undefined
  const nextMathUnitId = unit.subject === 'math-1a' ? mathTextbookNextUnitId(unit.unitId) : undefined
  const dataAnalysisBridge = dataAnalysisCompletionNotes.get(unit.unitId)?.[language]
  const setupReturnPath = unit.subject === 'math-1a' ? '/learning/setup?subject=math-1a' : '/learning/setup'
  const subjectEyebrow = unit.subject === 'math-1a' ? 'MATH I+A' : 'PHYSICS'
  const unitComplete = summary.completed === summary.total
  const canOpen = (index: number) => unitComplete || index <= firstIncompleteIndex

  const restartFromBeginning = () => {
    if (!window.confirm(text('この単元の進捗を最初からやり直しますか？', '确定要清空本单元进度并重新开始吗？'))) return
    resetTextbookUnit(unit.unitId, unit)
    initializedUnitRef.current = null
    setSelectedSectionIndex(0)
    setVisibleThroughIndex(0)
    if (unit.unitId === 'math-numbers-expressions-n12') {
      setN12RestartEpoch(epoch => epoch + 1)
      window.requestAnimationFrame(() => {
        const first = document.querySelector<HTMLElement>('[data-testid="textbook-reading-flow"]')
        first?.focus({ preventScroll: true })
        window.scrollTo({ top: 0, behavior: 'auto' })
      })
    }
  }

  const scrollToSection = (index: number) => {
    window.setTimeout(() => {
      document.getElementById(`textbook-section-${index}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 0)
  }

  const openSection = (index: number) => {
    if (!canOpen(index)) return
    setSelectedSectionIndex(index)
    setVisibleThroughIndex((current) => Math.max(current, index))
    scrollToSection(index)
  }

  const goNext = (fromIndex: number) => {
    const nextIndex = Math.min(unit.sections.length - 1, fromIndex + 1)
    setSelectedSectionIndex(nextIndex)
    setVisibleThroughIndex((current) => Math.max(current, nextIndex))
    scrollToSection(nextIndex)
  }

  return (
    <div className="page-stack textbook-page" data-textbook-subject={unit.subject} data-textbook-chapter={unit.chapter?.chapterId}>
      <header className="session-header">
        <div>
          <p className="eyebrow">
            {unit.chapter
              ? `TEXTBOOK / ${subjectEyebrow} / CHAPTER ${unit.chapter.chapterNumber}`
              : `TEXTBOOK / ${subjectEyebrow}`}
          </p>
          <h1>{majorTitle}</h1>
          {(chapterChunk || mathNumbersChunk) && (
            <p className="textbook-current-topic" data-testid="textbook-current-topic">
              <span>{text('現在', '当前')}</span>
              <strong>{displayTitle}</strong>
            </p>
          )}
          {unit.subtitle && <p>{unit.subtitle}</p>}
        </div>
        {!continuousLesson && <StatusBadge>{text(`第 ${unit.revision} 版`, `第 ${unit.revision} 版`)}</StatusBadge>}
      </header>

      <ProgressBar label={text('単元の進み具合', '单元进度')}
        value={guidedProgress?.original.completed ?? summary.completed} max={guidedProgress?.original.total ?? summary.total} />
      {guidedProgress && (
        <p className="n12-progress-upgrade-note" data-testid="da01-guided-progress">
          {text(`例題の途中段階 ${guidedProgress.guided.completed}/${guidedProgress.guided.total}`, `例题步骤 ${guidedProgress.guided.completed}/${guidedProgress.guided.total}`)}
        </p>
      )}
      {unit.unitId === 'math-numbers-expressions-n12' && (
        <button type="button" className="n12-restart-top" data-testid="n12-restart-top" onClick={restartFromBeginning}>
          <RotateCcw size={15} aria-hidden="true" /> {text('この単元を最初から', '本单元重新开始')}
        </button>
      )}

      {unit.unitId === 'math-numbers-expressions-n12' && unit.revision === 3 && progress?.migratedFromRevision !== undefined && (
        <p className="n12-progress-upgrade-note" data-testid="n12-progress-upgrade-note">
          {text(
            'N12は新しい版です。以前の回答は履歴として保存し、最初の問題からすべて解き直します。',
            'N12已更新。以前的答案已保存为历史记录，本次从第一道题重新开始。',
          )}
        </p>
      )}

      {['math-numbers-expressions-n01', 'math-numbers-expressions-n03'].includes(unit.unitId)
        && unit.revision === 2 && progress?.migratedFromRevision === 1 && (
        <p className="n12-progress-upgrade-note" data-testid="r3-progress-upgrade-note">
          {text(
            '以前に解いた原問題の解答履歴は保存されています。追加した式内の計算穴だけ、順番に完成させてください。',
            '之前完成的原题答案和记录已保留。请依次完成新增的公式内部计算填空。',
          )}
        </p>
      )}

      <section className="textbook-objectives">
        <strong>{text('この単元で確認すること', '本单元确认内容')}</strong>
        <ol>{unit.objectives.map((objective) => <li key={objective}>{objective}</li>)}</ol>
      </section>

      {!continuousLesson && <nav className="textbook-section-nav" aria-label={text('単元内の節', '单元内章节')}>
        {unit.sections.map((section, index) => {
          const sectionProgress = textbookSectionProgress(unit, progress, section.id)
          const complete = sectionProgress.completed === sectionProgress.total
          const allowed = canOpen(index)
          return (
            <button
              type="button"
              key={section.id}
              disabled={!allowed}
              aria-pressed={selectedSectionIndex === index}
              onClick={() => openSection(index)}
            >
              <span>{complete ? <Check size={16} aria-hidden="true" /> : allowed ? section.number : <LockKeyhole size={15} aria-hidden="true" />}</span>
              <strong>{section.title}</strong>
              <small>{sectionProgress.completed}/{sectionProgress.total}</small>
            </button>
          )
        })}
      </nav>}

      <div className="textbook-section-stack" data-testid="textbook-section-stack">
        {unit.sections.slice(0, visibleThroughIndex + 1).map((section, index) => {
          const sectionSummary = textbookSectionProgress(unit, progress, section.id)
          const sectionComplete = sectionSummary.completed === sectionSummary.total
          const isLastVisible = index === visibleThroughIndex

          return (
            <section
              className="textbook-section"
              data-testid={`textbook-section-${section.id}`}
              id={`textbook-section-${index}`}
              key={section.id}
            >
              {!continuousLesson && (
                <header className="textbook-section-heading">
                  <div><span>{section.number}</span><div><h2>{section.title}</h2>{section.description && <p>{section.description}</p>}</div></div>
                  <strong>{sectionSummary.completed}/{sectionSummary.total}</strong>
                </header>
              )}

              {section.readingFlow.length > 0
                ? <TextbookReadingFlow key={unit.unitId === 'math-numbers-expressions-n12' ? `n12-restart-${n12RestartEpoch}` : section.id} unit={unit} section={section} progress={progress} onSummaryReached={setMathSummaryReached} />
                : null}

              {!continuousLesson && sectionComplete && !unitComplete && isLastVisible && index < unit.sections.length - 1 && (
                <div className="textbook-next-panel">
                  <Check size={22} aria-hidden="true" />
                  <div><strong>{text('この節は完了しました', '本节已完成')}</strong><small>{text('前の本文と図を残したまま、次の節を下に開きます。', '保留前面的正文和图片，并在下方打开下一节。')}</small></div>
                  <RaisedButton data-testid="textbook-next-section" onClick={() => goNext(index)}>{text('次へ', '下一节')}</RaisedButton>
                </div>
              )}
            </section>
          )
        })}

        {unitComplete && (unit.unitId !== 'math-sets' || mathSummaryReached) && (
          <div className="textbook-complete-panel" data-testid="textbook-unit-complete">
            <Check size={28} aria-hidden="true" />
            <div>
              <strong>
                {unit.subject === 'math-1a'
                  ? text('ここまで完了', '已完成这一部分')
                  : nextChapter1Unit
                    ? text('ここまで完了', '已完成这一部分')
                    : text('第1章完了', '第1章完成')}
              </strong>
              <p>
                {unit.subject === 'math-1a'
                  ? unit.unitId === 'math-sets'
                    ? text('集合の表し方から、共通部分・和集合・部分集合・補集合・ド・モルガンの法則・数直線まで確認しました。', '已经学习了集合的表示、交集与并集、子集、补集、德摩根定律，以及数轴上的集合。')
                    : dataAnalysisBridge ?? text('この教材の内容を最後まで確認しました。学習設定へ戻ると、次に学ぶ内容を選べます。', '已经完成本教材。返回学习设置后可以选择下一项学习内容。')
                  : nextChapter1Unit
                    ? chapter1Localized(nextChapter1Unit.bridge, language)
                    : text('運動を表し、速度の変化を追い、その原因を力までつなげて考えました。', '已经把运动的表示、速度的变化以及产生变化的力联系起来了。')}
              </p>
            </div>
            {nextChapter1Unit
              ? <Link className="raised-link" data-testid="textbook-next-unit" to={`/learning/textbook/${nextChapter1Unit.unitId}`}>{text('次へ', '继续')}</Link>
              : nextMathUnitId
                ? <Link className="raised-link" data-testid="textbook-next-unit" to={`/learning/textbook/${nextMathUnitId}`}>{text('次へ', '继续')}</Link>
                : <Link className="raised-link" data-testid="textbook-return-to-setup" to={setupReturnPath}>{text('学習設定へ戻る', '返回学习设置')}</Link>}
          </div>
        )}
      </div>

      <button type="button" className="text-button textbook-reset" onClick={restartFromBeginning}>
        <RotateCcw size={15} aria-hidden="true" /> {text('この単元を最初から', '本单元重新开始')}
      </button>
    </div>
  )
}
