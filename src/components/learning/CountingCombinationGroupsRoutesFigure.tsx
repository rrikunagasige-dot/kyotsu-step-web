import { useId, type CSSProperties, type ReactNode } from 'react'

type Resolve = (localBlankId: string) => boolean
type Translate = (ja: string, zh: string) => string
type FigureProps = { index: number; resolved: Resolve; text: Translate }
type Props = {
  current?: boolean
  problemNo: number
  subproblemIndex: number
  resolved: Resolve
  language: 'ja' | 'zh'
}

const testPrefix = 'counting-combination-groups-routes-'
const line: CSSProperties = { marginBlock: '.4rem' }
const tiles: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '.35rem', margin: '.4rem 0', padding: 0, listStyle: 'none' }
const tile: CSSProperties = { padding: '.2rem .45rem', borderRadius: '.25rem', border: '1px solid var(--color-line)', textAlign: 'center' }
const drawing: CSSProperties = { display: 'block', width: '100%', height: 'auto', maxWidth: '27rem', marginInline: 'auto' }
const stroke = '#657b88'
const blue = '#1e627e'
const red = '#a7433b'
const green = '#296843'

function Result({ id, children }: { id: string; children: ReactNode }) {
  return <p style={line} data-testid={testPrefix + id}>{children}</p>
}

type Point = readonly [number, number]
type RoadSection = { label: string; points: Point[]; color: string; dashed?: boolean }

const P: Point = [0, 0]
const Q: Point = [7, 5]
const R: Point = [3, 2]
const S: Point = [4, 4]
const leftEnd: Point = [4, 3]
const rightEnd: Point = [5, 3]
const roadPoints = [
  { name: 'P', point: P, dx: -16, dy: 19 },
  { name: 'Q', point: Q, dx: 12, dy: -5 },
  { name: 'R', point: R, dx: -15, dy: 20 },
  { name: 'S', point: S, dx: 11, dy: -9 },
]
const gridStep = 42

function position([x, y]: Point): [number, number] {
  return [35 + gridStep * x, 240 - gridStep * y]
}

const roadStages = [
  {
    gate: 'direction-count', total: 'all-paths',
    sections: [{ label: 'P-Q', points: [P, [7, 0], Q], color: blue }],
  },
  {
    gate: 'via-r-unit', total: 'via-r-total',
    sections: [
      { label: 'P-R', points: [P, [3, 0], R], color: blue },
      { label: 'R-Q', points: [R, [7, 2], Q], color: green },
    ],
  },
  {
    gate: 'through-order', total: 'via-both-total',
    sections: [
      { label: 'P-R', points: [P, [3, 0], R], color: blue },
      { label: 'R-S', points: [R, [3, 4], S], color: green },
      { label: 'S-Q', points: [S, [7, 4], Q], color: red },
    ],
  },
  {
    gate: 'forbidden-edge-unit', total: 'avoid-edge-total',
    sections: [
      { label: 'P-left', points: [P, [4, 0], leftEnd], color: blue },
      { label: 'marked-edge', points: [leftEnd, rightEnd], color: red, dashed: true },
      { label: 'right-Q', points: [rightEnd, [7, 3], Q], color: green },
    ],
  },
] satisfies { gate: string; total: string; sections: RoadSection[] }[]

function RoadSectionLine({ section }: { section: RoadSection }) {
  const marker = useId()
  const coords = section.points.map((point) => position(point).join(',')).join(' ')
  return (
    <g>
      <defs>
        <marker id={marker} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M0 0 L8 4 L0 8 Z" fill={section.color} />
        </marker>
      </defs>
      <polyline data-route-segment={section.label} points={coords}
        fill="none" stroke={section.color} strokeWidth="3.5" strokeDasharray={section.dashed ? '6 4' : undefined}
        strokeLinecap="round" strokeLinejoin="round" markerEnd={'url(#' + marker + ')'} />
    </g>
  )
}

