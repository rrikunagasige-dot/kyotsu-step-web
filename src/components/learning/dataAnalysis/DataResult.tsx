import { memo, useLayoutEffect, useRef, useState } from 'react'
import { RetryPlot } from './Sketch'
import { MaterialDialog } from './MaterialDialog'
import { usePageWidth } from './usePaperFocus'
import { CheckCircle2, RotateCcw } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { blankKey, optionKey, setupPath, type DataSession, type Decision, type Exercise, type Option } from '../../../data/mathPractice/dataAnalysis/catalog'
import { formatMath, setFeedback, renderPaper } from './paper'
import './paper.css'
import './lesson.css'
import './result.css'

// Only render approved strings. The stored choices are used as indices, never as markup.
function Notation({ text }: { text: string }) {
  return <span dangerouslySetInnerHTML={{ __html: formatMath(text) }} />
}

function choiceText(n: Decision, options: Option[]) {
  if (!options.length) return '選択なし'
  return options.map(o => {
    if (n.type === 'bar') return '高さ ' + o.value + ' 日'
    return o.statement ? o.value + '　' + o.statement : o.value
  }).join('、')
}

function Row({ run, n, index }: { run: DataSession; n: Decision; index: number }) {
  const answer = run.answers[blankKey(n)]
  if (!answer) return null
  const first = n.options.filter((_,j) => answer.firstSelectedOptionIds.includes(optionKey(j)))
  const expected = n.options.filter(o => n.kind === 'multi' ? o.checked : o.value === n.correct)
  const tip = n.kind === 'multi' ? setFeedback(n, { marks: first.map(o => o.value) }) : first[0]?.ifWrong
  const ok = answer.isFirstCorrect
  const attempts = answer.attemptCount
  return <li className={ok ? 'da-right' : 'da-retried'}>
    <header>
      {ok ? <CheckCircle2 size={19} aria-label="初回正解"/> : <RotateCcw size={19} aria-label="解き直し"/>}
      <h3>{index + 1}．{n.question || n.skill}</h3>
    </header>
    {!ok && attempts !== undefined && Number.isSafeInteger(attempts) && attempts >= 2 && answer.resolved === true &&
      <p className="da-tries">正解までの回答&emsp;{attempts}回（初回を含む）</p>}
    <dl>
      <dt>最初</dt><dd><Notation text={choiceText(n, first)} /></dd>
      {!ok && <><dt>正解</dt><dd><Notation text={choiceText(n, expected)} /></dd></>}
    </dl>
    {!ok && tip && <div className="da-think"><b>もう一度考える手がかり</b><Notation text={tip} /></div>}
  </li>
}

type ResultProps = { run: DataSession; ex: Exercise }

// Only the original authored HTML is used here. Keep open calculations when
// showing a hint or opening the source dialog.
const RecallPaper = memo(function RecallPaper({ solution, step }: { solution: string; step: string }) {
  const quotedHalf = formatMath('1/2') + '」'
  const hide = (html: string) => html
    .replaceAll(quotedHalf, '<span class="keep">' + quotedHalf + '</span>')
    .replace(/<button data-slot[^>]*>選択<\/button>/g,
    '<span class="da-gap" role="img" aria-label="ここを考える">□</span>')
  return <div className="da-recall-sheet">
    <div className="da-solution" dangerouslySetInnerHTML={{ __html: hide(solution) }} />
    <div dangerouslySetInnerHTML={{ __html: hide(step) }} />
  </div>
})

