import { useEffect, useRef, useState, type FormEvent } from 'react'
import { GeometryStudyMathText as MathText } from './GeometryStudyMathText'
import { isTextbookItemResolved, type TextbookUnitProgress } from '../../domain/textbook'
import type { TextbookUnit } from '../../domain/textbookSchema'
import { acuteTrigA4A5Decisions } from '../../data/textbook/math/geometry/acuteTrigA4A5Lesson'
import { useAppStore } from '../../stores/useAppStore'
import { nestedStorageScope } from '../../domain/nestedLesson'
import { gradeGeometryInput } from '../../domain/p005GeometryGrade'
import { Link } from 'react-router-dom'
import './acute-trig-a2-a3-reading.css'
import './acute-trig-a4-a5-reading.css'

const table = [['84°', '0.9945', '0.0021'], ['85°', '0.9962', '0.0004'], ['86°', '0.9976', '0.0010']]

function TowerTable({ solved }: { solved: boolean }) {
  return <table className="geometry-study-table" data-testid="p005-tower-table">
    <caption>84°から86°の正弦</caption>
    <thead><tr><th scope="col">角</th><th scope="col">正弦</th>{solved && <th scope="col">0.9966との差</th>}</tr></thead>
    <tbody>{table.map(([angle, sine, difference]) => <tr key={angle} className={solved && angle === '85°' ? 'p005-nearest' : undefined}>
      <th scope="row">{angle}</th><td>{sine}</td>{solved && <td>{difference}</td>}
    </tr>)}</tbody>
  </table>
}

function ComplementaryRolesTable() {
  return <table className="geometry-study-table">
    <caption>基準角と辺の役割</caption>
    <thead><tr><th scope="col">基準角</th><th scope="col">底辺</th><th scope="col">対辺</th><th scope="col">斜辺</th></tr></thead>
    <tbody><tr><th scope="row">A</th><td>AC</td><td>BC</td><td>AB</td></tr>
      <tr><th scope="row">B</th><td>BC</td><td>AC</td><td>AB</td></tr></tbody>
  </table>
}

function ComplementaryRules() {
  return <p data-testid="p005-complementary-rules"><MathText text={'\\(\\sin(90^\\circ-A)=\\cos A\\)、\\(\\cos(90^\\circ-A)=\\sin A\\)。鋭角なので \\(\\tan A>0\\) で、\\(\\tan(90^\\circ-A)=1/\\tan A\\) です。'} /></p>
}

const alternateExplanation = "\\(1+\\tan^2 A=9/4\\) から \\(\\tan A=\\sqrt5/2\\)。そこに \\(\\cos A=2/3\\) を掛けると \\(\\sin A=\\sqrt5/3\\)。"

