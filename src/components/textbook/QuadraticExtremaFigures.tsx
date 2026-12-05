import { useId } from 'react'
import { TypesetInlineMath } from './TypesetFormula'

type Plot = {
  vertex: readonly [number, number]
  coefficient: number
  domain?: readonly [number, number]
  open?: boolean
  caption?: string
  symbolic?: boolean
  axes?: readonly [string, string]
  frame?: readonly [number, number]
  axisLabel?: string
}
type Diagram = 'fold' | 'motion'
type Figure = Plot | Diagram

const figures: Record<string, readonly Figure[]> = {
  'q14-1': [{ vertex: [2, -5], coefficient: 2 }],
  'q14-2': [{ vertex: [1, 3], coefficient: -3 }],
  'q15-1': [{ vertex: [3, 20], coefficient: -2, domain: [-1, 2] }],
  'q15-2': [{ vertex: [3, 14], coefficient: -1, domain: [1, 4] }],
  'q15-3': [{ vertex: [-1, -1], coefficient: 2, domain: [0, 3] }],
  'q15-4': [{ vertex: [4, -16], coefficient: 1, domain: [2, 6] }],
  'q15-5': [{ vertex: [-1, 4], coefficient: -1, domain: [-2, 1], open: true }],
  q16: [{ vertex: [1, -5], coefficient: 1, domain: [-2, 3] }],
  q18: ['fold', { vertex: [6, 18], coefficient: -.5, domain: [0, 12], open: true, axes: ['x (cm)', '面積 (cm²)'] }],
  's1-1': [{ vertex: [4, 16], coefficient: -1, domain: [2, 6] }],
  's1-2': [{ vertex: [-1 / 3, -4 / 3], coefficient: 3, domain: [-2, 0] }],
  's1-3': [{ vertex: [3 / 4, 15 / 8], coefficient: 2, domain: [1, 3] }],
  s2: [{ vertex: [2, -3], coefficient: 1 }],
  s3: [{ vertex: [1, 5], coefficient: -2, domain: [-1, 2] }],
  s4: [
    { vertex: [.5, .5], coefficient: -2, domain: [0, .25], symbolic: true, caption: '$0<a<1/2$' },
    { vertex: [.5, .5], coefficient: -2, domain: [0, .75], symbolic: true, caption: '$1/2≤a<1$' },
    { vertex: [.5, .5], coefficient: -2, domain: [0, 1], symbolic: true, caption: '$a=1$' },
    { vertex: [.5, .5], coefficient: -2, domain: [0, 1.5], symbolic: true, caption: '$a>1$' },
  ],
  's5-2': [
    { vertex: [-.75, 1], coefficient: 1, domain: [0, 2], symbolic: true, caption: '$a<0$' },
    { vertex: [1, 1], coefficient: 1, domain: [0, 2], symbolic: true, caption: '$0≤a<2$' },
    { vertex: [2.75, 1], coefficient: 1, domain: [0, 2], symbolic: true, caption: '$a≥2$' },
  ],
  s6: ['motion', { vertex: [4, 20], coefficient: 5, domain: [0, 5], axes: ['t (秒)', 'PQ² (cm²)'] }],
}

const axisKnownAfter: Record<string, number> = {
  'q15-1': 2, 'q15-2': 2, 'q15-3': 3, 'q15-4': 1, 'q15-5': 2, q16: 2, q17: 1, q18: 5,
  's1-1': 1, 's1-2': 3, 's1-3': 1, s3: 1, s4: 1, s6: 7,
}
const movingRightEndpoint: readonly Plot[] = [
  { vertex: [2, 5], coefficient: 1, domain: [0, 1.4], frame: [0, 3], symbolic: true, axisLabel: '軸 2', caption: '模式図　右端が軸の左にある場合（0＜a＜2）' },
  { vertex: [2, 5], coefficient: 1, domain: [0, 2], frame: [0, 3], symbolic: true, axisLabel: '軸 2', caption: '模式図　右端を a＝2 とした場合' },
  { vertex: [2, 5], coefficient: 1, domain: [0, 2.8], frame: [0, 3], symbolic: true, axisLabel: '軸 2', caption: '模式図　右端が軸の右にある場合（a＞2）' },
]

function displayNumber(value: number) {
  return new Map([[-1 / 3, '−1/3'], [-4 / 3, '−4/3'], [3 / 4, '3/4'], [15 / 8, '15/8']]).get(value)
    ?? String(Math.round(value * 1000) / 1000).replace('-', '−')
}

