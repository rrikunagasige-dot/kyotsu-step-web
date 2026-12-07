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
type PlotValue = { x: number; label?: string; side?: 'left' | 'right' }
type ValueGate = PlotValue & { answerId: string }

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

const reviewPlotGates: Readonly<Record<string, {
  positionIds: readonly string[]
  values: readonly ValueGate[]
}>> = {
  's1-1': {
    positionIds: ['qf2-s1-1-3'],
    values: [
      { answerId: 'qf2-s1-1-4', x: 4, label: '16' },
      { answerId: 'qf2-s1-1-5', x: 2, label: '12', side: 'right' },
      { answerId: 'qf2-s1-1-5', x: 6, label: '12' },
    ],
  },
  's1-2': {
    positionIds: ['qf2-s1-2-4'],
    values: [
      { answerId: 'qf2-s1-2-5', x: -2, label: '7', side: 'right' },
      { answerId: 'qf2-s1-2-6', x: -1 / 3, label: '−4/3' },
    ],
  },
  's1-3': {
    positionIds: ['qf2-s1-3-endpoints'],
    values: [
      { answerId: 'qf2-s1-3-5', x: 3, label: '12' },
      { answerId: 'qf2-s1-3-6', x: 1, label: '2', side: 'right' },
    ],
  },
  s2: {
    positionIds: ['qf2-s2-4', 'qf2-s2-5'],
    values: [{ answerId: 'qf2-s2-5', x: 2, label: '−3' }],
  },
  s3: {
    positionIds: ['qf2-s3-7', 'qf2-s3-8', 'qf2-s3-9'],
    values: [
      { answerId: 'qf2-s3-9', x: -1, label: '−3', side: 'right' },
      { answerId: 'qf2-s3-9', x: 1, label: '5' },
      { answerId: 'qf2-s3-9', x: 2, label: '3' },
    ],
  },
}

export function hasQuadraticExtremaFigure(problem: string) {
  return problem === 'q17' || Boolean(figures[problem]?.length)
}

function IntervalFigure({ problem, domain, boundaryNotes, reviewProse }:
  { problem: string; domain: readonly [number, number | 'a']; boundaryNotes?: readonly string[]; reviewProse?: boolean }) {
  const [left, right] = domain
  const captionId = useId()
  return <figure className="extrema-figure" data-testid={problem + '-interval'}>
    <svg className="extrema-plot" viewBox="0 0 360 65" role="img" aria-label={'定義域 ' + left + ' 以上 ' + right + ' 以下'}
      aria-describedby={reviewProse && boundaryNotes ? captionId : undefined}>
      <path className="extrema-axes" d="M 20 24 H 330" />
      <path className="extrema-curve" d="M 66 24 H 285" />
      <circle className="extrema-dot" cx="66" cy="24" r="4" />
      <circle className="extrema-dot" cx="285" cy="24" r="4" />
      <text x="66" y="49" textAnchor="middle">{displayNumber(left)}</text>
      <text x="285" y="49" textAnchor="middle">{right === 'a' ? right : displayNumber(right)}</text>
      <text x="337" y="29">x</text>
    </svg>
    {boundaryNotes && <figcaption id={captionId}>{boundaryNotes.map(note => <div key={note}>{note}</div>)}</figcaption>}
  </figure>
}

function displayNumber(value: number) {
  return new Map([[-1 / 3, '−1/3'], [-4 / 3, '−4/3'], [3 / 4, '3/4'], [15 / 8, '15/8']]).get(value)
    ?? String(Math.round(value * 1000) / 1000).replace('-', '−')
}

