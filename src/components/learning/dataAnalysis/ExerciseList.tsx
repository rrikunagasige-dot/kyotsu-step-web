import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import { exercises, ready, forTopic, latestRuns, topics, type Exercise, type TopicId } from '../../../data/mathPractice/dataAnalysis/catalog'
import { questionPath } from '../../../data/mathPractice/dataAnalysis/navigation'
import { useAppStore } from '../../../stores/useAppStore'

import './replot.css'
import './scorePairs.css'
import { headings } from './blankText'
import { blankPath } from './blankBook'

type Props = { blank?: boolean; current?: string; bookOrder: boolean; onClose: () => void }
export function ExerciseList({ blank = false, current, bookOrder, onClose }: Props) {
  const saved = useAppStore(s => s.learningSessions)
  const runs = useMemo(() => latestRuns(saved), [saved])
  const navigate = useNavigate()
  const modal = useRef<HTMLDialogElement>(null)
  const [order, setOrder] = useState<'book' | TopicId>(() => bookOrder ? 'book' :
    topics.find(t => forTopic(t.id).some(q => q.id === current))?.id ?? 'book')
  const [query, setQuery] = useState('')
  const rows = order === 'book' ? exercises : forTopic(order)
  const groups = new Map<string, Exercise[]>()
  const clean = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[\s＊★*]/g, '')
  const search = clean(query)
  rows.forEach(q => {
    if (search && ![q.id,q.label,headings[q.id],q.ref['原本区分']].some(txt => clean(txt).includes(search))) return
    const group = q.ref['原本番号']
    groups.set(group, [...(groups.get(group) ?? []), q])
  })
  useEffect(() => {
    const dialog = modal.current!
    dialog.showModal?.()
    dialog.querySelector('[aria-current]')?.scrollIntoView?.({ block: 'center' })
    return () => dialog.close?.()
  }, [])
  return (
    <dialog ref={modal} aria-label="第5章の問題一覧" className="da-index" onCancel={onClose}>
      <header>
        <div><strong>問題を選ぶ</strong><button type="button" aria-label="一覧を閉じる" onClick={onClose}><X size={21} /></button></div>
        <div>
          <select aria-label="並び順とテーマ" value={order} onChange={e => { setOrder(e.target.value as typeof order); setQuery(''); modal.current!.scrollTop = 0 }}>
            <option value="book">原本順・全小問</option>
            {topics.filter(t => forTopic(t.id).length).map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
          <input type="search" value={query} onChange={e => { setQuery(e.target.value); modal.current!.scrollTop = 0 }}
            aria-label="問題番号や内容で探す" placeholder="番号・内容で探す" />
        </div>
        <small>4STEP 第5章&emsp;{Array.from(groups.values()).flat().length}小問&emsp;{blank ? '白紙から解く' : <><span>✓ 完了</span>&emsp;● 途中</>}</small>
      </header>
      {!groups.size && <p>該当する小問はありません。番号や内容を変えてください。</p>}
      {Array.from(groups.entries()).map(([key, items]) => (
        <section key={key}>
          <h3>{items[0].ref['原本区分']}&emsp;{key}<small>{items[0].ref['冊子頁']}頁</small></h3>
          {items.map(q => {
            const rec = blank ? undefined : runs.get(q.id)
            return <button className="da-index-item" disabled={!ready(q)} key={q.id} type="button" data-question={q.id}
              aria-current={q.id === current ? 'step' : undefined}
              onClick={() => { onClose(); navigate(blank ? blankPath(q, order === 'book') : questionPath(q, order === 'book'), { replace: Boolean(current) }) }}>
              <b>{q.label}</b><span>{headings[q.id]}{!ready(q) && '　原図待ち'}</span>
              {rec?.completedAt ? <Check size={17} aria-label="完了" /> : rec ? <i aria-label="途中">●</i> : null}
            </button>
          })}
          {key==='342' && <button type="button" data-score-entry className="sp-entry" onClick={()=>{
            onClose()
            navigate('/learning/data-analysis/342?pairs=1'+(blank?'&paper=1':''),{ replace:Boolean(current) })
          }}>342の転記表で散布図をかく<br/>別問・原図と照合済み・採点外</button>}
          {key==='A35' && <button type="button" className="da-replot-entry" onClick={()=>{
            onClose()
            navigate('/learning/data-analysis/'+items[0].id+'?replot=1'+(blank?'&paper=1':''),{ replace:Boolean(current) })
          }}>A35&emsp;転記した10組で{blank?'白紙から解く':'選択練習'}<br/>再作図・原図と照合済み・採点外</button>}
        </section>
      ))}
    </dialog>
  )
}
