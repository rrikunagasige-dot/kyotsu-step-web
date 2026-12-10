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

const prefixId = 'counting-permutation-step-b-'
const line: CSSProperties = { marginBlock: '.35rem' }
const flexList: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '.35rem', margin: '.4rem 0', padding: 0, listStyle: 'none' }
const tile: CSSProperties = { border: '1px solid var(--color-line)', borderRadius: '.25rem', padding: '.22rem .38rem', textAlign: 'center' }
const selectedTile: CSSProperties = { ...tile, color: '#123d56', background: '#dceef9' }
const groupFrame: CSSProperties = { border: '2px solid #427a91', borderRadius: '.35rem', padding: '.18rem' }

function SlotRow({ items, selected = [], label, id }: { items: ReactNode[]; selected?: number[]; label: string; id?: string }) {
  return (
    <ol role="list" aria-label={label} data-testid={id && prefixId + id}
      style={{ ...flexList, display: 'grid', gap: '.22rem', gridTemplateColumns: 'repeat(' + items.length + ', minmax(0, 1fr))' }}>
      {items.map((item, index) => (
        <li key={index} style={{ ...(selected.includes(index) ? selectedTile : tile), paddingInline: '.08rem', overflowWrap: 'anywhere' }}>
          {item}
        </li>
      ))}
    </ol>
  )
}

function BlankRow({ length, text }: { length: number; text: Translate }) {
  return <SlotRow items={Array.from({ length }, (_, i) => i + 1)}
    label={text('並べる位置。左から1番目。', '排列的位置，从左边第1个开始。')} id="neutral-slots" />
}

function Totals({ id, children }: { id: string; children: ReactNode }) {
  return <p style={line} data-testid={prefixId + id}>{children}</p>
}

function Digits({ index, resolved, text }: FigureProps) {
  const thousands = text('千の位', '千位')
  const hundreds = text('百の位', '百位')
  const tens = text('十の位', '十位')
  const ones = text('一の位', '个位')
  return (
    <>
      <p style={line}>{text('使える数字', '可用数字')}：1・2・3・4・5・6</p>
      <SlotRow items={[thousands, hundreds, tens, ones]} label={text('四つの位', '四个数位')} id="digit-slots" />
      {index === 0 ? (
        <>
          {resolved('threshold-prefix') && (
            <p style={selectedTile} data-testid={prefixId + 'threshold-prefix'}>{thousands}4 → {hundreds}3・5・6</p>
          )}
          {resolved('threshold-total') && (
            <div data-testid={prefixId + 'threshold-total'}>
              <ul role="list" style={flexList}>
                <li data-thousands="4" style={tile}>{thousands}4：3×4×3＝36</li>
                <li data-thousands="5" style={tile}>{thousands}5：5×4×3＝60</li>
                <li data-thousands="6" style={tile}>{thousands}6：5×4×3＝60</li>
              </ul>
              <p style={line}>{thousands}5・6：60＋60＝120</p>
              <p style={line}>36＋120＝156{text('個', '个')}</p>
            </div>
          )}
        </>
      ) : (
        <>
          {resolved('even-endings') && (
            <ul role="list" style={flexList} data-testid={prefixId + 'even-endings'}>
              <li style={selectedTile} data-thousands="5">{thousands}5 → {ones}2・4・6</li>
              <li style={selectedTile} data-thousands="6">{thousands}6 → {ones}2・4</li>
            </ul>
          )}
          {resolved('even-threshold-total') && (
            <div data-testid={prefixId + 'even-total'}>
              <p style={line}>{text('末尾ごとに、中2桁は4×3通り。', '每种末位下，中间两位有4×3种排法。')}</p>
              <p style={line}>(3＋2)×4×3＝60{text('個', '个')}</p>
            </div>
          )}
        </>
      )}
    </>
  )
}

const rowStages = [
  { structure: 'adult-block', total: 'adult-block-total', expression: '4!×5!＝2880' },
  { structure: 'two-blocks', total: 'two-blocks-total', expression: '2!×5!×3!＝1440' },
  { structure: 'children-at-ends', total: 'ends-total', expression: '6×6!＝4320' },
  { structure: 'child-gaps', total: 'nonadjacent-children', expression: '5!×6×5×4＝14400' },
]