function RealPlot({ plot, revealed, axisKnown, values = [], markEndpoints = true, answerDescription, descriptionId }:
  { plot: Plot; revealed: boolean; axisKnown: boolean; values?: readonly PlotValue[]; markEndpoints?: boolean; answerDescription?: string; descriptionId?: string }) {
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
  const title = plot.open ? '放物線と定義域。定義域内を実線で示す。両端は含まない。'
    : plot.domain ? '放物線と定義域。定義域内を実線で示す。' : '放物線と対称軸'

  return <svg className="extrema-plot" viewBox="0 0 360 202" role="img" aria-labelledby={uid} aria-describedby={descriptionId}>
    <title id={uid}>{title}{answerDescription}</title>
    <defs><clipPath id={`${uid}-area`}><rect x="27" y="20" width="307" height="140" /></clipPath></defs>
    <g clipPath={`url(#${uid}-area)`}>
      {plot.domain && <rect className="extrema-domain" x={sx(lower)} y="20" width={sx(upper) - sx(lower)} height="140" />}
      <path className="extrema-axes" d={`M 28 ${sy(0)} H 331 M ${sx(0)} 158 V 23`} />
      <path className="extrema-axis-guide" d={`M ${sx(axis)} 25 V 156`} />
      {plot.domain && <path className="extrema-curve extrema-curve--outside" d={path(xmin, xmax)} />}
      <path className="extrema-curve" d={path(plot.domain ? lower : xmin, plot.domain ? upper : xmax)} />
      {markEndpoints && plot.domain && [lower, upper].map(x => <circle key={x} className={plot.open ? 'extrema-dot extrema-dot--open' : 'extrema-dot'} cx={sx(x)} cy={sy(value(x))} r="3.5" />)}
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
    {values.map(({ x, label, side }) => <g key={x}>
      <circle className="extrema-dot" cx={sx(x)} cy={sy(value(x))} r="4" />
      {label && <text x={sx(x) + (side === 'right' ? 8 : -8)} y={sy(value(x)) - 7}
        textAnchor={side === 'right' ? 'start' : 'end'}>{label}</text>}
    </g>)}
  </svg>
}

function DiagramView({ kind, lengthsKnown, revision3 = false, describeLengths = false, descriptionId }:
  { kind: Diagram; lengthsKnown: boolean; revision3?: boolean; describeLengths?: boolean; descriptionId?: string }) {
  const foldDescription = '幅12センチの板を直角に折った断面の模式図' + (describeLengths
    ? '。端から折る位置までがxセンチ。もう一方は' + (lengthsKnown ? '12からxを引いた長さ。' : '残りの長さ。')
    : '')
  if (kind === 'fold') return <svg className="extrema-plot" viewBox="0 0 360 175" role="img" aria-label={foldDescription}>
    <path className="extrema-diagram-fill" d="M 166 125 L 62 73 L 208 41 Z" />
    <path className="extrema-curve" d="M 62 73 L 166 125 L 208 41" />
    <path className="extrema-axis-guide" d="M 62 73 L 208 41" />
    <path className="extrema-axes" d="M 158 121 L 162 113 L 170 117" />
    <text x="68" y="118">x cm</text><text x="224" y="94">{lengthsKnown ? '(12 − x) cm' : revision3 ? '残りの長さ' : '残りの辺'}</text><text x="180" y="151">直角</text>
  </svg>
  return <svg className="extrema-plot" viewBox="0 0 360 175" role="img" aria-label="長方形ABCDの辺BC上のPと、辺CD上のQの模式図"
    aria-describedby={descriptionId}>
    <path className="extrema-diagram-fill" d="M 169 130 H 292 V 89 Z" />
    <path className="extrema-axes" d="M 61 34 H 292 V 130 H 61 Z" />
    <path className="extrema-curve" d="M 169 130 L 292 89" />
    {revision3 && <path className="extrema-axes" d="M 281 130 V 119 H 292" />}
    <circle className="extrema-dot" cx="169" cy="130" r="4" /><circle className="extrema-dot" cx="292" cy="89" r="4" />
    <text x="46" y="31">A</text><text x="46" y="146">B</text><text x="293" y="145">C</text><text x="293" y="29">D</text>
    <text x="168" y="148">P →</text><text x="300" y="92">Q ↑</text><text x="145" y="23">10 cm</text><text x="17" y="84">5 cm</text>
    <text x="225" y="124">PC</text><text x="269" y="115">CQ</text>
  </svg>
}