function RealPlot({ plot, revealed, axisKnown }: { plot: Plot; revealed: boolean; axisKnown: boolean }) {
  const uid = useId()
  const [axis, vertical] = plot.vertex
  const value = (x: number) => plot.coefficient * (x - axis) ** 2 + vertical
  const [lower, upper] = plot.domain ?? [axis - 2, axis + 2]
  const [frameLower, frameUpper] = plot.frame ?? [lower, upper]
  const xmin = Math.min(0, frameLower, axis) - .45
  const xmax = Math.max(0, frameUpper, axis) + .45
  const yCandidates = [0, vertical, value(frameLower), value(frameUpper)]
  const ySpan = Math.max(1, Math.max(...yCandidates) - Math.min(...yCandidates))
  const ymin = Math.min(...yCandidates) - ySpan * .2
  const ymax = Math.max(...yCandidates) + ySpan * .2
  const sx = (x: number) => 28 + (x - xmin) / (xmax - xmin) * 303
  const sy = (y: number) => 158 - (y - ymin) / (ymax - ymin) * 134
  const path = (from: number, to: number) => Array.from({ length: 65 }, (_, index) => {
    const x = from + (to - from) * index / 64
    return `${index ? 'L' : 'M'} ${sx(x).toFixed(2)} ${sy(value(x)).toFixed(2)}`
  }).join(' ')

  return <svg className="extrema-plot" viewBox="0 0 360 202" role="img" aria-labelledby={uid}>
    <title id={uid}>{plot.domain ? '放物線と定義域。定義域内を実線で示す。' : '放物線と対称軸'}{plot.open ? ' 両端は含まない。' : ''}</title>
    <defs><clipPath id={`${uid}-area`}><rect x="27" y="20" width="307" height="140" /></clipPath></defs>
    <g clipPath={`url(#${uid}-area)`}>
      {plot.domain && <rect className="extrema-domain" x={sx(lower)} y="20" width={sx(upper) - sx(lower)} height="140" />}
      <path className="extrema-axes" d={`M 28 ${sy(0)} H 331 M ${sx(0)} 158 V 23`} />
      <path className="extrema-axis-guide" d={`M ${sx(axis)} 25 V 156`} />
      {plot.domain && <path className="extrema-curve extrema-curve--outside" d={path(xmin, xmax)} />}
      <path className="extrema-curve" d={path(plot.domain ? lower : xmin, plot.domain ? upper : xmax)} />
      {plot.domain && [lower, upper].map(x => <circle key={x} className={plot.open ? 'extrema-dot extrema-dot--open' : 'extrema-dot'} cx={sx(x)} cy={sy(value(x))} r="3.5" />)}
      {revealed && axis >= lower && axis <= upper && <circle className="extrema-dot" cx={sx(axis)} cy={sy(vertical)} r="4" />}
    </g>
    {plot.axes ? <>
      <text x="330" y="17" textAnchor="end">{plot.axes[0]}</text>
      <text x="28" y="17">{plot.axes[1]}</text>
    </> : <><text x="337" y={sy(0) + 4}>x</text><text x={sx(0) - 5} y="17">y</text></>}
    {(revealed || axisKnown) && <text x={sx(axis)} y="194" textAnchor="middle" data-testid="extrema-axis-label">
      {plot.axisLabel ?? (plot.symbolic ? '軸' : `軸 ${displayNumber(axis)}`)}
    </text>}
    {plot.domain && <>
      <text x={sx(lower) - 3} y="179" textAnchor="end">{plot.symbolic ? '左端' : displayNumber(lower)}</text>
      <text x={sx(upper) + 3} y="179" textAnchor="start">{plot.symbolic ? '右端' : displayNumber(upper)}</text>
    </>}
  </svg>
}

function DiagramView({ kind, lengthsKnown }: { kind: Diagram; lengthsKnown: boolean }) {
  if (kind === 'fold') return <svg className="extrema-plot" viewBox="0 0 360 175" role="img" aria-label="幅12センチの板を直角に折った断面の模式図">
    <path className="extrema-diagram-fill" d="M 166 125 L 62 73 L 208 41 Z" />
    <path className="extrema-curve" d="M 62 73 L 166 125 L 208 41" />
    <path className="extrema-axis-guide" d="M 62 73 L 208 41" />
    <path className="extrema-axes" d="M 158 121 L 162 113 L 170 117" />
    <text x="68" y="118">x cm</text><text x="224" y="94">{lengthsKnown ? '(12 − x) cm' : '残りの辺'}</text><text x="180" y="151">直角</text>
  </svg>
  return <svg className="extrema-plot" viewBox="0 0 360 175" role="img" aria-label="長方形ABCDの辺BC上のPと、辺CD上のQの模式図">
    <path className="extrema-diagram-fill" d="M 169 130 H 292 V 89 Z" />
    <path className="extrema-axes" d="M 61 34 H 292 V 130 H 61 Z" />
    <path className="extrema-curve" d="M 169 130 L 292 89" />
    <circle className="extrema-dot" cx="169" cy="130" r="4" /><circle className="extrema-dot" cx="292" cy="89" r="4" />
    <text x="46" y="31">A</text><text x="46" y="146">B</text><text x="293" y="145">C</text><text x="293" y="29">D</text>
    <text x="168" y="148">P →</text><text x="300" y="92">Q ↑</text><text x="145" y="23">10 cm</text><text x="17" y="84">5 cm</text>
    <text x="225" y="124">PC</text><text x="269" y="115">CQ</text>
  </svg>
}

