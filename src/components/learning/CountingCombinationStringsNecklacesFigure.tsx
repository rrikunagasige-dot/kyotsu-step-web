import { useId, type CSSProperties, type ReactNode } from 'react'

type Resolve = (localBlankId: string) => boolean
type Translate = (ja: string, zh: string) => string
type FigureProps = { index: number; resolved: Resolve; text: Translate }
type Props = {
  problemNo: number
  subproblemIndex: number
  resolved: Resolve
  language: 'ja' | 'zh'
}

const testPrefix = 'counting-combination-strings-necklaces-'
const line: CSSProperties = { marginBlock: '.45rem' }
const tiles: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '.3rem', margin: '.4rem 0', padding: 0, listStyle: 'none' }
const tile: CSSProperties = { padding: '.17rem .3rem', borderRadius: '.25rem', border: '1px solid var(--color-line)', textAlign: 'center' }
const marked: CSSProperties = { ...tile, color: '#143b50', background: '#dceef9', borderColor: '#4d7b96' }
const drawing: CSSProperties = { display: 'block', width: '100%', height: 'auto', maxWidth: '15rem', marginInline: 'auto' }

function Result({ id, children }: { id: string; children: ReactNode }) {
  return <p style={line} data-testid={testPrefix + id}>{children}</p>
}

function LetterStock({ counts, text }: { counts: [string, number][]; text: Translate }) {
  return (
    <div data-testid={testPrefix + 'letter-stock'}>
      <p style={line}>{text('使う文字の内訳', '可用字母')}</p>
      <ul role="list" style={tiles}>
        {counts.map(([letter, count]) => (
          <li key={letter} data-letter={letter} data-quantity={count} style={tile}>{letter} × {count}</li>
        ))}
      </ul>
    </div>
  )
}

function LetterSlots({ length, chosen = {}, text }: {
  length: number
  chosen?: Record<number, string>
  text: Translate
}) {
  return (
    <ol role="list" aria-label={text('左から順に並ぶ枠', '从左至右排列的位置')} data-testid={testPrefix + 'letter-slots'}
      style={{ ...tiles, display: 'grid', gridTemplateColumns: 'repeat(' + length + ', minmax(0, 1fr))' }}>
      {Array.from({ length }, (_, index) => {
        const slot = index + 1
        return (
          <li key={slot} data-letter-slot={slot} data-letter={chosen[slot]} style={chosen[slot] ? marked : tile}>
            <span>{slot}</span><br />
            {chosen[slot] ? <strong>{chosen[slot]}</strong> : <span aria-hidden="true">—</span>}
          </li>
        )
      })}
    </ol>
  )
}

const yokohama: [string, number][] = [['A', 2], ['H', 1], ['K', 1], ['M', 1], ['O', 2], ['Y', 1]]
const defense: [string, number][] = [['D', 1], ['E', 3], ['F', 1], ['N', 1], ['S', 1]]

function RelativeLetters({ index, resolved, text }: FigureProps) {
  const even = index === 0
  const shown = resolved(even ? 'even-positions' : 'relative-slots')
  const chosen: Record<number, string> = even ? { 2: 'O', 4: 'O', 6: 'A', 8: 'A' } : { 1: 'Y', 3: 'K', 6: 'H', 8: 'M' }
  return (
    <>
      <LetterStock counts={yokohama} text={text} />
      {shown ? (
        <div data-testid={testPrefix + (even ? 'even-positions' : 'relative-slots')}>
          <p style={line}>{even
            ? text('配置例：偶数番目の2、4、6、8に、O、O、A、Aを置く。', '摆放示例：在第2、4、6、8位放O、O、A、A。')
            : text('配置例：連続しない1、3、6、8番目に、左からY、K、H、Mを置く。', '摆放示例：在不连续的第1、3、6、8位从左到右放Y、K、H、M。')}</p>
          <LetterSlots length={8} chosen={chosen} text={text} />
        </div>
      ) : <LetterSlots length={8} text={text} />}
      {even && resolved('even-positions-total') && <Result id="even-positions-total">₄C₂×4!＝144{text('通り', '种')}</Result>}
      {!even && resolved('relative-order-total') && <Result id="relative-order-total">₈C₄×₄C₂＝420{text('通り', '种')}</Result>}
    </>
  )
}

