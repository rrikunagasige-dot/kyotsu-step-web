import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ChevronRight, ListOrdered } from 'lucide-react'
import { byCode, exercises, ready, forTopic, latestRuns, setupPath, topics } from '../../../data/mathPractice/dataAnalysis/catalog'
import { questionPath } from '../../../data/mathPractice/dataAnalysis/navigation'
import { useAppStore } from '../../../stores/useAppStore'
import { useI18n } from '../../../i18n/runtime'
import { ExerciseList } from './ExerciseList'
import { blankPath } from './blankBook'
import './entry.css'

const ScorePairs = lazy(() => import('./ScorePairs'))
const Replot = lazy(() => import('./Replot'))
const BlankPage = lazy(() => import('./BlankPage'))

export function ChapterEntry({ focus }: { focus: boolean }) {
  const { search } = useLocation()
  const [blank, setBlank] = useState(() => new URLSearchParams(search).get('paper') === '1')
  const ref = useRef<HTMLElement>(null)
  const navigate = useNavigate()
  const [browse, setBrowse] = useState(false)
  const saved = useAppStore(s => s.learningSessions)
  const runs = useMemo(() => latestRuns(saved), [saved])
  useEffect(() => {
    if (!focus) return
    const token = requestAnimationFrame(() => ref.current?.scrollIntoView?.({ block: 'center' }))
    return () => cancelAnimationFrame(token)
  }, [focus])

  const count = exercises.filter(e => runs.get(e.id)?.completedAt).length
  return (
    <article ref={ref} className="textbook-chapter-card da-entry" data-testid="math-domain-data-analysis">
      <header>
        <span>数学Ⅰ</span>
        <div>
          <strong>第5章&emsp;データの分析</strong>
          <small>4STEP&emsp;普通練習&emsp;{new Set(exercises.map(e => e.ref['原本番号'])).size}問・{exercises.length}小問</small>
        </div>
      </header>
      <div className="da-start" role="group" aria-label="解き方">
        <button type="button" aria-pressed={!blank} onClick={() => setBlank(false)}>選択練習</button>
        <button type="button" aria-pressed={blank} onClick={() => setBlank(true)}>白紙から解く</button>
      </div>
      <div className="da-topics">
        {topics.map((topic, i) => {
          const all = forTopic(topic.id)
          const rows = all.filter(ready)
          if (!rows.length) return null
          const done = rows.filter(e => runs.get(e.id)?.completedAt).length
          const unfinished = rows.filter(e => runs.has(e.id) && !runs.get(e.id)?.completedAt)
            .sort((a,b) => runs.get(b.id)!.startedAt - runs.get(a.id)!.startedAt)[0]
          const start = unfinished ?? rows.find(e => !runs.get(e.id)?.completedAt) ?? rows[0]
          return (
            <button key={topic.id} type="button" data-testid={'math-topic-data-' + topic.id}
              className="da-topic" onClick={() => navigate(blank ? blankPath(rows[0], false) : questionPath(start))}>
              <span className="da-topic-index">0{i + 1}</span>
              <span className="da-topic-name">
                <strong>{topic.title}</strong>
                <small>{blank ? rows[0].label + ' から' : topic.flow}</small>
                <span>{!blank && unfinished ? unfinished.label + ' の続き　' : ''}{!blank && done ? done + ' / ' : ''}{rows.length}小問{all.length > rows.length ? '　原図待ち ' + (all.length - rows.length) + '問' : ''}{!blank && done === rows.length ? '　完了' : ''}</span>
              </span>
              <ChevronRight aria-hidden size={20} />
            </button>
          )
        })}
      </div>
      <footer>
        <button className="da-browse" type="button" onClick={() => setBrowse(true)}>
          <ListOrdered size={19} aria-hidden />問題を選ぶ
        </button>
        <small>{blank ? 'タブ内の記述・採点なし' : count ? count + ' 小問を完了' : (exercises.some(e => /^[AB]/.test(e.id)) ? '章末演習も収録' : '本編')}</small>
      </footer>
      {browse && <ExerciseList blank={blank} onClose={() => setBrowse(false)} bookOrder />}
    </article>
  )
}

// Returning from a blank page must not create a graded session implicitly.
export function ExerciseLink() {
  const { code = '' } = useParams()
  const ex = byCode.get(code)
  const query = new URLSearchParams(useLocation().search)
  const blank = query.get('paper') === '1'
  const pairs = ex?.id === '342' && query.get('pairs') === '1'
  const replot = !!ex && ['A35.1','A35.2','A35.3'].includes(ex.id) && query.get('replot') === '1'
  const { language } = useI18n()
  const navigate = useNavigate()
  useEffect(() => {
    if (!blank && !pairs && !replot && ex && ready(ex) && language === 'ja') navigate(questionPath(ex, true), { replace: true })
  }, [blank, pairs, replot, ex, navigate, language])
  if (pairs && language==='ja') {
    return <Suspense fallback={<p>別問を開いています…</p>}><ScorePairs blank={blank}/></Suspense>
  }
  if (ex && replot && language === 'ja') {
    return <Suspense fallback={<p>再作図を開いています…</p>}>
      {blank ? <BlankPage key={'replot:'+ex.id} ex={ex} bookOrder={false} replot /> : <Replot key={ex.id} ex={ex}/>}
    </Suspense>
  }
  if (blank && ex && ready(ex) && language === 'ja') {
    return <Suspense fallback={<p>問題を開いています…</p>}>
      <BlankPage key={ex.id} ex={ex} bookOrder={query.get('order') === 'book'} />
    </Suspense>
  }
  return <p>{language !== 'ja' ? '本章仅提供日语版。请选择日本語。' : ex ? ready(ex) ? '問題を開いています…' : '原図の確認待ちです。' : '小問が見つかりません。'}&emsp;<Link to={setupPath}>第5章へ</Link></p>
}
