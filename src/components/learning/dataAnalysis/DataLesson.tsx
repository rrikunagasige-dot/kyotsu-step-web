import { memo, useEffect, useState, type MouseEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ListOrdered, RotateCcw, Undo2 } from 'lucide-react'
import { byCode, exercises, ready, forTopic, paperContent, setupPath, topics, type DataSession, type Exercise } from '../../../data/mathPractice/dataAnalysis/catalog'
import { questionPath } from '../../../data/mathPractice/dataAnalysis/navigation'
import { resumePaper } from './usePaperFocus'
import { useExercise } from './useExercise'
import { MaterialDialog, type Material } from './MaterialDialog'
import { ExerciseList } from './ExerciseList'
import { headings } from './blankText'
import { blankPath } from './blankBook'
import { CoinExtension } from './CoinExtension'
import { PairExtension } from './PairExtension'
import { VarianceExtension } from './VarianceExtension'
import './paper.css'
import './lesson.css'

// Replacing identical markup on a dialog toggle would discard native <details> state.
const PaperSection = memo(function PaperSection({ html, className }: { html: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />
})

export default function DataLesson({ run, ex }: { run: DataSession; ex: Exercise }) {
  const ui = useExercise(ex, run)
  const navigate = useNavigate()
  const { search } = useLocation()
  const bookOrder = new URLSearchParams(search).get('order') === 'book'
  const topic = topics.find(t => t.title === ex.ref['入口案'])!
  const sequence = (bookOrder ? exercises : forTopic(topic.id)).filter(ready)
  const pos = sequence.findIndex(item => item.id === ex.id)
  const [browse, setBrowse] = useState(false)
  const [materials, setMaterials] = useState<Material[]>([])
  const popup = materials.at(-1)
  const show = (item: Material) => setMaterials(all => [...all,item])
  const hide = () => setMaterials(all => all.slice(0,-1))
  const paper = ui.paper
  const done = !ui.node
  const earned = Object.values(run.answers).filter(a => a.isFirstCorrect).length
  const move = (n: number) => {
    const next = sequence[pos + n]
    if (next) navigate(questionPath(next, bookOrder), { replace: true })
  }
  const zoom = (key: string) => { if (paperContent.images[key]) show({ kind: 'figure', key }) }
  const inspect = () => show({ kind: 'source', ex, at: ui.index })
  const restart = () => {
    if (run.completedAt) ui.reset()
    else show({ kind: 'restart', reset: () => { hide(); ui.reset() } })
  }
  const click = (e: MouseEvent<HTMLElement>) => {
    const button = (e.target as Element).closest('button')
    if (!button) return
    const data = button.dataset
    if (data.fig) zoom(data.fig)
    if (data.prior) {
      const prior = byCode.get(data.prior)
      if (prior) show({ kind: 'prior', ex: prior })
    }
    if ('slot' in data || 'returnSlot' in data) ui.toggle()
    if (data.choice !== undefined) ui.choose(Number(data.choice))
    if ('judge' in data) ui.confirm()
  }
  useEffect(() => {
    const host = ui.page.current
    if (!host || (ui.index === 0 && !ui.open)) return
    // A fresh input takes precedence over an automatic jump on entry.
    const timer = window.setTimeout(() => resumePaper(host), 0)
    const cancel = () => window.clearTimeout(timer)
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const
    for (const event of events) window.addEventListener(event, cancel, { once: true, passive: true })
    return () => {
      cancel()
      for (const event of events) window.removeEventListener(event, cancel)
    }
    // Run only on session entry. Button focus is handled by usePaperFocus.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run.sessionId])

  return <div className="da-paper" lang="ja" ref={ui.page} data-code={ex.id} data-step={ui.index}
    onKeyDown={e => { if (e.key === 'Escape' && !popup && !browse && ui.open) ui.toggle() }}>
    <div className="da-heading">
      <Link to={setupPath}>第5章&emsp;データの分析</Link>
      <span>{bookOrder ? '原本順' : topic.title}&emsp;{pos+1} / {sequence.length}</span>
    </div>
    <nav className="da-jump" aria-label="小問の移動">
      <button onClick={() => move(-1)} disabled={pos === 0} aria-label="前の小問"><ChevronLeft size={21} /></button>
      <button className="da-pick" onClick={() => setBrowse(true)} aria-label="問題を選ぶ">
        <ListOrdered size={18} /><span>{ex.label}&emsp;{headings[ex.id]}</span>
      </button>
      <button onClick={() => move(1)} disabled={pos + 1 === sequence.length} aria-label="次の小問"><ChevronRight size={21} /></button>
    </nav>
    <div className="rail">
      <div className="modes">
        <button aria-pressed={!ui.model} onClick={() => ui.mode(false)}>練習</button>
        <button aria-pressed={ui.model} onClick={() => ui.mode(true)}>完成解答</button>
      </div>
      {!done && ui.width <= 900 && <button type="button" className="da-peek" data-peek
        aria-haspopup="dialog" onClick={inspect}>問題と資料</button>}
      <div className="position" aria-live="polite">
        <b>{ex.label}</b>
        <span className="da-count">{ui.model ? '解答' : done ? '完了' : (ui.index + 1) + ' / ' + ex.nodes.length}</span>
      </div>
      <div className="meter"><span className="da-bar" style={{ width: (ui.index / ex.nodes.length * 100) + '%' }} /></div>
    </div>
    <div className="da-pages">
      <article className="da-source" onClick={click} aria-label="問題と資料">
        <div className="meta">{ex.ref['原本区分']}&emsp;／&emsp;4STEP {ex.ref['冊子頁']}頁</div>
        <h1 tabIndex={-1}>{ex.label}&emsp;{headings[ex.id]}</h1>
        <Link className="da-write" to={blankPath(ex, bookOrder)} state={{ fromSession: run.sessionId }}>白紙から解く</Link>
        <div dangerouslySetInnerHTML={{ __html: paper.header }} />
      </article>
      <article className="da-work" onClick={click} aria-label="解答の手順" data-node={ui.node?.id}>
        <h2 tabIndex={-1}>{!done ? '考えながら解く' : ui.model ? '完成解答' : '解答'}</h2>
        {ui.replay && !ui.model && <div className="row da-replaying"><span>解き直し中・採点外</span><button onClick={ui.exitReplay}>元の位置へ</button></div>}
        <PaperSection key={`solution-${run.sessionId}-${ui.index}`} className="da-solution" html={paper.solution} />
        {!done && <PaperSection key={`step-${run.sessionId}-${ui.index}`} html={paper.step + paper.drawer} />}
        {!done && <button className="ref" data-ref onClick={inspect}>問題と資料を見直す</button>}
        {done && <div data-end className="da-end" tabIndex={-1}>
          {ui.model ? <>
            <span className="meta">答と略解&emsp;{ex.ref['答と略解の冊子頁']}頁</span>
            <button onClick={() => ui.mode(false)}>練習に戻る</button>
          </> : <>
            <div><b>この小問を解き終えました。</b><span>初回正解&emsp;{earned} / {ex.nodes.length}</span></div>
            <Link to={'/learning/result/' + run.sessionId + search}>採点結果を見る</Link>
          </>}
        </div>}
        {done && run.completedAt && ex.id==='352' && byCode.get(ex.id)===ex && <CoinExtension/>}
        {done && run.completedAt && ex.id==='349' && byCode.get(ex.id)===ex && <PairExtension/>}
        {done && run.completedAt && ex.id==='336.2' && <VarianceExtension/>}
      </article>
    </div>
    <div className="controls">
      <button disabled={ui.model || ui.index === 0} onClick={ui.back}><Undo2 size={17} />1つ戻る</button>
      <button disabled={ui.model || (!run.dataDraft && !Object.keys(run.answers).length && !ui.open)}
        onClick={restart}><RotateCcw size={16} />{ui.resumeLaterRun ? '続きを解く' : '初めから'}</button>
      {pos + 1 < sequence.length ? <button className="solid" onClick={() => move(1)}>次の小問へ</button> :
        <Link className="da-chapter" to={setupPath}>章の入口へ</Link>}
    </div>
    <div className="da-note">
      <button onClick={() => setBrowse(true)}>問題一覧</button>
      <span>このブラウザーに進み具合を保存</span>
    </div>
    {popup && <MaterialDialog key={materials.length} material={popup} width={ui.width} onClose={hide} onZoom={zoom} />}
    {browse && <ExerciseList current={ex.id} bookOrder={bookOrder} onClose={() => setBrowse(false)} />}
  </div>
}