const digitPlaces = [['千の位', '千位'], ['百の位', '百位'], ['十の位', '十位'], ['一の位', '个位']] as const

function DigitSlots({ sample, sameFirst, text }: { sample?: number[]; sameFirst: boolean; text: Translate }) {
  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {sameFirst && (
        <span aria-hidden="true" data-equal-pair="a-b"
          style={{ position: 'absolute', top: '-.12rem', bottom: '-.12rem', left: '-.12rem', width: '50%',
            border: '2px dashed #285f7a', borderRadius: '.35rem', pointerEvents: 'none' }} />
      )}
      <ol role="list" data-testid={testPrefix + 'digit-slots'} style={{ ...tiles, display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
        {digitPlaces.map(([ja, zh], index) => (
          <li key={ja} data-digit-slot={'abcd'[index]} style={sameFirst && index < 2 ? marked : tile}>
            {text(ja, zh)} <strong>{'abcd'[index]}</strong><br />
            {sample ? sample[index] : <span aria-hidden="true">—</span>}
          </li>
        ))}
      </ol>
    </div>
  )
}

function OrderDigits({ index, resolved, text }: FigureProps) {
  const strict = index === 0
  const rule = strict ? 'strict-order' : 'equality-case'
  const shown = resolved(rule)
  return (
    <>
      {shown ? (
        <div data-testid={testPrefix + rule}>
          <p style={line}>{strict
            ? text('例：選んだ4数字を大きい順に置く。', '示例：把选出的4个数字从大到小排列。')
            : text('追加される場合の例：a＝b。最大の数字を千の位と百の位に置く。', '新增情况的示例：a＝b。把最大的数字放在千位和百位。')}</p>
          <DigitSlots sample={strict ? [7, 5, 3, 0] : [7, 7, 3, 0]} sameFirst={!strict} text={text} />
        </div>
      ) : <DigitSlots sameFirst={false} text={text} />}
      {strict && resolved('strict-total') && <Result id="strict-total">₁₀C₄＝210{text('個', '个')}</Result>}
      {!strict && resolved('weak-total') && <Result id="weak-total">{text('二つの場合を合わせる', '合并两种情况')}：210＋120＝330{text('個', '个')}</Result>}
    </>
  )
}

const defenseStages = [
  { sets: 'three-e-sets', orders: 'three-e-orders', example: ['E', 'E', 'E', 'D'], counts: '4', total: '4×4＝16' },
  { sets: 'two-e-sets', orders: 'two-e-orders', example: ['E', 'E', 'D', 'F'], counts: '6', total: '6×12＝72' },
  { sets: 'distinct-sets', orders: 'distinct-orders', example: ['D', 'E', 'F', 'N'], counts: '5', total: '5×24＝120' },
  { sets: 'all-letter-sets', orders: 'all-letter-orders', example: [], counts: '4＋6＋5＝15', total: '16＋72＋120＝208' },
]

function DefenseLetters({ index, resolved, text }: FigureProps) {
  const stage = defenseStages[index]
  if (!stage) return null
  const haveSets = resolved(stage.sets)
  const example = Object.fromEntries(stage.example.map((letter, i) => [i + 1, letter]))
  return (
    <>
      <LetterStock counts={defense} text={text} />
      {index < 3 && (
        <>
          {haveSets && <p style={line}>{text('選んだ4文字の一例。組合せでは位置を入れ替えても同じ組。',
            '示例：选出的4个字母。交换这些字母的位置，仍是同一个组合。')}</p>}
          <LetterSlots length={4} chosen={haveSets ? example : undefined} text={text} />
        </>
      )}
      {haveSets && <Result id={stage.sets}>{text('組合せ', '组合')}：{stage.counts}{text('組', '组')}</Result>}
      {resolved(stage.orders) && <Result id={stage.orders}>{text('順列', '排列')}：{stage.total}{text('列', '个字母串')}</Result>}
    </>
  )
}

type BeadColor = 'white' | 'red' | 'blue'
const beadFills = { white: '#fff', red: '#f6c3c2', blue: '#cce4f5' }
const beadNames = {
  white: ['白', '白'],
  red: ['赤', '红'],
  blue: ['青', '蓝'],
} as const
const ringCenter = 100
const beadRadius = 61
const rim = '#536d7d'
const coloredInk = '#143548'

function ringPoint(total: number, index: number, radius = beadRadius): [number, number] {
  const angle = -Math.PI / 2 + 2 * Math.PI * index / total
  return [ringCenter + radius * Math.cos(angle), ringCenter + radius * Math.sin(angle)]
}

function Bead({ x, y, color, name, label, radius = 11 }: {
  x: number
  y: number
  color?: BeadColor
  name?: number
  label: string
  radius?: number
}) {
  return (
    <g data-bead-slot={name} data-color={color}>
      <circle cx={x} cy={y} r={radius} fill={color ? beadFills[color] : 'var(--color-surface, #fff)'} stroke={rim}
        strokeWidth={color === 'white' ? 2.3 : 1.4} />
      {color && <text x={x} y={y} fontSize="14" fontWeight="bold" fill={coloredInk} textAnchor="middle" dominantBaseline="central">{label}</text>}
    </g>
  )
}

function RingNumber({ x, y, value }: { x: number; y: number; value: number }) {
  return <text x={x} y={y} fontWeight="bold" fill="currentColor" fontSize="14" textAnchor="middle" dominantBaseline="central">{value}</text>
}

const positionPairs = [[1, 10], [2, 9], [3, 8], [4, 7], [5, 6]]
const gapPairs = [[1, 7], [2, 6], [3, 5]]

function redPlacements(pairs: number[][]): number[][] {
  return pairs.flatMap((first, index) => pairs.slice(index + 1).map((second) =>
    [...first, ...second].sort((a, b) => a - b),
  ))
}

const orientedExamples = redPlacements(positionPairs)
const gapExamples = redPlacements(gapPairs)

function PositionRing({ text, pairs = [], redPositions }: {
  text: Translate
  pairs?: number[][]
  redPositions?: number[]
}) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false" style={drawing}>
      <circle cx={ringCenter} cy={ringCenter} r={beadRadius} fill="none" stroke={rim} strokeWidth="1.5" />
      {pairs.length > 0 && (
        <line x1={ringCenter} y1="24" x2={ringCenter} y2="173" stroke={rim} strokeWidth="1.6" strokeDasharray="4 3" data-necklace-axis="true" />
      )}
      {pairs.map(([left, right]) => {
        const [x1, y1] = ringPoint(11, left)
        const [x2, y2] = ringPoint(11, right)
        return (
          <line key={left} x1={x1} y1={y1} x2={x2} y2={y2} data-position-pair={left + ',' + right}
            stroke="#36667d" strokeWidth="2" />
        )
      })}
      {Array.from({ length: 11 }, (_, index) => {
        const [x, y] = ringPoint(11, index)
        const [numberX, numberY] = ringPoint(11, index, 82)
        const color = index === 0 ? 'white' : redPositions ? redPositions.includes(index) ? 'red' : 'blue' : undefined
        return (
          <g key={index}>
            <Bead x={x} y={y} color={color} name={index} label={color ? text(beadNames[color][0], beadNames[color][1]) : ''} radius={10.5} />
            {index > 0 && <RingNumber x={numberX} y={numberY} value={index} />}
          </g>
        )
      })}
    </svg>
  )
}

