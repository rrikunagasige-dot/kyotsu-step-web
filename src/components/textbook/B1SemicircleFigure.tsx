import { useId, useState } from 'react'
import { InlineMath } from 'react-katex'
import './acute-trig-a2-a3-reading.css'

type Point = { x: number; y: number }
type FigureProps = { id: string; solved: boolean; supplemental: boolean }

const origin = { x: 180, y: 166 }
const radius = 116
const left = origin.x - radius
const right = origin.x + radius
const top = origin.y - radius
const guide = 'geometry-study-guide'
const emphasis = 'geometry-study-emphasis'
const angle = 'geometry-study-arc'

function pointAt(degrees: number, distance = radius): Point {
  if (degrees === 0) return { x: origin.x + distance, y: origin.y }
  if (degrees === 90) return { x: origin.x, y: origin.y - distance }
  if (degrees === 180) return { x: origin.x - distance, y: origin.y }
  const radians = degrees * Math.PI / 180
  return { x: origin.x + distance * Math.cos(radians), y: origin.y - distance * Math.sin(radians) }
}

function arcPath(from: number, to: number, distance: number) {
  const start = pointAt(from, distance)
  const end = pointAt(to, distance)
  return `M ${start.x} ${start.y} A ${distance} ${distance} 0 0 0 ${end.x} ${end.y}`
}

function pointPath(point: Point) {
  return `M ${origin.x} ${origin.y} L ${point.x} ${point.y}`
}

function Dot({ x, y }: Point) {
  return <circle cx={x} cy={y} r="3.4" fill="currentColor" />
}

function AngleArc({ degrees, distance, label, marker, labelAt }: {
  degrees: number; distance: number; label: string; marker?: string; labelAt: Point
}) {
  return <>
    {degrees > 0 && <path d={arcPath(0, degrees, distance)} className={angle} markerEnd={marker} />}
    <text x={labelAt.x} y={labelAt.y}>{label}</text>
  </>
}

const positiveX = pointAt(0)
const runs = {
  S01: { point: { x: origin.x + 4 * radius / 5, y: origin.y - 3 * radius / 5 }, degrees: Math.atan2(3, 4) * 180 / Math.PI, label: 'θ', length: 'r' },
  S02: { point: { x: origin.x - 4 * radius / 5, y: origin.y - 3 * radius / 5 }, degrees: Math.atan2(3, -4) * 180 / Math.PI, label: 'θ', length: 'r' },
  S03: { point: pointAt(135), degrees: 135, label: '135°', length: '√2' },
  S04: { point: pointAt(150), degrees: 150, label: '150°', length: '2' },
}

function Triangle({ screen, id, solved, marker }: { screen: keyof typeof runs; id: string; solved: boolean; marker: string }) {
  const { point, degrees, label, length } = runs[screen]
  const revealed = solved || id.endsWith('B')
  const showFoot = screen !== 'S02' || revealed
  const sign = point.x > origin.x ? 1 : -1
  const rightAngleX = point.x - 10 * sign
  const middleX = (origin.x + point.x) / 2
  const middleY = (origin.y + point.y) / 2
  const legLabels = {
    S01: ['x', 'y', 'P'],
    S02: [id === 'S02B' && solved ? '|x|' : '', '', 'P'],
    S03: ['1', '1', 'P(−1, 1)'],
    S04: ['√3', '1', 'P(−√3, 1)'],
  }
  const [horizontal, vertical, pointLabel] = revealed ? legLabels[screen] : ['', '', 'P']
  return <>
    <path d={pointPath(point)} />
    {showFoot && <>
      <path d={`M ${origin.x} ${origin.y} H ${point.x} V ${point.y}`} className={guide} />
      <path d={`M ${rightAngleX} ${origin.y} v -10 H ${point.x}`} />
      <text x={point.x} y={origin.y + 19}>H</text>
    </>}
    <AngleArc degrees={degrees} distance={35} label={label} marker={marker} labelAt={{ x: sign > 0 ? 230 : 202, y: sign > 0 ? 145 : 123 }} />
    {(screen === 'S03' || screen === 'S04') && <>
      <path d={arcPath(degrees, 180, 26)} className={guide} />
      <text x={129} y={146}>{180 - degrees}°</text>
    </>}
    <Dot {...point} />
    <Dot {...positiveX} />
    <text x={right} y={origin.y + 19}>A</text>
    <text x={point.x} y={point.y - 12}>{pointLabel}</text>
    {(screen !== 'S02' || revealed) && <text x={middleX} y={middleY - 11}>{length}</text>}
    {horizontal && <text x={middleX} y={origin.y + 19}>{horizontal}</text>}
    {vertical && <text x={point.x + 16 * sign} y={middleY + 6}>{vertical}</text>}
    {screen === 'S02' && revealed && <text x={point.x} y={point.y - 32}>x &lt; 0、y &gt; 0</text>}
    {id === 'S03B' && solved && <>
      <path d={`M ${point.x} ${origin.y + 24} V 205 H 74`} className={guide} />
      <text x={origin.x} y={214} style={{ fontSize: 13 }}>横座標 x は余弦の分子、正接の分母</text>
    </>}
  </>
}

