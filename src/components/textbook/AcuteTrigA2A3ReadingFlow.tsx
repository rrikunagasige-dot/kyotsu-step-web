import { useRef, useState, type FormEvent } from 'react'
import { InlineMath } from 'react-katex'
import { Link } from 'react-router-dom'
import { acuteTrigDecisions, specialAngleRatios, type AcuteTrigDecision, type RatioTable } from '../../data/textbook/math/geometry/acuteTrigA2A3Lesson'
import { nestedStorageScope } from '../../domain/nestedLesson'
import { isTextbookItemResolved, type TextbookUnitProgress } from '../../domain/textbook'
import type { TextbookUnit } from '../../domain/textbookSchema'
import { useAppStore } from '../../stores/useAppStore'
import './acute-trig-a2-a3-reading.css'

type Point = readonly [number, number]

function Angle({ at, toward, other, radius = 30, emphasized = false }:
  { at: Point; toward: Point; other: Point; radius?: number; emphasized?: boolean }) {
  const start = offset(at, toward, radius)
  const end = offset(at, other, radius)
  const sweep = (start[0] - at[0]) * (end[1] - at[1]) - (start[1] - at[1]) * (end[0] - at[0]) > 0 ? 1 : 0
  return <path className={emphasized ? 'geometry-study-emphasis' : 'geometry-study-arc'}
    d={`M ${start.join(' ')} A ${radius} ${radius} 0 0 ${sweep} ${end.join(' ')}`} />
}

function offset(at: Point, toward: Point, distance: number): Point {
  const dx = toward[0] - at[0]
  const dy = toward[1] - at[1]
  const length = Math.hypot(dx, dy)
  return [at[0] + dx * distance / length, at[1] + dy * distance / length]
}

function RightAngle({ at, direction }: { at: Point; direction: 1 | -1 }) {
  const [x, y] = at
  return <polyline points={`${x + 12 * direction},${y} ${x + 12 * direction},${y - 12} ${x},${y - 12}`} />
}

function SpecialAngleFigure({ showHeight, reference }: { showHeight: boolean; reference?: 30 | 60 }) {
  const A: Point = [94, 28]
  const B: Point = [194, 201]
  const C: Point = [94, 201]
  const horizontal = '横の辺で長さ1'
  const vertical = '縦の辺で長さ√3'
  const [opposite, adjacent] = reference === 60 ? [vertical, horizontal] : [horizontal, vertical]
  const alt = reference
    ? `${reference}°を基準にすると、対辺は${opposite}、底辺は${adjacent}、斜辺は長さ2です。${reference}°と対辺を強調しています。`
    : showHeight
      ? '横の辺は長さ1、斜辺は長さ2、縦の辺は長さ√3です。上の角が30°、右下の角が60°。今は30°を基準にします。'
      : '横の辺は長さ1、斜辺は長さ2です。上の角が30°、右下の角が60°。縦の辺の長さを求めます。'
  return <figure className="geometry-study-drawing">
    <svg id={reference ? 'geometry-study-comparison-figure' : undefined}
      viewBox="0 0 260 230" role="img" aria-label={alt} data-testid="a2-a3-figure">
      <polyline points="94,28 194,201 94,201 94,28" />
      <RightAngle at={C} direction={1} />
      <Angle at={A} toward={C} other={B} radius={45} emphasized={reference === 30} />
      <Angle at={B} toward={A} other={C} radius={25} emphasized={reference === 60} />
      <text x="118" y="101">30°</text>
      <text x="149" y="186">60°</text>
      <text x="145" y="223">1</text>
      <text x="160" y="108">2</text>
      {showHeight && <text x="61" y="123">√3</text>}
      {reference && <line className="geometry-study-emphasis" x1={C[0]} y1={C[1]}
        x2={reference === 30 ? B[0] : A[0]} y2={reference === 30 ? B[1] : A[1]} />}
    </svg>
  </figure>
}

