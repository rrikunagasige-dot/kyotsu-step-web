import { useId, type CSSProperties, type ReactNode } from 'react'

type Resolve = (localBlankId: string) => boolean
type Translate = (ja: string, zh: string) => string
type FigureProps = { resolved: Resolve; text: Translate }
type IndexedFigureProps = FigureProps & { index: number }
type Props = {
  problemNo: number
  subproblemIndex: number
  resolved: Resolve
  language: 'ja' | 'zh'
}

const testPrefix = 'counting-circular-solids-'
const line: CSSProperties = { marginBlock: '.4rem' }
const list: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '.32rem', margin: '.4rem 0', padding: 0, listStyle: 'none' }
const tile: CSSProperties = { border: '1px solid var(--color-line)', borderRadius: '.3rem', padding: '.2rem .4rem', textAlign: 'center' }
const pair: CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '.4rem' }
const drawing: CSSProperties = { display: 'block', width: '100%', maxWidth: '15rem', height: 'auto', marginInline: 'auto' }
const stroke = '#466579'
const focusStroke = '#1b516a'
const emptyFill = 'var(--color-surface, #fff)'

function Result({ id, children }: { id: string; children: ReactNode }) {
  return <p style={line} data-testid={testPrefix + id}>{children}</p>
}

function Tiles({ children, label }: { children: ReactNode[]; label?: string }) {
  return (
    <ul role="list" style={list} aria-label={label}>
      {children.map((item, index) => <li key={index} style={tile}>{item}</li>)}
    </ul>
  )
}

const center = 90
const rim = 60
function point(radius: number, angle: number): [number, number] {
  const radians = angle * Math.PI / 180
  return [center + radius * Math.cos(radians), center + radius * Math.sin(radians)]
}

function arc(radius: number, start: number, end: number) {
  const from = point(radius, start).join(' ')
  const to = point(radius, end).join(' ')
  return 'M' + from + ' A' + radius + ' ' + radius + ' 0 ' + (end - start > 180 ? 1 : 0) + ' 1 ' + to
}

function CircleArrow({ from, to }: { from: number; to: number }) {
  const marker = useId()
  return (
    <>
      <defs>
        <marker id={marker} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M0 0 L8 4 L0 8 Z" fill={focusStroke} />
        </marker>
      </defs>
      <path d={arc(79, from, to)} fill="none" stroke={focusStroke} strokeWidth="2" markerEnd={'url(#' + marker + ')'} />
    </>
  )
}

function SeatRing({ count, labels = [], blockSize = 0, opposite = false, gaps = false }: {
  count: number
  labels?: string[]
  blockSize?: number
  opposite?: boolean
  gaps?: boolean
}) {
  const step = 360 / count
  return (
    <svg viewBox="0 0 180 180" style={drawing} aria-hidden="true" focusable="false" data-testid={testPrefix + 'seat-ring'}>
      <circle cx={center} cy={center} r={rim} fill="none" stroke={stroke} strokeWidth="1.5" />
      {blockSize > 0 && (
        <path d={arc(rim, -90 - step / 3, -90 + (blockSize - 1) * step + step / 3)}
          fill="none" stroke="#cbe9f3" strokeWidth="24" strokeLinecap="round" />
      )}
      {opposite && <line x1={center} y1={center - rim} x2={center} y2={center + rim} stroke={focusStroke} strokeDasharray="4 3" strokeWidth="2" />}
      {Array.from({ length: count }, (_, index) => {
        const [x, y] = point(rim, -90 + step * index)
        const label = labels[index]
        return (
          <g key={index} data-seat={index + 1}>
            <circle cx={x} cy={y} r="9.5" fill={label ? '#cbe9f3' : emptyFill} stroke={stroke} strokeWidth="1.5" />
            {label && <text x={x} y={y} fontSize="12" fontWeight="bold" fill="#183548" textAnchor="middle" dominantBaseline="central">{label}</text>}
          </g>
        )
      })}
      {gaps && Array.from({ length: count }, (_, index) => {
        const [x, y] = point(rim, -90 + (index + .5) * step)
        return (
          <g key={index} data-gap={index + 1}>
            <rect x={x - 8} y={y - 8} width="16" height="16" rx="2" fill="#f9ebae" stroke="#866b11" strokeDasharray="3 1" />
            <text x={x} y={y} fontSize="11" fill="#503f04" textAnchor="middle" dominantBaseline="central">{index + 1}</text>
          </g>
        )
      })}
    </svg>
  )
}

