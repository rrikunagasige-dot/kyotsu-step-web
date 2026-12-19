import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ListOrdered } from 'lucide-react'
import { byCode, exercises, forTopic, questionKey, ready, setupPath, topics, type Exercise } from '../../../data/mathPractice/dataAnalysis/catalog'
import { questionPath } from '../../../data/mathPractice/dataAnalysis/navigation'
import { useAppStore } from '../../../stores/useAppStore'
import { ExerciseList } from './ExerciseList'
import { formatMath, renderPaper } from './paper'
import { usePageWidth } from './usePaperFocus'
import { blankKey, blankPath, answered, fresh, levels, readBook, writeBook, type Attempt } from './blankBook'
import { connections, completeExample, headings, previousPrompts, promptFor } from './blankText'
import { MaterialDialog } from './MaterialDialog'
import { ReplotSource } from './Replot'
import { CoinExtension } from './CoinExtension'
import { PairExtension } from './PairExtension'
import { VarianceExtension } from './VarianceExtension'
import './paper.css'
import './lesson.css'
import './blank.css'
import { SketchBoard } from './Sketch'
import { startSketch } from './sketchModel'

const writtenTasks: Record<string,string> = {
  '331':'30点の生徒の有無、50点以上の人数、60点未満の人数について確実に言えることを、順位から説明しよう。',
  '332':'範囲が最大の教科、四分位範囲が最小の教科を求めよう。各教科で50点未満の人数の上限か下限を100人を目安に説明しよう。60点以上は国語と数学で各200人、英語で300人に必ず達するか。30点の生徒がいるかも考えよう。',
  '333':'候補を見ずに、A市の第1四分位数と中央値、M市の第1・第3四分位数が入る階級を求め、箱の位置を説明しよう。',
  '342':'同じ人の得点の組を保って、横を漢字、縦を英単語とした散布図を紙にかこう。10組の座標をすべて書いてもよい。',
  '344':'得点と走る速さの関係を、縦軸の単位に注意して説明しよう。片方を練習したときの効果まで分かるだろうか。',
  '345':'各図の直線的な関係の向きと強さを、点の散らばりから説明しよう。',
  '348':'二つの気温の範囲と全体の傾向を比べよう。最高15℃以下の日が8日以上あるか、最低10℃超の日の最高気温と18℃の関係、右端の点の最高気温も説明しよう。',
  'A35.3':'訂正前と訂正後の相関係数の符号と大小関係を、1点の動きに注目して説明しよう。',
  'B39':'範囲、四分位範囲、第3四分位数を比べ、相関と両科目の最低点の関係を説明しよう。数学50点未満と理科60点未満、理科60点未満と数学70点未満の各組で前の条件から後の条件が必ず成り立つか、両方90点以上が少なくとも何人かも調べよう。',
}

const explanations:Record<string,string[]> = {
  'A35.1':['平均と中央値にはそれぞれどの得点を使ったか。どうしてその得点を選んだか。',
    '読みの平均には横軸の10人全員の得点を使い、合計300点を10人で割る。中央値は中央の2人の平均なので、小さい順で5番の28点と6番の34点を使う。'],
  'A35.2':['同じ高さの点はどう数えたか。訂正すると中央の2人はどう変わるか。',
    '25点は別々の2人分を残す。小さい順に並べると、13点が3番目から32点の8番目へ移り、5番目と6番目は15点と20点から20点と25点に変わる。'],
  'A35.3':['訂正する点の位置を、他の9人が作る傾向と比べよう。係数の組を選んだ根拠は何か。',
    '訂正前も後も右上がりで、どちらの係数も正。読み40点の点が真上に19点分動くと、他の9点が沿う直線に近づく。図と候補から、訂正後の方が1に近い組を選ぶ。']
}

