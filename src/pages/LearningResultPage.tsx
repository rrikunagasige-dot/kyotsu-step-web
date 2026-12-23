import { finishedAnswer, splitAnswer } from '../data/mathPractice/countingStepsV7'
import { completedPages } from '../data/mathPractice/countingStepsV6'
import { CountingWorkedAnswer, DivisorResult, DivisorSolution } from '../components/learning/MathPracticeReadingFlow'
import { MathPracticeInlineText } from '../components/learning/MathPracticeRichText'
import { isBuiltInCountingQuestionId, isJapaneseCountingV6 } from '../data/mathPractice/countingPracticePresentation'
import { countingQuestionAtRevision } from '../data/mathPractice/adapter'
import { CheckCircle2, XCircle } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ContentRenderer } from '../components/question/ContentRenderer'
import { countingReviewNumber } from '../data/mathPractice/countingReviewIdentity'
import { EmptyState, ErrorState, NumberedSection, RaisedButton, StatusBadge } from '../components/ui/Primitives'
import { activeBlankIds } from '../domain/learning'
import { getQuestionCatalog, useAppStore } from '../stores/useAppStore'
import { useI18n } from '../i18n/runtime'
import { taxonomyLabel } from '../i18n/labels'

function optionLabel(blocks: { type: string; text?: string }[], fallback: string) {
  return blocks.find((block) => block.type === 'text')?.text ?? fallback
}

