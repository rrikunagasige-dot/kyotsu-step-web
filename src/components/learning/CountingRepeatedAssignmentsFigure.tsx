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

const testPrefix = 'counting-repeated-assignments-'
const line: CSSProperties = { marginBlock: '.4rem' }
const flex: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '.3rem', margin: '.4rem 0', padding: 0, listStyle: 'none' }
const tile: CSSProperties = { border: '1px solid var(--color-line)', borderRadius: '.25rem', padding: '.2rem .4rem', textAlign: 'center' }
const marked: CSSProperties = { ...tile, color: '#123d56', background: '#dceef9' }

function Result({ id, children }: { id: string; children: ReactNode }) {
  return <p style={line} data-testid={testPrefix + id}>{children}</p>
}

function PlaceSlots({ values, id, text }: { values: (string | null)[]; id?: string; text: Translate }) {
  const labels = [text('百の位', '百位'), text('十の位', '十位'), text('一の位', '个位')]
  return (
    <ol role="list" aria-label={text('数字を置く位', '数字的三个数位')} data-testid={testPrefix + (id ?? 'digit-slots')}
      style={{ ...flex, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
      {labels.map((label, index) => (
        <li key={label} data-place={index} style={values[index] == null ? tile : marked}>
          {label}<br />
          {values[index] ?? <span aria-hidden="true">—</span>}
        </li>
      ))}
    </ol>
  )
}

function ThreePlaces({ resolved, text }: Pick<FigureProps, 'resolved' | 'text'>) {
  return (
    <>
      {resolved('first-digit-rules')
        ? <PlaceSlots values={['1〜3', '0〜3', '0〜3']} id="first-digit-rules" text={text} />
        : <PlaceSlots values={[null, null, null]} text={text} />}
      {resolved('three-digit-repeat') && <Result id="three-digit-repeat">3×4×4＝48{text('個', '个')}</Result>}
    </>
  )
}

function ShortNumbers({ resolved, text }: Pick<FigureProps, 'resolved' | 'text'>) {
  const final = resolved('up-to-three')
  return (
    <>
      {resolved('short-lengths') ? (
        <ul role="list" style={flex} data-testid={testPrefix + 'short-lengths'}>
          {[1, 2, 3].map((length) => (
            <li key={length} style={marked} data-length={length}>
              {text(length + '桁', length + '位')}
              {final && '：' + [3, 12, 48][length - 1] + text('個', '个')}
            </li>
          ))}
        </ul>
      ) : <PlaceSlots values={[null, null, null]} text={text} />}
      {final && <Result id="up-to-three">3＋12＋48＝63{text('個', '个')}</Result>}
    </>
  )
}

function BelowThreshold({ resolved, text }: Pick<FigureProps, 'resolved' | 'text'>) {
  const hasHundreds = resolved('threshold-three')
  return (
    <>
      <p style={line}>{text('比較する数', '比较的数')}：123</p>
      <PlaceSlots values={[hasHundreds ? '1' : null, null, null]} id={hasHundreds ? 'threshold-hundreds' : undefined} text={text} />
      {resolved('threshold-tens') && (
        <ul role="list" style={flex} data-testid={testPrefix + 'threshold-tens'}>
          <li style={marked} data-tens="0-1">{text('十の位', '十位')} 0・1 → {text('一の位', '个位')} 0・1・2・3</li>
          <li style={marked} data-tens="2">{text('十の位', '十位')} 2 → {text('一の位', '个位')} 0・1・2</li>
        </ul>
      )}
      {resolved('under-123') && (
        <div data-testid={testPrefix + 'under-123'}>
          <p style={line}>{text('1桁と2桁', '一位数和两位数')}：3＋12＝15</p>
          <p style={line}>{text('123未満の3桁', '小于123的三位数')}：4＋4＋3＝11</p>
          <p style={line}>15＋11＝26{text('個', '个')}</p>
        </div>
      )}
    </>
  )
}

function RepeatedDigits({ index, resolved, text }: FigureProps) {
  return (
    <>
      <p style={line}>{text('使える数字', '可用的数字')}：0・1・2・3</p>
      {index === 0 && <ThreePlaces resolved={resolved} text={text} />}
      {index === 1 && <ShortNumbers resolved={resolved} text={text} />}
      {index === 2 && <BelowThreshold resolved={resolved} text={text} />}
    </>
  )
}

const elements = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']

function ElementTiles({ values, label, fixed = false }: { values: string[]; label: string; fixed?: boolean }) {
  return (
    <ul role="list" aria-label={label} style={flex}>
      {values.map((value) => <li key={value} style={fixed ? marked : tile} data-element={value}>{value}</li>)}
    </ul>
  )
}

function Subsets({ index, resolved, text }: FigureProps) {
  if (index === 0) {
    return (
      <>
        <p style={line}>{text('集合Aの9要素を文字で表すと', '用字母表示集合A的9个元素')}</p>
        <ElementTiles values={elements} label={text('集合Aの要素', '集合A的元素')} />
        {resolved('all-subsets') && <Result id="all-subsets">2⁹＝512{text('個', '个')}</Result>}
      </>
    )
  }
  const fixed = resolved('fixed-elements')
  return (
    <>
      <p style={line}>{text('必ず入れる指定要素をa、bとする。', '用a、b表示必须选入的两个指定元素。')}</p>
      <ElementTiles values={elements.slice(0, 2)} label={text('必ず入れる要素', '必须选入的元素')} fixed />
      {fixed ? (
        <div data-testid={testPrefix + 'free-elements'}>
          <p style={line}>{text('残り7要素は一つずつ、入れるかどうかを選ぶ。', '其余7个元素分别决定是否选入。')}</p>
          <ElementTiles values={elements.slice(2)} label={text('自由に選ぶ7要素', '可以自由选择的7个元素')} />
        </div>
      ) : <p style={{ ...tile, width: 'fit-content' }} data-testid={testPrefix + 'subset-free-placeholder'}>{text('残りの要素', '其余元素')}</p>}
      {resolved('fixed-subsets') && <Result id="fixed-subsets">2⁷＝128{text('個', '个')}</Result>}
    </>
  )
}

const tenPeople = Array.from({ length: 10 }, (_, i) => i + 1)
const fivePeople = tenPeople.slice(0, 5)
const sampleA = tenPeople.slice(0, 4)
const sampleB = tenPeople.slice(4)
const twoLabels = ['A', 'B'] as const
const threeLabels = ['A', 'B', 'C'] as const
type GroupMap = Partial<Record<'A' | 'B' | 'C', number[]>>

function Container({ label, people, text, room = false }: {
  label: string
  people?: number[]
  text: Translate
  room?: boolean
}) {
  return (
    <div data-room={label} style={{ ...tile, minHeight: '2.3rem', minWidth: 0 }}>
      <strong>{room ? text('部屋', '房间') : text('組', '组')} {label}</strong>
      {people && people.length > 0 && (
        <ul role="list" aria-label={text('入っている人の番号', '组内人员的编号')} style={{ ...flex, justifyContent: 'center' }}>
          {people.map((person) => (
            <li key={person} data-person={person} style={{ ...tile, padding: '0 .24rem' }}>{person}</li>
          ))}
        </ul>
      )}
      {people?.length === 0 && <p style={line}>{room ? text('空室', '空房间') : text('空の組', '空组')}</p>}
    </div>
  )
}

function Containers({ labels, assignment, text, room }: {
  labels: typeof twoLabels | typeof threeLabels
  assignment?: GroupMap
  text: Translate
  room?: boolean
}) {
  return (
    <div style={{ display: 'grid', gap: '.35rem', gridTemplateColumns: 'repeat(' + labels.length + ', minmax(0, 1fr))' }}>
      {labels.map((label) => <Container key={label} label={label} people={assignment?.[label]} text={text} room={room} />)}
    </div>
  )
}

function NamedGroups({ resolved, text }: Pick<FigureProps, 'resolved' | 'text'>) {
  return (
    <>
      <p style={line}>{text('名前付きの各組に1人以上入る。', '每个有名称的组至少有1人。')}</p>
      {resolved('named-empty-cases') ? (
        <div data-testid={testPrefix + 'named-empty-cases'}>
          <p style={line}><strong>{text('除く配置：全員がAに入る。', '排除的分法：所有人都进入A组。')}</strong></p>
          <div data-empty-group="B"><Containers labels={twoLabels} assignment={{ A: tenPeople, B: [] }} text={text} /></div>
          <p style={line}><strong>{text('除く配置：全員がBに入る。', '排除的分法：所有人都进入B组。')}</strong></p>
          <div data-empty-group="A"><Containers labels={twoLabels} assignment={{ A: [], B: tenPeople }} text={text} /></div>
          <p style={line}>{text('除くのはこの2通り。', '排除这两种分法。')}</p>
        </div>
      ) : <Containers labels={twoLabels} text={text} />}
      {resolved('named-groups-total') && <Result id="named-groups-total">1024−2＝1022{text('通り', '种')}</Result>}
    </>
  )
}

function UnnamedGroups({ resolved, text }: Pick<FigureProps, 'resolved' | 'text'>) {
  const matched = resolved('unnamed-group-pair')
  return (
    <>
      <p style={line}>{text('比較のためにA・Bと仮の名前を付けた、一つの組分けの例。', '示例：为便于比较，暂时把两个组记为A、B。')}</p>
      {matched ? (
        <div data-testid={testPrefix + 'unnamed-group-pair'}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 1.7rem minmax(0, 1fr)', gap: '.25rem', alignItems: 'center' }}>
            <strong style={{ gridArea: '1 / 1' }}>{text('交換前', '交换前')}</strong>
            <strong style={{ gridArea: '1 / 3' }}>{text('交換後', '交换后')}</strong>
            <div data-group-state="before" style={{ gridArea: '2 / 1 / span 2', display: 'grid', gap: '.25rem', alignSelf: 'stretch', gridTemplateRows: '1fr 1fr' }}>
              <Container label="A" people={sampleA} text={text} />
              <Container label="B" people={sampleB} text={text} />
            </div>
            <div style={{ gridArea: '2 / 2 / span 2', alignSelf: 'stretch', position: 'relative' }}>
              <svg aria-hidden="true" focusable="false" viewBox="0 0 28 100" preserveAspectRatio="none"
                style={{ position: 'absolute', display: 'block', inset: 0, width: '100%', height: '100%' }}>
                <line data-room-link="a-b" x1="1" y1="25" x2="27" y2="75" stroke="#225c76" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                <line data-room-link="b-a" x1="1" y1="75" x2="27" y2="25" stroke="#3f654d" strokeWidth="2" strokeDasharray="4 2" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
            <div data-group-state="after" style={{ gridArea: '2 / 3 / span 2', display: 'grid', gap: '.25rem', alignSelf: 'stretch', gridTemplateRows: '1fr 1fr' }}>
              <Container label="A" people={sampleB} text={text} />
              <Container label="B" people={sampleA} text={text} />
            </div>
          </div>
          <p style={line}>{text('実線は交換前のAと交換後のB、破線は交換前のBと交換後のAを結ぶ。組の中の人は変わらないので、同じ組分け。',
            '实线连接交换前的A组与交换后的B组，虚线连接交换前的B组与交换后的A组。每组成员保持相同，因此是同一种分组。')}</p>
        </div>
      ) : <Containers labels={twoLabels} assignment={{ A: sampleA, B: sampleB }} text={text} />}
      {resolved('unnamed-groups-total') && <Result id="unnamed-groups-total">1022÷2＝511{text('通り', '种')}</Result>}
    </>
  )
}

function TwoGroups({ index, resolved, text }: FigureProps) {
  if (index === 1) return <NamedGroups resolved={resolved} text={text} />
  if (index === 2) return <UnnamedGroups resolved={resolved} text={text} />

  return (
    <>
      <p style={line}>{text('10人が入る部屋を選ぶ。空室があってもよい。', '为10个人选择房间，允许有空房间。')}</p>
      <Containers labels={twoLabels} text={text} room />
      {resolved('rooms-allowed-empty') && <Result id="rooms-allowed-empty">2¹⁰＝1024{text('通り', '种')}</Result>}
    </>
  )
}

function ThreeGroups({ index, resolved, text }: FigureProps) {
  const rooms = index === 0
  return (
    <>
      <p style={line}>{rooms ? text('空室があってもよい。', '允许有空房间。')
        : text('名前付きのどの組にも1人以上が必要。', '三个有名称的组都必须至少有1人。')}</p>
      <Containers labels={threeLabels} room={rooms} text={text} />
      {rooms ? (
        resolved('three-rooms-total') && <Result id="three-rooms-total">3⁵＝243{text('通り', '种')}</Result>
      ) : (
        <>
          {resolved('empty-categories') && (
            <ul role="list" style={flex} data-testid={testPrefix + 'empty-categories'}>
              <li style={marked} data-empty-count="1">{text('空の組がちょうど1個', '恰有1个空组')}</li>
              <li style={marked} data-empty-count="2">{text('空の組がちょうど2個', '恰有2个空组')}</li>
            </ul>
          )}
          {resolved('exactly-one-empty') && (
            <div data-testid={testPrefix + 'exactly-one-empty'}>
              <p style={line}>{text('空の組がちょうど1個の例', '恰有1个空组的示例')}</p>
              <Containers labels={threeLabels} assignment={{ A: [], B: [1, 2], C: [3, 4, 5] }} text={text} />
              <p style={line}>3×(32−2)＝90{text('通り', '种')}</p>
            </div>
          )}
          {resolved('exactly-two-empty') && (
            <div data-testid={testPrefix + 'exactly-two-empty'}>
              <p style={line}>{text('空の組がちょうど2個の例', '恰有2个空组的示例')}</p>
              <Containers labels={threeLabels} assignment={{ A: fivePeople, B: [], C: [] }} text={text} />
              <p style={line}>{text('全員が入る組はA・B・Cの3通り。', '所有人可同进A、B或C组，共3种。')}</p>
            </div>
          )}
          {resolved('named-three-total') && <Result id="named-three-total">243−90−3＝150{text('通り', '种')}</Result>}
        </>
      )}
    </>
  )
}

export function CountingRepeatedAssignmentsFigure({ problemNo, subproblemIndex: index, resolved, language }: Props) {
  const captionId = useId()
  const text: Translate = (ja, zh) => language === 'ja' ? ja : zh
  const props = { index, resolved, text }
  const figures: Record<number, [string, ReactNode]> = {
    60: [text('数字と位', '数字与数位'), <RepeatedDigits {...props} />],
    61: [text('集合Aの要素', '集合A的元素'), <Subsets {...props} />],
    62: [text('人の振り分け', '人员分配'), <TwoGroups {...props} />],
    63: [text('A・B・Cへの振り分け', '分配到A、B、C'), <ThreeGroups {...props} />],
  }
  const figure = figures[problemNo]
  if (!figure) return null

  return (
    <figure className="math-practice-figure" data-testid="counting-repeated-assignments-figure" aria-labelledby={captionId}>
      <figcaption className="math-practice-figure__title" id={captionId}>{figure[0]}</figcaption>
      {figure[1]}
    </figure>
  )
}