function Teachers({ index, resolved, text }: IndexedFigureProps) {
  const neighbor = index === 0
  const stage = neighbor ? 'neighbor-block' : 'opposite-place'
  const showPlacement = resolved(stage)
  const labels = neighbor ? ['A', 'B'] : ['A', '', '', '', '', 'B']
  return (
    <>
      {showPlacement ? (
        <div data-testid={testPrefix + stage}>
          <SeatRing count={10} labels={labels} blockSize={neighbor ? 2 : 0} opposite={!neighbor} />
          <p style={line}>{neighbor
            ? text('隣り合う先生A・Bで一つのまとまり。生徒8人と合わせて、円に置く単位は9個。',
              '相邻的老师A和B组成一个整体，与8名学生一起，圆上共有9个排列单位。')
            : text('先生Aの向かいに先生Bを置く。円の中心を通る破線で結ばれる席は一か所。',
              '老师B坐在老师A的正对面。经过圆心的虚线连到唯一的正对座位。')}</p>
        </div>
      ) : (
        <>
          <SeatRing count={10} />
          <p style={line}>{text('番号のない10席の円。', '十个没有编号的座位围成一圈。')}</p>
        </>
      )}
      {resolved(neighbor ? 'neighbor-total' : 'opposite-total') && (
        <Result id={neighbor ? 'neighbor-total' : 'opposite-total'}>
          {neighbor ? '8!×2＝80640' : '8!＝40320'}{text('通り', '种')}
        </Result>
      )}
    </>
  )
}

function Families({ index, resolved, text }: IndexedFigureProps) {
  const oneBlock = index === 0
  const confirmed = resolved(oneBlock ? 'child-block-count' : 'adult-circle-gaps')
  return (
    <>
      {confirmed ? (
        <div data-testid={testPrefix + (oneBlock ? 'child-block' : 'adult-gaps')}>
          {oneBlock ? <SeatRing count={8} labels={Array.from({ length: 4 }, () => text('子', '童'))} blockSize={4} />
            : <SeatRing count={4} labels={Array.from({ length: 4 }, () => text('大', '成'))} gaps />}
          <p style={line}>{oneBlock
            ? text('続けて並ぶ「子」の4人を一つのまとまりにすると、大人4人と合わせて5単位。',
              '连续排列的4个“童”合成一个整体，加上4个成人，共有5个排列单位。')
            : text('「大」は大人。数字は大人どうしの隙間。輪を閉じる箇所も含めて4か所。',
              '“成”代表成人，数字表示相邻成人之间的空位。包括首尾相接处，一共4处。')}</p>
        </div>
      ) : (
        <>
          <SeatRing count={8} />
          <p style={line}>{text('番号のない8か所の輪。', '八个没有编号的位置围成一圈。')}</p>
        </>
      )}
      {resolved(oneBlock ? 'child-block-total' : 'alternating-circle-total') && (
        <Result id={oneBlock ? 'child-block-total' : 'alternating-circle-total'}>
          {oneBlock ? '4!×4!＝576' : '3!×4!＝144'}{text('通り', '种')}
        </Result>
      )}
    </>
  )
}

const exampleLine = ['A', 'B', 'C', 'D', 'E']
const rotatedLines = exampleLine.map((_, offset) => [...exampleLine.slice(offset), ...exampleLine.slice(0, offset)])

function ChoosePeople({ resolved, text }: FigureProps) {
  return (
    <>
      <div data-testid={testPrefix + 'line-example'}>
        <p style={line}>{text('8人の中から選んだ5人で作る一列の例', '从8人中选出5人排成一列的示例')}</p>
        <Tiles label={text('左から順に並んだ5人', '从左到右排列的5个人')}>{exampleLine}</Tiles>
      </div>
      {resolved('choose-ordered-line') && <Result id="line-count">8×7×6×5×4＝6720{text('通り', '种')}</Result>}
      {resolved('circle-duplicate-count') && (
        <div data-testid={testPrefix + 'circle-starts'}>
          <SeatRing count={5} labels={exampleLine} />
          <p style={line}>{text('同じ向きで輪を読むと、最初の人だけを変えて5列ができる。',
            '沿同一方向读取圆上的顺序，只改变起点，就得到5个直线排列。')}</p>
          <ul role="list" style={list}>
            {rotatedLines.map((sequence) => <li key={sequence[0]} style={tile} data-start={sequence[0]}>{sequence.join('・')}</li>)}
          </ul>
        </div>
      )}
      {resolved('choose-circle-total') && <Result id="choose-circle-total">6720÷5＝1344{text('通り', '种')}</Result>}
    </>
  )
}