const endpoints = {
  S05A: { degrees: 90, position: '真上', pointLabel: 'P(0, r)', spokenPoint: '横が0、縦がr', answer: '横の座標が0なので正接は定義されません。' },
  S05B: { degrees: 0, position: '右端', pointLabel: 'A=P(r, 0)', spokenPoint: '横がr、縦が0', answer: '正弦は0、余弦は1、正接は0です。' },
  S05C: { degrees: 180, position: '左端', pointLabel: 'P(−r, 0)', spokenPoint: '横がマイナスr、縦が0', answer: '正弦は0、余弦はマイナス1、正接は0です。' },
}

function Endpoint({ id, solved, marker }: { id: keyof typeof endpoints; solved: boolean; marker: string }) {
  const { degrees, pointLabel } = endpoints[id]
  const point = pointAt(degrees)
  return <>
    <path d={pointPath(point)} className={emphasis} data-b1-endpoint-radius={degrees} />
    <AngleArc degrees={degrees} distance={36} label={`${degrees}°`} marker={marker} labelAt={{
      x: degrees === 90 ? 225 : degrees === 0 ? 227 : 207,
      y: degrees === 90 ? 123 : degrees === 0 ? 152 : 111,
    }} />
    <Dot {...point} />
    <text x={degrees === 90 ? point.x - 36 : point.x} y={point.y - 14}>{pointLabel}</text>
    {degrees !== 0 && <text x={right} y={origin.y + 19}>A</text>}
    {id === 'S05A' && solved && <text x={origin.x} y={214}>正接は未定義</text>}
  </>
}

const slopes = [
  { label: '正の傾き', degrees: 42, spoken: '直線は原点から右上へ進み、上半円と交わります。' },
  { label: '負の傾き', degrees: 132, spoken: '直線は原点から左上へ進み、上半円と交わります。' },
  { label: '傾き0', degrees: 0, spoken: '直線は横軸と重なり、上半円の左右の端点で交わります。' },
  { label: '90°', degrees: 90, spoken: '直線は縦軸と重なり、真上の点で交わります。90°の正接は定義されません。' },
]