// Keep only author-provided quantities together. Learner text stays verbatim.
function ReasonText({ text }: { text: string }) {
  const pieces = text.split(/((?:負の|正の|−)?(?:第)?(?:\d+分の\d+(?:倍)?|\d*√\d+|\d+(?:\.\d+)?(?:ポイント|四分位数|セット|か所|通り|人分|日分|番目|個分|kg|cm|℃|％|倍|人|日|個|店|着|点|号|分|回|円|本|問|列|乗|枚|位|組)?)[。、」）！？]?)/gu)
  return <>{pieces.map((part, i) => {
    if (i % 2 === 0) return part
    if (/[。、」）！？]$/u.test(part)) {
      return <span key={i} className="keep da-bound"><span className="keep">{part.slice(0,-1)}</span>{part.slice(-1)}</span>
    }
    return <span key={i} className="keep">{part}</span>
  })}</>
}

function Written({ item, i }: { item: Attempt; i: number }) {
  return <div className="da-written">
    <strong>{i === 0 ? '自分の解答' : '自分の説明'}</strong>
    {i===0 && item.sketch && <SketchBoard s={item.sketch}/>}
    {item.paper[i] && <p className="small">紙に記入</p>}
    {item.words[i] && <p>{item.words[i]}</p>}
  </div>
}

// Keep the short equations in the new reflection text together.
function connectionMath(value:string) {
  const units=/((?:11＋7＋5＋3＋1＝27セット|5\/512＋1\/1024＝11\/1024|（b−11）²＝1|√8＝2√2|6²＝36|49−6²＝13|48÷[67]|a＋b＝32|a＝32−b|x＝7u＋644|7×2＋644＝658|7²×9＝441|7×3＝21|[a-d]＝[0-9]+|√32 分)[。、]?|(?:[a-z]|\d+(?:\.\d+)?(?:℃|回|分|個|点|人|セット| kg|％|日)?)[。、])/gu
  return value.split(units).map((piece,index)=>index%2
    ? '<span class="keep da-link-math">'+formatMath(piece)+'</span>'
    : formatMath(piece)).join('')
}

function EarlierWork({ex,width}:{ex:Exercise;width:number}) {
  const [question,known,change]=connections[ex.id]
  return <details className="da-chain">
    <summary>前問とのつながりを確かめる</summary>
    <p className="da-probe" dangerouslySetInnerHTML={{__html:connectionMath(question)}}/>
    <details className="da-link-reason">
      <summary>考え方を確認する</summary>
      <p dangerouslySetInnerHTML={{__html:connectionMath(known)}}/>
      <p dangerouslySetInnerHTML={{__html:connectionMath(change)}}/>
    </details>
    {ex.refs.map(([id])=>{
      const earlier=byCode.get(id)!
      const content=renderPaper(id,earlier.nodes.length,width,false,null,[],false)
      return <details key={id} data-earlier={id}>
        <summary><span className="keep">{earlier.label}</span>&emsp;の問題と解き方</summary>
        <div className="da-detail" dangerouslySetInnerHTML={{__html:content.source}}/>
        <div className="da-solution" dangerouslySetInnerHTML={{__html:content.solution}}/>
      </details>
    })}
  </details>
}