function FortyFiveFigure() {
  return <figure className="geometry-study-drawing">
    <svg viewBox="0 0 220 178" role="img" aria-label="直角二等辺三角形では、二つの鋭角はいずれも45°です。直角辺はそれぞれ1、斜辺は√2です。">
      <polyline points="65,20 195,150 65,150 65,20" />
      <RightAngle at={[65, 150]} direction={1} />
      <Angle at={[65, 20]} toward={[65, 150]} other={[195, 150]} radius={29} />
      <Angle at={[195, 150]} toward={[65, 20]} other={[65, 150]} radius={29} />
      <text x="96" y="87">45°</text>
      <text x="151" y="135">45°</text>
      <text x="42" y="90">1</text>
      <text x="124" y="173">1</text>
      <text x="146" y="77">√2</text>
    </svg>
  </figure>
}

function SlopeFigure({ grade, emphasizedSide, showRatio = false }:
  { grade: boolean; emphasizedSide?: 'AC' | 'AB'; showRatio?: boolean }) {
  const A: Point = [25, 137]
  const C: Point = [285, 137]
  const B: Point = [285, grade ? 85 : 91]
  const names = grade
    ? '水平距離100 m、高さ20 mの坂です。Aは坂と地面の間の角です。'
    : 'Aから傾き10°の坂に沿ってBまで100 m。Bから水平線に下ろした垂線の足がC。AからCまでの水平距離がx mです。'
  const alt = names + (showRatio ? '高さ20 mを水平100 mで割ると正接は0.20です。' : '')
    + (emphasizedSide === 'AC' ? '基準角Aに接する直角辺ACを強調しています。水平距離は約98 mです。' : '')
    + (emphasizedSide === 'AB' ? '斜辺ABを強調しています。坂に沿った距離は100 mです。' : '')
  const endpoint = emphasizedSide === 'AC' ? C : B
  return <figure className="geometry-study-drawing">
    <svg id={emphasizedSide ? 'geometry-study-comparison-figure' : undefined}
      viewBox="0 0 330 165" role="img" aria-label={alt} data-testid="a2-a3-figure">
      <polyline points={[A, B, C, A].map(point => point.join(',')).join(' ')} />
      <RightAngle at={C} direction={-1} />
      <Angle at={A} toward={C} other={B} radius={49} />
      <text x="17" y="149">A</text>
      <text x="292" y={B[1] - 7}>B</text>
      <text x="295" y="152">C</text>
      <text x="151" y="158">{grade ? '100 m' : 'x m'}</text>
      <text x="100" y="113">{grade ? '∠A' : '10°'}</text>
      {grade ? <text x="307" y="116">20 m</text> : <text x="166" y="103">100 m</text>}
      {emphasizedSide && <line className="geometry-study-emphasis" x1={A[0]} y1={A[1]} x2={endpoint[0]} y2={endpoint[1]} />}
    </svg>
  </figure>
}

function DepressionFigure({ showGroundAngle, showDistance, alternate = false }:
  { showGroundAngle: boolean; showDistance: boolean; alternate?: boolean }) {
  const A: Point = [26, 131]
  const B: Point = [294, 64]
  const C: Point = [294, 131]
  const roof: Point = [66, 64]
  const base = '屋上Bと真下Cの高さは15 m。地面のAとCの距離はx mで、Cは直角です。Bを通る水平線から視線ABまでが14°です。'
  const afterAngle = '平行な水平線を視線ABが横切るので、Aの地面と視線の間の角も14°です。'
  const sideRoles = alternate
    ? '直角三角形のBの内角は76°です。Bを基準に、水平距離CAは対辺、高さBCは底辺です。'
    : 'Aを基準に、高さ15 mは対辺、水平距離xは底辺です。'
  const alt = base + (showGroundAngle ? afterAngle : '')
    + (showDistance ? sideRoles + '水平距離は約60.2 mです。' : '')
  return <figure className="geometry-study-drawing">
    <svg viewBox="0 0 340 168" role="img" aria-label={alt} data-testid={alternate ? 'a2-a3-alternate-figure' : 'a2-a3-figure'}>
      <polyline points={[A, B, C, A].map(point => point.join(',')).join(' ')} />
      <line className="geometry-study-guide" x1={roof[0]} y1={roof[1]} x2={B[0]} y2={B[1]} />
      <RightAngle at={C} direction={-1} />
      <Angle at={B} toward={roof} other={A} radius={58} />
      {showGroundAngle && <Angle at={A} toward={C} other={B} radius={48} />}
      {alternate && <>
        <Angle at={B} toward={A} other={C} radius={30} emphasized />
        <line className="geometry-study-emphasis" x1={C[0]} y1={C[1]} x2={A[0]} y2={A[1]} />
        <line className="geometry-study-emphasis" x1={B[0]} y1={B[1]} x2={C[0]} y2={C[1]} />
      </>}
      <text x="16" y="146">A</text>
      <text x="301" y="54">B</text>
      <text x="305" y="148">C</text>
      <text x="312" y="102">15 m</text>
      <text x="157" y="155">{showDistance ? '約60.2 m' : 'x m'}</text>
      <text x="215" y="59">14°</text>
      {showGroundAngle && <text x="105" y="127">14°</text>}
      {alternate && <text x="250" y="102">76°</text>}
    </svg>
  </figure>
}