function ApplicationFigures({ problem, unitId, resolvedIds, part, reviewProse }:
  { problem: 'q18' | 's6'; unitId: string; resolvedIds: ReadonlySet<string>; part?: 'diagram' | 'graph'; reviewProse?: boolean }) {
  const isFold = problem === 'q18'
  const positionKnown = resolvedIds.has(isFold ? 'qf2-q18-5' : 'qf2-s6-7')
  const valueKnown = resolvedIds.has(isFold ? 'qf2-q18-6' : 'qf2-s6-8')
  const pcKnown = resolvedIds.has('qf2-s6-1')
  const cqKnown = resolvedIds.has('qf2-s6-2')
  const captionId = useId()
  const [diagram, graph] = figures[problem] as readonly [Diagram, Plot]
  return <>
    {part !== 'graph' && <figure className="extrema-figure" data-testid={`${problem}-figure-1`}>
      <DiagramView kind={diagram} lengthsKnown={resolvedIds.has('qf2-q18-1')} revision3 describeLengths={isFold && part === 'diagram'}
        descriptionId={reviewProse ? captionId + '-diagram' : undefined} />
      {isFold ? <figcaption>折る前の板幅は12 cmです。折った二辺の長さを合わせると板幅になります。</figcaption>
        : (reviewProse || pcKnown || cqKnown) && <figcaption id={captionId + '-diagram'}>
          {reviewProse && <div>Pは辺BC、Qは辺CD上を進みます。</div>}
          {pcKnown && <div><TypesetInlineMath latex="PC=10-2t" sourceId="s6-pc" unitId={unitId} /> cm</div>}
          {cqKnown && <div><TypesetInlineMath latex="CQ=t" sourceId="s6-cq" unitId={unitId} /> cm</div>}
        </figcaption>}
    </figure>}
    {part !== 'diagram' && positionKnown && <figure className="extrema-figure" data-testid={`${problem}-figure-2`}>
      <RealPlot plot={graph} revealed={false} axisKnown
        answerDescription={isFold && part === 'graph' ? '対称軸はxが6。' + (valueKnown ? '頂点での断面積は18平方センチメートル。' : '') : undefined}
        descriptionId={reviewProse ? captionId + '-graph' : undefined}
        values={valueKnown ? [{ x: graph.vertex[0], label: isFold ? '18' : '20' }] : []} />
      <figcaption id={captionId + '-graph'}>
        {isFold ? '実線が定義域内。白丸の両端は含みません。'
          : reviewProse ? '横軸は時刻、縦軸は距離の二乗です。' : '実線が定義域内。両端を含みます。'}
        {valueKnown && <div>{isFold ? '最大面積 18 cm²' : '距離の二乗の最小値 20 cm²'}</div>}
      </figcaption>
    </figure>}
  </>
}

function ReviewPlot({ id, plot, values, heading, caption, reviewProse, answerDescription }:
  { id: string; plot: Plot; values: readonly PlotValue[]; heading?: string; caption?: string; reviewProse?: boolean; answerDescription?: string }) {
  const captionId = useId()
  return <figure className="extrema-figure" data-testid={id}>
    {heading && <figcaption id={captionId}><strong>{heading}</strong>{caption && <div>{caption}</div>}</figcaption>}
    <RealPlot plot={plot} revealed={false} axisKnown markEndpoints={false} values={values}
      descriptionId={reviewProse && (heading || caption) ? captionId : undefined} answerDescription={answerDescription} />
    {!heading && caption && <figcaption id={captionId}>{caption}</figcaption>}
  </figure>
}

const reviewFigureCopy: Readonly<Record<string, string>> = {
  's1-1': '実線は、考えている範囲 2≤x≤6 の部分です。',
  's1-2': '両端は区間に含まれます。左端と右端を、軸までの距離で比べます。',
  's1-3': '考える区間は軸より右にあります。実線の左右の端で値を求めます。',
  s2: '与えられた頂点 (2, −3) を持つ放物線です。',
  s3: '実線は −1≤x≤2 の部分です。頂点で最大になり、軸から遠い左端で最小になります。',
}

type ReviewFigurePlacement = 'setup' | number