function Range({ id, solved, slope }: { id: string; solved: boolean; slope: typeof slopes[number] }) {
  if (id === 'S06A') {
    const height = 66
    const x = Math.sqrt(radius ** 2 - height ** 2)
    return <>
      <path d={`M ${left} ${top} H ${right}`} className={guide} />
      <path d={`M ${origin.x} ${top} V ${origin.y}`} className={emphasis} />
      {solved && <>
        <Dot x={left} y={origin.y} /><Dot x={right} y={origin.y} /><Dot x={origin.x} y={top} />
        <text x={left} y={187}>0</text><text x={right} y={187}>0</text><text x={origin.x + 14} y={top - 8}>1</text>
        <path d={`M ${left} ${origin.y - height} H ${right}`} className={guide} />
        <Dot x={origin.x - x} y={origin.y - height} /><Dot x={origin.x + x} y={origin.y - height} />
      </>}
    </>
  }
  if (id === 'S06B') {
    const x = -70
    const height = Math.sqrt(radius ** 2 - x ** 2)
    return <>
      <path d={`M ${left} ${top} V ${origin.y} M ${right} ${top} V ${origin.y}`} className={guide} />
      <path d={`M ${left} ${origin.y} H ${right}`} className={emphasis} />
      {solved && <>
        <Dot x={left} y={origin.y} /><Dot x={right} y={origin.y} />
        <text x={left} y={187}>−1</text><text x={right} y={187}>1</text>
        <path d={`M ${origin.x + x} ${top} V ${origin.y}`} className={guide} />
        <Dot x={origin.x + x} y={origin.y - height} />
      </>}
    </>
  }
  if (!solved) return <>
    <path d={pointPath(pointAt(42))} className={guide} />
    <path d={pointPath(pointAt(132))} className={guide} />
  </>
  const point = pointAt(slope.degrees)
  const opposite = slope.degrees === 0 ? pointAt(180) : {
    x: origin.x - (point.x - origin.x) * .32,
    y: origin.y - (point.y - origin.y) * .32,
  }
  return <>
    <path d={`M ${opposite.x} ${opposite.y} L ${point.x} ${point.y}`} className={emphasis} />
    <Dot {...point} />
    {slope.degrees === 0 && <Dot {...opposite} />}
    <text x={origin.x} y={225}>{slope.degrees === 90 ? '90°・正接は未定義' : slope.label}</text>
  </>
}

const supplementalCases = {
  S08A: { right: 25, left: 155, expression: 'sin 155° = sin 25°', spoken: '正弦は同じです。' },
  S08B: { right: 36, left: 144, expression: 'cos 144° = −cos 36°', spoken: '余弦の符号は反対です。' },
  S08C: { right: 8, left: 172, expression: 'tan 172° = −tan 8°', spoken: '正接の符号は反対です。' },
  S08D: { right: 75, left: 105, expression: 'sin 105° = sin 75°', spoken: '正弦は同じです。' },
}

function Reflection({ id, solved, marker }: { id: string; solved: boolean; marker: string }) {
  const example = supplementalCases[id as keyof typeof supplementalCases]
  const numeric = id === 'S07B'
  const acute = example?.right ?? (numeric ? 60 : 40)
  const obtuse = 180 - acute
  const p = pointAt(acute)
  const q = pointAt(obtuse)
  const pLabel = example ? 'P' : numeric ? (solved ? 'P(1/2, √3/2)' : 'P') : 'P(x, y)'
  const qLabel = example ? 'Q' : numeric ? (solved ? 'Q(−1/2, √3/2)' : 'Q') : (solved ? 'Q(−x, y)' : 'Q')

  return <>
    <path d={`M ${p.x} ${p.y} H ${q.x}`} className={guide} />
    <path d={pointPath(p)} />
    <path d={pointPath(q)} className={guide} />
    {(!example || solved) && <>
      <AngleArc degrees={acute} distance={24} label={example || numeric ? `${acute}°` : 'θ'}
        marker={marker} labelAt={{ x: 225, y: acute < 34 ? 195 : 151 }} />
      <AngleArc degrees={obtuse} distance={43} label={numeric && !solved ? '？' : example || numeric ? `${obtuse}°` : '180° − θ'}
        marker={marker} labelAt={{ x: 163, y: 111 }} />
    </>}
    <Dot {...p} /><Dot {...q} />
    <text x={p.x + 8} y={p.y - 12}>{pLabel}</text>
    <text x={q.x - 8} y={q.y - 12}>{qLabel}</text>
    {example && solved && <text x={origin.x} y={216}>{example.expression}</text>}
    {numeric && solved && <text x={origin.x} y={216}>正弦 √3/2、余弦 −1/2、正接 −√3</text>}
  </>
}

