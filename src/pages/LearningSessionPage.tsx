import { useEffect, useMemo, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { ContentRenderer } from '../components/question/ContentRenderer'
import { LearningFlowRenderer } from '../components/learning/LearningFlowRenderer'
import { MathPracticeReadingFlow } from '../components/learning/MathPracticeReadingFlow'
import { MathPracticeContentRenderer } from '../components/learning/MathPracticeRichText'
import { countingPracticeProgress, countingPracticeProblemNumber, isJapaneseCountingV6 } from '../data/mathPractice/countingPracticePresentation'
import { countingQuestionAtRevision } from '../data/mathPractice/adapter'
import { countingReviewNumber } from '../data/mathPractice/countingReviewIdentity'
import { isQuadraticPracticeQuestion } from '../data/mathPractice/presentation'
import { BottomSheet, ConfirmDialog, ErrorState, ProgressBar, RaisedButton, StatusBadge } from '../components/ui/Primitives'
import { activeBlankIds, isLearningAnswerResolved } from '../domain/learning'
import { getQuestionCatalog, useAppStore } from '../stores/useAppStore'
import { useI18n } from '../i18n/runtime'
import { taxonomyLabel } from '../i18n/labels'
import {
  mathPracticeQuestionsForTopic,
  mathPracticeTopicForQuestion,
} from '../data/mathPracticeTaxonomy'

type CommonTestScreen = 'original' | 'guide' | 'final'

const flowTypeLabel = {
  'math-narrative': ['会話・資料型', '对话・资料型'],
  'phenomenon-analysis': ['現象分析型', '现象分析型'],
  'calculation-derivation': ['計算導出型', '计算推导型'],
  'relation-analysis': ['関係式分析型', '关系式分析型'],
} as const

export function LearningSessionPage() {
  const { sessionId = '' } = useParams()
  const navigate = useNavigate()
  const session = useAppStore((state) => state.learningSessions[sessionId])
  const customQuestions = useAppStore((state) => state.customQuestions)
  const startLearning = useAppStore((state) => state.startLearning)
  const saveCountingCheckpoint = useAppStore(state => state.saveCountingCheckpoint)
  const recordCountingSign = useAppStore(state => state.recordCountingSign)
  const answerLearning = useAppStore((state) => state.answerLearning)
  const advanceCountingSubproblem = useAppStore((state) => state.advanceCountingSubproblem)
  const activateLearning = useAppStore((state) => state.activateLearning)
  const openExplanation = useAppStore((state) => state.openLearningExplanation)
  const closeExplanation = useAppStore((state) => state.closeLearningExplanation)
  const revisitLearning = useAppStore((state) => state.revisitLearning)
  const { language, text } = useI18n(isJapaneseCountingV6(session) ? 'ja' : undefined)
  const catalog = useMemo(() => getQuestionCatalog(customQuestions, language), [customQuestions, language])
  const question = useMemo(() => {
    const current = catalog.find((item) => item.questionId === session?.questionId)
    return current && session ? countingQuestionAtRevision(current, session.questionRevision, language) : current
  }, [catalog, language, session])
  const mathPracticeTopic = question ? mathPracticeTopicForQuestion(question) : null
  const mathTopicQuestions = useMemo(
    () => mathPracticeTopic ? mathPracticeQuestionsForTopic(catalog, mathPracticeTopic) : [],
    [catalog, mathPracticeTopic],
  )
  const mathTopicIndex = question
    ? mathTopicQuestions.findIndex((candidate) => candidate.questionId === question.questionId)
    : -1
  const nextMathTopicQuestion = mathTopicIndex >= 0 ? mathTopicQuestions[mathTopicIndex + 1] : undefined
  const [reading, setReading] = useState<{ id: string; index: number } | null>(null)
  const [resetTarget, setResetTarget] = useState<string | null>(null)
  const [restartCount, setRestartCount] = useState(0)
  const [numbersOpen, setNumbersOpen] = useState(false)
  const [choiceOpen, setChoiceOpen] = useState(false)
  const [explanationBlankId, setExplanationBlankId] = useState<string | null>(null)
  const [explanationStartedAt, setExplanationStartedAt] = useState(0)
  const [multiSelection, setMultiSelection] = useState<string[]>([])
  const [screen, setScreen] = useState<CommonTestScreen>('original')

  const isCommonTest = question?.learning.presentation === 'common-test'
  const usesTextbookLikeMathDesign = Boolean(mathPracticeTopic && question?.learning.presentation === 'standard')
  const finalBlankId = question?.learning.finalBlankId
  const enabledBlankIds = question && session ? activeBlankIds(question, session.variant) : []
  const guideBlankIds = finalBlankId ? enabledBlankIds.filter((id) => id !== finalBlankId) : enabledBlankIds
  const guideCompletedCount = guideBlankIds.filter((id) => isLearningAnswerResolved(session?.answers[id])).length
  const guideComplete = guideBlankIds.length > 0 && guideCompletedCount === guideBlankIds.length

  useEffect(() => {
    if (session?.completedAt && !usesTextbookLikeMathDesign) {
      navigate(`/learning/result/${sessionId}`, { replace: true })
    }
  }, [navigate, session?.completedAt, sessionId, usesTextbookLikeMathDesign])

  useEffect(() => {
    if (!isCommonTest || !session) return
    const answeredGuide = guideBlankIds.some((id) => Boolean(session.answers[id]))
    setScreen(guideComplete ? 'final' : answeredGuide ? 'guide' : 'original')
  // Resume the correct screen only when opening a different saved session.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, isCommonTest])

  if (!session || !question) return <ErrorState title={text('学習セッションが見つかりません', '找不到学习记录')} body={text('保存されたセッションがないか、問題の版が利用できません。', '记录不存在，或该题目的版本已无法使用。')} action={<RaisedButton onClick={() => navigate('/learning/setup')}>{text('設定へ戻る', '返回设置')}</RaisedButton>} />

  const activeBlank = session.activeBlankId ? question.learning.blanks[session.activeBlankId] : undefined
  const completedCount = enabledBlankIds.filter((id) => isLearningAnswerResolved(session.answers[id])).length
  const completedBeforeRevision = session.completedAt && completedCount < enabledBlankIds.length
    && isQuadraticPracticeQuestion(question.questionId)
  const savedCompletion = completedBeforeRevision
    ? Object.values(session.answers).filter(isLearningAnswerResolved).length
    : null
  const finalBlank = finalBlankId ? question.learning.blanks[finalBlankId] : undefined
  const finalAnswer = finalBlankId ? session.answers[finalBlankId] : undefined
  const finalWrongSelection = finalAnswer && !isLearningAnswerResolved(finalAnswer)
    ? (finalAnswer.lastSelectedOptionIds ?? finalAnswer.firstSelectedOptionIds)
    : []

  const activate = (blankId: string) => {
    activateLearning(sessionId, blankId)
    setMultiSelection([])
    setChoiceOpen(true)
  }

  const submitOption = (optionId: string) => {
    if (!activeBlank || !session.activeBlankId) return
    if (activeBlank.answerType === 'multi-choice') {
      setMultiSelection((selected) => selected.includes(optionId) ? selected.filter((id) => id !== optionId) : [...selected, optionId])
      return
    }

    const submittedBlankId = session.activeBlankId
    answerLearning(sessionId, submittedBlankId, [optionId])
    const updated = useAppStore.getState().learningSessions[sessionId]
    const submitted = updated.answers[submittedBlankId]

    if (!isLearningAnswerResolved(submitted)) {
      setChoiceOpen(false)
      return
    }
    if (updated.completedAt) {
      setChoiceOpen(false)
      navigate(`/learning/result/${sessionId}`)
      return
    }
    if (isCommonTest && updated.activeBlankId === finalBlankId) {
      setChoiceOpen(false)
      setMultiSelection([])
      return
    }

    setMultiSelection([])
    setChoiceOpen(true)
  }

  const submitMultiple = () => {
    if (!session.activeBlankId || !multiSelection.length) return
    const submittedBlankId = session.activeBlankId
    answerLearning(sessionId, submittedBlankId, multiSelection)
    const updated = useAppStore.getState().learningSessions[sessionId]
    const submitted = updated.answers[submittedBlankId]

    if (!isLearningAnswerResolved(submitted)) {
      setChoiceOpen(false)
      setMultiSelection([])
      return
    }
    if (updated.completedAt) navigate(`/learning/result/${sessionId}`)
    else if (isCommonTest && updated.activeBlankId === finalBlankId) setChoiceOpen(false)
    setMultiSelection([])
  }

  const showExplanation = (blankId: string) => {
    setChoiceOpen(false)
    openExplanation(sessionId, blankId)
    setExplanationBlankId(blankId)
    setExplanationStartedAt(Date.now())
  }

  const hideExplanation = () => {
    if (explanationBlankId) closeExplanation(sessionId, explanationBlankId, Date.now() - explanationStartedAt)
    setExplanationBlankId(null)
  }

  const explanationBlank = explanationBlankId ? question.learning.blanks[explanationBlankId] : undefined
  const explanationAnswer = explanationBlankId ? session.answers[explanationBlankId] : undefined
  const selectedWrongOption = explanationBlank?.options.find((option) => {
    const selected = explanationAnswer?.lastSelectedOptionIds ?? explanationAnswer?.firstSelectedOptionIds ?? []
    return selected.includes(option.id)
  })

  const typeLabel = question.learning.flowType ? flowTypeLabel[question.learning.flowType] : undefined
  const persistentVisualBlocks = question.stem.filter((block) => block.type === 'image')
  const displayed = session.completedAt && reading?.id === sessionId
    ? { ...session, countingSubproblemIndex: reading.index } : session
  const counting = countingPracticeProgress(displayed)
  // Preserve the alternate layout only when reopening a revision 6 session.
  const countingPaper = !!counting && session.questionRevision === 6 && isJapaneseCountingV6(session)
  const countingReview = countingReviewNumber(question.questionId) !== null
  const stem = counting && !countingReview ? [question.stem[0], question.stem[counting.index + 1]] : question.stem

  const resetCounting = () => {
    if (!counting || resetTarget !== sessionId) return
    setResetTarget(null)
    const nextId = useAppStore.getState().restartCounting(sessionId)
    if (!nextId) return
    setReading(null)
    setNumbersOpen(false)
    setRestartCount(count => count + 1)
    if (nextId !== sessionId) navigate(`/learning/session/${nextId}`, { replace: true })
    window.requestAnimationFrame(() => {
      document.querySelector<HTMLElement>('.counting-page h1')?.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: 'instant' })
    })
  }

  const resetButton = (<button type="button" className={countingPaper ? "practice-restart" : "counting-reset"} data-testid="counting-reset"
            aria-haspopup="dialog" onClick={() => setResetTarget(sessionId)}>
            <RotateCcw size={16} aria-hidden="true" />
            {text('この問題をリセット', '重置本题')}
          </button>)
  const openMathTopicQuestion = (questionId: string) => {
    if (questionId === question.questionId) return
    setNumbersOpen(false)
    const nextSessionId = startLearning(questionId, session.variant)
    navigate(`/learning/session/${nextSessionId}`)
  }

  return (
    <div className={counting ? "page-stack learning-page counting-page" : "page-stack learning-page"} data-practice-paper={countingPaper || undefined}>
      <header className="session-header">
        <div>
          {!counting && <p className="eyebrow">LEARNING / {session.variant}</p>}
          <h1 tabIndex={counting ? -1 : undefined}>{question.title}</h1>
        </div>
        <div className="tag-row">
          {typeLabel && <StatusBadge tone="muted">{text(typeLabel[0], typeLabel[1])}</StatusBadge>}
          {!countingReview && <StatusBadge>{text(`第 ${session.questionRevision} 版`, `第 ${session.questionRevision} 版`)}</StatusBadge>}
        </div>
      </header>

      {isCommonTest && finalBlank ? (
        <>
          <div className="common-test-stepper" aria-label={text('学習ステップ', '学习步骤')}>
            {([
              ['original', '1', text('元の問題', '原题')],
              ['guide', '2', text('推論ガイド', '推理引导')],
              ['final', '3', text('元の選択肢', '原选项')],
            ] as const).map(([key, number, label]) => (
              <div key={key} className={`common-test-step${screen === key ? ' common-test-step--active' : ''}`}>
                <span>{number}</span><small>{label}</small>
              </div>
            ))}
          </div>

          {screen === 'original' && (
            <section className="common-test-screen" data-testid="common-test-original">
              <div className="screen-kicker">{text('STEP 1｜元の問題', 'STEP 1｜原题')}</div>
              {counting && session.completedAt && counting.index > 0 &&
              <button type="button" className="math-practice-dependency-link" onClick={() => setReading({ id: sessionId, index: counting.index - 1 })}>
                {text('前の小問を読み返す', '回看上一小题')}
              </button>}
            <article className="question-paper">
              {usesTextbookLikeMathDesign
                ? <MathPracticeContentRenderer blocks={question.stem} assets={question.assets} />
                : <ContentRenderer blocks={question.stem} assets={question.assets} />}
            </article>
              <div className="original-choice-preview">
                <h2>{finalBlank.prompt}</h2>
                {finalBlank.options.map((option, index) => (
                  <div key={option.id} className="original-choice"><span>{index + 1}</span><ContentRenderer blocks={option.content} assets={question.assets} /></div>
                ))}
              </div>
              <RaisedButton className="primary-button" data-testid="open-guide" onClick={() => setScreen('guide')}>{text('推論ガイドへ', '进入推理引导')}</RaisedButton>
            </section>
          )}

          {screen === 'guide' && (
            <section className="common-test-screen" data-testid="common-test-guide">
              <div className="screen-kicker">{text('STEP 2｜推論ガイド', 'STEP 2｜推理引导')}</div>
              <ProgressBar label={text('ガイドの進み具合', '引导进度')} value={guideCompletedCount} max={guideBlankIds.length} />

              {persistentVisualBlocks.length > 0 && (
                <aside className="guide-reference-panel" data-testid="guide-reference-panel" aria-label={text('問題図', '题目图像')}>
                  <div className="guide-reference-panel__label">{text('問題図｜解答中も表示', '题目图像｜答题期间持续显示')}</div>
                  <ContentRenderer blocks={persistentVisualBlocks} assets={question.assets} />
                </aside>
              )}

              <LearningFlowRenderer question={question} session={session} onActivate={activate} onExplain={showExplanation} onRevisit={revisitLearning.bind(null, sessionId)} />
              <RaisedButton className="primary-button" data-testid="open-final-choice" disabled={!guideComplete} onClick={() => setScreen('final')}>{text('元の選択肢へ戻る', '回到原选项')}</RaisedButton>
            </section>
          )}

          {screen === 'final' && (
            <section className="common-test-screen" data-testid="common-test-final">
              <div className="screen-kicker">{text('STEP 3｜元の選択肢で解答', 'STEP 3｜用原选项作答')}</div>
              <article className="question-paper question-paper--compact"><ContentRenderer blocks={question.stem} assets={question.assets} /></article>
              <div className="final-choice-list" role="group" aria-label={finalBlank.prompt}>
                <h2>{finalBlank.prompt}</h2>
                {finalBlank.options.map((option, index) => {
                  const wrongSelected = finalWrongSelection.includes(option.id)
                  return (
                    <button
                      type="button"
                      key={option.id}
                      data-testid={`final-option-${option.id}`}
                      className={`final-choice${wrongSelected ? ' final-choice--wrong' : ''}`}
                      onClick={() => submitOption(option.id)}
                    >
                      <span>{index + 1}</span><ContentRenderer blocks={option.content} assets={question.assets} />
                    </button>
                  )
                })}
                {finalAnswer && !isLearningAnswerResolved(finalAnswer) && (
                  <div className="final-retry">
                    <p>{text('不正解です。ガイドを見直すか、もう一度選んでください。', '答错了。可以回看引导，也可以重新选择。')}</p>
                    <div className="button-row">
                      <RaisedButton onClick={() => setScreen('guide')}>{text('ガイドを見直す', '回看引导')}</RaisedButton>
                      <RaisedButton onClick={() => showExplanation(finalBlank.id)}>{text('ヒントを見る', '查看提示')}</RaisedButton>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}
        </>
      ) : (
        <>
          <div className={counting ? 'counting-progress' : undefined} style={counting ? undefined : { display: 'contents' }}>
          <ProgressBar
            label={completedBeforeRevision ? text('改訂前の完了記録', '修订前的完成记录') : text('空欄の進み具合', '填空进度')}
            value={savedCompletion ?? completedCount}
            max={savedCompletion ?? (counting && session.completedAt && session.questionRevision === 1 ? Object.keys(session.answers).length : enabledBlankIds.length)}
          />
          {counting && !session.completedAt && <button type="button" className={countingPaper ? 'practice-skip' : 'math-practice-dependency-link'} onClick={() => {
            const target = document.querySelector<HTMLElement>('.counting-page .reading-inline-blank, .counting-page .reading-choice-option, .counting-page [data-testid="counting-next-subproblem"]')
            target?.focus({ preventScroll: true })
            target?.scrollIntoView({ block: 'center' })
          }}>{text('解答欄へ ↓', '到答题处 ↓')}</button>}
          {counting && !countingPaper && resetButton}
          </div>
          {counting && <ConfirmDialog
            open={resetTarget === sessionId}
            title={countingReview
              ? text(`章内確認${counting.problemNo}を最初から解き直しますか？`, `要从头重做章节检查第${counting.problemNo}题吗？`)
              : text(`${counting.problemNo}番を最初から解き直しますか？`, `要从头重做第${counting.problemNo}题吗？`)}
            body={text('この問題の全小問を未回答に戻します。完了記録と他の問題の進み具合は残ります。', '本题所有小题都会回到未作答状态。完成记录和其他题目的进度会保留。')}
            confirmLabel={text('リセットする', '确认重置')}
            onCancel={() => setResetTarget(null)}
            onConfirm={resetCounting}
          />}
          <section data-testid="standard-problem">
            {mathPracticeTopic && mathTopicQuestions.length > 0 && (
              <nav className="math-topic-question-nav" aria-label={text('テーマ内の問題', '主题内题目')} data-testid="math-topic-question-nav">
                {counting && !countingPaper ? <div className="counting-nav">
                  <button type="button" disabled={!mathTopicIndex} onClick={() => openMathTopicQuestion(mathTopicQuestions[mathTopicIndex - 1].questionId)}>{text('前へ','上一题')}</button>
                  <button type="button" aria-expanded={numbersOpen} onClick={() => setNumbersOpen(!numbersOpen)}>
                    {counting.problemNo} {text('番','题')}{'\u3000'}{numbersOpen ? text('閉じる','收起') : text('一覧','目录')} {numbersOpen ? '▴' : '▾'}
                  </button>
                  <button type="button" disabled={!nextMathTopicQuestion} onClick={() => nextMathTopicQuestion && openMathTopicQuestion(nextMathTopicQuestion.questionId)}>{text('次へ','下一题')}</button>
                </div> : <div className="math-topic-question-nav__status">
                  <span>{countingReview ? text('進み具合', '当前进度') : text('問題', '题目')}</span>
                  <strong>{mathTopicIndex + 1} / {mathTopicQuestions.length}</strong>
                </div>}
                {(!counting || countingPaper || numbersOpen) && <div className="math-topic-question-nav__cards">
                  {mathTopicQuestions.map((candidate, index) => {
                    const current = candidate.questionId === question.questionId
                    const advanced = candidate.questionId === 'math-a-counting-063'
                      || candidate.questionId === 'math-a-counting-077'
                    return (
                      <button
                        type="button"
                        key={candidate.questionId}
                        data-testid={`math-topic-question-${index + 1}`}
                        aria-current={current ? 'page' : undefined}
                        className={`math-topic-question-card${current ? ' math-topic-question-card--current' : ''}`}
                        onClick={() => openMathTopicQuestion(candidate.questionId)}
                      >
                        <span>
                          {countingReviewNumber(candidate.questionId) ?? countingPracticeProblemNumber(candidate.questionId) ?? index + 1}
                          {advanced && (
                            <small className="math-topic-question-card__level">{text('発展', '拓展')}</small>
                          )}
                        </span>
                      </button>
                    )
                  })}
                </div>}
              </nav>
            )}
            {(!counting || countingPaper) && <h2 className="solution-heading">{text('問題', '题目')}</h2>}
            {counting && session.completedAt && counting.index > 0 &&
              <button type="button" className="math-practice-dependency-link" onClick={() => setReading({ id: sessionId, index: counting.index - 1 })}>
                {text('前の小問を読み返す', '回看上一小题')}
              </button>}
            <article className="question-paper">
              {usesTextbookLikeMathDesign
                ? <MathPracticeContentRenderer blocks={stem} assets={question.assets} />
                : <ContentRenderer blocks={question.stem} assets={question.assets} />}
            </article>
          </section>
          <section data-testid="standard-guide">
            {(!counting || countingPaper) && <h2 className="solution-heading">{text('考えながら解く', '边思考边解答')}</h2>}
            {usesTextbookLikeMathDesign
              ? (
                <>
                  <MathPracticeReadingFlow
                    key={counting ? `${session.sessionId}:${restartCount}` : session.sessionId}
                    question={question}
                    session={displayed}
                    onCountingCheckpoint={saveCountingCheckpoint}
                    onCountingSign={(choice, step) => recordCountingSign(sessionId, choice, step)}
                    onSelect={(blankId, optionId) => answerLearning(sessionId, blankId, [optionId])}
                    onAdvanceSubproblem={() => session.completedAt && counting
                      ? setReading({ id: sessionId, index: counting.index + 1 })
                      : advanceCountingSubproblem(sessionId)}
                    onOpenHint={(blankId) => openExplanation(sessionId, blankId)}
                  />
                  {session.completedAt && (
                    <div className="math-practice-complete-panel" data-testid="math-practice-complete">
                      <div>
                        <strong>{text('この問題は完了です', '本题已完成')}</strong>
                        <small>
                          {nextMathTopicQuestion
                            ? text('そのまま次の問題へ進めます。', '可以直接进入下一题。')
                            : text('このテーマの現在の問題はここまでです。', '当前主题的题目已完成。')}
                        </small>
                      </div>
                      {nextMathTopicQuestion
                        ? (
                          <RaisedButton
                            className="primary-button"
                            data-testid="math-practice-next-question"
                            onClick={() => openMathTopicQuestion(nextMathTopicQuestion.questionId)}
                          >
                            {text('次の問題を解く', '做下一题')}
                          </RaisedButton>
                        )
                        : (
                          <RaisedButton
                            data-testid="math-practice-back-to-themes"
                            onClick={() => navigate(`/learning/setup?mode=practice&subject=math-1a${counting ? '&exercise=basic' : ''}`)}
                          >
                            {text('テーマ選択へ戻る', '返回主题选择')}
                          </RaisedButton>
                        )}
                    </div>
                  )}
                </>
              )
              : (
                <LearningFlowRenderer question={question} session={session} onActivate={activate} onExplain={showExplanation} onRevisit={revisitLearning.bind(null, sessionId)} />
              )}
          </section>
          {countingPaper && resetButton}
        </>
      )}

      <BottomSheet open={!usesTextbookLikeMathDesign && (!isCommonTest || screen === 'guide') && choiceOpen && Boolean(activeBlank)} title={activeBlank?.prompt ?? text('回答を選ぶ', '选择答案')} onClose={() => setChoiceOpen(false)}>
        <div className="option-list">
          {activeBlank?.options.map((option) => <button type="button" key={option.id} data-testid={`option-${option.id}`} aria-pressed={multiSelection.includes(option.id)} className="option-button" onClick={() => submitOption(option.id)}><ContentRenderer blocks={option.content} assets={question.assets} /></button>)}
          {activeBlank?.answerType === 'multi-choice' && <RaisedButton className="primary-button" disabled={!multiSelection.length} onClick={submitMultiple}>{text('選択を確定', '确认选择')}</RaisedButton>}
        </div>
      </BottomSheet>

      <BottomSheet open={Boolean(explanationBlank)} title={text('この手順の解き方', '这一步的解题方法')} onClose={hideExplanation}>
        {explanationBlank && <div className="explanation-stack">
          <section><h3>{text('なぜこの答えになるか', '为什么是这个答案')}</h3><ContentRenderer blocks={explanationBlank.explanation} assets={question.assets} /></section>
          <section><h3>{text('選んだ答えを見直す', '检查刚才的选择')}</h3>{selectedWrongOption?.wrongReason.length ? <ContentRenderer blocks={selectedWrongOption.wrongReason} assets={question.assets} /> : <p>{text('この選択肢には個別の誤答理由がありません。', '这个选项没有单独的错误原因说明。')}</p>}</section>
          <section><h3>{text('この手順の知識', '这一步涉及的知识')}</h3><div className="tag-row">{explanationBlank.knowledgeTags.map((tag) => <StatusBadge key={tag}>{taxonomyLabel(tag, language)}</StatusBadge>)}<StatusBadge tone="muted">{taxonomyLabel(explanationBlank.skillTag, language)}</StatusBadge></div></section>
          <section><h3>{text('次の練習', '下一步练习')}</h3><p>{explanationBlank.shortPracticeQuestionId ? text('同じ考え方を使う問題を、完了後に提案します。', '完成后会推荐一道使用相同思路的题目。') : text('関連する練習は準備中です。', '相关练习正在准备中。')}</p></section>
        </div>}
      </BottomSheet>
    </div>
  )
}
