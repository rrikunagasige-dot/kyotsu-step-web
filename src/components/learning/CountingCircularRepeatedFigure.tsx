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

const testPrefix = 'counting-circular-repeated-'
const line: CSSProperties = { marginBlock: '.35rem' }
const list: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '.32rem', margin: '.4rem 0', padding: 0, listStyle: 'none' }
const tile: CSSProperties = { border: '1px solid var(--color-line)', borderRadius: '.3rem', padding: '.24rem .4rem', textAlign: 'center' }
const marked: CSSProperties = { ...tile, color: '#123d56', background: '#dceef9' }
const drawing: CSSProperties = { display: 'block', width: '100%', height: 'auto', maxWidth: '15rem', marginInline: 'auto' }
const pair: CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '.5rem' }

function TileList({ items, label }: { items: ReactNode[]; label?: string }) {
  return (
    <ul role="list" style={list} aria-label={label}>
      {items.map((item, index) => <li key={index} style={tile}>{item}</li>)}
    </ul>
  )
}

function Result({ name, children }: { name: string; children: ReactNode }) {
  return <p style={line} data-testid={testPrefix + name}>{children}</p>
}

const center = 100
function polar(radius: number, degrees: number): [number, number] {
  const radians = degrees * Math.PI / 180
  return [center + radius * Math.cos(radians), center + radius * Math.sin(radians)]
}

function ClockwiseArrow({ start, roleName }: { start: number; roleName: string }) {
  const marker = useId()
  const first = polar(84, start)
  const last = polar(84, start + 57)
  return (
    <g data-testid={testPrefix + roleName}>
      <defs>
        <marker id={marker} markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M0 0 L9 4.5 L0 9 Z" fill="#1b516a" />
        </marker>
      </defs>
      <path d={'M' + first.join(' ') + ' A84 84 0 0 1 ' + last.join(' ')} fill="none" stroke="#1b516a"
        strokeWidth="2" markerEnd={'url(#' + marker + ')'} />
    </g>
  )
}

const colors = [
  { ja: '赤', zh: '红', fill: '#ffc5c7' },
  { ja: '橙', zh: '橙', fill: '#ffcfaa' },
  { ja: '黄', zh: '黄', fill: '#fceba6' },
  { ja: '緑', zh: '绿', fill: '#b9e1bc' },
  { ja: '青', zh: '蓝', fill: '#b9daf5' },
  { ja: '紫', zh: '紫', fill: '#e1c9f8' },
]
const hexAngles = [-120, -60, 0, 60, 120, 180]
const colorOrder = [0, 1, 2, 3, 4, 5]
const rotatedOrder = [5, 0, 1, 2, 3, 4]
const anchoredOrder = [null, 0, null, null, null, null]
const anchorSlots = [5, null, 1, 2, 3, 4]

function Hexagon({ paint, anchored = false, text }: {
  paint?: (number | null)[]
  anchored?: boolean
  text: Translate
}) {
  return (
    <svg viewBox="10 10 180 180" style={drawing} aria-hidden="true" focusable="false">
      {hexAngles.map((angle, sector) => {
        const points = [[center, center], polar(71, angle), polar(71, angle + 60)].map((point) => point.join(',')).join(' ')
        const colorIndex = paint?.[sector]
        const color = colorIndex == null ? undefined : colors[colorIndex]
        const [x, y] = polar(40, angle + 30)
        return (
          <g key={angle}>
            <polygon data-hex-sector={sector} data-color={colorIndex == null ? undefined : colorIndex}
              points={points} fill={color?.fill ?? 'var(--color-surface, #fff)'} stroke="#466579" strokeWidth="1.5" />
            {(color || anchored) && (
              <text x={x} y={y} fontSize="16" fontWeight="bold" fill="#182e3e" textAnchor="middle" dominantBaseline="central">
                {color ? text(color.ja, color.zh) : anchorSlots[sector]}
              </text>
            )}
          </g>
        )
      })}
      {anchored && <ClockwiseArrow start={-37} roleName="hex-direction" />}
    </svg>
  )
}

function HexagonExercise({ resolved, text }: FigureProps) {
  if (resolved('anchor-color')) {
    return (
      <>
        <div data-testid={testPrefix + 'hex-anchor'}>
          <Hexagon paint={anchoredOrder} anchored text={text} />
          <p style={line}>
            {text('右上を基準にして赤を固定する。次の区画から時計回りに1〜5の順で埋める。',
              '把红色固定在右上方作为基准。从下一个区域开始，按顺时针顺序填入1至5号位置。')}
          </p>
        </div>
        {resolved('hexagon-total') && <Result name="hex-total">5!＝120{text('通り', '种')}</Result>}
      </>
    )
  }
  if (resolved('rotation-rule')) {
    return (
      <div data-testid={testPrefix + 'hex-rotation-example'}>
        <div style={pair}>
          <Hexagon paint={colorOrder} text={text} />
          <Hexagon paint={rotatedOrder} text={text} />
        </div>
        <p style={line}>
          {text('左の図を時計回りに一区画分だけ回すと右の図になる。6色すべてが一致するので同じ配色。',
            '把左图顺时针旋转一个区域，就得到右图。六种颜色的位置全部对应，因此是同一种配色。')}
        </p>
        <p style={line}>
          {text('上の区画から時計回りに、左は赤・橙・黄・緑・青・紫。右は紫・赤・橙・黄・緑・青。',
            '从最上方的区域顺时针读：左图是红、橙、黄、绿、蓝、紫。右图是紫、红、橙、黄、绿、蓝。')}
        </p>
      </div>
    )
  }
  return (
    <div data-testid={testPrefix + 'hex-neutral'}>
      <Hexagon text={text} />
      <p style={line}>{text('正六角形を中心から6区画に分けた図。', '从中心把正六边形分成六个区域。')}</p>
    </div>
  )
}