function Recall({ run, ex, index, position, total, move }: ResultProps & {
  index: number; position: number; total: number; move: (to: number | null) => void
}) {
  const width = usePageWidth()
  const [shown, setShown] = useState(false)
  const [source, setSource] = useState(false)
  const [zoom, setZoom] = useState('')
  const paper = renderPaper(ex.id, index, width, false, null, [], false, run.questionRevision)
  const area = useRef<HTMLDivElement>(null)
  const n = ex.nodes[index]
  const chart = ex.id === '316.2' && n.type === 'bar' ? ex.id :
    (ex.id === '343.1' || ex.id === '343.2') && n.kind.startsWith('point') ? ex.id : null
  useLayoutEffect(() => {
    const heading = area.current?.querySelector<HTMLElement>(shown ? '.da-compare' : 'h1')
    heading?.focus({ preventScroll: true })
    // Measure from this sheet's heading, independent of scroll from the preceding row.
    const gap = area.current?.querySelector('.da-gap')
    const offset = gap && heading ? gap.getBoundingClientRect().bottom - heading.getBoundingClientRect().top : 0
    if (!shown && gap && offset > window.innerHeight - 216) {
      gap.scrollIntoView?.({ block: 'center', behavior: 'instant' })
    } else {
      heading?.scrollIntoView?.({ block: 'start', behavior: 'instant' })
    }
  }, [shown])
  return <div lang="ja" className="da-paper da-result da-rethink" ref={area} data-node={n.id}>
    <div className="da-rethink-bar">
      <button onClick={() => move(null)}>採点結果へ</button>
      <button data-source aria-haspopup="dialog" onClick={() => setSource(true)}>問題と資料</button>
    </div>
    <h1 tabIndex={-1}>{ex.label}&emsp;判断 {index+1}</h1>
    <p className="da-rethink-progress">見直し {position+1} / {total}&emsp;採点外</p>
    {chart ? <RetryPlot code={chart} index={index-2}/> : <>
    <p>□に何が入りますか。そう考えた理由も、声に出すか紙に書いてみましょう。</p>
    <RecallPaper solution={paper.solution} step={paper.step} />
    </>}
    {shown ? <>
      <h2 className="da-compare" tabIndex={-1}>自分の理由と比べよう</h2>
      <ol><Row n={n} index={index} run={run} /></ol>
    </> : <button className="solid" data-compare onClick={() => setShown(true)}>初答と正解を確かめる</button>}
    <div className="da-rethink-nav">
      {position > 0 && <button data-prev onClick={() => move(position-1)}>前へ</button>}
      {position+1 < total ? <button data-next onClick={() => move(position+1)}>次の見直しへ</button>
        : <button data-finish onClick={() => move(null)}>見直しを終える</button>}
    </div>
    {source && <MaterialDialog key={zoom || 'source'} width={width}
      material={zoom ? { kind: 'figure', key: zoom } : { kind: 'source', ex, at: index }}
      onClose={() => zoom ? setZoom('') : setSource(false)} onZoom={setZoom} />}
  </div>
}

export default function DataResult({ run, ex }: ResultProps) {
  return <Result key={run.sessionId} run={run} ex={ex} />
}

function Result({ run, ex }: ResultProps) {
  const [position, move] = useState<number | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const returning = useRef(false)
  const retries = ex.nodes.flatMap((n,i) => run.answers[blankKey(n)]?.isFirstCorrect === false ? [i] : [])
  useLayoutEffect(() => {
    if (position === null && returning.current) {
      button.current?.focus()
      returning.current = false
    }
  }, [position])
  const { search } = useLocation()
  if (position !== null && retries[position] !== undefined) {
    return <Recall key={retries[position]} ex={ex} run={run} index={retries[position]}
      position={position} total={retries.length} move={move} />
  }
  const first = ex.nodes.filter(n => run.answers[blankKey(n)]?.isFirstCorrect).length
  const total = ex.nodes.length
  const solution = '/learning/session/' + run.sessionId + search
  return <div lang="ja" className="da-paper da-result">
    <header>
      <Link to={setupPath}>第5章&emsp;データの分析</Link>
      <small>4STEP&emsp;{ex.ref['冊子頁']}頁&emsp;{ex.ref['原本区分']}</small>
    </header>
    <h1>採点結果</h1>
    <p className="da-result-title">{ex.label}&emsp;{ex.title}</p>
    <div className="da-marks">
      <div data-testid="correct-count"><small>初回正解</small><b>{first} / {total}</b></div>
      <div><small>初回正解率</small><b>{Math.round(100 * first / total)}%</b></div>
      <div><small>解き直し</small><b>{total - first}か所</b></div>
    </div>
    {retries.length > 0 && <button ref={button} className="solid" data-rethink
      onClick={() => { returning.current = true; move(0) }}>解き直した穴を見直す</button>}
    <div className="da-result-summary">
      <h2>結論</h2>
      <p><Notation text={ex.answer} /></p>
      <Link to={solution}>完成した解答に戻る</Link>
    </div>
    <h2>判断ごとの記録</h2>
    {first < total && <p>解き直したところは、最初の選択と正解を見比べましょう。</p>}
    <ol>{ex.nodes.map((n,i) => <Row n={n} run={run} index={i} key={n.id} />)}</ol>
    <footer>
      <Link to={solution}>途中の式・図表も見る</Link>
      <Link to={setupPath}>第5章の入口へ</Link>
    </footer>
  </div>
}