export function QuadraticExtremaFigures({ problem, unitId, completed, revealed }:
  { problem: string; unitId: string; completed: number; revealed: boolean }) {
  const group = problem === 'q17' ? [movingRightEndpoint[Math.max(0, Math.min(2, completed - 1))]] : figures[problem] ?? []
  const axisKnown = completed >= (axisKnownAfter[problem] ?? Infinity)
  const vertexKnown = revealed || (problem === 's6' && completed >= 8)
  let figureCount = group.length
  if (problem === 's4' && !revealed) figureCount = completed < 1 ? 1 : completed < 8 ? 2 : 4
  if (problem === 'q18' && completed < 3) figureCount = 1
  if (problem === 's6' && completed < 4) figureCount = 1
  const visible = group.slice(0, figureCount)
  return visible.map((figure, index) => {
    const id = `${problem}-figure-${index + 1}`
    let plot = typeof figure === 'string' ? undefined : figure
    if (plot && problem === 's4') {
      plot = { ...plot, frame: [0, 1.5] }
      if (index === 1 && completed < 6) {
        plot = { ...plot, domain: [0, .5], caption: completed >= 2
          ? '模式図　a＝1/2 では右端と頂点が重なる' : '模式図　右端が頂点に重なるところ' }
      }
    }
    if (plot && problem === 's5-2') {
      plot = { ...plot, frame: [-1, 3] }
      if (completed < 2 && index > 0) {
        plot = { ...plot, vertex: [index === 1 ? 0 : 2, 1], caption: index === 1
          ? '軸が左端に重なる模式図' : '軸が右端に重なる模式図' }
      }
    }
    const showCase = problem === 'q17' || problem === 's5-2' || (problem === 's4' && (completed >= 2 || index === 1))
    const exampleCaption = problem === 'q17' && !axisKnown ? '模式図　右端が軸の左にある例' : plot?.caption
    const caption = (revealed || showCase ? exampleCaption : undefined) ?? (plot?.domain
      ? plot.open ? '実線が定義域内。白丸の両端は含みません。' : '定義域内を実線で示します。'
      : undefined)
    const vertex = vertexKnown && plot && !plot.symbolic
      ? `頂点 (${displayNumber(plot.vertex[0])}, ${displayNumber(plot.vertex[1])})` : undefined
    const endpoints = revealed && plot?.domain && !plot.symbolic
      ? plot.domain.map(x => `(${displayNumber(x)}, ${displayNumber(plot.coefficient * (x - plot.vertex[0]) ** 2 + plot.vertex[1])})`).join('、')
      : undefined
    const boundary = problem === 's5-2' && completed >= 2 && index > 0
      ? index === 1 ? 'a＝0 では軸と左端が重なります。' : 'a＝2 では軸と右端が重なります。'
      : undefined
    return <figure className="extrema-figure" key={id} data-testid={id}>
      {typeof figure === 'string' ? <DiagramView kind={figure} lengthsKnown={completed > 0} />
        : plot && <RealPlot plot={plot} revealed={vertexKnown} axisKnown={axisKnown || (problem === 's5-2' && index > 0 && completed < 2)} />}
      {figure === 'fold' && <figcaption>折る前の板幅は12 cmです。折った二辺の長さを合わせると板幅になります。</figcaption>}
      {(caption || vertex || endpoints || boundary) && <figcaption>
        {caption?.startsWith('$') ? <TypesetInlineMath latex={caption.slice(1, -1)} sourceId={`${id}-caption`} unitId={unitId} /> : caption}
        {vertex && <div>{vertex}</div>}
        {endpoints && <div>{plot?.open ? '含まない端点' : '端点'} {endpoints}</div>}
        {boundary && <div>{boundary}</div>}
      </figcaption>}
    </figure>
  })
}