function Diagram({ screen, id, solved, alternate, history = false }: {
  screen: number; id: string; solved: boolean; alternate: boolean; history?: boolean
}) {
  if ((screen === 16 || screen === 21) && !alternate) return null
  const measure = screen === 18
  const altitude = screen === 19
  const tower = screen === 20
  const cx = tower ? 102 : altitude ? 170.8 : screen===16 ? 130 : 238
  const bx = altitude ? 250 : cx
  const by = altitude ? 132 : tower ? 26 : measure ? 90.4 : screen===16 ? 132 - 50*Math.sqrt(5) : 57
  const ax = tower ? 93.2 : 30
  const base = 132
  const cy = altitude ? 26.4 : base
  const dx = altitude ? cx : 175.6
  const rightX = cx - 10
  const phi = Math.atan2(base-by,bx-ax)
  const angleRadius = tower ? (cx - ax) * 0.75 : 22
  const altitudeQuestion = altitude ? ['19A', '19B', '19C', '19D'].indexOf(id) : -1
  const establishedAltitudeFacts = altitudeQuestion + Number(solved)
  const altitudeAngle = '角CBDは90度からAを引いた角。'
  const altitudeLengths = ['BCはcかけるsin A。', 'CDはcかけるsin Aかけるcos A。', 'BDはcかけるsin Aの二乗。']
  const altitudeKnown = (establishedAltitudeFacts > 0 ? altitudeAngle : '') + altitudeLengths.slice(0, Math.max(0, establishedAltitudeFacts - 1)).join('')
  const figureAngle = altitude ? Math.atan2(base - cy, cx - ax) : phi
  const altitudeBAngle = Math.atan2(base - cy, bx - dx)
  const angle = `M ${ax + angleRadius} ${base} A ${angleRadius} ${angleRadius} 0 0 0 ${ax + angleRadius * Math.cos(figureAngle)} ${base - angleRadius * Math.sin(figureAngle)}`
  const showDistances = measure && (id==='18B' || solved)
  const description = measure
    ? "A、D、Cはこの順に水平。BはCの真上、Cが直角。ADは6。角BACの正接は1/5、角BDCの正接は2/3。" + (id === '18B' || solved ? "ACは5x、DCは3x/2。" : "") + (id === '18B' && solved ? "高さBCは12/7。" : "高さBCをxとします。")
    : altitude ? "A、D、Bの順に一直線。角ACBと角CDAは直角。斜辺ABはc。Aの角がA。" + (altitudeQuestion >= 2 ? "小さい三角形BCDではDが直角で、BCはDの向かいです。" : "") + altitudeKnown
    : tower ? "塔に沿うABは58.4メートル。鉛直なBCは58.2メートル、Cが直角。" + (id === '20B' && solved ? "角Aは約85度。" : "求めるのは角A。")
    : screen === 16 ? "Aから見てACが底辺2、BCが対辺ルート5、ABが斜辺3です。"
    : screen === 21 ? "AとBに角弧、Cが直角。ABはAとB、BCはBとC、ACはAとCを結びます。辺の長さや角の大きさは表していません。"
    : screen === 17 ? "AとBに角弧、Cが直角。ABはAとB、BCはBとC、ACはAとCを結びます。" + (solved || id !== '17A' ? "Aから見てACが底辺、BCが対辺。Bから見ると逆になります。ABは斜辺です。" : "")
    : "AからCへ水平な辺b、CからBへ垂直な辺a、AとBを結ぶ辺c。Cが直角。"
  return <>
    <div className="geometry-study-drawing">
    <svg viewBox={measure ? '0 0 336 260' : altitude ? '0 0 320 196' : '0 0 320 172'} className="geometry-study-figure" role="img" aria-label={description} data-testid={history ? 'p005-history-figure' : 'p005-figure'}>
      <path data-p005-diagram-edge d={'M '+ax+' '+base+' L '+cx+' '+cy+' L '+bx+' '+by+' Z'} />
      {!altitude && !tower && <path d={'M '+rightX+' '+base+' v -10 h 10'}/>}
      {tower && <>
        <path data-p005-diagram-edge data-p005-tower-ground d={`M ${cx} ${base} h 42`}/>
        <path data-p005-diagram-edge data-p005-tower-right-angle d={`M ${cx + 9} ${base} v -9 h -9`}/>
      </>}
      <path d={angle} className={id === '20B' && solved ? 'p005-angle-emphasis' : undefined}/>
      {id === '14A' && solved && <>
        <path d={`M ${cx} ${base} V ${by}`} className="p005-side-a"/>
        <path d={`M ${ax} ${base} H ${cx}`} className="p005-side-b"/>
      </>}
      {(screen===17 || screen===21) && <path d={'M '+(bx-19*Math.cos(phi))+' '+(by+19*Math.sin(phi))+' A 19 19 0 0 0 '+bx+' '+(by+19)}/>}
      {measure && <>
        <path d={'M '+dx+' '+base+' L '+bx+' '+by} strokeDasharray="5 4" />
        <path d={'M '+(dx+17)+' '+base+' A 17 17 0 0 0 '+(dx+17*3/Math.sqrt(13))+' '+(base-17*2/Math.sqrt(13))}/>
        <text x={dx} y={150}>D</text><path d={'M '+ax+' 154 v 8 M '+dx+' 154 v 8 M '+ax+' 158 H '+dx}/><text x={99} y={173}>6</text>
        {showDistances && <>
          <path data-p005-diagram-edge d={'M '+dx+' 178 v 8 M '+cx+' 178 v 8 M '+dx+' 182 H '+cx}/>
          <text data-p005-diagram-label x={(dx+cx)/2} y={205}>3x/2</text>
          <path data-p005-diagram-edge d={'M '+ax+' 220 v 8 M '+cx+' 220 v 8 M '+ax+' 224 H '+cx}/>
          <text data-p005-diagram-label x={(ax+cx)/2} y={247}>5x</text>
        </>}
      </>}
      {altitude && <>
        <path d={'M '+cx+' '+cy+' L '+dx+' '+base} strokeDasharray="5 4"/>
        {(altitudeQuestion >= 2) && <path className="p005-triangle-emphasis" d={'M '+dx+' '+base+' V '+cy+' L '+bx+' '+by+' Z'}/>}
        {establishedAltitudeFacts >= 1 && <>
          <path d={`M ${bx - 22} ${base} A 22 22 0 0 1 ${bx - 22 * Math.cos(altitudeBAngle)} ${base - 22 * Math.sin(altitudeBAngle)}`}/>
          <text data-p005-diagram-label x={279} y={99}>90°−A</text>
        </>}
        {establishedAltitudeFacts >= 2 && <text data-p005-diagram-label x={261} y={56}>BC = c sin A</text>}
        {establishedAltitudeFacts >= 3 && <text data-p005-diagram-label x={84} y={181}>CD = c sin A cos A</text>}
        {establishedAltitudeFacts >= 4 && <text data-p005-diagram-label x={237} y={181}>BD = c sin² A</text>}
        <path d={'M '+(dx-9)+' '+base+' v -9 h 9'}/>
        <path data-p005-diagram-edge d={'M '+(cx-8)+' '+(cy+6)+' l 6 8 l 8 -6'}/>
        <text x={dx} y={150}>D</text><text x={130} y={158}>c</text>
      </>}
      <text x={ax-15} y={base+16}>A</text><text data-p005-diagram-label={measure || undefined} x={bx+5} y={by-(measure ? 9 : 5)}>B</text><text data-p005-diagram-label={altitude || undefined} x={altitude ? cx : cx+6} y={altitude ? cy-8 : cy+16}>C</text>
      {screen <= 16 && <><text x={128} y={154}>{alternate ? '2' : 'b'}</text><text x={cx+16} y={88}>{alternate ? '√5' : 'a'}</text><text x={113} y={69}>{alternate ? '3' : 'c'}</text></>}
      {measure && <>
        <path data-p005-diagram-edge d={`M ${cx} 108 H ${cx + 10}`} className="p005-figure-leader"/>
        <text data-p005-diagram-label x={cx + 20} y={107} style={{ textAnchor: 'start' }}>{id==='18B' && solved ? 'x = 12/7' : 'x'}</text>
      </>}
      {tower && <>
        <path data-p005-diagram-edge d="M 85 72 H 98 M 102 91 H 123" className="p005-figure-leader"/>
        <text data-p005-diagram-label x={52} y={66}>58.4 m</text><text data-p005-diagram-label x={158} y={84}>58.2 m</text>{id==='20B' && solved && <text x={30} y={125}>約85°</text>}</>}
    </svg>
    </div>
    {screen === 21 && <p aria-hidden="true">辺の長さや角の大きさは表していません。</p>}
    {screen === 17 && (id !== '17A' || solved) && <ComplementaryRolesTable />}
    {showDistances && <p><MathText text={'\\(AC=5x,\\ DC=3x/2\\)'} /></p>}
  </>
}

