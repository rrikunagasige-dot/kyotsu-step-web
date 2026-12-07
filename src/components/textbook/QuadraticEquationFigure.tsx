import { useId } from 'react'
import type { EquationFigure, IntervalPiece } from '../../data/textbook/math/quadratic/quadraticEquationsProblems'

function IntervalComparison({figure, showSolution, caption}: {figure:EquationFigure; showSolution:boolean; caption:string}) {
  const source = figure.bands ?? []
  const endpoints = source.flatMap(row=>row.flatMap(([left,right])=>[left,right].filter((x):x is number=>x!==null)))
  const low = Math.min(...endpoints), high = Math.max(...endpoints), span = high-low || 1
  const sx = (x:number) => 80+(x-low)/span*218
  const format = (x:number) => new Map([[-1/3,'−1/3'],[-1/2,'−1/2'],[1/5,'1/5'],[1/4,'1/4'],[5/2,'5/2']]).get(x) ?? String(x).replace('-','−')
  function band(pieces:readonly IntervalPiece[], y:number, labelEnds: boolean) {
    return pieces.map(([left,right,leftIncluded,rightIncluded],i)=>{
      const labelOutside = left !== null && right !== null && sx(right) - sx(left) < 24
      const labelOffset = labelOutside ? 3 : 0
      return <g key={i}>
        <path className="extrema-curve" d={'M '+(left===null ? 55 : sx(left))+' '+y+' H '+(right===null ? 323 : sx(right))} />
        {left!==null && <circle className={'extrema-dot'+(leftIncluded?'':' extrema-dot--open')} cx={sx(left)} cy={y} r="3.5" />}
        {right!==null && <circle className={'extrema-dot'+(rightIncluded?'':' extrema-dot--open')} cx={sx(right)} cy={y} r="3.5" />}
        {labelEnds && (left===null ? <text x="44" y={y+4}>‹</text>
          : <text x={sx(left)-labelOffset} y={y+17} textAnchor={labelOutside ? 'end' : 'start'}>{format(left)}</text>)}
        {labelEnds && (right===null ? <text x="324" y={y+4}>›</text>
          : <text x={sx(right)+labelOffset} y={y+17} textAnchor={labelOutside ? 'start' : 'end'}>{format(right)}</text>)}
      </g>
    })
  }
  return <figure className="extrema-figure" data-testid={'qf3-figure-'+figure.after}>
    <svg className="extrema-plot" viewBox="0 0 350 131" role="img" aria-labelledby={caption}>
      {source.map((pieces,i)=><g key={i}>
        <text x="16" y={33+i*35}>{i+1}</text>
        <path className="extrema-axes" d={'M 54 '+(29+i*35)+' H 329'} />
        {band(pieces,29+i*35,true)}
      </g>)}
      {showSolution && figure.common && <g><text x="6" y="102">共通</text>{band(figure.common,99,true)}</g>}
    </svg>
    <figcaption id={caption}>{figure.description} {source.map((pieces,i)=> (i+1)+'行目の端点は '+pieces.flatMap(([l,r])=>[l,r].filter((x):x is number=>x!==null)).map(format).join('、')+'。').join(' ')}
      {showSolution && figure.solution ? ' '+figure.solution : ''}</figcaption>
  </figure>
}

export function QuadraticEquationFigure({ figure, showSolution }: { figure: EquationFigure; showSolution: boolean }) {
  const caption = useId()
  if (figure.bands) return <IntervalComparison figure={figure} showSolution={showSolution} caption={caption} />
  const { a, b, c, line } = figure
  const axis = -b/(2*a)
  const value = (x: number) => a*x*x+b*x+c
  const lineValue = (x: number) => line ? line[0]*x+line[1] : 0
  const bDiff = b-(line?.[0] ?? 0), cDiff = c-(line?.[1] ?? 0)
  const discriminant = bDiff*bDiff-4*a*cDiff
  const roots = discriminant < 0 ? []
    : discriminant === 0 ? [-bDiff/(2*a)]
      : [(-bDiff-Math.sqrt(discriminant))/(2*a),(-bDiff+Math.sqrt(discriminant))/(2*a)].sort((x,y)=>x-y)
  const xValues = [axis-1,axis+1,0,...roots]
  const margin = (Math.max(...xValues)-Math.min(...xValues))*.18
  const minX = Math.min(...xValues)-margin, maxX = Math.max(...xValues)+margin
  const yValues = [0,value(axis),value(minX),value(maxX),lineValue(minX),lineValue(maxX)]
  const minY = Math.min(...yValues), maxY = Math.max(...yValues)
  const sx = (x: number) => 25+(x-minX)/(maxX-minX)*300
  const sy = (y: number) => 155-(y-minY)/(maxY-minY)*124
  const path = Array.from({length:65},(_,i)=>{
    const x=minX+(maxX-minX)*i/64
    return (i === 0 ? 'M' : 'L')+sx(x).toFixed(2)+' '+sy(value(x)).toFixed(2)
  }).join(' ')
  const boundaryY = showSolution ? 180 : sy(0)
  const spans = figure.sign === 'inside' && roots.length === 2 ? [[roots[0],roots[1]]]
    : figure.sign === 'outside' && roots.length > 0 ? [[minX,roots[0]],[roots.at(-1)!,maxX]]
      : figure.sign === 'all' ? [[minX,maxX]] : []
  return <figure className="extrema-figure" data-testid={'qf3-figure-'+figure.after}>
    <svg className="extrema-plot" viewBox="0 0 350 200" role="img" aria-labelledby={caption}>
      <path className="extrema-axes" d={'M 23 '+sy(0)+' H 329 M '+sx(0)+' 159 V 25'} />
      <path className="extrema-curve" d={path} fill="none" />
      {line && <path className="extrema-axis-guide" d={'M '+sx(minX)+' '+sy(lineValue(minX))+' L '+sx(maxX)+' '+sy(lineValue(maxX))} />}
      <text x="330" y={sy(0)+3}>x</text><text x={sx(0)+4} y="24">y</text>
      {roots.map(x=>figure.sign
        ? <path className="extrema-axes" key={x} d={'M '+sx(x)+' '+(sy(0)-4)+' v 8'} />
        : <circle key={x} className="extrema-dot" cx={sx(x)} cy={sy(lineValue(x))} r="3.4" />)}
      {showSolution && figure.sign && <path className="extrema-axes" d={'M 23 '+boundaryY+' H 329'} />}
      {showSolution && spans.map(([lo,hi])=><path key={lo} className="extrema-curve" d={'M '+sx(lo)+' '+boundaryY+' H '+sx(hi)} />)}
      {showSolution && figure.sign && roots.map((x,i)=><g key={x}>
        <circle className={'extrema-dot'+(figure.closed ? '' : ' extrema-dot--open')} cx={sx(x)} cy={boundaryY} r="3.6" />
        <text x={sx(x)} y="196" textAnchor="middle">{figure.labels?.[i] ?? (roots.length === 1 ? 'α' : i === 0 ? 'α' : 'β')}</text>
      </g>)}
    </svg>
    <figcaption id={caption}>{figure.description}{showSolution && figure.solution ? ' '+figure.solution : ''}</figcaption>
  </figure>
}