function StudyTable({ table, solved }: { table: RatioTable; solved: boolean }) {
  return <table className="geometry-study-table">
    <caption>{table.caption}</caption>
    <thead><tr>{table.headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
    <tbody>
      {table.rows.map(([angle, ...values], row) => <tr key={angle}>
        <th scope="row">{angle}</th>
        {values.map((value, column) => <td
          key={column}
          data-answer={solved && table.correct?.[0] === row && table.correct[1] === column + 1 ? 'true' : undefined}
        >{value}</td>)}
      </tr>)}
    </tbody>
  </table>
}

function StageFigure({ decision, solved, showSecondComparison }:
  { decision: AcuteTrigDecision; solved: boolean; showSecondComparison: boolean }) {
  switch (decision.screen) {
    case 9:
      return <SpecialAngleFigure showHeight={solved || decision.id === 'a2-09b'}
        reference={solved && decision.id === 'a2-09b' ? (showSecondComparison ? 60 : 30) : undefined} />
    case 11:
      return <SlopeFigure grade={false} emphasizedSide={solved ? (showSecondComparison ? 'AB' : 'AC') : undefined} />
    case 12:
      return <DepressionFigure showGroundAngle={solved || decision.id === 'a3-12b'} showDistance={solved && decision.id === 'a3-12b'} />
    case 13:
      return <SlopeFigure grade showRatio={solved || decision.id === 'a3-13b'} />
    default:
      return null
  }
}

export function AcuteTrigA2A3ReadingFlow({ unit, progress }: { unit: TextbookUnit; progress?: TextbookUnitProgress }) {
  const answerTextbook = useAppStore(state => state.answerTextbook)
  const resetTextbookUnit = useAppStore(state => state.resetTextbookUnit)
  const key = `${nestedStorageScope()}:textbook:${unit.unitId}:r${unit.revision}:screen`
  const [cursor, setCursor] = useState<number | null>(() => {
    const saved = localStorage.getItem(key)
    if (saved === null) return null
    const index = Number(saved)
    return Number.isInteger(index) && index >= 0 && index < acuteTrigDecisions.length ? index : null
  })
  const [selection, setSelection] = useState<number | null>(null)
  const [hint, setHint] = useState<string>()
  const [alternate, setAlternate] = useState(false)
  const [showSecondComparison, setShowSecondComparison] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const feedback = useRef<HTMLHeadingElement>(null)

  const items = unit.sections[0].items
  const firstUnanswered = items.findIndex(item => !isTextbookItemResolved(item, progress?.answers[item.id]))
  const limit = firstUnanswered === -1 ? items.length - 1 : firstUnanswered
  const index = Math.min(cursor ?? limit, limit)
  const decision = acuteTrigDecisions[index]
  const item = items[index]
  const solved = isTextbookItemResolved(item, progress?.answers[item.id])

  function move(to: number) {
    localStorage.setItem(key, String(to))
    setCursor(to)
    setSelection(null)
    setHint(undefined)
    setAlternate(false)
    setShowSecondComparison(false)
    requestAnimationFrame(() => heading.current?.focus())
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (selection === null || solved) return
    const chosen = decision.choices[selection]
    localStorage.setItem(key, String(index))
    setCursor(index)
    answerTextbook(unit, item.id, chosen.value)
    setHint(chosen.hint)
    if (chosen.value === decision.answer) requestAnimationFrame(() => feedback.current?.focus())
  }

  const showSpecialAngles = solved && decision.id === 'a2-09b'
  const showAlternate = solved && decision.id === 'a3-12b'
  const comparisonLabels = showSpecialAngles ? ['30°の対辺', '60°の対辺']
    : solved && decision.id === 'a3-11a' ? ['AC（水平距離）', 'AB（斜辺）'] : undefined
  const figure = <StageFigure decision={decision} solved={solved} showSecondComparison={showSecondComparison} />
  return <div className="page-stack geometry-study" data-testid="acute-trig-a2-a3" lang="ja">
    <header>
      <p className="geometry-study-chapter">第4章　図形と計量</p>
      <h1>{unit.title}</h1>
    </header>
    <section className="geometry-study-stage" aria-labelledby="geometry-study-heading">
      <h2 id="geometry-study-heading" ref={heading} tabIndex={-1}>{decision.title}</h2>
      <p id="geometry-study-prompt">{decision.prompt}</p>
      {!comparisonLabels && figure}
      {decision.table && <StudyTable table={decision.table} solved={solved} />}
      {!solved && <form onSubmit={submit}>
        <fieldset aria-describedby="geometry-study-prompt">
          <legend>答えを選ぶ</legend>
          {decision.choices.map((choice, i) => <label className="geometry-study-choice" key={choice.value}>
            <input type="radio" name="geometry-study-choice" value={choice.value} checked={selection === i}
              aria-label={choice.value} onChange={() => { setSelection(i); setHint(undefined) }} />
            {choice.latex ? <span aria-hidden="true"><InlineMath math={choice.latex} /></span> : choice.value}
          </label>)}
        </fieldset>
        <button className="raised-link" type="submit" disabled={selection === null}>回答する</button>
      </form>}
      <div className="geometry-study-status" role="status" aria-atomic="true">{!solved && hint}</div>
      {solved && <div className="geometry-study-feedback" data-testid="a2-a3-explanation">
        <h3 ref={feedback} tabIndex={-1}>正解です。</h3>
        {decision.explanation.map(line => <p key={line}>{line}</p>)}
        {comparisonLabels && <>
          <div className="geometry-study-comparison" role="group" aria-label="図で確かめる">
            {comparisonLabels.map((label, position) => <button key={label}
              className="text-button" type="button" aria-controls="geometry-study-comparison-figure"
              aria-pressed={showSecondComparison === (position === 1)}
              onClick={() => setShowSecondComparison(position === 1)}>{label}</button>)}
          </div>
          {figure}
        </>}
        {decision.revealedTable && <StudyTable table={decision.revealedTable} solved={false} />}
        {showSpecialAngles && <>
          <FortyFiveFigure />
          <StudyTable table={specialAngleRatios} solved={false} />
        </>}
        {showAlternate && <>
          <button className="text-button" type="button" aria-expanded={alternate}
            aria-controls="geometry-study-alternate" onClick={() => setAlternate(!alternate)}>屋上側の角を使う別解</button>
          <div id="geometry-study-alternate" hidden={!alternate}>
            {alternate && <>
              <h4>屋上側の角を使う別解</h4>
              <DepressionFigure showGroundAngle showDistance alternate />
              <p>三角形内部のBの角は90°−14°＝76°です。Bを基準に、対辺は水平距離CA、底辺は高さ15 mのBCです。</p>
              <p><InlineMath math={String.raw`x=15\tan 76^\circ`} />でも、同じ水平距離を求められます。</p>
            </>}
          </div>
        </>}
        {index < items.length - 1
          ? <button className="raised-link" type="button" onClick={() => move(index + 1)}>次へ</button>
          : <Link className="raised-link" to="/learning/setup?mode=textbook&subject=math-1a">教材一覧へ戻る</Link>}
      </div>}
    </section>
    <button className="text-button geometry-study-reset" type="button" onClick={() => {
      if (!window.confirm('この単元の進捗を最初からやり直しますか？')) return
      resetTextbookUnit(unit.unitId, unit)
      move(0)
    }}>この単元を最初からやり直す</button>
  </div>
}