function PeopleCircle({ resolved, text }: FigureProps) {
  const anchored = resolved('circle-anchor')
  return (
    <>
      <svg viewBox="8 8 184 184" style={drawing} aria-hidden="true" focusable="false" data-testid={testPrefix + 'circle'}>
        <circle cx={center} cy={center} r="59" fill="none" stroke="#466579" strokeWidth="1.5" />
        {Array.from({ length: 8 }, (_, i) => {
          const [x, y] = polar(59, -90 + i * 45)
          const anchor = anchored && i === 0
          return (
            <g key={i} data-seat={i + 1}>
              <circle cx={x} cy={y} r="9" fill={anchor ? '#b9daf5' : 'var(--color-surface, #fff)'} stroke="#466579" strokeWidth="1.5" />
              {anchor && (
                <text data-testid={testPrefix + 'circle-anchor'} x={x} y={y} fontSize="13" fontWeight="bold"
                  textAnchor="middle" dominantBaseline="central" fill="#182e3e">A</text>
              )}
            </g>
          )
        })}
        {anchored && <ClockwiseArrow start={-83} roleName="circle-direction" />}
      </svg>
      <p style={line}>{anchored ? text('上の位置に人Aを固定し、残る7人を時計回りに並べる。', '把A固定在最上方，其余7人按顺时针方向排列。')
        : text('番号のない8つの位置が輪になっている。', '八个没有编号的位置围成一圈。')}</p>
      {resolved('circle-total') && <Result name="circle-total">7!＝5040{text('通り', '种')}</Result>}
    </>
  )
}

const digits = [1, 2, 3, 4, 5, 6]

function RepeatedDigits({ resolved, text }: FigureProps) {
  const places = [text('百の位', '百位'), text('十の位', '十位'), text('一の位', '个位')]
  return (
    <>
      <p style={line}>{text('例：百の位に1を置く。', '示例：在百位放1。')}</p>
      <ul role="list" style={{ ...list, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }} aria-label={text('数の位', '整数的各个数位')}>
        {places.map((place, index) => (
          <li key={place} style={tile}>{place}<br /><span aria-hidden={index !== 0}>{index === 0 ? 1 : '—'}</span></li>
        ))}
      </ul>
      {resolved('repeat-digit') && (
        <div data-testid={testPrefix + 'repeat-tens'}>
          <p style={line}>{text('百の位に1を置いても、十の位にはどの数字も置ける。', '即使百位用了1，十位仍可使用以下任一数字。')}</p>
          <TileList items={digits} />
        </div>
      )}
      {resolved('repeat-digit-total') && (
        <div data-testid={testPrefix + 'repeat-total'}>
          <p style={line}>{text('どの位でも1〜6から選ぶ。', '每个位都可以从1至6中选择。')}</p>
          <p style={line}>6×6×6＝216{text('個', '个')}</p>
        </div>
      )}
    </>
  )
}

function Hands({ resolved, text }: FigureProps) {
  const rock = text('グー', '石头')
  const paper = text('パー', '布')
  const handLabels = [rock, text('チョキ', '剪刀'), paper]
  return (
    <>
      <TileList items={['P', 'Q', 'R', 'S', 'T']} label={text('手を出す5人', '出手的5个人')} />
      <TileList items={handLabels} label={text('出せる手', '可以出的手势')} />
      {resolved('hand-unit') && (
        <div data-testid={testPrefix + 'hand-swap'}>
          <p style={line}>{text('PとQの手を入れ替えると、別の出し方になる。', '交换P和Q的手势，会得到另一种出法。')}</p>
          <ul role="list" style={list}>
            <li style={marked}>P：{rock} ／ Q：{paper}</li>
            <li style={marked}>P：{paper} ／ Q：{rock}</li>
          </ul>
        </div>
      )}
      {resolved('hands-total') && <Result name="hands-total">3⁵＝243{text('通り', '种')}</Result>}
    </>
  )
}

const lengths = [1, 2, 3, 4, 5, 6]

function SymbolKey({ text }: { text: Translate }) {
  return (
    <p style={line} data-testid={testPrefix + 'symbol-key'}>
      <span aria-hidden="true">○ </span>{text('丸', '圆圈')} ／ <span aria-hidden="true">× </span>{text('ばつ', '叉号')}
    </p>
  )
}

