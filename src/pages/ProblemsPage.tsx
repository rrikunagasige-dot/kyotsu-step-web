import { ArrowRight, BookOpenCheck, Clock3, TimerReset } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState, NumberedSection, ProgressBar, StatusBadge } from '../components/ui/Primitives'
import { getQuestionCatalog, useAppStore } from '../stores/useAppStore'
import { isBuiltInCountingQuestionId, isJapaneseCountingV6 } from '../data/mathPractice/countingPracticePresentation'
import { useI18n } from '../i18n/runtime'

export function ProblemsPage() {
  const learningSessions = useAppStore((state) => state.learningSessions)
  const attempts = useAppStore((state) => state.learningAttempts)
  const customQuestions = useAppStore((state) => state.customQuestions)
  const { language, text } = useI18n()
  const catalog = useMemo(() => getQuestionCatalog(customQuestions, language), [customQuestions, language])
  const drafts = useMemo(() => Object.values(learningSessions)
    .filter((session) => !session.completedAt).sort((a, b) => b.startedAt - a.startedAt), [learningSessions])
  const [resumable, ...otherDrafts] = drafts
  // Opening a new edition must not hide the only route to an older unfinished session.
  const countingDrafts = otherDrafts.filter((session) => isBuiltInCountingQuestionId(session.questionId))
  const sessionTitle = (entry: typeof resumable) => isJapaneseCountingV6(entry) ? entry.questionTitle
    : catalog.find((question) => question.questionId === entry.questionId)?.title ?? entry.questionTitle

  return (
    <div className="page-stack">
      <header className="page-hero"><p className="eyebrow">TODAY / 共通 STEP</p><h1>{text('問題', '题目')}</h1><p>{text('解答の途中で考え、模擬テストで自力を確かめる。', '在连续解题中理清思路，再用模拟测试检验独立作答能力。')}</p></header>
      {resumable && <Link className="resume-strip" to={`/learning/session/${resumable.sessionId}`}><TimerReset aria-hidden="true" /><span><small>{text('途中から再開', '继续上次学习')}</small><strong>{sessionTitle(resumable)}{countingDrafts.length > 0 && isBuiltInCountingQuestionId(resumable.questionId) && `（第${resumable.questionRevision}版）`}</strong></span><ArrowRight aria-hidden="true" /></Link>}
      {countingDrafts.length > 0 && (
        <details>
          <summary>{text('場合の数のほかの途中答案', '计数问题的其他未完成记录')}（{countingDrafts.length}）</summary>
          {countingDrafts.map((entry) => (
            <Link key={entry.sessionId} className="resume-strip" to={`/learning/session/${entry.sessionId}`}>
              <TimerReset aria-hidden="true" />
              <span><small>{text('途中から再開', '继续上次学习')}（第{entry.questionRevision}版）</small><strong>{sessionTitle(entry)}</strong></span>
              <ArrowRight aria-hidden="true" />
            </Link>
          ))}
        </details>
      )}
      <NumberedSection number="01" title={text('学習モード', '学习模式')} description={text('学習方法・科目・分野を順番に選びます。', '依次选择学习方式、科目和领域。')}>
        <Link className="mode-card" to="/learning/setup"><BookOpenCheck aria-hidden="true" /><span><strong>{text('学習を始める', '开始学习')}</strong><small>{text('教科書モード / 問題演習', '教科书模式 / 做题')}</small></span><ArrowRight aria-hidden="true" /></Link>
      </NumberedSection>
      <NumberedSection number="02" title={text('模擬テスト', '模拟测试')} description={text('回答中は正解も解析も表示しません。', '作答过程中不显示答案或解析。')}>
        <Link className="mode-card" to="/simulation/setup"><Clock3 aria-hidden="true" /><span><strong>{text('テストを設定', '设置测试')}</strong><small>{text('範囲・難易度・時間', '范围・难度・时间')}</small></span><ArrowRight aria-hidden="true" /></Link>
      </NumberedSection>
      <NumberedSection number="03" title={text('この端末の記録', '本设备的记录')}>
        {attempts.length ? <><ProgressBar label={text('完了した学習', '已完成的学习')} value={attempts.length} max={Math.max(5, attempts.length)} /><StatusBadge tone="success">{attempts.length} {text('セッション保存済み', '次学习已保存')}</StatusBadge></> : <EmptyState title={text('記録はまだありません', '还没有学习记录')} body={text('最初の学習を終えると、ここに進み具合が表示されます。', '完成第一次学习后，这里会显示你的进度。')} />}
      </NumberedSection>
    </div>
  )
}