export default function BlankPage({ ex, bookOrder, replot=false }: { ex: Exercise; bookOrder: boolean; replot?: boolean }) {
  const key = replot ? 'juku.da.replot.words.v1.'+ex.id : blankKey(ex)
  const [book, setBook] = useState(() => readBook(key))
  const [browse, setBrowse] = useState(false)
  const [missing, setMissing] = useState(false)
  const navigate = useNavigate()
  const from = useLocation().state?.fromSession
  const back = useAppStore(s => typeof from === 'string' && s.learningSessions[from]?.questionId === questionKey(ex))
  const width = usePageWidth()
  const topic = topics.find(t => t.title === ex.ref['入口案'])!
  const sequence = replot ? exercises.filter(q=>/^A35[.][123]$/.test(q.id)) : (bookOrder ? exercises : forTopic(topic.id)).filter(ready)
  const at = sequence.findIndex(q => q.id === ex.id)
  const go = (n: number) => navigate(blankPath(sequence[at+n],bookOrder)+(replot?'&replot=1':''), {replace:true})
  const list = book.attempts
  const item = list[list.length - 1]
  const step = item.step
  const sketch = item.sketch ?? startSketch(ex.id)
  const done = step === 2
  const revisedPlot = replot && ex.id === 'A35.3'
  const plotProbe = '点の動きで、直線への近づき方はどう変わったか。符号と大小を判断した理由を説明しよう。'
  const [probe, example] = revisedPlot && item.reasonVersion === 2
    ? [plotProbe, explanations[ex.id][1]]
    : replot ? explanations[ex.id] : promptFor(ex.id,item.reasonVersion)
  const original = renderPaper(ex.id,0,width,false,null,[],false).source
  const [zoom,setZoom] = useState<string | null>(null)
  const task = (!replot || (revisedPlot && item.reasonVersion === 2)) && writtenTasks[ex.id]
  const adapted = ex.id === '351' || !!task
  const source = task && !done
    ? (ex.id === '345'
      ? original.replace(/^<div class="listItem">.*?<\/div>/s,'<p>①〜③は二つの変量の散布図である。</p>')
      : original.split('<div class="listItem">')[0])
      .split('<p class="task">')[0]
      .replace('最高気温と、箱ひげ図の候補を示す。','最高気温のヒストグラムを示す。')
      .replace(/<figure[^>]*><button [^>]*data-fig="(333b|342)"[^>]*>.*?<\/figure>/gs,'')
      .replace(/<p>相関係数の候補.*?<\/p>/gs,'') + '<p class="task">' + task + '</p>'
    : adapted && !done
    ? original.split('<div class="listItem">')[0] + '<p class="task">表が出やすいかどうかを仮説検定の考え方で調べる手順を、判断の理由とともに説明しよう。</p>'
    : original
  const statement = replot ? <ReplotSource source={source}/> : <div className="da-statement" onClick={e=>{
    const key = (e.target as Element).closest<HTMLElement>('[data-fig]')?.dataset.fig
    if(key) setZoom(key)
  }} dangerouslySetInnerHTML={{__html:source}} />
  const solution = done ? completeExample(ex.id,renderPaper(ex.id,ex.nodes.length,width,false,null,[],false).solution) : ''
  const title = useRef<HTMLHeadingElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const sourceBox = useRef<HTMLElement>(null)
  const nextFocus = useRef<'work'|'source'|null>(null)
  const [reading,setReading] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const editor = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null)
  const resume = useRef<(() => void) | null>(null)
  function inspect() {
    const field = editor.current
    const top = window.scrollY
    const left = window.scrollX
    const start = field?.selectionStart
    const end = field?.selectionEnd
    const direction = field?.selectionDirection
    const scroll = field?.scrollTop
    const horizontal = field?.scrollLeft
    resume.current = () => {
      if (field?.isConnected && start != null && end != null) {
        field.focus({preventScroll:true})
        field.setSelectionRange(start,end,direction ?? 'none')
        field.scrollTop = scroll ?? 0
        field.scrollLeft = horizontal ?? 0
      } else {
        (trigger.current ?? heading.current)?.focus({preventScroll:true})
      }
      if (window.scrollY!==top || window.scrollX!==left) window.scrollTo(left,top)
    }
    setReading(true)
  }
  useLayoutEffect(()=>{
    if (reading) {
      const el = dialog.current!
      el.showModal()
      return () => el.close()
    }
    resume.current?.()
    resume.current = null
  },[reading])
  const home = setupPath + '&paper=1'
  useLayoutEffect(() => {
    const target = nextFocus.current
    nextFocus.current = null
    if (target === 'work') {
      if (step === 2) sourceBox.current?.scrollTo?.(0,0)
      heading.current?.focus({preventScroll:true})
      heading.current?.scrollIntoView?.({block:'start'})
    } else {
      title.current?.focus({preventScroll:true})
      sourceBox.current?.scrollTo?.(0,0)
      window.scrollTo(0,0)
    }
  }, [step, list.length])
  const save = (attempts: Attempt[]) => {
    setBook(writeBook(key,book,attempts))
    setMissing(false)
  }
  const edit = (partial: Partial<Attempt>) => save([...list.slice(0,-1),{ ...item,...partial }])
  const commit = () => {
    if (!answered(item,step)) { setMissing(true); return }
    nextFocus.current = 'work'
    edit({step:step+1})
  }
  const retry = () => {
    nextFocus.current = 'source'
    save([...list,fresh(key)])
  }
  const practice = () => navigate(replot ? '/learning/data-analysis/'+ex.id+'?replot=1' : back ? '/learning/session/' + encodeURIComponent(from) + (bookOrder ? '?order=book' : '') : questionPath(ex,bookOrder))
  return <div className="da-paper da-blank" lang="ja" data-code={ex.id} data-stage={step}>
    <div className="da-heading">
      <Link to={home}>第5章&emsp;データの分析</Link>
      <span>{replot ? '再作図・原図と照合済み・採点外' : bookOrder ? '原本順' : topic.title}&emsp;{at+1} / {sequence.length}</span>
    </div>
    <nav className="da-jump" aria-label="小問の移動">
      <button disabled={!at} aria-label="前の小問" onClick={()=>go(-1)}><ChevronLeft size={21}/></button>
      <button className="da-pick" onClick={()=>setBrowse(true)} aria-label="問題を選ぶ"><ListOrdered size={18}/><span>{ex.label}&emsp;{headings[ex.id]}</span></button>
      <button disabled={at+1===sequence.length} aria-label="次の小問" onClick={()=>go(1)}><ChevronRight size={21}/></button>
    </nav>
    <div className="rail">
      <button className="da-return" onClick={practice}>{!replot && back?'練習に戻る':'選択練習へ'}</button>
      {width<=900 && <button ref={trigger} type="button" className="da-read" aria-haspopup="dialog" onClick={inspect}>問題と資料</button>}
      <div className="position"><b>{ex.label}</b><span className="da-count" aria-live="polite">白紙・{['解答','説明','照合'][step]}</span></div>
      <div className="meter"><span className="da-bar" style={{width: (step+1)*100/3+'%'}}/></div>
    </div>
    <div className="da-pages">
      <article className="da-source" aria-label="問題と資料" ref={sourceBox}>
        <div className="meta">{replot?'転記座標による再作図・原図と照合済み':ex.ref['原本区分']}&emsp;／&emsp;4STEP {ex.ref['冊子頁']}頁</div>
        <h1 ref={title} tabIndex={-1}>{ex.label}&emsp;{headings[ex.id]}</h1>
        {adapted && <p className="da-adapted">{done?'元の選択問題':'記述用に問いを変更'}</p>}
        {statement}
      </article>
      <article className="da-work" aria-label="白紙での解答" onFocusCapture={e=>{
        const el = e.target
        editor.current = el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && el.type==='text') ? el : null
      }}>
        <div className="meta">白紙で解く&emsp;{list.length}回目</div>
        <h2 ref={heading} tabIndex={-1}>{['自分の力で解こう','理由を説明しよう','解答を比べよう'][step]}</h2>
        <p role="status" className={'small da-saving '+book.status}>{book.status==='ok'
           ? 'このタブに一時保存します。選択練習の成績には含めません。'
           : book.status==='protected' ? '読めない記録を保護しています。今回の解答は保存されません。移動前に紙に残してください。'
           : '保存できません。移動前に解答を紙に残してください。'}</p>
        {!done ? <>
          {step===1 && <>
            <p className="da-probe"><ReasonText text={probe} /></p>
            <details><summary>書いた解答を確認</summary><Written item={item} i={0}/></details>
          </>}
          {step===0 && sketch && <SketchBoard s={sketch} change={sketch=>edit({sketch})}/>}
          <label htmlFor="da-words">{step===0?'考え方と答え':'自分の説明'}</label>
          <textarea id="da-words" key={step} value={item.words[step]} maxLength={4800} rows={step===0?8:5}
            onChange={e=>edit({words:item.words.map((x,i)=>i===step?e.target.value:x)})}/>
          <label className="da-mark"><input type="checkbox" checked={item.paper[step]}
            onChange={e=>edit({paper:item.paper.map((x,i)=>i===step?e.target.checked:x)})}/>紙に書いた</label>
          <p className="small">図や表は紙にもかけます。次に進むと解答が固定されます。</p>
          {missing && <p role="alert">記入するか、紙に書いた場合はチェックを入れよう。</p>}
          <button className="solid" data-commit onClick={commit}>{step===0?'解答を残して次へ':'完成例と比べる'}</button>
        </> : <>
          <Written item={item} i={0}/>
          <p className="da-probe"><ReasonText text={probe} /></p>
          <Written item={item} i={1}/>
          <div className="da-example"><h3>説明の一例</h3><p><ReasonText text={example} /></p></div>
          <details className="da-model"><summary>{replot?'再作図での完成解答':'元の問題の完成解答'}</summary><div className="da-solution" dangerouslySetInnerHTML={{__html:solution}}/></details>
          {ex.refs.length>0 && <EarlierWork ex={ex} width={width}/>}
          {ex.id==='352' && <CoinExtension/>}
          {ex.id==='349' && <PairExtension/>}
          {ex.id==='336.2' && <VarianceExtension/>}
          {list.length>1 && <details className="da-past"><summary>前の解答と振り返り</summary>
            {list.slice(0,-1).map((past,i)=><section key={i}>
              <h3>{i+1}回目</h3><Written item={past} i={0}/>
              {revisedPlot && <p className="da-probe"><ReasonText text={past.reasonVersion===2 ? plotProbe : explanations[ex.id][0]} /></p>}
              {previousPrompts[ex.id] && <p className="da-probe"><ReasonText text={promptFor(ex.id,past.reasonVersion)[0]} /></p>}
              <Written item={past} i={1}/>
              {past.review && <p>{past.review}</p>}{past.note && <p className="da-memo">{past.note}</p>}
            </section>)}
          </details>}
          <label htmlFor="da-level">自分の解答を振り返る</label>
          <select id="da-level" value={item.review} onChange={e=>edit({review:e.target.value})}>
            <option value="">自己点検は任意です</option>{levels.map(x=><option key={x}>{x}</option>)}
          </select>
          <label htmlFor="da-note">気づいたことや、次に直すところ</label>
          <textarea id="da-note" maxLength={1600} rows={3} value={item.note} onChange={e=>edit({note:e.target.value})}/>
          <button className="solid" data-again onClick={retry}>新しい白紙でもう一度解く</button>
        </>}
      </article>
    </div>
    <div className="controls">
      <button onClick={()=>setBrowse(true)}>問題一覧</button>
      {at+1<sequence.length ? <button className="solid" onClick={()=>go(1)}>次の小問へ</button> : <Link className="da-chapter" to={home}>章の入口へ</Link>}
    </div>
    {zoom && <MaterialDialog material={{kind:'figure',key:zoom}} width={width} onZoom={setZoom} onClose={()=>setZoom(null)}/>}
    {reading && <dialog className="da-readback" ref={dialog} aria-label={ex.label+'　問題と資料'}
      onCancel={e=>{e.preventDefault(); setReading(false)}}>
      <div className="dtop"><strong>{ex.label}&emsp;問題と資料</strong>
        <button type="button" onClick={()=>setReading(false)}>閉じる</button>
      </div>
      {replot && <p className="meta">転記座標による再作図・原図と照合済み・採点外</p>}
      {adapted && <p className="da-adapted">{done?'元の選択問題':'記述用に問いを変更'}</p>}
      <div className="da-detail">{statement}</div>
    </dialog>}
    {browse && <ExerciseList current={ex.id} blank bookOrder={bookOrder} onClose={()=>setBrowse(false)}/>}
  </div>
}