function Symbols({ index, resolved, text }: IndexedFigureProps) {
  if (index === 0) {
    return (
      <>
        <SymbolKey text={text} />
        <TileList items={lengths} label={text('記号を置く6か所', '放置符号的6个位置')} />
        {resolved('fixed-length-total') && <Result name="fixed-length">2⁶＝64{text('通り', '种')}</Result>}
      </>
    )
  }
  const final = resolved('variable-length-total')
  return (
    <>
      <SymbolKey text={text} />
      {resolved('length-range') && (
        <div data-testid={final ? testPrefix + 'length-values' : undefined}>
          <ul role="list" style={list} data-testid={testPrefix + 'length-headings'}>
            {lengths.map((length) => (
              <li key={length} data-length={length} style={marked}>
                {text('長さ', '长度')} {length}{final && <>：<span data-testid={testPrefix + 'length-value'}>{2 ** length}</span></>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {resolved('length-combine') && (
        <p style={line} data-testid={testPrefix + 'length-combine'}>
          {text('一つの列を二つの長さに数えることはないので、長さごとの個数を足す。',
            '同一个符号串只有一个长度，因此把各长度的个数相加。')}
        </p>
      )}
      {final && <Result name="variable-total">2＋4＋8＋16＋32＋64＝126{text('通り', '种')}</Result>}
    </>
  )
}

const people = ['P', 'Q', 'R', 'S', 'T', 'U', 'V']

function RoomPair({ occupied, text }: { occupied?: 'A' | 'B'; text: Translate }) {
  return (
    <div style={pair}>
      {(['A', 'B'] as const).map((room) => (
        <div key={room} data-room={room} style={{ ...tile, minHeight: '3.25rem' }}>
          <strong>{text('部屋', '房间')} {room}</strong>
          {occupied && (occupied === room ? <TileList items={people} label={text('入った7人', '住进去的7个人')} />
            : <p style={line}>{text('空室', '空房间')}</p>)}
        </div>
      ))}
    </div>
  )
}

function Rooms({ resolved, text }: FigureProps) {
  const empty = resolved('empty-room')
  const swapped = resolved('named-room-unit')
  return (
    <>
      <div data-testid={testPrefix + (empty ? 'empty-room' : 'neutral-rooms')}>
        {empty && <p style={line}>{text('例：全員がAに入るとBは空室になる。', '示例：所有人都进A，B是空房间。')}</p>}
        <RoomPair occupied={empty ? 'A' : undefined} text={text} />
      </div>
      {swapped && (
        <div data-testid={testPrefix + 'room-swap'}>
          <p style={line}>{text('全員の部屋を交換すると、全員がBに入る。元の配置とは別。', '每个人都换到另一个房间后，所有人都进B。这与原来的分配不同。')}</p>
          <RoomPair occupied="B" text={text} />
        </div>
      )}
      {resolved('room-groups-total') && <Result name="rooms-total">2⁷＝128{text('通り', '种')}</Result>}
    </>
  )
}

function Subsets({ resolved, text }: FigureProps) {
  return (
    <>
      <TileList items={digits} label={text('元の集合の要素', '原集合的元素')} />
      {resolved('subset-element-choice') && (
        <div data-testid={testPrefix + 'subset-choice'}>
          <p style={line}>{text('例：要素1について決める。', '示例：对元素1作出选择。')}</p>
          <TileList items={[text('1を入れる', '选入1'), text('1を入れない', '不选1')]} />
        </div>
      )}
      {resolved('subset-empty') && (
        <p style={line} data-testid={testPrefix + 'subset-empty'}>
          <strong aria-hidden="true">∅</strong> {text('空集合。要素が一つもない集合。', '空集，指不含任何元素的集合。')}
        </p>
      )}
      {resolved('subset-total') && <Result name="subset-total">2⁶＝64{text('個', '个')}</Result>}
    </>
  )
}

export function CountingCircularRepeatedFigure({ problemNo, subproblemIndex: index, resolved, language }: Props) {
  const captionId = useId()
  const text: Translate = (ja, zh) => language === 'ja' ? ja : zh
  const props = { resolved, text }
  const figures: Record<number, [string, ReactNode]> = {
    47: [text('正六角形の区画', '正六边形的区域'), <HexagonExercise {...props} />],
    48: [text('輪の位置', '圆圈上的位置'), <PeopleCircle {...props} />],
    49: [text('数の位と数字', '数位与数字'), <RepeatedDigits {...props} />],
    50: [text('人と手の対応', '人与手势的对应'), <Hands {...props} />],
    51: [text('記号と列の長さ', '符号与符号串的长度'), <Symbols {...props} index={index} />],
    52: [text('人と部屋の対応', '人与房间的对应'), <Rooms {...props} />],
    53: [text('元の集合とその要素', '原集合及其元素'), <Subsets {...props} />],
  }
  const figure = figures[problemNo]
  if (!figure) return null

  return (
    <figure className="math-practice-figure" data-testid="counting-circular-repeated-figure" aria-labelledby={captionId}>
      <figcaption className="math-practice-figure__title" id={captionId}>{figure[0]}</figcaption>
      {figure[1]}
    </figure>
  )
}
