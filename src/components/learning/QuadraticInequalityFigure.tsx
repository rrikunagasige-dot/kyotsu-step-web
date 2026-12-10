import { commonInequalityFigures, inequalityRanges } from '../../data/mathPractice/quadraticInequalities'
import { useI18n } from '../../i18n/runtime'

const label = (latex: string) => latex.replace(/\\sqrt\{([^}]+)\}/g,'√$1').replace(/\\sqrt/g,'√')

export function QuadraticInequalityFigure({ problem, part, resolved }: {
  problem: number
  part: number
  resolved: (id: string) => boolean
}) {
  const { text } = useI18n()
  if (problem === 206) {
    const title = text('直角二等辺三角形と長方形 PQCR','等腰直角三角形与长方形 PQCR')
    return <figure className="math-practice-figure" data-testid="quadratic-inequality-rectangle">
      <figcaption className="math-practice-figure__title">{title}</figcaption>
      <svg viewBox="0 0 300 190" role="img" aria-label={title} className="math-practice-figure__svg">
        <path d="M92 155 L224 155 L224 23 Z M224 143 H212 V155" fill="none" stroke="currentColor" strokeWidth="2" />
        <rect x="156" y="91" width="68" height="64" fill="#17605e" fillOpacity=".20" stroke="#17605e" strokeWidth="2" />
        <g fill="currentColor" fontSize="14">
          <text x="228" y="24">A</text><text x="76" y="164">B</text><text x="228" y="169">C</text>
          <text x="141" y="87">P</text><text x="142" y="167">Q</text><text x="230" y="94">R</text>
          <text x="174" y="82">x cm</text><text x="115" y="180">6 cm</text>
          {resolved('model') && <text x="95" y="124">6 − x</text>}
        </g>
      </svg>
    </figure>
  }

  const common = commonInequalityFigures[problem]?.[part]
  if (common && (resolved('first') || resolved('result'))) {
    const showAll = resolved('result')
    const title = text('二つの条件と共通範囲','两个条件与公共范围')
    const labels = [text('1つ目','第一项'),text('2つ目','第二项'),text('共通範囲','公共范围')]
    const visible = showAll ? 3 : resolved('second') ? 2 : problem === 204 ? 1 : 0
    if (!visible) return null
    const boundaries = [...new Set(common.slice(0,visible).flat(2).filter((value): value is number=>typeof value==='number'))].sort((a,b)=>a-b)
    const x = (value: number) => 112 + boundaries.indexOf(value)*206/Math.max(1,boundaries.length-1)
    const endpointLabel = (value: number) => Number.isInteger(value) ? String(value) : '≈' + Number(value.toFixed(2))
    return <figure className="math-practice-figure" data-testid="quadratic-inequality-overlap">
      <figcaption className="math-practice-figure__title">{title}</figcaption>
      <svg viewBox={'0 0 360 '+(44*visible)} role="img" aria-label={title} className="math-practice-figure__svg">
        {common.slice(0,visible).map((row,i)=>{
          const y = 15 + i*44
          return <g key={labels[i]} data-testid="quadratic-inequality-overlap-row">
            <text x="12" y={y+4} fill="currentColor" fontSize="12">{labels[i]}</text>
            <path d={'M87 '+y+' H343 l-7 -4 M343 '+y+' l-7 4'} fill="none" stroke="currentColor" opacity=".55" />
            {row.map(([l,r,lc,rc])=><g key={String(l)+','+String(r)} stroke="#17605e">
              <line x1={l===null?88:x(l)} x2={r===null?343:x(r)} y1={y} y2={y} strokeWidth="3" />
              {l!==null && <circle cx={x(l)} cy={y} r="3.5" fill={lc?'#17605e':'white'} />}
              {r!==null && <circle cx={x(r)} cy={y} r="3.5" fill={rc?'#17605e':'white'} />}
              {l!==null && <text x={x(l)} y={y+18} fill="currentColor" stroke="none" textAnchor="middle" fontSize="10">{endpointLabel(l)}</text>}
              {r!==null && <text x={x(r)} y={y+18} fill="currentColor" stroke="none" textAnchor="middle" fontSize="10">{endpointLabel(r)}</text>}
            </g>)}
          </g>
        })}
      </svg>
    </figure>
  }

  const row = inequalityRanges[problem]?.[part]
  if (!row || !resolved('roots')) return null
  const { roots, region, closed } = row
  const finished = resolved('result')
  const title = text('零点と解の範囲','零点与解的范围')
  const positions = roots.length === 1 ? [180] : [110,250]
  const [first,last] = [positions[0],positions.at(-1)!]
  const spans = region === 'inside' ? [[first,last]]
    : region === 'outside' ? [[17,first],[last,343]]
      : region === 'left' ? [[17,first]] : [[first,343]]
  return <figure className="math-practice-figure" data-testid="quadratic-inequality-number-line">
    <figcaption className="math-practice-figure__title">{title}</figcaption>
    <svg viewBox="0 0 360 80" role="img" aria-label={title} className="math-practice-figure__svg">
      <g stroke="currentColor" fill="none">
        <path d="M16 32 H344 l-7 -4 M344 32 l-7 4" />
        {positions.map(x=><line key={x} x1={x} x2={x} y1={25} y2={39} />)}
      </g>
      {finished && <g stroke="#17605e" fill="none" strokeWidth="3">
        {spans.map(([from,to])=><line key={from} x1={from} x2={to} y1={32} y2={32} data-testid="quadratic-inequality-range" />)}
        {positions.map(x=><circle key={x} cx={x} cy={32} r="4" fill={closed ? '#17605e' : 'white'} data-testid={closed ? 'quadratic-inequality-closed':'quadratic-inequality-open'} />)}
      </g>}
      <g fill="currentColor" fontSize="13" textAnchor="middle">
        {roots.map(([name],i)=><text x={positions[i]} y="56" key={name}>{label(name)}</text>)}
      </g>
    </svg>
  </figure>
}
