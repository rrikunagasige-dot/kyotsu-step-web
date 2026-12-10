import { useId, type CSSProperties, type ReactNode } from 'react'

type Resolve = (localBlankId: string) => boolean
type Text = (ja: string, zh: string) => string
type FigureProps = { resolved: Resolve; text: Text }
type IndexedFigureProps = FigureProps & { index: number }
type Props = {
  problemNo: number
  subproblemIndex: number
  resolved: Resolve
  language: 'ja' | 'zh'
}

const cell: CSSProperties = { border: '1px solid var(--color-line)', padding: '.3rem', textAlign: 'center' }
const table: CSSProperties = { width: '100%', borderCollapse: 'collapse' }
const svg: CSSProperties = { display: 'block', width: '100%', maxWidth: '25rem', height: 'auto', marginInline: 'auto' }

function Cells({ labels }: { labels: ReactNode[] }) {
  return (
    <ul role="list" style={{ display: 'flex', flexWrap: 'wrap', gap: '.35rem', margin: '.4rem 0', padding: 0, listStyle: 'none' }}>
      {labels.map((label, index) => <li key={index} style={{ ...cell, borderRadius: '.25rem' }}>{label}</li>)}
    </ul>
  )
}

const divisors = [
  { number: 40, factor: '5×2³', ranges: [['2', '0〜3'], ['5', '0〜1']], count: '4×2＝8', sum: '(1＋2＋4＋8)(1＋5)＝90', part: 'one' },
  { number: 108, factor: '2²×3³', ranges: [['2', '0〜2'], ['3', '0〜3']], count: '3×4＝12', sum: '(1＋2＋4)(1＋3＋9＋27)＝280', part: 'two' },
  { number: 1176, factor: '2³×3×7²', ranges: [['2', '0〜3'], ['3', '0〜1'], ['7', '0〜2']], count: '4×2×3＝24', sum: '(1＋2＋4＋8)(1＋3)(1＋7＋49)＝3420', part: 'three' },
]

function Divisors({ index, resolved, text }: IndexedFigureProps) {
  const item = divisors[index]
  if (!item) return null

  return (
    <>
      <p data-testid="counting-divisor-factorization">{item.number}{(index === 0 || resolved('factor-' + item.part)) && '＝' + item.factor}</p>
      {index === 0 && resolved('exponent-zero') && <p>{text('素数の指数が0なら、その累乗は1。', '素数的指数为0时，其幂为1。')}</p>}
      {resolved('count-' + item.part) && (
        <div data-testid="counting-divisor-exponents">
          <Cells labels={item.ranges.map(([prime, range]) => prime + text('の指数：', '的指数：') + range)} />
          <p>{text('約数の個数', '因数个数')}：{item.count}</p>
        </div>
      )}
      {resolved('sum-' + item.part) && <p data-testid="counting-divisor-sum">{text('約数の総和', '因数之和')}：{item.sum}</p>}
    </>
  )
}