function describe(id: string, solved: boolean, slope: typeof slopes[number]) {
  const revealed = solved || id.endsWith('B')
  switch (id.slice(0, 3)) {
    case 'S01':
      return 'PはOより右上。O、H、Aは横軸上。PHは横軸に垂直で、OPの長さはrです。右向きの半直線OAから半直線OPまで反時計回りに測った角がθです。' +
        (revealed ? 'PHの長さはy、OHの長さはxです。' : '')
    case 'S02':
      return 'Pは縦軸より左、横軸より上にあります。角θは正の横軸からOPまで測ります。' +
        (revealed ? '横座標xは負、縦座標yは正です。Pから横軸へ垂線を下ろした足HはOより左です。' : '') +
        (id === 'S02B' && solved ? '横の距離OHはxの絶対値です。' : '')
    case 'S03':
      return 'Pは左上。OPの長さはルート2です。正の横軸からOPまで135°、角POHは45°です。HでPHが横軸に垂直です。' +
        (revealed ? 'OHとPHの長さはどちらも1で、Pの座標はマイナス1、1です。' : '') +
        (id === 'S03B' && solved ? '正弦は縦座標を半径で、余弦は横座標を半径で、正接は縦座標を横座標で割ります。横座標xは余弦の分子、正接の分母です。' : '')
    case 'S04':
      return 'Pは左上。OPの長さは2です。正の横軸からOPまで150°、角POHは30°で、HでPHが横軸に垂直です。' +
        (revealed ? 'OHはルート3、PHは1で、Pの座標はマイナスルート3、1です。' : '')
    case 'S05': {
      const { degrees, position, spokenPoint, answer } = endpoints[id as keyof typeof endpoints]
      return `横軸と縦軸があります。角は${degrees}°、Pは${position}で、座標は${spokenPoint}です。動径OPが軸上に重なり、直角三角形とHの直角印はありません。${solved ? answer : ''}`
    }
    case 'S06': {
      if (id === 'S06A') return '上半円の下と上の境界を示します。' +
        (solved ? '正弦は左右の端点で0、上端で1です。途中の高さを通る横線も上半円と交わります。' : '')
      if (id === 'S06B') return '上半円の左右の境界を示します。' +
        (solved ? '余弦は左端でマイナス1、右端で1です。途中の位置を通る縦線も上半円と交わります。' : '')
      return solved ? slope.spoken : '上半円、横軸、縦軸と、原点から左右に伸びる傾きの異なる補助線があります。'
    }
    case 'S07':
      return '点PとQは縦軸をはさんで左右にあり、同じ高さです。両方の角を正の横軸から測ります。' +
        (id === 'S07A' && solved ? 'Pの座標がx、yなら、Qの座標はマイナスx、yです。' : '') +
        (id === 'S07B' ? 'Pの角は60°です。' : '') +
        (id === 'S07B' && solved ? 'Qの角は120°です。Pの横座標は2分の1、Qはマイナス2分の1で、ともに縦座標は2分のルート3です。120°の正弦は2分のルート3、余弦はマイナス2分の1、正接はマイナスルート3です。' : '')
    default: {
      const example = supplementalCases[id as keyof typeof supplementalCases]
      return '縦軸をはさんで同じ高さの点PとQがあります。' +
        (example && solved ? `右の角が${example.right}°、左の角が${example.left}°です。${example.spoken}` : '')
    }
  }
}

export function B1SemicircleFigure(props: FigureProps) {
  if (props.id.startsWith('S08') && !props.supplemental) return null
  return <SemicircleDrawing key={props.id} {...props} />
}