const introductions: Record<number,string> = {
  14: "Cが直角の三角形です。鋭角Aの対辺の長さを \\(a\\)、底辺の長さを \\(b\\)、斜辺の長さを \\(c\\) とします。",
  17: "Cが直角なので、Aの角を \\(A\\) とすると、Bの角は \\(90^\\circ-A\\) です。",
  18: "地面の直線上にA、D、Cがこの順に並びます。Cの真上にBがあり、BCと地面は直角です。\\(BC=x\\)、\\(AD=6\\)、\\(\\tan\\angle BAC=1/5\\)、\\(\\tan\\angle BDC=2/3\\) です。",
  19: "Cが直角の三角形ABCで、\\(AB=c\\) です。CからABに垂線を下ろし、足をDとします。角BACを \\(A\\) とし、任意の鋭角 \\(A\\) で成り立つ式を選ぼう。",
  20: "塔の根元をA、頂点をB、Bの真下の地面の点をCとします。塔に沿った長さは58.4 m、頂点の地面からの高さは58.2 mです。塔と地面がつくる鋭角BACを求めます。",
  21: "Aは鋭角で \\(\\cos A=1/3\\) です。 \\(\\sin A\\)、\\(\\tan A\\)、\\(\\cos(90^\\circ-A)\\)、\\(\\tan(90^\\circ-A)\\) を求めます。",
}