function RoadGrid({ blocked, sections, text }: { blocked: boolean; sections: RoadSection[]; text: Translate }) {
  const [left, edgeY] = position(leftEnd)
  const [right] = position(rightEnd)
  const endpoints = blocked && sections.length > 0
  return (
    <svg viewBox="0 0 364 272" aria-hidden="true" focusable="false" style={drawing} data-testid={testPrefix + 'road-grid'} data-columns="7" data-rows="5">
      {Array.from({ length: 8 }, (_, x) => (
        <line key={'v' + x} data-grid-line="vertical" x1={position([x, 0])[0]} x2={position([x, 0])[0]}
          y1={position([x, 0])[1]} y2={position([x, 5])[1]} stroke={stroke} strokeWidth="1.2" />
      ))}
      {Array.from({ length: 6 }, (_, y) => (
        <line key={'h' + y} data-grid-line="horizontal" x1={position([0, y])[0]} x2={position([7, y])[0]}
          y1={position([0, y])[1]} y2={position([0, y])[1]} stroke={stroke} strokeWidth="1.2" />
      ))}
      <g data-testid={testPrefix + 'marked-edge'} data-edge-start="4,3" data-edge-end="5,3" data-passable={!blocked}>
        {blocked && <line x1={left} y1={edgeY} x2={right} y2={edgeY} stroke={red} strokeDasharray="4 4" strokeWidth="3.5" />}
        <text x={(left + right) / 2} y={edgeY - 4} textAnchor="middle" fill={blocked ? red : 'currentColor'} fontSize="23" fontWeight="bold">×</text>
      </g>
      {sections.map((section) => <RoadSectionLine key={section.label} section={section} />)}
      {endpoints && (
        <>
          <circle cx={left} cy={edgeY} r="4" fill={blue} data-edge-endpoint="left" />
          <circle cx={right} cy={edgeY} r="4" fill={green} data-edge-endpoint="right" />
          <text x={left + 2} y={edgeY + 19} fill="currentColor" fontSize="13" textAnchor="end">{text('左端', '左端')}</text>
          <text x={right - 2} y={edgeY + 19} fill="currentColor" fontSize="13">{text('右端', '右端')}</text>
        </>
      )}
      {roadPoints.map(({ name, point, dx, dy }) => {
        const [x, y] = position(point)
        return (
          <g key={name} data-road-point={name} data-grid-x={point[0]} data-grid-y={point[1]}>
            <circle cx={x} cy={y} r="3.4" fill={stroke} />
            <text x={x + dx} y={y + dy} fontWeight="bold" fontSize="17" fill="currentColor">{name}</text>
          </g>
        )
      })}
    </svg>
  )
}

function Roads({ index, resolved, text, current }: FigureProps & { current?: boolean }) {
  const stage = roadStages[index]
  if (!stage) return null
  const split = resolved(stage.gate)
  const blocked = index === 3
  const routes = [
    text('右に7回・上に5回進む最短経路の一例。', '一个最短路径示例：向右7步、向上5步。'),
    text('Rで分けた区間の例。PからRへ、次にRからQへ。', '以R为分段点的示例：先从P到R，再从R到Q。'),
    text('通る順序はP、R、S、Q。色分けした折れ線は各区間の一例。', '经过的顺序是P、R、S、Q。不同颜色的折线分别示意各段。'),
    text('差し引く経路の例。Pから×の左端(4,3)まで進み、×の横区間を渡る。右端(5,3)からQへ進む。',
      '示例是需要扣除的路径：从P到×的左端(4,3)，经过×标记的横向路段，再从右端(5,3)到Q。'),
  ]
  const totals = ['792', '10×35＝350', '10×3×4＝120', '35×6＝210、792−210＝582']
  return (
    <>
      <RoadGrid blocked={blocked} sections={split ? stage.sections : []} text={text} />
      <p style={line}>
        {current && (!blocked || !split) ? <>
          {text('左下のPから右端へ、次に右上のQへ。交差点の間を1歩と数える。', '从左下角P走到右端，再走向右上角Q。相邻路口之间算一步。')}
          <span className="counting-grid-description">{text(
            '下辺はP・交点・交点・交点・交点・交点・交点・右端。右辺は下端・交点・交点・交点・交点・Q。RはPから右3上2、Sは右4上4。×はSの一つ下の交差点から右に延びる辺の途中。',
            '下边依次为P、路口、路口、路口、路口、路口、路口、右端。右边依次为下端、路口、路口、路口、路口、Q。R在P向右3向上2处，S在向右4向上4处。×在S正下方相邻路口向右延伸的边上。')}</span>
        </> : text('横7区画・縦5区画。Pは左下、Qは右上。Rは右3・上2、Sは右4・上4。×は(4,3)と(5,3)を結ぶ横の道路。',
          '横向7格，纵向5格。P在左下角，Q在右上角。R向右3格、向上2格，S向右4格、向上4格。×标在连接(4,3)与(5,3)的横向路段上。')}
      </p>
      <p style={line} data-testid={testPrefix + 'marked-edge-rule'}>
        {blocked ? text('この小問では×の道路を通らない。', '本小题不经过×标记的路段。')
          : text('この小問では×の区間も通れる。', '本小题允许经过×标记的路段。')}
      </p>
      {split && <Result id={stage.gate}>{routes[index]}</Result>}
      {resolved(stage.total) && <Result id={stage.total}>{totals[index]}{text('通り', '条')}</Result>}
    </>
  )
}

