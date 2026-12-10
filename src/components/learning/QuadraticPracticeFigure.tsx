import type { ReactNode } from 'react'
import { quadraticRangeRows } from '../../data/mathPractice/quadraticFoundation'
import { piecewiseRows, quadraticGraphRows } from '../../data/mathPractice/quadraticGraphs'
import { useI18n } from '../../i18n/runtime'

type Point = [number, number]

function Plot({ title, extent, children }: {
  title: string
  extent: [number, number, number, number]
  children: (point: (x: number, y: number) => Point) => ReactNode
}) {
  const [minX, maxX, minY, maxY] = extent
  const scale = Math.min(284 / (maxX - minX), 144 / (maxY - minY))
  const point = (x: number, y: number): Point => [
    180 + (x - (minX + maxX) / 2) * scale,
    99 - (y - (minY + maxY) / 2) * scale,
  ]
  const [axisX, axisY] = point(0, 0)
  const [left, top] = point(minX, maxY)
  const [right, bottom] = point(maxX, minY)
  return (
    <figure className="math-practice-figure" data-testid="quadratic-practice-figure">
      <figcaption className="math-practice-figure__title">{title}</figcaption>
      <svg viewBox="0 0 360 198" role="img" aria-label={title} className="math-practice-figure__svg">
        <g stroke="currentColor" strokeWidth="1" opacity=".55">
          <line x1={left - 9} x2={right + 9} y1={axisY} y2={axisY} />
          <line x1={axisX} x2={axisX} y1={top - 9} y2={bottom + 9} />
        </g>
        <g fill="currentColor" fontSize="12">
          <text x={right + 12} y={axisY + 4}>x</text>
          <text x={axisX + 5} y={top - 8}>y</text>
          <text x={axisX - 11} y={axisY + 14}>O</text>
        </g>
        <g stroke="#17605e" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {children(point)}
        </g>
      </svg>
    </figure>
  )
}

function Marker({ at, label, open = false }: { at: Point; label: string; open?: boolean }) {
  const [x, y] = at
  return <g data-testid={open ? 'quadratic-open-endpoint' : 'quadratic-closed-point'}>
    <circle cx={x} cy={y} r={4} fill={open ? 'white' : '#17605e'} />
    <text x={x + 7} y={y - 6} fill="currentColor" stroke="none" fontSize="12">{label}</text>
  </g>
}

const inverseEndpoints = [
  ['a', '4', '1', '19'],
  ['1', '3', '0', '1'],
  ['1', '3', '1', '5'],
  ['0', '2', '−2', '4'],
]