export function LearningResultPage() {
  const { sessionId = '' } = useParams()
  const navigate = useNavigate()
  const session = useAppStore((state) => state.learningSessions[sessionId])
  const customQuestions = useAppStore((state) => state.customQuestions)
  const startLearning = useAppStore((state) => state.startLearning)
  const { language, text } = useI18n(isJapaneseCountingV6(session) ? 'ja' : undefined)
  const catalog = useMemo(() => getQuestionCatalog(customQuestions, language), [customQuestions, language])
  const entry = catalog.find((item) => item.questionId === session?.questionId)
  const question = entry && session
    ? countingQuestionAtRevision(entry, session.questionRevision, language)
    : entry
  if (!session || !session.completedAt || !question) return <ErrorState title={text('学習結果が見つかりません', '找不到学习结果')} body={text('完了した学習セッションから開いてください。', '请从已完成的学习记录中打开。')} action={<Link className="raised-link" to="/problems">{text('問題へ', '返回题目')}</Link>} />

  const counting = isBuiltInCountingQuestionId(question.questionId)
  const display = (value: string) => counting && value.includes('$') ? <MathPracticeInlineText value={value} /> : value
  // Keep the number and its unit together, without altering stored text.
  const explanationText = (value: string) => value.split(/(\$[^$\n]+\$|[0-9]+(?:通り|個|人|种|个))/g)
    .map((piece, index) => {
      if (index % 2 === 0) return piece
      if (piece.startsWith('$')) {
        const chain = piece.match(/^\$([^$=\n]+)(=[^$\n]+=[^$\n]+)\$$/)
        return <span key={index}>{display(chain ? '$' + chain[1] + '$' + '$' + chain[2] + '$' : piece)}</span>
      }
      return <span key={index} className="counting-result-value">{piece}</span>
    })
  const blankIds = activeBlankIds(question, session.variant)
  const workedPages = isJapaneseCountingV6(session)
    ? completedPages(question.questionId) : []
  const divisors = question.questionId === 'math-a-counting-028' && isJapaneseCountingV6(session) && language === 'ja'
  const problemNo = Number(question.questionId.slice(-3))
  const countingV7 = session.questionRevision === 7 && isJapaneseCountingV6(session) && language === 'ja'
  const wrapHistory = countingV7 && [66, 72, 73].includes(problemNo)
  const promptLabel = (value: string) => workedPages.length || (divisors && session.questionRevision === 7)
    ? value.replace(/\$[^$\n]+\$/g, formula => formula.replaceAll('□', '\\square '))
    : value
  const countingReview = countingReviewNumber(question.questionId) !== null
  const answers = blankIds.map((id) => session.answers[id]).filter(Boolean)
  const wrongAnswers = answers.filter((answer) => !answer.isFirstCorrect)
  const correctCount = answers.length - wrongAnswers.length
  const weakKnowledge = [...new Set(wrongAnswers.flatMap((answer) => question.learning.blanks[answer.blankId].knowledgeTags))]
  const weakSkills = [...new Set(wrongAnswers.map((answer) => question.learning.blanks[answer.blankId].skillTag))]
  const relatedId = question.relatedQuestions.reinforcement[0]
  const related = catalog.find((item) => item.questionId === relatedId)
  const startRelated = () => related && navigate(`/learning/session/${startLearning(related.questionId, 'selfCheck')}`)

  return (
    <div className={counting ? "page-stack counting-result" : "page-stack"}>
      <header className="page-hero"><p className="eyebrow">LEARNING COMPLETE</p><h1>{text('学習結果', '学习结果')}</h1><p>{question.title}</p></header>
      <div className="score-board"><span data-testid="correct-count"><strong>{correctCount}</strong><small>{text('初回正解', '首次答对')}</small></span><span><strong>{answers.length}</strong><small>{text('回答空欄', '已答填空')}</small></span><span><strong>{Math.round((correctCount / Math.max(1, answers.length)) * 100)}%</strong><small>{text('初回正解率', '首次正确率')}</small></span></div>
      <NumberedSection number="01" title={text('空欄ごとの記録', '每个填空的记录')}>
        <div className={wrapHistory ? "result-list counting-wrap-history" : "result-list"}>{answers.map((answer) => {
          const blank = question.learning.blanks[answer.blankId]
          const fallback = text('数式・図の選択肢', '公式或图像选项')
          // The first selection describes the last field, while the grade covers the whole group.
          const retriedEarlier = countingV7 && answer.resolved === true && !answer.isFirstCorrect
            && answer.firstSelectedOptionIds.length === 1 && blank.correctOptionIds.length === 1
            && answer.firstSelectedOptionIds[0] === blank.correctOptionIds[0]
            && !!splitAnswer(session, answer.blankId)
          const selected = blank.options.filter((option) => answer.firstSelectedOptionIds.includes(option.id)).map((option) => optionLabel(option.content, fallback)).join('、')
          const correct = blank.options.filter((option) => blank.correctOptionIds.includes(option.id)).map((option) => optionLabel(option.content, fallback)).join('、')
          return <article key={answer.blankId} className={`result-row ${answer.isFirstCorrect ? 'result-row--correct' : 'result-row--wrong'}`}>
            {answer.isFirstCorrect ? <CheckCircle2 aria-hidden="true" /> : <XCircle aria-hidden="true" />}
            <div>
              {retriedEarlier && <p><strong>途中の空欄で解き直しました。</strong></p>}
              <h3>{display(promptLabel(blank.prompt))}</h3>
              {retriedEarlier ? <p>最後の空欄は {display(selected)} で初回正解です。</p> : <>
                <p>{text('最初', '首次回答')}：{display(selected)}</p>
                {!answer.isFirstCorrect && <p><strong>{text('正解', '正确答案')}：{display(correct)}</strong></p>}
              </>}
              {countingReview && answer.explanationOpened && <p>{text('ヒントを利用', '使用了提示')}</p>}
            </div>
          </article>
        })}</div>
      </NumberedSection>
      <NumberedSection number="02" title={text('今回の弱点', '本次薄弱点')}>
        {wrongAnswers.length ? <><h3>{text('知識', '知识')}</h3><div className="tag-row">{weakKnowledge.map((tag) => <StatusBadge tone="error" key={tag}>{taxonomyLabel(tag, language)}</StatusBadge>)}</div><h3>{text('解き方', '解题方法')}</h3><div className="tag-row">{weakSkills.map((tag) => <StatusBadge tone="error" key={tag}>{taxonomyLabel(tag, language)}</StatusBadge>)}</div></> : <EmptyState title={text('初回誤答はありません', '没有首次答错的步骤')} body={text('次は空欄を減らすか、模擬テストで独力を確認しましょう。', '下一步可以减少引导，或通过模拟测试检验独立作答。')} />}
      </NumberedSection>
      <NumberedSection number="03" title={text('全体の解説', '完整解析')}>{
        workedPages.length > 0
          ? <div className="content-renderer counting-result-explanation">
            {workedPages.map(({worked,size},i) => <section key={i}>
              {workedPages.length > 1 && <h3>小問 {i + 1}</h3>}
              <CountingWorkedAnswer work={session.questionRevision === 7 ? finishedAnswer(worked, problemNo, i) : worked} size={size} />
            </section>)}
          </div>
          : divisors
          ? <div className="content-renderer counting-result-explanation">
            {[0, 1, 2].map(i => <section key={i}>
              <h3>小問 {i + 1}</h3>
              {session.questionRevision === 7 ? <DivisorResult index={i} /> : <DivisorSolution index={i} />}
            </section>)}
          </div>
          : counting && question.fullExplanation.some(block => block.type === 'text' && block.text.includes('$'))
          ? <div className="content-renderer counting-result-explanation">{question.fullExplanation.map(block =>
            block.type === 'text' && !block.speaker
              ? <p key={block.id}>{explanationText(block.text)}</p>
              : <ContentRenderer key={block.id} blocks={[block]} assets={question.assets} />
          )}</div>
          : <ContentRenderer blocks={question.fullExplanation} assets={question.assets} />
      }</NumberedSection>
      <div className="result-actions">
        {countingReview ? (
          <Link className="raised-link" data-testid="counting-review-revisit" to={`/learning/session/${sessionId}`}>
            {text('この学習回を読み返す', '回顾本次练习')}
          </Link>
        ) : related ? (
          <RaisedButton className="primary-button" onClick={startRelated}>{text('同類問題', '同类题')}「{related.title}」</RaisedButton>
        ) : (
          <EmptyState title={text('関連問題はありません', '暂无相关题目')} body={text('別の問題を選んで学習を続けられます。', '可以选择其他题目继续学习。')} />
        )}
        <Link className="raised-link" to="/problems">{text('問題ページへ戻る', '返回题目页')}</Link>
      </div>
    </div>
  )
}