const colors = {
  red: { ja: '赤', zh: '红', fill: '#f6c0c0', edge: '#ab3e3e' },
  blue: { ja: '青', zh: '蓝', fill: '#c6def6', edge: '#345f83' },
  yellow: { ja: '黄', zh: '黄', fill: '#f5e5a2', edge: '#856600' },
  green: { ja: '緑', zh: '绿', fill: '#c0e4c5', edge: '#39744c' },
  purple: { ja: '紫', zh: '紫', fill: '#e4d5f5', edge: '#6d4d94' },
  white: { ja: '白', zh: '白', fill: '#fff', edge: '#647282' },
  orange: { ja: '橙', zh: '橙', fill: '#f8ceaa', edge: '#95633a' },
}
type Color = keyof typeof colors
const colorName = (color: Color, text: Translate) => text(colors[color].ja, colors[color].zh)
const necklaceFront: Color[] = ['red', 'blue', 'yellow', 'green', 'purple', 'white', 'orange']
const necklaceBack = [necklaceFront[0], ...necklaceFront.slice(1).reverse()]

function NecklaceDiagram({ order, text }: { order: Color[]; text: Translate }) {
  return (
    <svg viewBox="0 0 180 180" style={drawing} aria-hidden="true" focusable="false">
      <circle cx={center} cy={center} r={rim} fill="none" stroke={stroke} strokeWidth="1.5" />
      {order.map((color, index) => {
        const [x, y] = point(rim, -90 + index * 360 / order.length)
        return (
          <g key={color} data-bead={color}>
            <circle cx={x} cy={y} r="11" fill={colors[color].fill} stroke={colors[color].edge} strokeWidth={index === 0 ? 3 : 1.5} />
            <text x={x} y={y} fontSize="13" fontWeight="bold" fill="#183548" textAnchor="middle" dominantBaseline="central">{colorName(color, text)}</text>
          </g>
        )
      })}
      <CircleArrow from={-77} to={-19} />
    </svg>
  )
}

function Necklace({ resolved, text }: FigureProps) {
  const mirrored = resolved('necklace-reversal')
  return (
    <>
      <div style={mirrored ? pair : undefined} data-testid={mirrored ? testPrefix + 'necklace-reversal' : undefined}>
        <div data-testid={testPrefix + 'necklace-before'}>
          <NecklaceDiagram order={necklaceFront} text={text} />
          <p style={line}>{text('基準の赤から時計回り', '从基准色红色开始顺时针读')}：{necklaceFront.map((color) => colorName(color, text)).join('・')}</p>
        </div>
        {mirrored && (
          <div data-testid={testPrefix + 'necklace-after'}>
            <NecklaceDiagram order={necklaceBack} text={text} />
            <p style={line}>{text('裏返した後、赤から時計回り', '翻面后从红色开始顺时针读')}：{necklaceBack.map((color) => colorName(color, text)).join('・')}</p>
          </div>
        )}
      </div>
      {resolved('rotate-necklace') && <Result id="rotate-necklace">{text('基準以外の6色の並び', '基准色之外的6色排列')}：6!＝720{text('通り', '种')}</Result>}
      {mirrored && <p style={line}>{text('基準の赤は同じ位置。残る6色は逆順になる。', '基准色红色仍在同一位置，其余6色的顺序反转。')}</p>}
      {resolved('necklace-total') && <Result id="necklace-total">720÷2＝360{text('通り', '种')}</Result>}
    </>
  )
}

const bottomOptions: Color[] = ['blue', 'yellow', 'green', 'purple', 'white']
function Swatch({ color, text }: { color: Color; text: Translate }) {
  return (
    <>
      <span aria-hidden="true" style={{ display: 'inline-block', width: '.7em', height: '.7em', marginInlineEnd: '.3em',
        background: colors[color].fill, border: '1px solid ' + colors[color].edge }} />
      {colorName(color, text)}
    </>
  )
}

function CubeDiagram({ text }: { text: Translate }) {
  return (
    <svg viewBox="10 4 160 148" style={drawing} aria-hidden="true" focusable="false" data-testid={testPrefix + 'cube'}>
      <polygon points="30,52 90,82 90,142 30,112" fill={emptyFill} stroke={stroke} strokeWidth="2" />
      <polygon points="90,82 150,52 150,112 90,142" fill={emptyFill} stroke={stroke} strokeWidth="2" />
      <polygon points="90,22 150,52 90,82 30,52" fill={colors.red.fill} stroke={stroke} strokeWidth="2" />
      <text x="90" y="54" fill="#183548" fontWeight="bold" fontSize="14" textAnchor="middle" dominantBaseline="central">
        {colorName('red', text)}
      </text>
    </svg>
  )
}