const octagonVertices = Array.from({ length: 8 }, (_, index) => {
  const angle = index * Math.PI / 4 - Math.PI / 2
  return {
    name: 'ABCDEFGH'[index],
    x: 90 + 62 * Math.cos(angle), y: 90 + 62 * Math.sin(angle),
    labelX: 90 + 77 * Math.cos(angle), labelY: 90 + 77 * Math.sin(angle),
  }
})
const thirdVertices = [3, 4, 5, 6]
const triples = octagonVertices.map((_, index) => [index, (index + 1) % 8, (index + 2) % 8])
const octagonPoints = (indices: number[]) => indices.map((i) => octagonVertices[i].x + ',' + octagonVertices[i].y).join(' ')

function Octagon({ edge, candidates = [], triangle = [], compact = false }: {
  edge?: boolean
  candidates?: number[]
  triangle?: number[]
  compact?: boolean
}) {
  return (
    <svg viewBox={compact ? '20 20 140 140' : '0 0 180 180'} style={{ ...drawing, maxWidth: compact ? '5rem' : '14rem' }}
      data-testid={compact ? undefined : testPrefix + 'octagon'} aria-hidden="true" focusable="false">
      <polygon points={octagonPoints(octagonVertices.map((_, i) => i))} fill="none" stroke={stroke} strokeWidth="1.8" />
      {triangle.length > 0 && <polygon points={octagonPoints(triangle)} fill="#dceef9" stroke={blue} strokeWidth="2.5" />}
      {edge && <line x1={octagonVertices[0].x} y1={octagonVertices[0].y} x2={octagonVertices[1].x} y2={octagonVertices[1].y}
        stroke={red} strokeWidth="3.5" data-shared-edge="AB" />}
      {!compact && octagonVertices.map(({ name, x, y, labelX, labelY }, index) => (
        <g key={name} data-vertex={name} data-third-option={candidates.includes(index) || undefined}>
          <circle cx={x} cy={y} r={candidates.includes(index) ? 5.3 : 3.3} fill={candidates.includes(index) ? green : stroke} />
          <text x={labelX} y={labelY} fill="currentColor" fontSize="13" fontWeight="bold" textAnchor="middle" dominantBaseline="central">{name}</text>
        </g>
      ))}
    </svg>
  )
}

