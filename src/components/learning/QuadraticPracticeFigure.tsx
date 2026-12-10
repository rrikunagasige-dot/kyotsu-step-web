import type { ReactNode } from 'react'
import { quadraticRangeRows } from '../../data/mathPractice/quadraticFoundation'
import { piecewiseRows, quadraticGraphRows } from '../../data/mathPractice/quadraticGraphs'
import { extremaIntervals } from '../../data/mathPractice/quadraticExtrema'
import { determinationFigures } from '../../data/mathPractice/quadraticDetermination'
import { equationDiscriminantFigures } from '../../data/mathPractice/quadraticEquations'
import { intersectionFigures } from '../../data/mathPractice/quadraticIntersections'
import { QuadraticInequalityFigure } from './QuadraticInequalityFigure'
import { absoluteValueFigures } from '../../data/mathPractice/quadraticAbsoluteValues'
import { useI18n } from '../../i18n/runtime'

type Point = [number, number]

function Plot({ title, extent, children, axisLabels = ['x', 'y'] }: {
  title: string
  extent: [number, number, number, number]
  children: (point: (x: number, y: number) => Point) => ReactNode
  axisLabels?: [string, string]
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
          <text x={right + 12} y={axisY + 4}>{axisLabels[0]}</text>
          <text x={axisX + 5} y={top - 8}>{axisLabels[1]}</text>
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

type Curve = { start: number; end: number; value: (x: number) => number }

function sampleCurve(curve: Curve, point: (x: number, y: number) => Point) {
  return Array.from({ length: 37 }, (_, i) => {
    const x = curve.start + (curve.end - curve.start) * i / 36
    return point(x, curve.value(x)).join(',')
  }).join(' ')
}

const resultCurves: Record<string, { curves: Curve[]; joints: Point[] }> = {
  '151-1': {
    curves: [{ start: -2, end: 0, value: () => 0 }, { start: 0, end: 1, value: a => a ** 2 }, { start: 1, end: 3, value: a => 2 * a - 1 }],
    joints: [[0,0], [1,1]],
  },
  '158-0': {
    curves: [{ start: -2, end: 0, value: a => 3 - a ** 2 }, { start: 0, end: 1, value: () => 3 }, { start: 1, end: 3, value: a => -(a ** 2) + 2 * a + 2 }],
    joints: [[0,3], [1,3]],
  },
  '158-1': {
    curves: [{ start: -1.5, end: 0.5, value: a => -(a ** 2) + 2 * a + 2 }, { start: 0.5, end: 2.5, value: a => 3 - a ** 2 }],
    joints: [[0.5,2.75]],
  },
}

type IntervalExample = { parameter: number; left: number; right: number; axis: number }
function intervalExamples(problem: number, index: number): IntervalExample[] {
  switch (problem) {
    case 148:
      return (index === 0 ? [0.5,1,2] : [1,2,3]).map(parameter => ({ parameter, left: 0, right: parameter, axis: 1 }))
    case 149:
      return (index === 0 ? [-1,1,3] : [0.5,1,1.5]).map(parameter => ({ parameter, left: 0, right: 2, axis: parameter }))
    case 150:
      return (index === 0 ? [-0.5,0.5,1.5] : [0,0.5,1]).map(parameter => ({ parameter, left: 0, right: 2, axis: 2 * parameter }))
    case 151:
      return index === 0 ? [-0.5,0.5,1.5].map(parameter => ({ parameter, left: 0, right: 1, axis: parameter })) : []
    case 157:
    case 158:
      return (index === 0 ? [-0.5,0.5,1.5] : [0,0.5,1]).map(parameter => ({ parameter, left: parameter, right: parameter+1, axis: 1 }))
    default:
      return []
  }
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
  if (questionId==='math-practice-quadratic-review-a-19' && has('heights')) {
    const title=text('節と定義域の両端','折点与定义域两端')
    const points: Point[]=[[-2,8],[-1,5],[1,3],[2,4],[3,7]]
    return <Plot title={title} extent={[-2.8,3.8,-0.5,9.4]}>{point=><>
      <polyline points={points.map(at=>point(...at).join(',')).join(' ')} data-testid="quadratic-review-folded-curve" />
      {points.map(([x,y])=><Marker key={x} at={point(x,y)} label={coordinateLabel(x,y)} />)}
    </>}</Plot>
  }
  if (questionId==='math-practice-quadratic-review-b-25' && has('model')) {
    const title=text('二つの枝と水平線','两个分段与水平线')
    const left=(x:number)=>-x*x+5*x
    const right=(x:number)=>x*x-x
    const done=has('result')
    const joints=[(5-Math.sqrt(25.6))/2,(1-Math.sqrt(0.4))/2,(1+Math.sqrt(0.4))/2]
    return <Plot title={title} extent={[-0.6,1.55,-2.7,1.05]}>{point=><>
      <polyline points={sampleCurve({start:-0.46,end:0,value:left},point)} data-testid="quadratic-review-folded-curve" />
      <polyline points={sampleCurve({start:0,end:1.47,value:right},point)} data-testid="quadratic-review-folded-curve" />
      {done && <>
        <polyline points={[point(-0.45,-0.15),point(1.45,-0.15)].map(at=>at.join(',')).join(' ')} stroke="currentColor" strokeDasharray="3 4" />
        {joints.map(x=><Marker key={x} at={point(x,-0.15)} label="" />)}
      </>}
    </>}</Plot>
  }
  const absolute = absoluteValueFigures[problemNumber]?.[index]
  if (absolute && (has('boundaries') || has('branches') || has('result'))) {
    const {left,right,branches}=absolute
    const complete=has('result') || has('branches') || (problemNumber===236 && index===1)
    const curves=branches.map(({limit,coefficients:[a,b,c]},i)=>({
      start:i===0?left:branches[i-1].limit,end:limit,value:(x:number)=>a*x*x+b*x+c,
    }))
    const heights=curves.flatMap(c=>Array.from({length:9},(_,i)=>c.value(c.start+(c.end-c.start)*i/8)))
    const cuts=branches.slice(0,-1).map(c=>c.limit)
    const top=absolute.top??Math.max(0,...heights)+0.7
    const bottom=absolute.bottom??Math.min(0,...heights)-0.7
    const reference = has('result') && ((problemNumber===236 && index===1) || problemNumber===237)
    const points=problemNumber===236?[-1-Math.SQRT2,-1,-1+Math.SQRT2]:[1,1+Math.SQRT2]
    const title=text('絶対値と区間ごとのグラフ','绝对值和各区间的图像')
    return <Plot title={title} extent={[left-0.3,right+0.3,bottom,top]}>{point=><>
      {cuts.map(c=>{
        const [x,y]=point(c,0)
        return <g key={c}>
          <line x1={x} x2={x} y1={y-4} y2={y+4} stroke="currentColor" />
          <text x={x} y={y+20} fill="currentColor" stroke="none" textAnchor="middle" fontSize="11">{c}</text>
        </g>
      })}
      {complete && curves.map(curve=><polyline key={curve.start} points={sampleCurve(curve,point)} data-testid="quadratic-absolute-branch" />)}
      {reference && <>
        <polyline points={[point(left,1),point(right,1)].map(value=>value.join(',')).join(' ')} stroke="currentColor" strokeDasharray="3 4" />
        {points.map((x,i)=><Marker key={x} at={point(x,1)} label={problemNumber===237 && i===1?'(1+√2, 1)':i===1 || problemNumber===237?coordinateLabel(x,1):''} />)}
      </>}
    </>}</Plot>
  }
  if (problemNumber===235 && has('result')) {
    const first=index===0
    const start=first?-2.5:-5
    const end=first?3:2.5
    const title=text('不等式の左右のグラフ','不等式两侧的图像')
    const left=(x:number)=>first?Math.abs(x+1):Math.abs(x*x-4)
    const right=(x:number)=>first?2*x:-3*x
    const joints=first?[1]:[-4,-1]
    return <Plot title={title} extent={[start,end,first?-6:-8,first?7:23]}>{point=><>
      <polyline points={sampleCurve({start,end,value:left},point)} data-testid="quadratic-absolute-branch" />
      <polyline points={sampleCurve({start,end,value:right},point)} data-testid="quadratic-absolute-comparison" stroke="currentColor" strokeDasharray="4 3" />
      {joints.map(x=><Marker key={x} at={point(x,left(x))} label={coordinateLabel(x,left(x))} />)}
    </>}</Plot>
  }
  if (problemNumber >= 197 && problemNumber <= 216) {
    return <QuadraticInequalityFigure problem={problemNumber} part={index} resolved={has} />
  }
  if (problemNumber === 227 && has('condition')) {
    const curve = {start:-2.3,end:2.3,value:(x:number)=>3*x*x-4}
    const title = text('三つの端点の符号','三个端点的符号')
    return <Plot title={title} extent={[-2.6,2.6,-5,13]}>{point => <>
      <polyline points={sampleCurve(curve,point)} />
      {([-2,0,2] as const).map((x,i)=><Marker key={x} at={point(x,curve.value(x))} label={['f(a) > 0','f(b) < 0','f(c) > 0'][i]} />)}
      {has('result') && [-Math.sqrt(4/3),Math.sqrt(4/3)].map((x,i)=><Marker key={x} at={point(x,0)} label={i===0?'α':'β'} />)}
    </>}</Plot>
  }
  if (problemNumber === 228 && index === 1 && has('result')) {
    const title = text('開区間の端が一致する二つの境界','开区间端点重合的两种边界')
    return <figure className="math-practice-figure" data-testid="quadratic-contained-intervals">
      <figcaption className="math-practice-figure__title">{title}</figcaption>
      <svg viewBox="0 0 360 112" role="img" aria-label={title} className="math-practice-figure__svg">
        {[-3,-2].map((a,i)=>{
          const y=24+i*53
          const x=(v: number)=>109+35*(v+9)
          return <g key={a}>
            <text x="26" y={y+5} fill="currentColor" fontSize="13">a = {a}</text>
            <line x1={x(3*a)} x2={x(a)} y1={y} y2={y} stroke="currentColor" strokeWidth="2" />
            <line x1={x(-6)} x2={x(-3)} y1={y+12} y2={y+12} stroke="#17605e" strokeWidth="3" />
            {[3*a,a].map(v=><circle key={v} cx={x(v)} cy={y} r="3.5" fill="white" stroke="currentColor" />)}
            {[-6,-3].map(v=><g key={v}>
              <circle cx={x(v)} cy={y+12} r="3.5" fill="white" stroke="#17605e" />
              <text x={x(v)} y={y+28} fill="currentColor" fontSize="11" textAnchor="middle">{v}</text>
            </g>)}
          </g>
        })}
      </svg>
    </figure>
  }

  const isGivenIntersectionFigure = problemNumber === 191 || problemNumber === 192
  const intersection = intersectionFigures[problemNumber]?.[problemNumber === 191 ? 0 : index]
  if (intersection && (isGivenIntersectionFigure || has('result'))) {
    const [first] = intersection.curves
    const [a,b] = first
    const axis = -b/(2*a)
    const coords = intersection.points.map(([x]) => x)
    const left = Math.min(axis,...coords,0)-0.65
    const right = Math.max(axis,...coords,problemNumber === 191 ? 3.3 : 0)+0.85
    const curves = intersection.curves.map(([a,b,c]) => ({start:left,end:right,value:(x: number)=>a*x*x+b*x+c}))
    const ys = curves.flatMap(line => [line.value(left),line.value(axis),line.value(right)])
    const title = problemNumber === 191 ? text('放物線と横軸の位置関係', '抛物线与横轴的位置关系') : text('放物線と共有点', '抛物线与交点')
    return <Plot title={title} extent={[left,right,Math.min(...ys,0)-0.7,Math.max(...ys,0)+0.7]}>{point => <>
      {curves.map((curve,i)=><polyline key={i} points={sampleCurve(curve,point)} strokeDasharray={i ? '7 3' : undefined} data-testid="quadratic-intersection-curve" />)}
      {problemNumber === 191 && <>
        <line x1={point(1,0)[0]} x2={point(1,0)[0]} y1={point(1,0)[1]-4} y2={point(1,0)[1]+4} stroke="currentColor" />
        <text x={point(1,0)[0]+4} y={point(1,0)[1]+15} fill="currentColor" stroke="none" fontSize="12">1</text>
      </>}
      {intersection.points.map(([x,y],i)=><Marker key={x} at={point(x,y)} label={intersection.labels?.[i] ?? coordinateLabel(x,y)} />)}
    </>}</Plot>
  }

  if (problemNumber === 179 && has('result')) {
    const [a,b,c] = equationDiscriminantFigures[index]
    const d = b*b-4*a*c
    const p = -b/(2*a)
    const delta = d > 0 ? Math.sqrt(d)/(2*Math.abs(a)) : 0
    const radius = delta + 0.85
    const value = (x: number) => a*x*x+b*x+c
    const start = p-radius
    const end = p+radius
    const values = [0, value(p), value(start), value(end)]
    const roots = d > 0 ? [p-delta,p+delta] : d === 0 ? [p] : []
    const title = text('判別式と実数解の個数', '判别式与实数解的个数')
    return <Plot title={title} extent={[Math.min(start,-0.3),Math.max(end,0.3),Math.min(...values)-1,Math.max(...values)+1]}>{point => <>
      <polyline points={sampleCurve({start,end,value},point)} data-testid="quadratic-equation-curve" />
      {roots.map((x,i) => <Marker key={x} at={point(x,0)} label={roots.length === 1 ? 'x₀' : i === 0 ? 'x₁' : 'x₂'} />)}
    </>}</Plot>
  }

  const determination = determinationFigures[problemNumber]?.[index]
  if (determination && (determination.points || determination.vertices || has('vertex') || has('result'))) {
    const done = has('result')
    const { axis, locus } = determination
    const curves = done ? determination.curves : []
    const known = [...(determination.points ?? []), ...(determination.vertices ?? [])]
    if (problemNumber === 172 && has('vertex')) known.push([1.5,-2.25])
    const completed = curves.map(([,p,q]) => [p,q] as const)
    const marked = new Map([...known, ...completed].map(p => [coordinateLabel(...p), p]))
    const xs = [...marked.values()].map(([x]) => x)
    const minX = Math.min(0, ...xs, axis ?? 0) - 0.9
    const maxX = Math.max(0, ...xs, axis ?? 0) + 0.9
    const curvesToDraw = curves.map(([a,p,q]) => ({ start: minX, end: maxX, value: (x: number) => a*(x-p)**2+q }))
    const trajectory = locus && { start: minX, end: maxX, value: (x: number) => locus[0]*x*x+locus[1]*x+locus[2] }
    const ys = [...marked.values()].map(([,y]) => y)
    for (const curve of [...curvesToDraw, ...(trajectory ? [trajectory] : [])]) ys.push(curve.value(minX), curve.value(maxX))
    const minY = Math.min(0,...ys) - 1
    const maxY = Math.max(0,...ys) + 1
    const title = locus
      ? text('通過点と頂点が乗る曲線', '经过的点与顶点所在的曲线')
      : text('与えられた点・軸と放物線', '已知的点、轴与抛物线')
    return <Plot title={title} extent={[minX,maxX,minY,maxY]}>{point => <>
      {axis !== undefined && <polyline points={[point(axis,minY),point(axis,maxY)].map(at => at.join(',')).join(' ')} strokeDasharray="3 4" opacity=".65" />}
      {trajectory && <polyline points={sampleCurve(trajectory,point)} stroke="currentColor" strokeDasharray="3 4" opacity=".58" data-testid="quadratic-determination-locus" />}
      {curvesToDraw.map((curve,i) => <polyline key={i} points={sampleCurve(curve,point)} strokeDasharray={i === 0 ? undefined : '8 3'} data-testid="quadratic-determination-curve" />)}
      {Array.from(marked, ([label, [x,y]]) => <Marker key={label} at={point(x,y)} label={label} />)}
    </>}</Plot>
  }

  const interval = extremaIntervals[problemNumber]?.[index]
  if (interval && has('domain')) {
    const { a, b, c, left, right, leftClosed, rightClosed } = interval
    const value = (x: number) => a*x*x+b*x+c
    const vertex = -b / (2*a)
    const xExtent = [left, right, 0]
    const yExtent = [0, value(left), value(right)]
    if (vertex > left && vertex < right) yExtent.push(value(vertex))
    const title = text('定義域の端と放物線', '定义域的端点与抛物线')
    return <Plot title={title} extent={[Math.min(...xExtent)-1, Math.max(...xExtent)+1, Math.min(...yExtent)-1, Math.max(...yExtent)+1]}>{point => <>
      <line x1={point(left,0)[0]} x2={point(right,0)[0]} y1={point(0,0)[1]} y2={point(0,0)[1]} strokeWidth="5" opacity=".25" />
      <Marker at={point(left,0)} label={String(left)} open={!leftClosed} />
      <Marker at={point(right,0)} label={String(right)} open={!rightClosed} />
      {has('result') && <>
        <polyline points={sampleCurve({ start: left, end: right, value }, point)} data-testid="quadratic-extrema-curve" />
        <Marker at={point(left,value(left))} label={coordinateLabel(left,value(left))} open={!leftClosed} />
        <Marker at={point(right,value(right))} label={coordinateLabel(right,value(right))} open={!rightClosed} />
        {vertex > left && vertex < right && <Marker at={point(vertex,value(vertex))} label={coordinateLabel(vertex,value(vertex))} />}
      </>}
    </>}</Plot>
  }

  const resultCurve = resultCurves[problemNumber + '-' + index]
  if (resultCurve && has('result')) {
    const title = text('パラメーター a と極値 b のグラフ', '参数 a 与极值 b 的图像')
    return <Plot title={title} extent={[-2.7,3.7,-4,6]} axisLabels={['a','b']}>{point => <>
      {resultCurve.curves.map(curve => <polyline key={curve.start} points={sampleCurve(curve, point)} data-testid="quadratic-extrema-branch" />)}
      {resultCurve.joints.map(([a,b]) => <Marker key={a} at={point(a,b)} label={coordinateLabel(a,b)} />)}
    </>}</Plot>
  }

  const examples = has('boundary') ? intervalExamples(problemNumber,index) : []
  if (examples.length) {
    const title = text('区間と軸の位置を比べる例', '比较区间与对称轴位置的示例')
    const left = Math.min(...examples.flatMap(row => [row.left,row.axis])) - 0.25
    const right = Math.max(...examples.flatMap(row => [row.right,row.axis])) + 0.25
    const x = (value: number) => 99 + 227 * (value - left) / (right - left)
    return <figure className="math-practice-figure" data-testid="quadratic-extrema-interval-examples">
      <figcaption className="math-practice-figure__title">{title}</figcaption>
      <svg viewBox="0 0 360 146" role="img" aria-label={title} className="math-practice-figure__svg">
        {examples.map(({ parameter, left, right, axis }, i) => {
          const y = 26 + 44*i
          return <g key={parameter} data-testid="quadratic-extrema-interval-example">
            <text x="19" y={y+4} fill="currentColor" fontSize="13">a = {parameter}</text>
            <line x1="94" x2="334" y1={y} y2={y} stroke="currentColor" opacity=".28" />
            <line x1={x(left)} x2={x(right)} y1={y} y2={y} stroke="#17605e" strokeWidth="3" />
            <circle cx={x(left)} cy={y} r="4" fill="#17605e" /><circle cx={x(right)} cy={y} r="4" fill="#17605e" />
            <line x1={x(axis)} x2={x(axis)} y1={y-16} y2={y+8} stroke="currentColor" strokeDasharray="3 2" />
            <text x={x(axis)} y={y-18} fill="currentColor" textAnchor="middle" fontSize="11">{text('軸', '轴')}</text>
            <text x={x(left)} y={y+17} fill="currentColor" textAnchor="middle" fontSize="11">{left}</text>
            <text x={x(right)} y={y+17} fill="currentColor" textAnchor="middle" fontSize="11">{right}</text>
          </g>
        })}
      </svg>
    </figure>
  }

  if (problemNumber === 160) {
    const title = text('放物線の点と線分 AB', '抛物线上的点与线段 AB')
    const t = has('result') ? 1.5 : 0.5
    return <Plot title={title} extent={[-2,5,-1,18]}>{point => <>
      <polyline points={sampleCurve({ start: -1, end: 4, value: x => x*x }, point)} />
      <polyline points={[point(-1,1),point(4,16)].map(at => at.join(',')).join(' ')} strokeDasharray={has('line') ? undefined : '4 3'} />
      <Marker at={point(-1,1)} label="A" /><Marker at={point(4,16)} label="B" /><Marker at={point(t,t*t)} label="P" />
      {has('area') && <polyline points={[point(t,t*t),point(t,3*t+4)].map(at => at.join(',')).join(' ')} strokeDasharray="4 3" data-testid="quadratic-extrema-height" />}
    </>}</Plot>
  }

  if (problemNumber === 161) {
    const title = text('点 P と点 Q の移動', '点 P 与点 Q 的移动')
    const progress = has('result') ? 0.25 : 0.4
    const px = 72 + 174*progress
    const qy = 47 + 100*progress
    return <figure className="math-practice-figure" data-testid="quadratic-practice-figure">
      <figcaption className="math-practice-figure__title">{title}</figcaption>
      <svg viewBox="0 0 300 180" role="img" aria-label={title} className="math-practice-figure__svg">
        <path d="M72 47 L72 147 L246 147 Z M72 135 H84 V147" fill="none" stroke="currentColor" />
        <path d="M110 139 H177 l-9 -5 M64 74 V124 l-5 -8" fill="none" stroke="#17605e" />
        <g fill="currentColor" fontSize="14">
          <text x="57" y="47">B</text><text x="57" y="165">C</text><text x="251" y="153">A</text>
          <text x={px-4} y="165">P</text><text x="58" y={qy+5}>Q</text>
        </g>
        <circle cx={px} cy="147" r="3.5" fill="#17605e" /><circle cx="72" cy={qy} r="3.5" fill="#17605e" />
        {has('distance') && <line x1={px} y1="147" x2="72" y2={qy} stroke="#17605e" strokeWidth="2" strokeDasharray="5 3" data-testid="quadratic-extrema-distance" />}
      </svg>
    </figure>
  }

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