const cubeRingFaces = [
  '26,14 134,14 111,37 49,37',
  '134,14 134,122 111,99 111,37',
  '134,122 26,122 49,99 111,99',
  '26,122 26,14 49,37 49,99',
]

function CubeSideRing({ anchored, text }: { anchored: boolean; text: Translate }) {
  return (
    <svg viewBox="12 4 136 128" style={drawing} aria-hidden="true" focusable="false" data-testid={testPrefix + 'cube-side-ring'}>
      {cubeRingFaces.map((points, index) => (
        <polygon key={points} points={points} data-cube-side={index + 1}
          data-color={anchored && index === 0 ? 'blue' : undefined}
          fill={anchored && index === 0 ? colors.blue.fill : emptyFill} stroke={stroke} strokeWidth="1.5" />
      ))}
      {anchored && <text x="80" y="28" fill="#183548" fontWeight="bold" fontSize="14" textAnchor="middle" dominantBaseline="central">
        {colorName('blue', text)}
      </text>}
      <text x="80" y="70" fill="#183548" fontSize="12" textAnchor="middle" dominantBaseline="central">
        {text('上から見る', '俯视')}
      </text>
    </svg>
  )
}

function Cube({ resolved, text }: FigureProps) {
  const bottom = resolved('cube-opposite-choice')
  const anchored = resolved('cube-side-orbit')
  return (
    <>
      <CubeDiagram text={text} />
      <p style={line}>{text('上面を赤に固定した例。', '示例：把顶面固定为红色。')}</p>
      {bottom && (
        <>
          <div data-testid={testPrefix + 'cube-bottom-options'}>
            <p style={line}>{text('下面の色の候補', '底面的候选颜色')}</p>
            <Tiles>{bottomOptions.map((color) => <Swatch color={color} text={text} />)}</Tiles>
          </div>
          <p style={line}>{text('下面に一色選んだ例：白。側面は上から見ると四つの位置を一周する。',
            '示例：底面选白色。从上方看，四个侧面围成一圈。')}</p>
          <CubeSideRing anchored={anchored} text={text} />
          {anchored && (
            <>
              <p style={line} data-testid={testPrefix + 'cube-side-anchor'}>
                {text('側面の青を図の上側の位置にそろえ、残る3色を時計回りに並べる。',
                  '把蓝色侧面转到图上方的位置，再按顺时针排列其余3色。')}
              </p>
              <Result id="cube-side-count">3!＝6{text('通り', '种')}</Result>
            </>
          )}
        </>
      )}
      {resolved('cube-total') && <Result id="cube-total">5×6＝30{text('通り', '种')}</Result>}
    </>
  )
}

function PrismDiagram() {
  return (
    <svg viewBox="12 4 156 148" style={drawing} aria-hidden="true" focusable="false" data-testid={testPrefix + 'prism'}>
      <polygon points="90,18 31,66 149,66" fill={emptyFill} stroke={stroke} strokeWidth="2" />
      <polygon points="31,66 149,66 149,128 31,128" fill={emptyFill} stroke={stroke} strokeWidth="2" />
      <path d="M31 128 L90 80 L149 128 M90 18 V80" fill="none" stroke={stroke} strokeWidth="1.5" strokeDasharray="4 3" />
    </svg>
  )
}

type PrismColors = { top: Color; bottom: Color; left: Color; right: Color; across: Color }
const beforeTurn: PrismColors = { top: 'blue', bottom: 'white', left: 'red', right: 'yellow', across: 'green' }
const afterTurn: PrismColors = { top: beforeTurn.bottom, bottom: beforeTurn.top,
  left: beforeTurn.right, right: beforeTurn.left, across: beforeTurn.across }
const prismSides = [
  { name: 'left', coordinates: '75,15 19,112' },
  { name: 'right', coordinates: '75,15 131,112' },
  { name: 'across', coordinates: '19,112 131,112' },
] as const