function OctagonTriangles({ index, resolved, text }: FigureProps) {
  if (index === 0) {
    const marked = resolved('one-edge-third')
    return (
      <>
        <Octagon edge candidates={marked ? thirdVertices : []} />
        <p style={line}>{text('例として、八角形と共有する辺をABとする。', '示例：取AB为与八边形共用的边。')}</p>
        {marked && <Result id="third-vertices">{text('辺ABの場合の第三頂点はD、E、F、G。A、Bと、そのすぐ外側のC、Hは使えない。',
          '共用AB边时，第三个顶点可选D、E、F、G。已使用的A和B及其外侧相邻的C和H不选。')}</Result>}
        {resolved('one-edge-total') && <Result id="one-edge-total">8×4＝32{text('個', '个')}</Result>}
      </>
    )
  }
  const examples = resolved('shared-edge-types')
  const all = resolved('two-shared-edges')
  return (
    <>
      <Octagon triangle={examples ? triples[0] : []} />
      {examples && <Result id="shared-edge-example">{text('2辺を共有する一例：続く三つの頂点A、B、Cを結ぶ。',
        '共用两条边的一个示例：连接连续的三个顶点A、B、C。')}</Result>}
      {all && (
        <div data-testid={testPrefix + 'two-shared-edges'}>
          <p style={line}>{text('中央の頂点を一つ決めると、2辺を共有する三角形が一つ決まる。全8個。',
            '选定中间的顶点，就能确定一个共用两条边的三角形。共8个。')}</p>
          <ul role="list" style={{ ...tiles, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(3.6rem, 1fr))' }}>
            {triples.map((triangle) => {
              const labels = triangle.map((index) => octagonVertices[index].name)
              return (
                <li key={labels[1]} data-triple={labels.join('')} style={tile}>
                  <Octagon compact triangle={triangle} />
                  {labels.join('、')}
                </li>
              )
            })}
          </ul>
        </div>
      )}
      {resolved('no-shared-edges') && <Result id="no-shared-edges">56−32−8＝16{text('個', '个')}</Result>}
    </>
  )
}

function ParitySlots({ labels, text }: { labels?: string[][]; text: Translate }) {
  return (
    <div>
      {(labels ?? [['', '', '']]).map((row, i) => (
        <ul key={i} role="list" style={tiles} aria-label={text('選ぶ三つの数の枠', '选取三个数的位置')}>
          {row.map((item, index) => (
            <li key={index} style={{ ...tile, minWidth: '2rem' }}>
              {item || <span aria-hidden="true">—</span>}
            </li>
          ))}
        </ul>
      ))}
    </div>
  )
}

function OddEven({ index, resolved, text }: FigureProps) {
  const odd = text('奇数', '奇数')
  const even = text('偶数', '偶数')
  const oddSet = [odd, odd, odd]
  const rule = index === 1 ? 'mixed-complement' : 'odd-sum-types'
  const classified = index !== 0 && resolved(rule)
  return (
    <>
      <p style={line}>{text('1〜20の中から異なる3個を選ぶ。', '从1到20中选取3个不同的数。')}</p>
      {classified ? (
        <div data-testid={testPrefix + rule}>
          <p style={line}>{index === 1 ? text('除くのは奇数だけの組と偶数だけの組。', '要去掉只含奇数和只含偶数的组合。')
            : text('奇数を1個含む組と3個含む組。並び順は区別しない。', '奇数有1个或3个的组合。不区分排列顺序。')}</p>
          <ParitySlots labels={index === 1 ? [oddSet, [even, even, even]] : [[odd, even, even], oddSet]} text={text} />
        </div>
      ) : <ParitySlots text={text} />}
      {index === 0 && resolved('odd-only') && (
        <Result id="odd-only">{text('奇数は10個。', '有10个奇数。')} ₁₀C₃＝120{text('組', '组')}</Result>
      )}
      {index === 1 && resolved('mixed-total') && (
        <Result id="mixed-total">₂₀C₃−2×₁₀C₃＝900{text('組', '组')}</Result>
      )}
      {index === 2 && resolved('odd-sum-total') && (
        <Result id="odd-sum-total">450＋₁₀C₃＝570{text('組', '组')}</Result>
      )}
    </>
  )
}

const groupCounts = [[7, 5], [6, 4, 2], [6, 6], [6, 6], [8, 2, 2], [3, 3, 3, 3]]
const groupResults = [
  ['unequal-two-groups', '₁₂C₇＝792'],
  ['unequal-three-groups', '₁₂C₆×₆C₄＝13860'],
  ['named-six-six', '₁₂C₆＝924'],
  ['unnamed-six-six', '924÷2＝462'],
  ['eight-two-two-total', '₁₂C₈×₄C₂÷2＝1485'],
  ['four-triples-total', '(₁₂C₃×₉C₃×₆C₃×₃C₃)÷4!＝15400'],
]
const names = ['A', 'B', 'C', 'D']
const twelve = Array.from({ length: 12 }, (_, i) => i + 1)

function LabeledGroup({ label, people, text }: { label: string; people: number[]; text: Translate }) {
  return (
    <div data-group={label} style={{ ...tile, paddingInline: '.2rem', display: 'grid', alignContent: 'center' }}>
      <strong>{label}</strong>
      <span>{text('構成員', '成员')}：{people.join('、')}</span>
    </div>
  )
}

function GroupExchange({ groups, order, text }: { groups: number[][]; order: number[]; text: Translate }) {
  const positions = order.map((group, index) => [group, index])
  const y = (index: number) => (index + .5) * 100 / groups.length
  const marker = useId()
  const arrows = positions.map(([group, after]) => ({ from: names[group], to: names[after], group, after }))
  const stack: CSSProperties = { display: 'grid', gap: '.3rem', gridTemplateRows: 'repeat(' + groups.length + ', minmax(0, 1fr))' }
  return (
    <>
      <div style={{ display: 'grid', gap: '.3rem', gridTemplateColumns: 'minmax(0, 1fr) 1.65rem minmax(0, 1fr)', gridTemplateRows: 'auto 1fr' }}>
        <strong style={{ gridArea: '1 / 1' }}>{text('交換前', '交换前')}</strong>
        <strong style={{ gridArea: '1 / 3' }}>{text('交換後', '交换后')}</strong>
        <div data-group-state="before" style={{ ...stack, gridArea: '2 / 1' }}>
          {groups.map((people, i) => <LabeledGroup key={names[i]} label={names[i]} people={people} text={text} />)}
        </div>
        <div style={{ gridArea: '2 / 2', position: 'relative' }}>
          <svg viewBox="0 0 30 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            aria-hidden="true" focusable="false">
            <defs>
              <marker id={marker} markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto" markerUnits="userSpaceOnUse">
                <path d="M0 0 L7 3.5 L0 7 Z" fill={blue} />
              </marker>
            </defs>
            {arrows.map(({ from, to, group, after }) => (
              <line key={from} data-group-link={from + '-' + to} x1="2" y1={y(group)} x2="27" y2={y(after)}
                stroke={blue} strokeWidth="1.6" strokeDasharray={group % 2 ? '3 2' : undefined}
                vectorEffect="non-scaling-stroke" markerEnd={'url(#' + marker + ')'} />
            ))}
          </svg>
        </div>
        <div data-group-state="after" style={{ ...stack, gridArea: '2 / 3' }}>
          {order.map((group, i) => <LabeledGroup key={names[i]} label={names[i]} people={groups[group]} text={text} />)}
        </div>
      </div>
      <p style={line}>{text('同じ構成員の組を矢印で結んだ。', '箭头连接成员相同的组。')}
        {' '}{arrows.map(({ from, to }) => from + ' → ' + to).join(' ／ ')}</p>
    </>
  )
}

function GroupLayout({ index, text }: Pick<FigureProps, 'index' | 'text'>) {
  return (
    <ul role="list" style={tiles} data-testid={testPrefix + 'group-layout'}>
      {groupCounts[index].map((count, i) => (
        <li key={i} style={tile} data-group-size={count}>
          {index === 2 ? text('部屋', '房间') + names[i] + '：' : ''}{count}{text('人', '人')}
        </li>
      ))}
    </ul>
  )
}

function Groups({ index, resolved, text }: FigureProps) {
  const result = groupResults[index]
  if (!result) return null
  return (
    <>
      <GroupLayout index={index} text={text} />
      {index === 3 && resolved('unnamed-swap') && (
        <div data-testid={testPrefix + 'unnamed-swap'}>
          <p style={line}>{text('仮のラベルA・Bを交換しても、各組の構成員は同じ。', '交换临时标签A和B，每个组的成员仍相同。')}</p>
          <GroupExchange groups={[twelve.slice(0, 6), twelve.slice(6)]} order={[1, 0]} text={text} />
        </div>
      )}
      {index === 4 && resolved('eight-two-two-swap') && (
        <div data-testid={testPrefix + 'eight-two-two-swap'}>
          <p style={line}>{text('8人組は同じ位置のまま。2人組どうしのラベルだけを交換する。',
            '8人组保持不变，只交换两个2人组的标签。')}</p>
          <p style={line}>{text('8人組の構成員', '8人组的成员')}：{twelve.slice(0, 8).join('、')}</p>
          <GroupExchange groups={[twelve.slice(8, 10), twelve.slice(10)]} order={[1, 0]} text={text} />
        </div>
      )}
      {index === 5 && resolved('four-triples-labels') && (
        <div data-testid={testPrefix + 'four-triples-labels'}>
          <p style={line}>{text('組名を付け替える一例。構成員が同じ四組への名前の付け方は4！＝24通り。',
            '更换组名的一个示例。对同样的四组成员命名，有4！＝24种方式。')}</p>
          <GroupExchange groups={[twelve.slice(0, 3), twelve.slice(3, 6), twelve.slice(6, 9), twelve.slice(9)]}
            order={[1, 0, 3, 2]} text={text} />
        </div>
      )}
      {resolved(result[0]) && <Result id={result[0]}>{result[1]}{text('通り', '种')}</Result>}
    </>
  )
}

export function CountingCombinationGroupsRoutesFigure({ problemNo, subproblemIndex: index, resolved, language, current }: Props) {
  const labelId = useId()
  const text: Translate = (ja, zh) => language === 'ja' ? ja : zh
  const props = { index, resolved, text }
  const figures: Record<number, [string, ReactNode]> = {
    70: [text('八角形の頂点と辺', '八边形的顶点与边'), <OctagonTriangles {...props} />],
    71: [text('選んだ数の奇偶', '所选数字的奇偶性'), <OddEven {...props} />],
    72: [text('組の人数と名前', '每组的人数与名称'), <Groups {...props} />],
    73: [text('格子の道路', '方格道路'), <Roads {...props} current={current} />],
  }
  const figure = figures[problemNo]
  if (!figure) return null

  return (
    <figure className="math-practice-figure" data-testid="counting-combination-groups-routes-figure" aria-labelledby={labelId}>
      <figcaption className="math-practice-figure__title" id={labelId}>{figure[0]}</figcaption>
      {figure[1]}
    </figure>
  )
}
