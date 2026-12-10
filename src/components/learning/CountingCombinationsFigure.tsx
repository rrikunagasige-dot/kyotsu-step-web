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

const testPrefix = 'counting-combinations-'
const line: CSSProperties = { marginBlock: '.4rem' }
const grid: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '.3rem', margin: '.4rem 0', padding: 0, listStyle: 'none' }
const tile: CSSProperties = { border: '1px solid var(--color-line)', borderRadius: '.25rem', padding: '.2rem .38rem', textAlign: 'center' }
const marked: CSSProperties = { ...tile, color: '#143b50', background: '#dceef9' }
const unmarkedSlot: CSSProperties = { ...tile, minHeight: '1.8rem', minWidth: '1.7rem', display: 'grid', placeItems: 'center' }
const drawing: CSSProperties = { display: 'block', width: '100%', height: 'auto', maxWidth: '23rem', marginInline: 'auto' }
const outline = '#586d7e'
const blue = '#215f7b'
const red = '#9e3b34'
const warm = '#fff0cb'

function Result({ id, children }: { id: string; children: ReactNode }) {
  return <p style={line} data-testid={testPrefix + id}>{children}</p>
}

function Cards({ items, label, highlighted = [] }: { items: string[]; label: string; highlighted?: number[] }) {
  return (
    <ul role="list" aria-label={label} style={grid}>
      {items.map((item, index) => (
        <li key={index} data-highlighted={highlighted.includes(index) ? 'true' : undefined}
          style={highlighted.includes(index) ? marked : tile}>{item}</li>
      ))}
    </ul>
  )
}

function ChooseExpression({ left, right, text }: { left: string; right: string; text: Translate }) {
  return (
    <span role="img" aria-label={text('左の添字' + left + '、C、右の添字' + right, '左下标' + left + '、C、右下标' + right)}>
      <span aria-hidden="true"><sub>{left}</sub>C<sub>{right}</sub></span>
    </span>
  )
}

const combinations = [
  { left: '6', right: '3' }, { left: '7', right: '7' }, { left: '7', right: '1' },
  { left: '5', right: '0' }, { left: '50', right: '47' }, { left: 'n＋1', right: 'n−1' },
]

function Formula({ index, resolved, text }: FigureProps) {
  const current = combinations[index]
  if (!current) return null
  const possible = index < 4 ? Array.from('ABCDEFG').slice(0, Number(current.left)) : []
  const all = index === 1 && resolved('choose-all-seven')
  return (
    <>
      <p style={{ ...line, fontSize: '1.3rem' }} data-testid={testPrefix + 'formula'}>
        <ChooseExpression {...current} text={text} />
      </p>
      {possible.length > 0 && <Cards items={possible} label={text('選ぶ対象の例', '备选对象示例')} highlighted={all ? [0, 1, 2, 3, 4, 5, 6] : []} />}
      {index === 0 && resolved('order-equivalence') && (
        <div data-testid={testPrefix + 'order-example'}>
          <p style={line}>{text('選んだものは同じで、選ぶ順だけが違う例。', '选的是相同的对象，选取顺序不同的示例。')}</p>
          <Cards items={['A', 'B', 'C']} label={text('一つ目の順序', '第一种顺序')} />
          <Cards items={['C', 'A', 'B']} label={text('二つ目の順序', '第二种顺序')} />
        </div>
      )}
      {index === 0 && resolved('choose-six-three') && <Result id="choose-six-three">6×5×4÷(3×2×1)＝20</Result>}
      {all && <Result id="choose-all-example">{text('AからGまで全部を選ぶ一組で、1通り。', '选取A到G的全部7个对象，只得到1种组合。')}</Result>}
      {index === 2 && resolved('choose-one-seven') && <Result id="choose-one-seven">{text('どの一つを選ぶかで7通り。', '从7个对象中选1个，有7种。')}</Result>}
      {index === 3 && resolved('choose-zero-five') && (
        <Result id="choose-empty-example">{text('∅。一つも選ばない空の組が1通り。', '∅。一个也不选得到空集，算1种。')}</Result>
      )}
      {index === 4 && resolved('choose-complement') && (
        <div data-testid={testPrefix + 'choose-complement'}>
          <p style={line}>{text('候補50個のうち、選ばずに残すのは3個。', '50个备选对象中，有3个不被选中。')}</p>
          <p style={line}><ChooseExpression left="50" right="3" text={text} /></p>
        </div>
      )}
      {index === 4 && resolved('choose-large-value') && <Result id="choose-large-value">50×49×48÷6＝19600</Result>}
      {index === 5 && resolved('choose-symbolic') && (
        <div data-testid={testPrefix + 'choose-symbolic'}>
          <p style={line}>{text('残る数', '未被选取的个数')}：(n＋1)−(n−1)＝2</p>
          <p style={line}><ChooseExpression left="n＋1" right="2" text={text} />＝n(n＋1)/2</p>
        </div>
      )}
    </>
  )
}