function FixedReviewFigure({ problem, resolvedIds, reviewProse, placement }: {
  problem: string; resolvedIds: ReadonlySet<string>; reviewProse?: boolean; placement?: ReviewFigurePlacement
}) {
  const [plot] = figures[problem]
  if (typeof plot === 'string') return null
  const gates = reviewPlotGates[problem]
  if (placement === 'setup' || !gates.positionIds.every(id => resolvedIds.has(id))) {
    if (placement === 1) return null
    return plot.domain ? <IntervalFigure problem={problem} domain={plot.domain} /> : null
  }
  const values = gates.values.filter(({ answerId }) => resolvedIds.has(answerId))
  let caption = plot.domain ? '定義域内を実線で示します。両端を含みます。' : '条件を満たす放物線。頂点は (2, −3)。'
  if (reviewProse) caption = reviewFigureCopy[problem] ?? caption
  if (problem === 's3') caption += ' f(−1)＝−3、f(1)＝5、f(2)＝3。'
  const answerDescription = reviewProse && problem.startsWith('s1-')
    ? values.map(({ x, label }) => `xが${displayNumber(x)}のときの値は${label}。`).join('')
    : undefined
  return <ReviewPlot id={problem + '-figure-1'} plot={plot} values={values} caption={caption}
    reviewProse={reviewProse} answerDescription={answerDescription} />
}

function MovingEndpointReviewFigures({ resolvedIds, describeExample, reviewProse, placement }: {
  resolvedIds: ReadonlySet<string>
  describeExample?: boolean
  reviewProse?: boolean
  placement?: ReviewFigurePlacement
}) {
  const [beforeAxis, afterAxis, equal, beyond] = figures.s4 as readonly [Plot, Plot, Plot, Plot]
  const maximumKnown = ['qf2-s4-2', 'qf2-s4-3', 'qf2-s4-4'].every(id => resolvedIds.has(id))
  const minimumKnown = ['qf2-s4-8', 'qf2-s4-9', 'qf2-s4-10', 'qf2-s4-11'].every(id => resolvedIds.has(id))
  const newHeadings = ['軸が区間の右にある場合', '軸が区間に入る場合', '左端の値が小さい', '両端が等しい', '右端の値が小さい']
  const draw = (plot: Plot, number: number, heading: string, answerId: string, inputs: number[], position: string, value: string) => {
    if (placement !== undefined && placement !== number) return null
    const valueKnown = resolvedIds.has(answerId)
    return <ReviewPlot id={'s4-figure-' + number}
      plot={{ ...plot, frame: [0, 1.5], axisLabel: '軸 1/2' }}
      values={valueKnown ? inputs.map(x => ({ x })) : []}
      heading={reviewProse ? newHeadings[number - 1] : heading}
      reviewProse={reviewProse}
      caption={(reviewProse ? heading.split('　')[1] + '。' : '') + position + (valueKnown ? ' ' + value : '')} />
  }
  return <>
    {(placement === undefined || placement === 'setup') && <IntervalFigure problem="s4" domain={[0, 'a']} />}
    {maximumKnown && <>
      {draw(beforeAxis, 1, '最大を取る位置　0＜a＜1/2', 'qf2-s4-5', [.25], '右端 x＝a。', '最大値 −2a²＋2a。')}
      {draw(afterAxis, 2, '最大を取る位置　a≥1/2', 'qf2-s4-6', [.5], '軸の x＝1/2。a＝1/2 では軸と右端が重なります。', '最大値 1/2。')}
    </>}
    {(minimumKnown || typeof placement === 'number') && <>
      {(placement === undefined || resolvedIds.has('qf2-s4-9')) &&
        draw(afterAxis, 3, '最小を取る位置　0＜a＜1', 'qf2-s4-12', [0],
          (describeExample ? (reviewProse ? 'この図は a＝3/4 の例です。' : '図は a＝3/4 の例。') : '') + '左端 x＝0。', '最小値 0。')}
      {(placement === undefined || resolvedIds.has('qf2-s4-10')) &&
        draw(equal, 4, '最小を取る位置　a＝1', 'qf2-s4-13', [0, 1], '両端 x＝0、1。', '最小値 0。')}
      {(placement === undefined || resolvedIds.has('qf2-s4-11')) &&
        draw(beyond, 5, '最小を取る位置　a＞1', 'qf2-s4-14', [1.5], '右端 x＝a。', '最小値 −2a²＋2a。')}
    </>}
  </>
}

