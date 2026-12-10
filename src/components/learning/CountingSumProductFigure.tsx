import { useId, type CSSProperties, type ReactNode } from 'react'

type Resolve = (localBlankId: string) => boolean
type Text = (ja: string, zh: string) => string

type Props = {
  problemNo: number
  subproblemIndex: number
  resolved: Resolve
  language: 'ja' | 'zh'
}

const prefixes = [
  ['aa', 'abc'], ['ab', 'abc'], ['ac', 'ab'], ['ba', 'abc'],
  ['bb', 'ac'], ['bc', 'ab'], ['ca', 'ab'], ['cb', 'ab'],
] as const

const dieFaces = [1, 2, 3, 4, 5, 6]
const cell: CSSProperties = { border: '1px solid var(--color-line)', textAlign: 'center', padding: '.2rem 0' }
const chips: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '.35rem', margin: 0, padding: 0, listStyle: 'none' }
const chip: CSSProperties = { border: '1px solid var(--color-line)', padding: '.05rem .38rem', borderRadius: '.2rem' }
const caption: CSSProperties = { margin: '.1rem 0 .3rem' }

function Cards({ resolved, text }: { resolved: Resolve; text: Text }) {
  const current = prefixes.find(([prefix]) => !resolved(`prefix-${prefix}`))
  const confirmed = prefixes.flatMap(([prefix, endings]) =>
    resolved(`prefix-${prefix}`) ? [...endings].map((ending) => prefix + ending) : [],
  )

  return (
    <>
      <p style={caption}>{text('初めのカード', '初始字卡')}：a × 3 / b × 2 / c × 1</p>
      {current && <p style={caption} data-testid="counting-card-prefix">{text('今考える先頭2文字', '当前的前两个字母')}：<strong>{current[0]}</strong></p>}
      {confirmed.length > 0 && (
        <div data-testid="counting-card-confirmed">
          <p style={caption}>{text('確定した文字列', '已确定的字母串')}{current ? '' : text('（全19列）', '（共19串）')}</p>
          <ul role="list" style={chips}>
            {confirmed.map((word) => <li style={chip} key={word} data-word={word}>{word}</li>)}
          </ul>
        </div>
      )}
    </>
  )
}

function terminalTosses(sequence = '', heads = 0, tails = 0): string[] {
  if (heads === 3 || tails === 3) return [sequence]
  return [
    ...terminalTosses(sequence + 'H', heads + 1, tails),
    ...terminalTosses(sequence + 'T', heads, tails + 1),
  ]
}

const endings = terminalTosses()
const tossGroups = [
  { length: 4, id: 'four-throws', positions: [1, 2, 3], cases: [[1], [2], [3]] },
  { length: 5, id: 'five-throws', positions: [1, 2, 3, 4], cases: [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]] },
] as const