function SemicircleDrawing({ id, solved }: FigureProps) {
  const descriptionId = useId()
  const arrowId = useId()
  const [slopeIndex, setSlopeIndex] = useState(0)
  const screen = id.slice(0, 3)
  const marker = `url(#${arrowId})`
  const slope = slopes[slopeIndex]
  const title = screen === 'S05' ? `${endpoints[id as keyof typeof endpoints].degrees}°の図`
    : screen === 'S08' ? '補角を確かめる図' : '上半円と座標の図'
  return <figure className="geometry-study-drawing">
    <svg viewBox="0 0 360 233" className="geometry-study-figure" role="img" aria-label={title} aria-describedby={descriptionId} data-testid="b1-figure">
      <desc id={descriptionId}>{describe(id, solved, slope)}</desc>
      <defs>
        <marker id={arrowId} viewBox="0 0 8 8" markerWidth="4" markerHeight="4" refX="6" refY="4" orient="auto">
          <polygon points="0,0 8,4 0,8" fill="currentColor" />
        </marker>
      </defs>
      <g aria-hidden="true">
        <path d={arcPath(0, 180, radius)} className={angle} />
        <path d={`M 25 ${origin.y} H 330`} markerEnd={marker} />
        <path d={`M ${origin.x} 204 V 28`} markerEnd={marker} />
        <text x={344} y={origin.y + 5}>x</text><text x={origin.x + 14} y={28}>y</text>
        <text x={origin.x + 12} y={origin.y + 19}>O</text>
        {screen in runs && <Triangle screen={screen as keyof typeof runs} id={id} solved={solved} marker={marker} />}
        {screen === 'S05' && <Endpoint id={id as keyof typeof endpoints} solved={solved} marker={marker} />}
        {screen === 'S06' && <Range id={id} solved={solved} slope={slope} />}
        {(screen === 'S07' || screen === 'S08') && <Reflection id={id} solved={solved} marker={marker} />}
      </g>
    </svg>
    {id === 'S06C' && solved && <div className="geometry-study-comparison" role="group" aria-label="傾きの図を切り替える">
      {slopes.map(({ label }, index) => <button key={label} type="button" aria-pressed={slopeIndex === index}
        onClick={() => setSlopeIndex(index)}>{label}</button>)}
    </div>}
    {id === 'S06C' && solved && <p role="status">{slope.spoken}</p>}
  </figure>
}

const ratios = [
  [0, '0', '1', '0'],
  [30, '1/2', '\\sqrt{3}/2', '1/\\sqrt{3}'],
  [45, '1/\\sqrt{2}', '1/\\sqrt{2}', '1'],
  [60, '\\sqrt{3}/2', '1/2', '\\sqrt{3}'],
  [90, '1', '0', '未定義'],
  [120, '\\sqrt{3}/2', '-1/2', '-\\sqrt{3}'],
  [135, '1/\\sqrt{2}', '-1/\\sqrt{2}', '-1'],
  [150, '1/2', '-\\sqrt{3}/2', '-1/\\sqrt{3}'],
  [180, '0', '-1', '0'],
] as const

export function B1SemicircleTable({ id, solved }: { id: string; solved: boolean }) {
  if (!solved || (id !== 'S05C' && id !== 'S07B')) return null
  const endpointTable = id === 'S05C'
  const rows = endpointTable ? ratios.filter(([degrees]) => degrees % 90 === 0) : ratios
  return <table className="geometry-study-table" data-testid={endpointTable ? 'b1-endpoint-table' : 'b1-review-table'}>
    <caption>{endpointTable ? '90°・0°・180°の三角比' : '0°から180°の主な三角比'}</caption>
    <thead><tr><th scope="col">角</th><th scope="col">正弦</th><th scope="col">余弦</th><th scope="col">正接</th></tr></thead>
    <tbody>{rows.map(([degrees, ...values]) => <tr key={degrees}>
      <th scope="row">{degrees}°</th>
      {values.map((value, index) => <td key={index}>{value === '未定義' ? value : <InlineMath math={value} />}</td>)}
    </tr>)}</tbody>
  </table>
}