function GapRing({ text, showGaps, centerClosed = false, redGaps = [] }: {
  text: Translate
  showGaps: boolean
  centerClosed?: boolean
  redGaps?: number[]
}) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false" style={drawing}>
      <circle cx={ringCenter} cy={ringCenter} r={beadRadius} fill="none" stroke={rim} strokeWidth="1.5" />
      {centerClosed && (
        <line x1={ringCenter} y1="23" x2={ringCenter} y2="174" stroke={rim} strokeWidth="1.6" strokeDasharray="4 3" data-necklace-axis="true" />
      )}
      {Array.from({ length: 7 }, (_, index) => {
        const [x, y] = ringPoint(7, index)
        const color = index === 0 ? 'white' : 'blue'
        return <Bead key={index} x={x} y={y} color={color} name={index} label={text(beadNames[color][0], beadNames[color][1])} />
      })}
      {showGaps && Array.from({ length: 7 }, (_, index) => {
        const gap = index + 1
        const [x, y] = ringPoint(7, index + .5)
        const [numberX, numberY] = ringPoint(7, index + .5, 82)
        const filled = redGaps.includes(gap)
        const closed = centerClosed && gap === 4
        return (
          <g key={gap} data-gap={gap} data-fixed-gap={closed || undefined} data-red={filled || undefined}>
            {filled ? <Bead x={x} y={y} color="red" label={text(...beadNames.red)} radius={10} /> : (
              <rect x={x - 6} y={y - 6} width="12" height="12" rx="2" fill="var(--color-surface, #fff)"
                stroke={closed ? '#8b3234' : rim} strokeWidth={closed ? 2 : 1.4} />
            )}
            {closed && <text x={x} y={y} fontSize="15" fontWeight="bold" fill="#8b3234" textAnchor="middle" dominantBaseline="central">×</text>}
            <RingNumber x={numberX} y={numberY} value={gap} />
          </g>
        )
      })}
    </svg>
  )
}