function Tosses({ resolved, text }: { resolved: Resolve; text: Text }) {
  return (
    <>
      <p style={caption}>{text('表（おもて）か裏のどちらかが3回出たら止める。', '正面或反面任一出现3次时停止。')}</p>
      {resolved('stop-length') && (
        <>
          <p style={caption} data-testid="counting-toss-lengths">{text('終了する投数：3・4・5投', '停止时的投掷次数：3、4、5次')}</p>
          {tossGroups.filter(({ length }) => length === 4 || resolved('four-throws')).map(({ id, length, positions, cases }) => (
            <section key={id} style={{ marginTop: '.45rem' }} data-testid={`counting-toss-positions-${length}`}>
              <p style={caption}>{text(`${length}投目が表で終了。最後の投げより前の位置`, `第${length}次为正面后结束。最后一次之前的位置`)}</p>
              <ol role="list" style={chips}>
                {positions.map((position) => <li key={position} style={chip}>{text(`${position}投目`, `第${position}次`)}</li>)}
              </ol>
              {resolved(id) && (
                <p style={caption} data-testid={`counting-toss-resolved-${length}`}>
                  {text('確定した裏の位置：', '已确定的反面位置：')}{cases.map((items) => items.join('・')).join(' / ')}
                </p>
              )}
            </section>
          ))}
        </>
      )}
      {resolved('stop-total') && (
        <div data-testid="counting-toss-terminals">
          {[3, 4, 5].map((length) => (
            <section key={length} style={{ marginTop: '.45rem' }}>
              <p style={caption}>{text(`${length}投で終了`, `投掷${length}次后停止`)}</p>
              <ul role="list" style={chips}>
                {endings.filter((sequence) => sequence.length === length).map((sequence) => (
                  <li key={sequence} data-terminal={sequence} data-throws={length} style={chip}>
                    {[...sequence].map((side) => side === 'H' ? text('表', '正') : text('裏', '反')).join('・')}
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p style={caption}>{text('2＋6＋12＝20通り', '2＋6＋12＝20 种')}</p>
        </div>
      )}
    </>
  )
}

function DiceGrid({
  problemNo, subproblemIndex, resolved, text,
}: { problemNo: number; subproblemIndex: number; resolved: Resolve; text: Text }) {
  const threeDice = problemNo === 24 && subproblemIndex === 1
  const product = problemNo === 25 && subproblemIndex === 3
  const rowName = threeDice ? text('中', '中骰') : text('大', '大骰')
  const columnName = text('小', '小骰')
  const criteria = problemNo === 24
    ? threeDice ? resolved('remaining-sum') : resolved('two-total')
    : resolved(['sum-five-six', 'sum-multiples', 'sum-at-most', 'product-at-least'][subproblemIndex])
  const final = problemNo === 24
    ? resolved(threeDice ? 'three-total' : 'two-total')
    : resolved(['sum-five-six', 'sum-multiples-total', 'sum-at-most', 'product-at-least'][subproblemIndex])
  const showMatches = threeDice ? final : criteria
  const compare = (value: number) => {
    if (problemNo === 24) return value === 6
    return subproblemIndex === 0 ? value === 5 || value === 6
      : subproblemIndex === 1 ? value % 3 === 0
        : subproblemIndex === 2 ? value <= 5 : value >= 20
  }
  const condition = problemNo === 24
    ? threeDice ? text('大の目が1のとき、中と小の目の和は6。', '大骰为1时，中骰和小骰的点数之和为6。') : text('大と小の目の和が6', '大骰和小骰的点数之和为6')
    : [text('和が5または6', '和为5或6'), text('和が3・6・9・12', '和为3、6、9或12'), text('和が5以下', '和不超过5'), text('積が20以上', '积不少于20')][subproblemIndex]
  const breakdown = problemNo === 24
    ? threeDice
      ? text('大の目が1・2・3・4・5のとき、順に5・4・3・2・1通り。合計15通り。', '大骰为1、2、3、4、5时，分别有5、4、3、2、1种，共15种。')
      : text('和が6になる組は5通り。', '和为6的组合有5种。')
    : [
        text('和5は4通り。和6は5通り。合計9通り。', '和为5时有4种，和为6时有5种，共9种。'),
        text('和が3・6・9・12のとき、順に2・5・4・1通り。合計12通り。', '和为3、6、9、12时，分别有2、5、4、1种，共12种。'),
        text('和が2・3・4・5のとき、順に1・2・3・4通り。合計10通り。', '和为2、3、4、5时，分别有1、2、3、4种，共10种。'),
        text('大の目が1〜6のとき、順に0・0・0・2・3・3通り。合計8通り。', '大骰为1到6时，分别有0、0、0、2、3、3种，共8种。'),
      ][subproblemIndex]

  return (
    <>
      {threeDice && !criteria && <p style={caption}>{text('大の目：1', '大骰的点数：1')}</p>}
      {criteria && <p style={caption} data-testid="counting-dice-condition">{condition}</p>}
      <table data-testid="counting-dice-grid" style={{ borderCollapse: 'collapse', tableLayout: 'fixed', width: '100%', fontVariantNumeric: 'tabular-nums' }}>
        <caption style={{ ...caption, textAlign: 'left' }}>{product ? text('目の積', '点数之积') : text('目の和', '点数之和')}</caption>
        <colgroup span={1} />
        <colgroup span={6} />
        <thead>
          <tr>
            <th scope="col" rowSpan={2} style={cell}>{rowName}</th>
            <th scope="colgroup" colSpan={6} style={cell}>{columnName}</th>
          </tr>
          <tr>{dieFaces.map((face) => <th key={face} scope="col" style={cell}>{face}</th>)}</tr>
        </thead>
        <tbody>
          {dieFaces.map((row) => (
            <tr key={row}>
              <th scope="row" style={cell}>{row}</th>
              {dieFaces.map((column) => {
                const value = product ? row * column : row + column
                const highlighted = showMatches && compare(value)
                return (
                  <td
                    key={column}
                    style={highlighted ? { ...cell, background: 'var(--color-section)', fontWeight: 700 } : cell}
                    aria-label={highlighted ? text(`${value}、条件に合う`, `${value}，符合条件`) : undefined}
                    data-highlighted={highlighted}
                  >
                    {value}{highlighted && <span aria-hidden="true">✓</span>}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {final && <p data-testid="counting-dice-breakdown" style={caption}>{breakdown}</p>}
    </>
  )
}

function ChoiceBranch({
  problemNo, subproblemIndex, resolved, text,
}: { problemNo: number; subproblemIndex: number; resolved: Resolve; text: Text }) {
  const expansion = problemNo === 27 && subproblemIndex === 1
  const stages = expansion ? ['(a＋b)', '(p＋q)', '(x＋y＋z＋u)'] : problemNo === 26
    ? [text('行き：路線A', '去程：路线A'), text('帰り：路線B', '返程：路线B')]
    : [text('数学：a', '数学：a'), text('英語：p', '英语：p')]
  const final = expansion ? 'expand-terms' : problemNo === 26
    ? subproblemIndex === 0 ? 'route-repeat' : 'route-distinct'
    : 'book-pairs'
  const calculation = expansion ? text('2×2×4＝16項', '2×2×4＝16 项') : problemNo === 26
    ? subproblemIndex === 0 ? text('5×5＝25通り', '5×5＝25 种') : text('5×4＝20通り', '5×4＝20 种')
    : text('5×3＝15通り', '5×3＝15 种')

  return (
    <>
      <p style={caption}>{expansion ? text('三つの括弧', '三个括号') : text('選び方の一例', '一个选择示例')}</p>
      <ol data-testid="counting-choice-branch" role="list" style={chips}>
        {stages.map((stage) => <li key={stage} style={chip}>{stage}</li>)}
      </ol>
      {expansion && resolved('expand-selection') && (
        <p style={caption} data-testid="counting-expansion-example">{text('項の一例：', '一项的例子：')}a × p × x ＝ apx</p>
      )}
      {resolved(final) && <p style={caption} data-testid="counting-choice-calculation">{calculation}</p>}
    </>
  )
}

export function CountingSumProductFigure({ problemNo, subproblemIndex, resolved, language }: Props) {
  const titleId = useId()
  const text: Text = (ja, zh) => language === 'ja' ? ja : zh
  let body: ReactNode
  let title: string

  switch (problemNo) {
    case 22:
      title = text('文字カード', '字卡')
      body = <Cards resolved={resolved} text={text} />
      break
    case 23:
      title = text('硬貨の表と裏', '硬币的正面与反面')
      body = <Tosses resolved={resolved} text={text} />
      break
    case 24:
    case 25:
      title = text('さいころの出方', '骰子的点数')
      body = <DiceGrid problemNo={problemNo} subproblemIndex={subproblemIndex} resolved={resolved} text={text} />
      break
    case 26:
    case 27:
      title = text('選ぶ段階', '选择的步骤')
      body = <ChoiceBranch problemNo={problemNo} subproblemIndex={subproblemIndex} resolved={resolved} text={text} />
      break
    default:
      return null
  }

  return (
    <figure className="math-practice-figure" data-testid="counting-sum-product-figure" aria-labelledby={titleId}>
      <figcaption className="math-practice-figure__title" id={titleId}>{title}</figcaption>
      <div style={{ padding: '.35rem .5rem .45rem', fontSize: '.875rem', lineHeight: 1.5 }}>{body}</div>
    </figure>
  )
}