function PersonBlocks({ all, text }: { all: boolean; text: Translate }) {
  const adult = text('大', '成')
  const child = text('子', '童')
  return (
    <div data-testid={prefixId + (all ? 'two-blocks' : 'adult-block')}>
      <p style={line}>
        {all ? text('2つのまとまりを置く例', '摆放两个整体的示例')
          : text('大人のまとまりと、子どもを一人ずつ置く例', '摆放成人整体和各个儿童的示例')}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '5fr 3fr', gap: '.35rem', alignItems: 'center' }}>
        <div style={groupFrame}>
          <SlotRow items={Array.from({ length: 5 }, () => adult)} label={text('大人5人のまとまり', '5个成人组成的整体')} />
        </div>
        <div style={all ? groupFrame : undefined}>
          <SlotRow items={Array.from({ length: 3 }, () => child)} label={all ? text('子ども3人のまとまり', '3个儿童组成的整体')
            : text('子ども一人ずつ、計3人', '3个儿童各自独立')} />
        </div>
      </div>
    </div>
  )
}

function ChildrenAtEnds({ text }: { text: Translate }) {
  const child = text('子', '童')
  return (
    <div data-testid={prefixId + 'children-at-ends'}>
      <SlotRow items={[child, 2, 3, 4, 5, 6, 7, child]} selected={[0, 7]} label={text('両端に子どもを置く列', '两端放儿童的一列')} />
      <p style={line}>{text('左端は3人、右端は残る2人から選ぶ。3×2＝6通り。', '左端从3人中选，右端从剩下的2人中选。3×2＝6种。')}</p>
    </div>
  )
}

function ChildGaps({ text }: { text: Translate }) {
  return (
    <div data-testid={prefixId + 'child-gaps'}>
      <ol aria-hidden="true" style={{ ...flexList, display: 'grid', gridTemplateColumns: 'repeat(11, minmax(0, 1fr))', gap: '.16rem' }}>
        {Array.from({ length: 11 }, (_, index) => index % 2 === 0 ? (
          <li key={index} data-gap={index / 2 + 1} style={{ ...selectedTile, paddingInline: 0, borderStyle: 'dashed' }}>{index / 2 + 1}</li>
        ) : (
          <li key={index} style={{ ...tile, paddingInline: 0 }}>{text('大', '成')}</li>
        ))}
      </ol>
      <p style={line}>
        {text('「大」は大人。数字は子どもを置ける場所。大人の間4か所と左右の端2か所で、全部で6か所。',
          '“成”代表成人。数字标出可安排儿童的位置：成人之间有4处，两端各1处，共6处。')}
      </p>
    </div>
  )
}

function People({ index, resolved, text }: FigureProps) {
  const current = rowStages[index]
  if (!current) return null

  if (!resolved(current.structure)) return <BlankRow length={8} text={text} />

  return (
    <>
      {index < 2 && <PersonBlocks all={index === 1} text={text} />}
      {index === 2 && <ChildrenAtEnds text={text} />}
      {index === 3 && <ChildGaps text={text} />}
      {resolved(current.total) && <Totals id="row-total">{current.expression}{text('通り', '种')}</Totals>}
    </>
  )
}

function Alternating({ resolved, text }: FigureProps) {
  if (!resolved('alternate-start')) return <BlankRow length={8} text={text} />
  const boy = text('男', '男')
  const girl = text('女', '女')
  const starts = [
    { first: boy, next: girl, label: text('男子から始まる型', '男生开头的类型') },
    { first: girl, next: boy, label: text('女子から始まる型', '女生开头的类型') },
  ]
  return (
    <>
      <div data-testid={prefixId + 'alternate-patterns'}>
        {starts.map(({ first, next, label }) => (
          <div key={first}>
            <p style={line}>{label}</p>
            <SlotRow items={Array.from({ length: 8 }, (_, i) => i % 2 === 0 ? first : next)} label={label} selected={[0]} />
          </div>
        ))}
      </div>
      {resolved('alternate-total') && <Totals id="alternate-total">2×4!×4!＝1152{text('通り', '种')}</Totals>}
    </>
  )
}

function LetterSpacing({ index, resolved, text }: FigureProps) {
  const vowel = text('母音', '元音')
  if (index === 0) {
    return (
      <>
        {resolved('consonant-complement') ? (
          <div data-testid={prefixId + 'complement-ends'}>
            <p style={line}>{text('全体から除く配置：両端が母音。', '从全部排列中去掉两端都是元音的排列。')}</p>
            <SlotRow items={[vowel, 2, 3, 4, 5, 6, 7, 8, vowel]} selected={[0, 8]} label={text('除く配置', '要去掉的排列')} />
          </div>
        ) : <BlankRow length={9} text={text} />}
        {resolved('consonant-ends-total') && <Totals id="consonant-ends-total">9!−5×4×7!＝262080{text('通り', '种')}</Totals>}
      </>
    )
  }

  return (
    <>
      {resolved('two-between-span') ? (
        <div data-testid={prefixId + 'two-between-span'}>
          <p style={line}>{text('4枠の囲み方の一例', '框出4个位置的示例')}</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 4fr 4fr', gap: '.2rem', alignItems: 'center' }}>
            <SlotRow items={[1]} label={text('囲みの前の位置', '框之前的位置')} />
            <div style={groupFrame}>
              <SlotRow items={['e', 3, 4, 'a']} selected={[0, 3]} label={text('e、間の2枠、a', 'e、中间两个位置、a')} />
            </div>
            <SlotRow items={[6, 7, 8, 9]} label={text('囲みの後の位置', '框之后的位置')} />
          </div>
        </div>
      ) : <BlankRow length={9} text={text} />}
      {resolved('two-between-total') && (
        <div data-testid={prefixId + 'two-between-total'}>
          <p style={line}>{text('e → a と a → e の2方向。間の文字を順に7×6通りで選ぶ。', '可以是e在前或a在前，共2个方向。中间两个字母按顺序有7×6种选法。')}</p>
          <p style={line}>2×7×6×6!＝60480{text('通り', '种')}</p>
        </div>
      )}
    </>
  )
}