function NecklaceGallery({ examples, gaps, text }: { examples: number[][]; gaps: boolean; text: Translate }) {
  return (
    <ul role="list" style={{ ...tiles, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(9rem, 1fr))' }}>
      {examples.map((selection) => {
        const key = selection.join(',')
        return (
          <li key={key} data-necklace-example={key} data-red-gaps={gaps ? key : undefined} data-red-positions={gaps ? undefined : key}
            style={{ ...tile, minWidth: 0 }}>
            {gaps ? <GapRing text={text} showGaps centerClosed redGaps={selection} />
              : <PositionRing text={text} redPositions={selection} />}
            <span>{gaps ? text('赤を置く隙間', '放红珠的空隙') : text('赤玉の位置', '红珠的位置')}：{selection.join('、')}</span>
          </li>
        )
      })}
    </ul>
  )
}

function OrientedNecklaces({ resolved, text }: Pick<FigureProps, 'resolved' | 'text'>) {
  const oriented = resolved('oriented-necklaces')
  const paired = resolved('paired-necklaces')
  const pairs = paired ? positionPairs : oriented ? positionPairs.slice(0, 1) : []
  return (
    <>
      <div data-testid={testPrefix + 'necklace-ring'}>
        <PositionRing text={text} pairs={pairs} />
        <p style={line}>{text('上の白玉を基準に、時計回りに残りの位置を1〜10とする。', '以上方的白珠为基准，顺时针把其余位置编号为1至10。')}</p>
      </div>
      {oriented && <Result id="oriented-necklaces">₁₀C₄＝210{text('通り', '种')}</Result>}
      {oriented && !paired && (
        <Result id="necklace-pair-example">
          {text('破線は白玉を通る軸。反転で位置を交換する例として、1と10の1対を実線で結ぶ。',
            '虚线是经过白珠的轴。实线连接1与10，示意翻转时互换的一对位置。')}
        </Result>
      )}
      {paired && (
        <div data-testid={testPrefix + 'paired-necklaces'}>
          <p style={line} data-testid={testPrefix + 'necklace-pairs'}>
            {text('反転で位置を交換する5対', '翻转时互换的5对位置')}：{positionPairs.map((pair) => pair.join(text('と', '和'))).join('、')}
          </p>
          <p style={line}>
            {text('2対に赤玉を置く。白玉以外で、選ばなかった位置の玉は青。対称な配置は全10通り。',
              '选择两对位置放红珠。除了白珠，其他未选位置都是蓝珠。共有10种对称摆法。')}
          </p>
          <NecklaceGallery text={text} examples={orientedExamples} gaps={false} />
        </div>
      )}
      {resolved('all-necklaces') && <Result id="all-necklaces">10＋200÷2＝110{text('通り', '种')}</Result>}
    </>
  )
}

function GappedNecklaces({ resolved, text }: Pick<FigureProps, 'resolved' | 'text'>) {
  const showGaps = resolved('red-gaps')
  const closed = resolved('center-gap')
  return (
    <>
      <div data-testid={showGaps ? testPrefix + 'red-gaps' : undefined}>
        <div data-testid={testPrefix + 'necklace-ring'}>
          <GapRing text={text} showGaps={showGaps} centerClosed={closed} />
        </div>
        <p style={line}>{text('白玉1個と青玉6個の輪。', '由一颗白珠和六颗蓝珠围成一圈。')}</p>
        {showGaps && <p style={line}>{text('白玉の次の隙間から時計回りに1〜7。各隙間に赤玉は1個まで。',
          '从白珠后的第一个空隙开始顺时针编号1至7。每个空隙最多放一颗红珠。')}</p>}
      </div>
      {resolved('gap-oriented') && <Result id="gap-oriented">₇C₄＝35{text('通り', '种')}</Result>}
      {closed && (
        <Result id="center-gap">{text('白玉の反対側の隙間4は反転しても動かない。×は赤玉を置けない印。',
          '白珠正对面的空隙4在翻转时位置不变。×表示这里不能放红珠。')}</Result>
      )}
      {resolved('gap-symmetric') && (
        <div data-testid={testPrefix + 'gap-symmetric'}>
          <p style={line}>{text('反転で交換する3対のうち2対に赤玉を置く。対称な配置は全3通り。',
            '从翻转时互换的3对空隙中选两对放红珠。共有3种对称摆法。')}</p>
          <NecklaceGallery text={text} examples={gapExamples} gaps />
        </div>
      )}
      {resolved('gap-necklace-total') && <Result id="gap-necklace-total">3＋32÷2＝19{text('通り', '种')}</Result>}
    </>
  )
}

export function CountingCombinationStringsNecklacesFigure({ problemNo, subproblemIndex: index, resolved, language }: Props) {
  const labelId = useId()
  const text: Translate = (ja, zh) => language === 'ja' ? ja : zh
  const props = { index, resolved, text }
  const figures: Record<number, [string, ReactNode]> = {
    74: [text('文字の在庫と位置', '字母数量与位置'), <RelativeLetters {...props} />],
    75: [text('数字を置く位', '数字的数位'), <OrderDigits {...props} />],
    76: [text('選ぶ文字と並べ方', '所选字母与排列'), <DefenseLetters {...props} />],
    77: [text('白玉を基準にした輪', '以白珠为基准的圆环'),
      index === 0 ? <OrientedNecklaces resolved={resolved} text={text} /> : <GappedNecklaces resolved={resolved} text={text} />],
  }
  const figure = figures[problemNo]
  if (!figure) return null

  return (
    <figure className="math-practice-figure" data-testid={testPrefix + 'figure'} aria-labelledby={labelId}>
      <figcaption className="math-practice-figure__title" id={labelId}>{figure[0]}</figcaption>
      {figure[1]}
    </figure>
  )
}