function Parity({ resolved, text }: FigureProps) {
  const options = ['偶数', '奇数']
  return (
    <>
      <table style={table} data-testid="counting-parity-cases">
        <caption>{text('十の位と一の位の偶奇', '十位与个位的奇偶性')}</caption>
        <thead>
          <tr>
            <th style={cell} scope="col">{text('十の位 ＼ 一の位', '十位 ＼ 个位')}</th>
            {options.map((option) => <th key={option} style={cell} scope="col">{option}</th>)}
          </tr>
        </thead>
        <tbody>
          {options.map((tens, row) => (
            <tr key={tens}>
              <th style={cell} scope="row">{tens}</th>
              {options.map((ones, column) => {
                const excluded = row === 1 && column === 1 && resolved('odd-complement')
                return (
                  <td key={ones} style={excluded ? { ...cell, background: '#fbe8e6', color: '#663431' } : cell}>
                    {excluded ? <strong data-testid="counting-parity-excluded">{text('除く', '排除')}</strong> : <span aria-hidden="true">—</span>}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {resolved('even-product') && <p>90−25＝65{text('個', '个')}</p>}
    </>
  )
}

const diceTotals = [
  ['distinct-rolls', '6×5×4＝120'], ['repeated-rolls', '216−120＝96'],
  ['product-three', '216−4³＝152'], ['odd-sum-total', '(3＋1)×3³＝108'],
] as const

function Dice({ index, resolved, text }: IndexedFigureProps) {
  const labels = ['大', '中', '小']
  const rows = [
    [true, false, false], [false, true, false], [false, false, true], [true, true, true],
  ]
  const total = diceTotals[index]
  if (!total) return null

  return (
    <>
      <Cells labels={labels.map((label) => label + text('のさいころ', '骰子'))} />
      {index === 1 && resolved('repeat-complement') && (
        <p data-testid="counting-dice-complement">{text('除いて数える出方の一例：大1・中2・小3', '排除的点数组合示例：大1、中2、小3')}</p>
      )}
      {index === 2 && resolved('product-complement') && (
        <div data-testid="counting-dice-complement">
          <p>{text('除く出方：3個とも次のいずれかの目。', '排除的情况：三个骰子均为以下任一点数。')}</p>
          <Cells labels={[1, 2, 4, 5]} />
        </div>
      )}
      {index === 3 && resolved('odd-sum-patterns') && (
        <table style={table} data-testid="counting-dice-parity-patterns">
          <caption>{text('和が奇数になる偶奇の型', '和为奇数的奇偶组合')}</caption>
          <thead><tr>{labels.map((label) => <th key={label} style={cell} scope="col">{label}</th>)}</tr></thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>{row.map((odd, column) => <td key={column} style={cell}>{odd ? '奇数' : '偶数'}</td>)}</tr>
            ))}
          </tbody>
        </table>
      )}
      {resolved(total[0]) && <p>{total[1]}{text('通り', '种')}</p>}
    </>
  )
}

type Tile = { x: number; y: number; down: boolean }
type Route = Tile[]
const start: Tile = { x: 0, y: 0, down: true }
// Triangle centers are on an integer lattice, so shared endpoints can be grouped exactly.
const steps = [{ x: 0, y: -2 }, { x: 1, y: 1 }, { x: -1, y: 1 }]
const tileKey = ({ x, y }: Tile) => x + ',' + y

function neighbor(tile: Tile, edge: number): Tile {
  const direction = tile.down ? 1 : -1
  return { x: tile.x + direction * steps[edge].x, y: tile.y + direction * steps[edge].y, down: !tile.down }
}

function walk(edges: number[]): Route {
  const tiles = [start]
  for (const edge of edges) {
    tiles.push(neighbor(tiles[tiles.length - 1], edge))
  }
  return tiles
}

function uniqueTiles(tiles: Tile[]): Tile[] {
  return [...new Map(tiles.map((tile) => [tileKey(tile), tile])).values()]
}

const edgeIds = steps.map((_, edge) => edge)
const adjacent = edgeIds.map((edge) => neighbor(start, edge))
// Edge numbers are reversed in direction on alternating triangles, so repeating the same number returns immediately.
const routes = edgeIds.flatMap((first) =>
  edgeIds.filter((second) => second !== first).flatMap((second) =>
    edgeIds.filter((third) => third !== second).map((third) => walk([first, second, third])),
  ),
)
const exampleRoutes = [walk([2, 0, 1]), walk([1, 0, 2])]
const routeTiles = uniqueTiles(routes.flat())
const endpointRoutes = new Map<string, { tile: Tile; paths: number }>()
for (const route of routes) {
  const tile = route[route.length - 1]
  const key = tileKey(tile)
  endpointRoutes.set(key, { tile, paths: (endpointRoutes.get(key)?.paths ?? 0) + 1 })
}

const radius = 32
const halfWidth = Math.sqrt(3) * radius / 2
const centerX = 180
const centerY = 126
const palette = { outline: '#64748b', start: '#a7dbe8', floor: '#eff3f8', route: '#146987', otherRoute: '#9c3c3a', endpoint: '#103449' }

function center({ x, y }: Tile): [number, number] {
  return [centerX + x * halfWidth, centerY + y * radius / 2]
}

function corners(tile: Tile): string {
  const [x, y] = center(tile)
  const side = tile.down ? 1 : -1
  return [
    [x - halfWidth, y - side * radius / 2],
    [x + halfWidth, y - side * radius / 2],
    [x, y + side * radius],
  ].map((point) => point.join(',')).join(' ')
}

function Rolling({ index, resolved, text }: IndexedFigureProps) {
  const returnEdge = index === 0 && resolved('next-edges')
  const example = index === 1 && resolved('position-unit')
  const overview = index === 1 && resolved('position-total')
  const displayedRoutes = overview ? routes : example ? exampleRoutes : []
  const initialTiles = [start, ...adjacent]
  const tiles = overview ? routeTiles : example ? uniqueTiles([...initialTiles, ...exampleRoutes.flat()]) : initialTiles
  const endpoints = overview ? [...endpointRoutes.values()] : example ? [{ tile: exampleRoutes[0][3], paths: 2 }] : []

  return (
    <>
      <svg viewBox={overview ? '31 11 298 230' : example ? '65 47 230 165' : '78 48 204 144'} style={svg} aria-hidden="true" focusable="false"
        data-testid={overview ? 'counting-roll-overview' : example ? 'counting-roll-example' : 'counting-roll-start'}>
        {tiles.map((tile) => (
          <polygon key={tileKey(tile)} points={corners(tile)}
            fill={tile === start ? palette.start : palette.floor}
            stroke={palette.outline} strokeWidth="1.5" />
        ))}
        {displayedRoutes.map((route, routeIndex) => {
          const dashed = example && !overview && routeIndex === 1
          return (
            <polyline key={routeIndex} data-roll-path={routeIndex + 1}
              points={route.map((tile) => center(tile).join(',')).join(' ')}
              fill="none" stroke={dashed ? palette.otherRoute : palette.route} strokeDasharray={dashed ? '5 3' : undefined}
              strokeWidth={overview ? '2' : '3'} strokeLinecap="round" strokeLinejoin="round" />
          )
        })}
        {endpoints.map(({ tile, paths }) => {
          const [x, y] = center(tile)
          return (
            <g key={tileKey(tile)} data-endpoint={tileKey(tile)} data-route-count={paths}>
              <circle cx={x} cy={y} r={paths === 2 ? 7 : 4} fill={palette.endpoint} />
              {overview && paths === 2 && <text x={x} y={y + 3} fill="white" textAnchor="middle" fontSize="9">2</text>}
            </g>
          )
        })}
        {example && !overview && <circle cx={centerX} cy={centerY + radius} r="3.5" fill={palette.otherRoute} />}
        {returnEdge && <line data-testid="counting-roll-return-edge" x1={centerX - halfWidth} x2={centerX + halfWidth}
          y1={centerY - radius / 2} y2={centerY - radius / 2} stroke={palette.otherRoute} strokeWidth="4" strokeDasharray="7 3" />}
        <circle cx={centerX} cy={centerY} r="5" fill={palette.endpoint} />
      </svg>
      {overview ? (
        <p>{text('出発点からの12経路は途中で線が重なる。点は到達する9つの三角形、「2」は2経路が同じ位置に着く3か所を示す。', '从起点出发的12条路线有些路段重合。圆点表示到达的9个三角形，“2”标出有两条路线到达的3处。')}</p>
      ) : example ? (
        <p>{text('例：出発位置の下の頂点を実線は左から、破線は右から回る。どちらも同じ床の三角形に着く。', '示例：围绕起始三角形的下方顶点，实线从左边走，虚线从右边走，两条路线到达同一个地面三角形。')}</p>
      ) : (
        <p>{returnEdge
          ? text('最初に図の上へ転がした場合。破線は直前の位置へ戻る辺。', '第一次向图的上方滚动。虚线边通回前一个位置。')
          : text('点を置いた出発三角形と、辺を共有する隣の三角形。', '带圆点的是起始三角形，周围是与它共边的三角形。')}</p>
      )}
      {index === 0 && resolved('rolling-paths') && <p>3×2×2＝12{text('経路', '条路线')}</p>}
    </>
  )
}

function Fruit({ resolved, text }: FigureProps) {
  return (
    <>
      <Cells labels={[text('梨4個', '梨4个'), text('柿2個', '柿子2个'), text('桃2個', '桃2个')]} />
      {resolved('fruit-complement') && (
        <div data-testid="counting-fruit-examples">
          <p>{text('残す2個の例', '留下的2个水果示例')}</p>
          <Cells labels={[text('同種：梨と梨', '同类：梨和梨'), text('異種：梨と柿', '不同类：梨和柿子')]} />
        </div>
      )}
      {resolved('fruit-total') && <p>3＋3＝6{text('通り', '种')}</p>}
    </>
  )
}

const loopPaths = [
  'M180 124 C147 106 110 104 105 72 C96 38 141 16 160 46 C178 70 173 104 180 124 Z',
  'M180 124 C193 101 222 74 249 58 C281 43 292 74 270 99 C244 124 216 130 180 124 Z',
  'M180 124 C191 153 223 157 216 194 C208 229 162 205 165 169 C166 149 175 146 180 124 Z',
]
const orderPoints = [[134, 70], [250, 88], [192, 188]]

function Loops({ resolved, text }: FigureProps) {
  const marker = useId()
  const order = resolved('loop-order')
  const directions = resolved('loop-total')
  return (
    <>
      <svg viewBox="75 20 225 202" style={svg} aria-hidden="true" focusable="false" data-testid="counting-loops">
        {directions && (
          <defs>
            <marker id={marker} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto" markerUnits="userSpaceOnUse">
              <path d="M0 0 L8 4 L0 8 Z" fill="currentColor" />
            </marker>
          </defs>
        )}
        {loopPaths.map((path) => <path key={path} d={path} fill="none" stroke="currentColor" strokeWidth="2.2" />)}
        {directions && (
          <g data-testid="counting-loop-directions">
            <path d="M126 93 Q107 77 112 59" fill="none" stroke="currentColor" strokeWidth="2" markerEnd={'url(#' + marker + ')'} />
            <path d="M146 88 Q154 70 147 54" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 2" markerEnd={'url(#' + marker + ')'} />
          </g>
        )}
        {order && (
          <g data-testid="counting-loop-order" fill="currentColor" fontWeight="bold" fontSize="14" textAnchor="middle">
            {orderPoints.map(([x, y], index) => <text key={index} x={x} y={y}>{index + 1}</text>)}
          </g>
        )}
        <circle cx="180" cy="124" r="3.5" fill="currentColor" />
        <text x="192" y="138" fontSize="14" fontWeight="bold" fill="currentColor">A</text>
      </svg>
      <p>{text('左上・右上・下の三つの輪がAだけでつながる。', '左上、右上和下方的三个环只在A点相连。')}</p>
      {resolved('loop-junction') && <p>{text('次の輪に移るのはAに戻ったとき。', '回到A点时可以转入下一个环。')}</p>}
      {order && <p>{text('順序の一例：左上 → 右上 → 下。', '顺序示例：左上 → 右上 → 下。')}</p>}
      {directions && (
        <p>{text('左上の輪の実線は時計回り、破線は反時計回り。いずれの輪も2方向。', '左上环的实线表示顺时针，虚线表示逆时针。每个环都有两个方向。')} 6×2×2×2＝48{text('通り', '种')}</p>
      )}
    </>
  )
}

const coins = [10, 50, 100]
const stocks = [[4, 1, 3], [2, 3, 3], [7, 1, 3]]
const amountIds = ['amount-one', 'amount-two', 'amount-three']
const paymentRows = [[0, 5, 6], [1, 3, 4], [2, 1, 2]]

function amounts([small, medium, large]: number[]): number[] {
  const values = new Set<number>()
  for (let x = 0; x <= small; x++) {
    for (let y = 0; y <= medium; y++) {
      for (let z = 0; z <= large; z++) {
        values.add(10 * x + 50 * y + 100 * z)
      }
    }
  }
  values.delete(0)
  return [...values].sort((a, b) => a - b)
}

function Amounts({ index, resolved, text }: IndexedFigureProps) {
  const stock = stocks[index]
  if (!stock) return null
  const values = resolved(amountIds[index]) ? amounts(stock) : []

  return (
    <>
      <Cells labels={coins.map((value, position) => value + text('円：', '日元：') + stock[position] + '枚')} />
      {index === 0 && resolved('amount-unit') && (
        <p data-testid="counting-coin-overlap">{text('硬貨が足りる場合の例：100円1枚と50円2枚は同じ100円。', '硬币充足时的示例：1枚100日元与2枚50日元都是100日元。')}</p>
      )}
      {index === 1 && resolved('fifty-exchange') && (
        <div data-testid="counting-coin-bases">
          <p>{text('50円硬貨と100円硬貨で作る基準額（50円単位）', '仅用50和100日元硬币能凑出的基准金额（以50日元为单位）')}</p>
          <Cells labels={Array.from({ length: 10 }, (_, value) => value)} />
        </div>
      )}
      {index === 2 && resolved('overlap-example') && (
        <p data-testid="counting-coin-overlap">{text('同じ金額の例：10円5枚と50円1枚はどちらも50円。', '相同金额的示例：5枚10日元和1枚50日元都是50日元。')}</p>
      )}
      {values.length > 0 && (
        <div data-testid="counting-coin-amounts">
          <p>{text('支払える正の金額（円）：', '可支付的正金额（日元）：')}{values.length}{text('種類', '种')}</p>
          {index === 2 ? (
            <p>{values[0]}〜{values[values.length - 1]}{text('まで10円刻み', '，每隔10日元')}</p>
          ) : <Cells labels={values} />}
        </div>
      )}
    </>
  )
}

function Payment({ resolved, text }: FigureProps) {
  const showRows = resolved('hundred-choices')
  const showCounts = resolved('payment-combinations')
  return (
    <>
      <Cells labels={coins.map((value, index) => value + text('円：', '日元：') + 'xyz'[index] + '枚')} />
      <p>{text('硬貨は十分にある。', '每种硬币都有足够的数量。')}</p>
      {resolved('coin-equation') && <p data-testid="counting-payment-equation">x＋5y＋10z＝25</p>}
      {showRows && (
        <table style={table} data-testid="counting-payment-rows">
          <caption>{text('100円硬貨の枚数で場合分け', '按100日元硬币的枚数分类')}</caption>
          <thead>
            <tr>
              <th style={cell} scope="col">{text('100円の枚数', '100日元枚数')}</th>
              {showCounts && <th style={cell} scope="col">{text('50円の枚数', '50日元枚数')}</th>}
              {showCounts && <th style={cell} scope="col">{text('枚数の組', '枚数的组合')}</th>}
            </tr>
          </thead>
          <tbody>
            {paymentRows.map(([large, maxMedium, count]) => (
              <tr key={large}>
                <th style={cell} scope="row">{large}</th>
                {showCounts && <td style={cell}>0〜{maxMedium}</td>}
                {showCounts && <td style={cell}>{count}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {showCounts && <p data-testid="counting-payment-breakdown">6＋4＋2＝12{text('通り', '种')}</p>}
    </>
  )
}

export function CountingSumProductStepBFigure({ problemNo, subproblemIndex: index, resolved, language }: Props) {
  const captionId = useId()
  const text: Text = (ja, zh) => language === 'ja' ? ja : zh
  const shared = { resolved, text }
  const indexed = { ...shared, index }
  const figures: Record<number, [string, ReactNode]> = {
    28: [text('正の約数', '正因数'), <Divisors {...indexed} />],
    29: [text('2桁の自然数', '两位自然数'), <Parity {...shared} />],
    30: [text('3個のさいころ', '三个骰子'), <Dice {...indexed} />],
    31: [text('正四面体と床の三角形', '正四面体与地面的三角形'), <Rolling {...indexed} />],
    32: [text('果物の内訳', '水果的数量'), <Fruit {...shared} />],
    33: [text('Aでつながる輪', '在A点相连的环'), <Loops {...shared} />],
    34: [text('異なる金額の数', '不同金额的种数'), <Amounts {...indexed} />],
    35: [text('250円になる枚数の組の数', '支付250日元的硬币枚数组合数'), <Payment {...shared} />],
  }
  const figure = figures[problemNo]
  if (!figure) return null

  return (
    <figure className="math-practice-figure" data-testid="counting-step-b-figure" aria-labelledby={captionId}>
      <figcaption className="math-practice-figure__title" id={captionId}>{figure[0]}</figcaption>
      {figure[1]}
    </figure>
  )
}