function PrismTop({ after, text }: { after: boolean; text: Translate }) {
  const faces = after ? afterTurn : beforeTurn
  const positions = [
    { name: 'top', label: text('上面', '顶面') },
    { name: 'bottom', label: text('下面', '底面') },
    { name: 'left', label: text('左の側面', '左侧面') },
    { name: 'right', label: text('右の側面', '右侧面') },
    { name: 'across', label: text('頂点の反対側の側面', '与顶点相对的侧面') },
  ] as const

  return (
    <div data-testid={testPrefix + (after ? 'prism-after' : 'prism-before')}>
      <p style={{ ...line, textAlign: 'center' }}><strong>{after ? text('半回転の後', '转半圈后') : text('半回転の前', '转半圈前')}</strong></p>
      <svg viewBox="6 6 138 120" style={drawing} aria-hidden="true" focusable="false">
        <polygon points="75,15 19,112 131,112" fill={colors[faces.top].fill} stroke={stroke} strokeWidth="1.5" />
        {prismSides.map(({ name, coordinates }) => (
          <polyline key={name} points={coordinates} data-prism-side={name} data-color={faces[name]}
            fill="none" stroke={colors[faces[name]].edge} strokeWidth="5" strokeLinecap="round" />
        ))}
        <line data-testid={testPrefix + 'prism-axis'} x1="75" y1="15" x2="75" y2="112" stroke="#183548" strokeWidth="2" strokeDasharray="4 3" />
      </svg>
      <ul role="list" style={{ ...list, display: 'block' }}>
        {positions.map(({ name, label }) => (
          <li key={name} style={line} data-prism-face={name} data-color={faces[name]}>
            {label}：<Swatch color={faces[name]} text={text} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function Prism({ resolved, text }: FigureProps) {
  const flipped = resolved('prism-flip-coupling')
  return (
    <>
      <PrismDiagram />
      <p style={line}>{text('上下に三角形の面がある正三角柱。', '正三棱柱的上、下两个面是三角形。')}</p>
      {resolved('prism-ordered-bases') && (
        <Result id="prism-ordered-bases">
          {text('上・下を区別した底面の色の選び方', '区分上、下底面时的颜色选法')}：5×4＝20{text('通り', '种')}
        </Result>
      )}
      {flipped && (
        <div data-testid={testPrefix + 'prism-flip'}>
          <p style={line}>
            {text('同じ上からの視点で比較する。破線は、底面の頂点と反対辺の中点を結ぶ線に重なる横軸。',
              '从正上方用同一视角比较。虚线表示横轴，其投影连接三角形的顶点和对边的中点。')}
          </p>
          <div style={{ ...pair, gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)', alignItems: 'start' }}>
            <PrismTop after={false} text={text} />
            <span aria-hidden="true" style={{ marginTop: '2.8rem', fontWeight: 'bold' }}>→</span>
            <PrismTop after text={text} />
          </div>
          <p style={line}>
            {text('横軸のまわりに一度だけ半回転。上面と下面、左と右の側面が同時に入れ替わる。頂点の反対側の側面は同じ位置に移る。',
              '绕横轴转半圈。顶面与底面、左侧面与右侧面同时互换。与顶点相对的侧面仍在相同的位置。')}
          </p>
        </div>
      )}
      {resolved('prism-total') && (
        <Result id="prism-total">
          {text('回転で重なる配色をまとめた塗り方', '合并旋转后重合的配色所得的涂法')}：20×2÷2＝20{text('通り', '种')}
        </Result>
      )}
    </>
  )
}

export function CountingCircularSolidsFigure({ problemNo, subproblemIndex: index, resolved, language }: Props) {
  const captionId = useId()
  const text: Translate = (ja, zh) => language === 'ja' ? ja : zh
  const props = { resolved, text }
  const figures: Record<number, [string, ReactNode]> = {
    54: [text('先生と生徒の席', '老师和学生的座位'), <Teachers {...props} index={index} />],
    55: [text('大人と子どもの位置', '成人与儿童的位置'), <Families {...props} index={index} />],
    56: [text('列と輪', '直线排列与圆形排列'), <ChoosePeople {...props} />],
    57: [text('首飾りの玉の並び', '项链珠子的顺序'), <Necklace {...props} />],
    58: [text('立方体の面', '正方体的各个面'), <Cube {...props} />],
    59: [text('正三角柱の面', '正三棱柱的各个面'), <Prism {...props} />],
  }
  const figure = figures[problemNo]
  if (!figure) return null

  return (
    <figure className="math-practice-figure" data-testid="counting-circular-solids-figure" aria-labelledby={captionId}>
      <figcaption className="math-practice-figure__title" id={captionId}>{figure[0]}</figcaption>
      {figure[1]}
    </figure>
  )
}