const priorFacts: Record<string,string> = {
  '15A': '\\(a^2+b^2=c^2\\) を使います。',
  '16B': '\\(\\cos A=2/3,\\ \\sin A=\\sqrt5/3\\)',
  '16D': '\\(\\tan A=4/3,\\ \\cos A=3/5\\)',
  '19C': '\\(BC=c\\sin A\\)',
  '19D': '\\(BC=c\\sin A,\\ CD=c\\sin A\\cos A\\)',
  '21B': '\\(\\tan(90^\\circ-A)=1/\\tan A\\)',
  '21C': '\\(\\sin A=2\\sqrt2/3\\)',
  '21D': '\\(\\sin A=2\\sqrt2/3,\\ \\tan A=2\\sqrt2\\)',
  '21E': '\\(\\tan A=2\\sqrt2,\\ \\tan(90^\\circ-A)=1/\\tan A\\)',
}

function focusInView(element: HTMLElement | null) {
  element?.focus({ preventScroll: true })
  element?.scrollIntoView({ block: 'center', inline: 'nearest' })
}

export function AcuteTrigA4A5ReadingFlow({ unit, progress }: { unit: TextbookUnit; progress?: TextbookUnitProgress }) {
  const answerTextbook = useAppStore(state => state.answerTextbook)
  const resetTextbookUnit = useAppStore(state => state.resetTextbookUnit)
  const key = nestedStorageScope() + ':textbook:' + unit.unitId + ':r' + unit.revision + ':screen'
  const [cursor, setCursor] = useState(() => localStorage.getItem(key))
  const [choice, setChoice] = useState<number>()
  const [input, setInput] = useState('')
  const [hint, setHint] = useState('')
  const [alternate, setAlternate] = useState(false)
  const [pending, setPending] = useState(false)
  const pendingRequest = useRef<AbortController | undefined>(undefined)
  const composing = useRef(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const feedback = useRef<HTMLHeadingElement>(null)
  const items = unit.sections[0].items
  const firstUnanswered = items.findIndex(item => !isTextbookItemResolved(item, progress?.answers[item.id]))
  const limit = firstUnanswered < 0 ? items.length-1 : firstUnanswered
  const index = cursor !== null && /^\d+$/.test(cursor) ? Math.min(Number(cursor),limit) : limit
  const item = items[index]
  const decision = acuteTrigA4A5Decisions[index]
  const solved = isTextbookItemResolved(item, progress?.answers[item.id])

  useEffect(() => () => pendingRequest.current?.abort(), [])

  function reset() {
    if (!window.confirm('この単元の進捗を最初からやり直しますか？')) return
    pendingRequest.current?.abort()
    pendingRequest.current = undefined
    setPending(false)
    resetTextbookUnit(unit.unitId, unit)
    move(0)
    localStorage.removeItem(key)
  }

  function move(to: number) {
    localStorage.setItem(key,String(to))
    setCursor(String(to))
    setChoice(undefined)
    setInput('')
    setHint('')
    setAlternate(false)
    requestAnimationFrame(() => focusInView(heading.current))
  }

  function record(value: string, correct: boolean) {
    localStorage.setItem(key,String(index))
    setCursor(String(index))
    answerTextbook(unit,item.id,value)
    if (correct) requestAnimationFrame(() => focusInView(feedback.current))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (solved || pendingRequest.current || composing.current) return
    if (!decision.mode) {
      if (choice === undefined || !decision.choices) return
      const value = decision.choices[choice]
      setHint(decision.hints[choice] ?? '')
      record(value,value===decision.answer)
      return
    }
    if (!input.trim()) return
    const request = new AbortController()
    pendingRequest.current = request
    setPending(true)
    try {
      const result = await gradeGeometryInput({
        questionId: decision.id, input, mode: decision.mode, answer: decision.answer,
      }, request.signal)
      if (request.signal.aborted || result === 'empty') return
      if (result === 'format') { setHint('式の書き方を確かめよう。分母が0になっていないか、分母を括弧で囲む必要がないか見てみよう。'); return }
      if (result === 'correct') { setHint(''); record(decision.answer,true); return }
      if (result === 'incorrect') { setHint(/^[−－-]/.test(input.trim()) && decision.hints.length>1 ? decision.hints[0] : decision.hints.at(-1) ?? 'もう一度計算しよう。'); record(input,false); return }
    } catch {
      if (!request.signal.aborted) setHint('判定を読み込めませんでした。もう一度、回答するを押してください。')
    } finally {
      if (pendingRequest.current === request) {
        pendingRequest.current = undefined
        if (!request.signal.aborted) setPending(false)
      }
    }
  }

  return <div className="page-stack geometry-study" data-testid="p005-lesson" data-question-id={decision.id}>
    <header><p className="geometry-study-chapter">第4章&#x3000;図形と計量</p><h1>{unit.title}</h1></header>
    <section className="geometry-study-stage" aria-labelledby="p005-heading">
      <h2 id="p005-heading" data-testid="p005-question" ref={heading} tabIndex={-1}>{decision.title}</h2>
      {introductions[decision.screen] && <p><MathText text={introductions[decision.screen]} /></p>}
      <p id="p005-prompt"><MathText text={decision.prompt} /></p>
      {['17B', '17C', '17D'].includes(decision.id) && <p>0°以上45°以下の角を使って表そう。</p>}
      {priorFacts[decision.id] && <p><MathText text={priorFacts[decision.id]}/></p>}
      {decision.screen===21 && <button type="button" aria-expanded={alternate} onClick={()=>setAlternate(!alternate)}>補助図</button>}
      <Diagram screen={decision.screen} id={decision.id} solved={solved} alternate={alternate}/>
      {decision.id==='20B' && <TowerTable solved={solved} />}
      {!solved && <form onSubmit={submit}>
        {decision.mode ? <>
          <label className="p005-input-label" htmlFor="p005-answer">答えを入力</label>
          <p id="p005-format">{decision.mode === 'fraction' ? '3/7 のように入力' : '√3/2 または sqrt(3)/2 のように入力'}</p>
          <input id="p005-answer" data-testid="p005-input" className="text-control p005-input" type="text"
            aria-describedby="p005-prompt p005-format" value={input} maxLength={256} readOnly={pending}
            onCompositionStart={() => {composing.current=true}} onCompositionEnd={() => {composing.current=false}}
            onKeyDown={e => {if(e.key==='Enter' && (e.nativeEvent.isComposing || composing.current || e.nativeEvent.keyCode===229)) e.preventDefault()}}
            onChange={e => {setInput(e.target.value);setHint('')}} />
        </> : <fieldset aria-describedby="p005-prompt"><legend>答えを選ぶ</legend>
          {decision.choices?.map((value,i) => <label key={value} className="geometry-study-choice">
            <input type="radio" name="p005-choice" data-testid={'p005-choice-'+i} checked={choice===i} onChange={()=>{setChoice(i);setHint('')}} />
            <span><MathText text={value}/></span>
          </label>)}
        </fieldset>}
        <button className="raised-link" type="submit" disabled={pending || (decision.mode ? !input.trim() : choice===undefined)}>回答する</button>
      </form>}
      <div className="geometry-study-status" role="status" aria-atomic="true">{!solved && (pending ? '判定しています…' : hint && <MathText text={hint}/>)}</div>
      {solved && <div className="geometry-study-feedback">
        <h3 tabIndex={-1} ref={feedback}>正解です。</h3>
        <p><MathText text={decision.explanation}/></p>
        {decision.id === '17A' && <ComplementaryRules />}
        {decision.id==='16B' && <><button type="button" aria-expanded={alternate} onClick={()=>setAlternate(!alternate)}>別解</button>
          {alternate && <p data-testid="p005-alternate-explanation"><MathText text={alternateExplanation} /></p>}</>}
        {index<items.length-1 ? <button type="button" className="raised-link" onClick={()=>move(index+1)}>次へ</button>
          : <>
            <p>次は、90°より大きい角にも三角比を広げます。</p>
            <Link className="text-button" to="/learning/setup?mode=textbook&subject=math-1a">教材一覧へ戻る</Link>
          </>}
      </div>}
    </section>
    {index > 0 && <details className="geometry-study-stage" data-testid="p005-history">
      <summary>これまでの解説</summary>
      <ol>{acuteTrigA4A5Decisions.slice(0, index).map((previous, previousIndex) =>
        isTextbookItemResolved(items[previousIndex], progress?.answers[items[previousIndex].id]) &&
          <li key={previous.id}>
            <p>{previous.title}</p>
            <p><MathText text={previous.explanation} /></p>
            {previous.id === '17A' && <><ComplementaryRolesTable /><ComplementaryRules /></>}
            {previous.id === '16B' && <details>
              <summary>別解と補助図</summary>
              <p data-testid="p005-alternate-explanation"><MathText text={alternateExplanation} /></p>
              <Diagram screen={16} id="16B" solved alternate history />
            </details>}
          </li>
      )}</ol>
    </details>}
    <button type="button" className="text-button" onClick={reset}>この教材をやり直す</button>
  </div>
}