export function QuadraticPracticeFigure({ questionId, targetId, resolved }: {
  questionId: string
  targetId: string
  resolved: ReadonlySet<string>
}) {
  const { text } = useI18n()
  const index = Number(targetId.slice(1)) - 1
  const has = (id: string) => resolved.has(targetId + '-' + id)
  const problemNumber = Number(questionId.split('-').at(-1))
  const parabola = quadraticGraphRows[problemNumber]?.[index]

  if (parabola && (has('vertex') || has('axis') || has('points'))) {
    const { a,p,q,d,original } = parabola
    const done = has('points')
    const move = Boolean(original) && has('shift')
    const left = Math.min(p - 1.5 * d, -1)
    const right = Math.max(p + 1.5 * d, 1)
    const ordinates = [0, q, q + a * (1.5*d)**2, ...(move ? [a * (1.5*d)**2] : [])]
    const title = text('放物線の軸・頂点・対称な点', '抛物线的对称轴、顶点与对称点')
    return <Plot title={title} extent={[left, right, Math.min(...ordinates)-1, Math.max(...ordinates)+1]}>{(point) => {
      const samples = (vertexX: number, vertexY: number) => Array.from({length: 51}, (_,i) => {
        const delta = (i-25) * 1.5*d/25
        return point(vertexX + delta, vertexY + a * delta**2).join(',')
      }).join(' ')
      const [axisX, axisTop] = point(p,Math.max(...ordinates))
      const [,axisBottom] = point(p,Math.min(...ordinates))
      return <>
        {(has('axis') || done) && <line x1={axisX} x2={axisX} y1={axisTop} y2={axisBottom} strokeDasharray="4 4" opacity=".55" />}
        {done && <polyline points={samples(p,q)} data-testid="quadratic-finished-curve" />}
        {done && move && <polyline points={samples(0,0)} strokeDasharray="4 4" opacity=".5" data-testid="quadratic-original-curve" />}
        {(has('vertex') || done) && <Marker at={point(p,q)} label={coordinateLabel(p,q)} />}
        {done && [-d,d].map((delta) => <Marker key={delta} at={point(p + delta,q+a*d**2)} label={coordinateLabel(p + delta,q+a*d**2)} />)}
      </>
    }}</Plot>
  }

  if (problemNumber === 143) {
    const branches = piecewiseRows[index]
    const visible = branches.filter((_,i) => has('piece-' + (i + 1)))
    if (!visible.length) return null
    const left = -2.5
    const right = 4
    const height = (branch: typeof branches[number], x: number) => branch.a*x*x + branch.b*x + branch.c
    const points = new Map<string,{ at: Point; open: boolean }>()
    visible.forEach((branch) => {
      const addEndpoint = (x: number | null, closed: boolean) => {
        if (x === null) return
        const y = height(branch,x)
        const label = coordinateLabel(x,y)
        if (closed || !points.has(label)) points.set(label,{ at: [x,y], open: !closed })
      }
      addEndpoint(branch.left, branch.closedLeft)
      addEndpoint(branch.right, branch.closedRight)
    })
    return <Plot title={text('式の範囲に沿ったグラフ', '各式在其定义域上的图像')} extent={[left,right,-9,7]}>{(point) => <>
      {visible.map((branch) => {
        const start = branch.left ?? left
        const end = branch.right ?? right
        const coordinates = Array.from({length:37},(_,i) => {
          const x = start + (end-start)*i/36
          return point(x,height(branch,x)).join(',')
        }).join(' ')
        return <polyline key={branch.condition} points={coordinates} data-testid="quadratic-piecewise-branch" />
      })}
      {Array.from(points,([label,endpoint]) => <Marker key={label} at={point(...endpoint.at)} label={label} open={endpoint.open} />)}
    </>}</Plot>
  }

  if (questionId === 'math-practice-128') {
    const [left, right, low, high] = inverseEndpoints[index]
    const increasing = has('matching') && (index === 0 || index === 3)
    const decreasing = has('matching') && index !== 0
    const title = text('定義域と値域の端', '定义域和值域的端点')
    return <figure className="math-practice-figure" data-testid="quadratic-practice-figure">
      <figcaption className="math-practice-figure__title">{title}</figcaption>
      <svg viewBox="0 0 320 138" role="img" aria-label={title} className="math-practice-figure__svg">
        <g fill="currentColor" fontSize="14" textAnchor="middle">
          <text x="92" y="23">{text('定義域', '定义域')}</text>
          <text x="228" y="23">{text('値域', '值域')}</text>
          <text x="66" y="61">{left}</text><text x="66" y="111">{right}</text>
          <text x="254" y="61">{low}</text><text x="254" y="111">{high}</text>
        </g>
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          <line x1="92" x2="92" y1="56" y2="106" /><line x1="228" x2="228" y1="56" y2="106" />
          <circle cx="92" cy="56" r="4" fill={index === 2 ? 'white' : 'currentColor'} />
          <circle cx="92" cy="106" r="4" fill="currentColor" />
          <circle cx="228" cy="56" r="4" fill="currentColor" />
          <circle cx="228" cy="106" r="4" fill={index === 2 ? 'white' : 'currentColor'} />
          {increasing && <path d="M 102 56 H 218 M 102 106 H 218" stroke="#17605e" data-testid="quadratic-increasing-match" />}
          {decreasing && <path d="M 102 56 L 218 106 M 102 106 L 218 56" stroke="#17605e" strokeDasharray={increasing ? '4 3' : undefined} data-testid="quadratic-decreasing-match" />}
        </g>
      </svg>
    </figure>
  }

  if (questionId === 'math-practice-124' && has('quadrant')) {
    const positions: Point[] = [[5, 2], [-3, -5], [-4, 6], [8, -3]]
    const [x, y] = positions[index]
    return <Plot title={text('正答した点の位置', '答对的点的位置')} extent={[-5, 9, -6, 7]}>
      {(point) => <Marker at={point(x, y)} label={'(' + x + ', ' + y + ')'} />}
    </Plot>
  }

  if (questionId === 'math-practice-125') {
    const title = text('確定した点とグラフ', '已确定的点与图像')
    if (index === 0 && has('y-intercept')) {
      return <Plot title={title} extent={[-2, 3, -5, 4]}>{(point) => {
        const [x1,y1] = point(-1.5,-5)
        const [x2,y2] = point(3,4)
        return <>
          {has('x-intercept') && <line x1={x1} y1={y1} x2={x2} y2={y2} data-testid="quadratic-finished-curve" />}
          <Marker at={point(0,-2)} label="(0, −2)" />
          {has('x-intercept') && <Marker at={point(1,0)} label="(1, 0)" />}
        </>
      }}</Plot>
    }
    if (index === 1 && has('vertex')) {
      return <Plot title={title} extent={[-3, 3, -6, 2]}>{(point) => <>
        {has('opening') && <polyline data-testid="quadratic-finished-curve" points={
          Array.from({ length: 51 }, (_, i) => -1.7 + i * 3.4 / 50)
            .map((x) => point(x, -2 * x * x).join(',')).join(' ')
        } />}
        <Marker at={point(0,0)} label="(0, 0)" />
        {has('symmetric-points') && <><Marker at={point(-1,-2)} label="(−1, −2)" /><Marker at={point(1,-2)} label="(1, −2)" /></>}
      </>}</Plot>
    }
  }

  if (questionId === 'math-practice-126' && has('boundary-values')) {
    const row = quadraticRangeRows[index]
    const left = row.left ?? row.right! - 7
    const right = row.right ?? row.left! + 5
    const height = (x: number) => row.m * x + row.b
    const extents: [number, number, number, number] = [
      Math.min(0, left) - 1.2, Math.max(0, right) + 1.2,
      Math.min(0, height(left), height(right)) - 1, Math.max(0, height(left), height(right)) + 1,
    ]
    return <Plot title={text('端点と定義域のグラフ', '端点与定义域上的图像')} extent={extents}>{(point) => {
      const start = point(left, height(left))
      const end = point(right, height(right))
      const arrow = (tip: Point, opposite: Point) => {
        const direction = Math.atan2(tip[1] - opposite[1], tip[0] - opposite[0])
        const arms = [direction - .55, direction + .55].map((angle) =>
          [tip[0] - 10 * Math.cos(angle), tip[1] - 10 * Math.sin(angle)].join(','))
        return <polyline points={[arms[0], tip.join(','), arms[1]].join(' ')} />
      }
      return <>
        {has('range') && <>
          <line x1={start[0]} y1={start[1]} x2={end[0]} y2={end[1]} data-testid="quadratic-finished-curve" />
          {row.left === null && arrow(start, end)}
          {row.right === null && arrow(end, start)}
        </>}
        {row.left !== null && <Marker at={start} label={'(' + left + ', ' + height(left) + ')'} open={row.openLeft} />}
        {row.right !== null && <Marker at={end} label={'(' + right + ', ' + height(right) + ')'} open={row.openRight} />}
      </>
    }}</Plot>
  }

  return null
}

function coordinateLabel(x: number, y: number) {
  const display = (value: number) => {
    for (const base of [1,2,3,4,8]) {
      const numerator = Math.round(value*base)
      if (Math.abs(value*base - numerator) < 1e-8) return base === 1 ? String(numerator) : numerator + '/' + base
    }
    return String(Math.round(value*100)/100)
  }
  return '(' + display(x) + ', ' + display(y) + ')'
}