function MovingAxisReviewFigures({ resolvedIds, reviewProse, placement }: {
  resolvedIds: ReadonlySet<string>; reviewProse?: boolean; placement?: ReviewFigurePlacement
}) {
  const [beforeInterval, withinInterval, afterInterval] = figures['s5-2'] as readonly [Plot, Plot, Plot]
  const boundariesKnown = resolvedIds.has('qf2-s5-2-1') && resolvedIds.has('qf2-s5-2-2')
  const draw = (plot: Plot, number: number, heading: string, x: number, positionId: string, valueId: string, position: string, value: string) => {
    if ((placement !== undefined && placement !== number) || !resolvedIds.has(positionId)) return null
    const valueKnown = resolvedIds.has(valueId)
    return <ReviewPlot id={'s5-2-figure-' + number}
      plot={{ ...plot, frame: [-1, 3], axisLabel: '軸 a' }}
      heading={heading} values={valueKnown ? [{ x }] : []} reviewProse={reviewProse}
      caption={'最小になる位置 ' + position + (valueKnown ? '、最小値 ' + value + '。' : '。')} />
  }
  return <>
    {(placement === undefined || placement === 'setup') && <IntervalFigure problem="s5-2" domain={[0, 2]} reviewProse={reviewProse} boundaryNotes={boundariesKnown
      ? reviewProse
        ? ['a＝0 で軸が左端、a＝2 で軸が右端と重なります。']
        : ['a＝0 では軸と左端が重なります。', 'a＝2 では軸と右端が重なります。']
      : undefined} />}
    {boundariesKnown && <>
      {draw(beforeInterval, 1, '軸が区間の左　a＜0', 0, 'qf2-s5-2-3', 'qf2-s5-2-6', 'x＝0', 'a²＋1')}
      {draw(withinInterval, 2, '軸が区間内　0≤a＜2', 1, 'qf2-s5-2-4', 'qf2-s5-2-7', 'x＝a', '1')}
      {draw(afterInterval, 3, '軸が右端以上　a≥2', 2, 'qf2-s5-2-5', 'qf2-s5-2-8', 'x＝2', 'a²−4a＋5')}
    </>}
  </>
}

export function QuadraticExtremaFigures({ problem, unitId, completed, revealed, intervalOnly = false, resolvedIds, part, describeEndpointExample, reviewProse, placement }:
  { problem: string; unitId: string; completed: number; revealed: boolean; intervalOnly?: boolean; resolvedIds?: ReadonlySet<string>; part?: 'diagram' | 'graph'; describeEndpointExample?: boolean; reviewProse?: boolean; placement?: ReviewFigurePlacement }) {
  if (resolvedIds) {
    if (problem === 'q18' || problem === 's6') return <ApplicationFigures problem={problem} unitId={unitId} resolvedIds={resolvedIds}
      part={placement === undefined ? part : placement === 'setup' ? 'diagram' : 'graph'} reviewProse={reviewProse} />
    if (problem === 's4') return <MovingEndpointReviewFigures resolvedIds={resolvedIds} describeExample={describeEndpointExample} reviewProse={reviewProse} placement={placement} />
    if (problem === 's5-2') return <MovingAxisReviewFigures resolvedIds={resolvedIds} reviewProse={reviewProse} placement={placement} />
    if (reviewPlotGates[problem]) return <FixedReviewFigure problem={problem} resolvedIds={resolvedIds} reviewProse={reviewProse} placement={placement} />
  }
  const group = problem === 'q17' ? [movingRightEndpoint[Math.max(0, Math.min(2, completed - 1))]] : figures[problem] ?? []
  const first = group[0]
  if (intervalOnly && typeof first === 'object' && first.domain) return <IntervalFigure problem={problem} domain={first.domain} />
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