function SpokenLetters({ value }: { value: string }) {
  return <span role="img" aria-label={Array.from(value).join('、')}><span aria-hidden="true">{value}</span></span>
}

const lexStages = [
  { id: 'first-letter-block', prefix: 'B', rank: 20 },
  { id: 'second-letter-block', prefix: 'BA', rank: 20 },
  { id: 'third-letter-block', prefix: 'BAF', rank: 2 },
]

function Lexicographic({ index, resolved, text }: FigureProps) {
  if (index === 0) {
    const confirmed = lexStages.filter((stage) => resolved(stage.id)).at(-1)
    return (
      <>
        <p style={line}>{text('探す順位', '要找的位次')}：140{text('番目', '位')}</p>
        {confirmed ? (
          <div data-testid={prefixId + 'lex-prefix'} data-prefix={confirmed.prefix} data-remaining-rank={confirmed.rank}>
            <p style={line}>{text('確定した先頭', '已确定的开头')}：<SpokenLetters value={confirmed.prefix} /></p>
            <p style={line}>{text('残りの順位', '本组中的位次')}：{confirmed.rank}{text('番目', '位')}</p>
          </div>
        ) : <BlankRow length={6} text={text} />}
        {resolved('lex-row') && (
          <div data-testid={prefixId + 'lex-row'}>
            <p style={line}>{text('残った文字の並び', '余下字母的排列')}：<SpokenLetters value="CDE" /> → <SpokenLetters value="CED" /></p>
            <p style={line}>{text('140番目', '第140位')}：<strong><SpokenLetters value="BAFCED" /></strong></p>
          </div>
        )}
      </>
    )
  }
  return (
    <>
      <p style={line} data-testid={prefixId + 'lex-target'}>{text('順位を調べる列', '要查找位次的序列')}：<SpokenLetters value="FBCDAE" /></p>
      {resolved('lex-before') && (
        <div data-testid={prefixId + 'lex-before'}>
          <ul role="list" style={flexList}>
            <li style={tile}>{text('先頭がA〜E', '以A至E开头')}：600</li>
            <li style={tile}><SpokenLetters value="FA" />：24</li>
            <li style={tile}><SpokenLetters value="FBA" />：6</li>
            <li style={tile}><SpokenLetters value="FBCADE" />・<SpokenLetters value="FBCAED" />：2</li>
          </ul>
          <p style={line}>{text('前にある列', '排在前面的序列数')}：600＋24＋6＋2＝632</p>
        </div>
      )}
      {resolved('lex-rank') && <Totals id="lex-rank">{text('順位は633番目。', '位次是第633位。')}</Totals>}
    </>
  )
}

export function CountingPermutationsStepBFigure({ problemNo, subproblemIndex: index, resolved, language }: Props) {
  const captionId = useId()
  const text: Translate = (ja, zh) => language === 'ja' ? ja : zh
  const props = { index, resolved, text }
  const figures: Record<number, [string, ReactNode]> = {
    42: [text('数字と位', '数字与数位'), <Digits {...props} />],
    43: [text('人が並ぶ位置', '人员排列的位置'), <People {...props} />],
    44: [text('一列に並ぶ位置', '排成一列的位置'), <Alternating {...props} />],
    45: [text('文字を並べる位置', '字母排列的位置'), <LetterSpacing {...props} />],
    46: [text('辞書式の順序', '字典顺序'), <Lexicographic {...props} />],
  }
  const figure = figures[problemNo]
  if (!figure) return null

  return (
    <figure className="math-practice-figure" data-testid="counting-permutations-step-b-figure" aria-labelledby={captionId}>
      <figcaption className="math-practice-figure__title" id={captionId}>{figure[0]}</figcaption>
      {figure[1]}
    </figure>
  )
}