const positions = Array.from({ length: 10 }, (_, index) => index + 1)
const exampleHeads = [2, 5, 9]

function PostcardsAndTosses({ index, resolved, text }: FigureProps) {
  if (index === 0) {
    return (
      <>
        <p style={line}>{text('選ぶ対象の絵はがき8枚', '8张备选明信片')}</p>
        <Cards items={Array.from('ABCDEFGH')} label={text('絵はがきの目印', '明信片的标记')} />
        {resolved('postcards-total') && (
          <Result id="postcards-total"><ChooseExpression left="8" right="5" text={text} />＝56{text('通り', '种')}</Result>
        )}
      </>
    )
  }
  const opened = resolved('heads-positions')
  return (
    <>
      <ol role="list" data-testid={testPrefix + 'coin-slots'}
        style={{ ...grid, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(2.65rem, 1fr))' }}>
        {positions.map((position) => {
          const head = opened && exampleHeads.includes(position)
          return (
            <li key={position} data-toss={position} data-face={opened ? head ? 'heads' : 'tails' : undefined}
              style={head ? marked : tile}>
              {text(position + '回目', '第' + position + '次')}<br />
              {opened ? <strong>{head ? text('表', '正面') : text('裏', '反面')}</strong> : <span aria-hidden="true">—</span>}
            </li>
          )
        })}
      </ol>
      {opened && <Result id="heads-example">{text('配置の一例。2・5・9回目が表（おもて）で、ほかは裏（うら）。',
        '排列示例：第2、5、9次为正面，其余为反面。')}</Result>}
      {resolved('heads-total') && (
        <Result id="heads-total"><ChooseExpression left="10" right="3" text={text} />＝120{text('通り', '种')}</Result>
      )}
    </>
  )
}

const vertices = Array.from({ length: 7 }, (_, index) => {
  const angle = index * 2 * Math.PI / 7 - Math.PI / 2
  return {
    name: 'ABCDEFG'[index],
    x: 100 + 67 * Math.cos(angle), y: 96 + 67 * Math.sin(angle),
    labelX: 100 + 81 * Math.cos(angle), labelY: 96 + 81 * Math.sin(angle),
  }
})
const diagonals = vertices.flatMap((from, i) =>
  vertices.slice(i + 1).filter((_, offset) => offset !== 0 && offset !== 5).map((to) => ({ from, to })),
)

function Heptagon({ index, resolved, text }: FigureProps) {
  const triangle = index === 0 && resolved('heptagon-triangles')
  const quadrilateral = index === 1 && resolved('heptagon-quadrilaterals')
  const examples = index === 2 && resolved('diagonal-omit')
  const final = index === 2 && resolved('diagonal-total')
  const polygon = triangle ? [0, 2, 4] : quadrilateral ? [0, 2, 4, 6] : []
  const points = (indices: number[]) => indices.map((i) => vertices[i].x + ',' + vertices[i].y).join(' ')
  return (
    <div data-testid={final ? testPrefix + 'diagonal-total' : undefined}>
      <svg viewBox="6 5 188 183" style={drawing} aria-hidden="true" focusable="false" data-testid={testPrefix + 'heptagon'}>
        <polygon points={points([0, 1, 2, 3, 4, 5, 6])} fill="none" stroke={outline} strokeWidth="1.5" />
        {polygon.length > 0 && (
          <polygon points={points(polygon)} fill="#dceef9" stroke={blue} strokeWidth="2" />
        )}
        {examples && (
          <line x1={vertices[0].x} y1={vertices[0].y} x2={vertices[1].x} y2={vertices[1].y} stroke={red} strokeWidth="3" data-edge-example="AB" />
        )}
        {examples && !final && (
          <line x1={vertices[0].x} y1={vertices[0].y} x2={vertices[3].x} y2={vertices[3].y} stroke={blue} strokeWidth="2.4"
            strokeDasharray="5 3" data-diagonal-example="AD" />
        )}
        {final && diagonals.map(({ from, to }) => {
          const name = from.name + to.name
          const isExample = name === 'AD'
          return <line key={name} data-diagonal={name} x1={from.x} y1={from.y} x2={to.x} y2={to.y}
            stroke={isExample ? blue : '#688194'} strokeWidth={isExample ? 2.2 : 1.2} strokeDasharray={isExample ? '5 3' : '3 2'} />
        })}
        {vertices.map(({ name, x, y, labelX, labelY }) => (
          <g key={name} data-vertex={name}>
            <circle cx={x} cy={y} r="3.5" fill={outline} />
            <text x={labelX} y={labelY} fontSize="13" fontWeight="bold" fill="currentColor" textAnchor="middle" dominantBaseline="central">{name}</text>
          </g>
        ))}
      </svg>
      <p style={line}>{text('正七角形の頂点を上から時計回りにA〜Gとする。', '从上方开始，顺时针将正七边形的顶点记为A至G。')}</p>
      {triangle && <Result id="heptagon-triangles">{text('三角形の例：A、C、E。頂点3個を選ぶ。', '三角形示例：A、C、E。选3个顶点。')}
        {' '}<ChooseExpression left="7" right="3" text={text} />＝35{text('個', '个')}</Result>}
      {quadrilateral && <Result id="heptagon-quadrilaterals">{text('四角形の例：A、C、E、Gを周の順に結ぶ。', '四边形示例：按周界顺序连接A、C、E、G。')}
        {' '}<ChooseExpression left="7" right="4" text={text} />＝35{text('個', '个')}</Result>}
      {examples && <Result id="diagonal-examples">{text('実線のABは辺の例。破線のADは対角線の例。', '实线AB是边的示例，虚线AD是对角线的示例。')}</Result>}
      {final && <p style={line}>{text('図の破線は14本の対角線。', '图中虚线是14条对角线。')} 21−7＝14{text('本', '条')}</p>}
    </div>
  )
}

const horizontalLines = [36, 56, 76, 96, 116, 136]
const crossLines = [46, 78, 110, 142]
const horizontalExample = [56, 116]
const crossExample = [78, 142]
const crossX = (base: number, y: number) => base + 56 * (145 - y) / 117

function Parallelograms({ resolved, text }: FigureProps) {
  const selected = resolved('parallel-selection')
  const examplePoints = [
    [crossExample[0], horizontalExample[0]], [crossExample[1], horizontalExample[0]],
    [crossExample[1], horizontalExample[1]], [crossExample[0], horizontalExample[1]],
  ].map(([base, y]) => crossX(base, y) + ',' + y).join(' ')
  return (
    <>
      <svg viewBox="14 17 214 138" style={drawing} aria-hidden="true" focusable="false" data-testid={testPrefix + 'parallel-grid'}>
        {selected && <polygon points={examplePoints} fill="#e3eff7" data-parallelogram-example="true" />}
        {horizontalLines.map((y) => {
          const active = selected && horizontalExample.includes(y)
          return <line key={y} data-parallel-direction="horizontal" data-selected={active || undefined} x1="23" y1={y} x2="219" y2={y}
            stroke={active ? blue : outline} strokeWidth={active ? '2.5' : '1.3'} />
        })}
        {crossLines.map((base) => {
          const active = selected && crossExample.includes(base)
          return <line key={base} data-parallel-direction="oblique" data-selected={active || undefined}
            x1={base} y1="145" x2={crossX(base, 28)} y2="28" stroke={active ? red : outline}
            strokeWidth={active ? '2.5' : '1.3'} strokeDasharray={active ? '5 3' : undefined} />
        })}
      </svg>
      <p style={line}>{text('横に6本、交わる斜め方向に4本の平行線。', '水平方向有6条平行线，与之相交的斜向有4条平行线。')}</p>
      {selected && <Result id="parallel-selection">{text('太い実線の横2本と、破線の斜め2本で囲む例。', '示例：用两条粗实线表示水平边，两条虚线表示斜边，围成平行四边形。')}</Result>}
      {resolved('parallelogram-total') && (
        <Result id="parallelogram-total"><ChooseExpression left="6" right="2" text={text} />×<ChooseExpression left="4" right="2" text={text} />＝15×6＝90{text('個', '个')}</Result>
      )}
    </>
  )
}

const repeatingLetters = Array.from('abbbccd')
const placeName = Array.from('KUMAMOTO')

function RepeatedLetters({ index, resolved, text }: FigureProps) {
  if (index === 1) {
    const worked = resolved('kumamoto-total')
    return (
      <>
        <Cards items={placeName} label={text('KUMAMOTOの8文字', 'KUMAMOTO的8个字母')} highlighted={worked ? [2, 4, 5, 7] : []} />
        {worked && (
          <div data-testid={testPrefix + 'kumamoto-repeats'}>
            <p style={line}>{text('Mが2文字、Oが2文字。ほかは1文字ずつ。', 'M出现2次，O出现2次，其余字母各出现1次。')}</p>
            <p style={line}>8!÷(2!×2!)＝10080{text('通り', '种')}</p>
          </div>
        )}
      </>
    )
  }
  const exchanged = resolved('letters-identical')
  return (
    <>
      <Cards items={repeatingLetters} label={text('使う7文字', '所用的7个字母')} />
      {exchanged && (
        <div data-testid={testPrefix + 'letters-identical'}>
          <p style={line}>{text('二つのbを交換する例。文字の列は同じ。', '示例：交换两个b，字母串保持相同。')}</p>
          <Cards items={repeatingLetters} label={text('交換前の文字列', '交换前的字母串')} highlighted={[1, 3]} />
          <Cards items={repeatingLetters} label={text('交換後の文字列', '交换后的字母串')} highlighted={[1, 3]} />
        </div>
      )}
      {resolved('multiset-seven-total') && <Result id="multiset-seven-total">7!÷(3!×2!)＝420{text('通り', '种')}</Result>}
    </>
  )
}

const people = Array.from('abcdefghij')
const seats = [0, 1, 2, 3]

function PeopleSlots({ chosen = [], text }: { chosen?: string[]; text: Translate }) {
  return (
    <ol role="list" aria-label={text('4人を選ぶ枠', '选出4人的位置')} style={grid} data-testid={testPrefix + 'people-slots'}>
      {seats.map((index) => (
        <li key={index} data-people-slot={chosen[index] ? 'fixed' : 'open'}
          style={chosen[index] ? { ...unmarkedSlot, ...marked } : unmarkedSlot}>
          {chosen[index] ?? <span aria-hidden="true">—</span>}
        </li>
      ))}
    </ol>
  )
}

function CandidateGroups({ text }: { text: Translate }) {
  return (
    <>
      <p style={line}>{text('候補は大人6人、子ども4人。', '有6个成人和4个儿童可选。')}</p>
      <PeopleSlots text={text} />
    </>
  )
}

function ConstrainedPeople({ index, resolved, text }: FigureProps) {
  const both = index === 3
  const established = resolved(both ? 'both-fixed-count' : 'one-in-one-out')
  if (!established) return <PeopleSlots text={text} />

  return (
    <>
      <div data-testid={testPrefix + (both ? 'both-fixed-count' : 'one-in-one-out')}>
        <p style={line}>
          {both ? text('a、bを入れる。あと2枠を選ぶ。', '选入a和b，再选2人。')
            : text('aを入れ、bは外す。あと3枠を選ぶ。', '选入a，排除b，再选3人。')}
        </p>
        <PeopleSlots chosen={both ? ['a', 'b'] : ['a']} text={text} />
        {!both && <p style={{ ...tile, color: '#6e302a', background: warm, width: 'fit-content' }}
          data-excluded-person="b">{text('外す', '排除')}：b</p>}
        <div data-testid={testPrefix + 'free-candidates'}>
          <p style={line}>{text('自由に選ぶ候補8人', '可自由选择的8个人')}</p>
          <Cards items={people.slice(2)} label={text('自由に選ぶ候補', '可自由选择的对象')} />
        </div>
      </div>
      {both && resolved('both-fixed-total') && <Result id="both-fixed-total"><ChooseExpression left="8" right="2" text={text} />＝28{text('通り', '种')}</Result>}
      {!both && resolved('one-in-one-out-total') && <Result id="one-in-one-out-total"><ChooseExpression left="8" right="3" text={text} />＝56{text('通り', '种')}</Result>}
    </>
  )
}

function ChoosingPeople(props: FigureProps) {
  const { index, resolved, text } = props
  if (index >= 3) return <ConstrainedPeople {...props} />

  const complement = index === 2 && resolved('at-least-one-complement')
  const twoEach = index === 1 && resolved('two-of-each-total')
  const adult = text('大人', '成人')
  const child = text('子ども', '儿童')
  return (
    <>
      {complement ? (
        <div data-testid={testPrefix + 'at-least-one-complement'}>
          <p style={line}>{text('除く場合：4人とも大人。', '排除的情况：4人全是成人。')}</p>
          <PeopleSlots chosen={[adult, adult, adult, adult]} text={text} />
        </div>
      ) : twoEach ? (
        <PeopleSlots chosen={[adult, adult, child, child]} text={text} />
      ) : <CandidateGroups text={text} />}
      {index === 0 && resolved('all-four-total') && <Result id="all-four-total"><ChooseExpression left="10" right="4" text={text} />＝210{text('通り', '种')}</Result>}
      {twoEach && <Result id="two-of-each-total">15×6＝90{text('通り', '种')}</Result>}
      {index === 2 && resolved('at-least-one-total') && <Result id="at-least-one-total">{text('子どもが少なくとも一人', '至少有1个儿童')}：195{text('通り', '种')}</Result>}
    </>
  )
}

export function CountingCombinationsFigure({ problemNo, subproblemIndex: index, resolved, language }: Props) {
  const captionId = useId()
  const text: Translate = (ja, zh) => language === 'ja' ? ja : zh
  const props = { index, resolved, text }
  const figures: Record<number, [string, ReactNode]> = {
    64: [text('組合せの式', '组合数的式子'), <Formula {...props} />],
    65: [index === 0 ? text('絵はがき', '明信片') : text('硬貨を投げる回', '投掷硬币的次数'), <PostcardsAndTosses {...props} />],
    66: [text('正七角形の頂点', '正七边形的顶点'), <Heptagon {...props} />],
    67: [text('二方向の平行線', '两组平行线'), <Parallelograms {...props} />],
    68: [text('並べる文字', '要排列的字母'), <RepeatedLetters {...props} />],
    69: [text('4人を選ぶ枠', '选出4人的位置'), <ChoosingPeople {...props} />],
  }
  const figure = figures[problemNo]
  if (!figure) return null

  return (
    <figure className="math-practice-figure" data-testid="counting-combinations-figure" aria-labelledby={captionId}>
      <figcaption className="math-practice-figure__title" id={captionId}>{figure[0]}</figcaption>
      {figure[1]}
    </figure>
  )
}
