import { useId, type CSSProperties, type ReactNode } from 'react'

type Resolve = (localBlankId: string) => boolean
type Translate = (ja: string, zh: string) => string
type FigureProps = { revised?: boolean; index: number; resolved: Resolve; text: Translate }
type Props = {
  problemNo: number
  revised?: boolean
  subproblemIndex: number
  resolved: Resolve
  language: 'ja' | 'zh'
}

const list: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '.35rem', margin: '.45rem 0', padding: 0, listStyle: 'none' }
const tile: CSSProperties = { border: '1px solid var(--color-line)', borderRadius: '.25rem', padding: '.2rem .45rem', textAlign: 'center' }
const confirmed: CSSProperties = { ...tile, color: '#123d56', backgroundColor: '#dceef9' }
const row: CSSProperties = { marginBlock: '.35rem' }

function Tiles({ items, selected = false, testId }: { items: ReactNode[]; selected?: boolean; testId?: string }) {
  return (
    <ul role="list" style={list} data-testid={testId}>
      {items.map((item, index) => <li key={index} style={selected ? confirmed : tile}>{item}</li>)}
    </ul>
  )
}

function OrderedSlots({ counts, text }: { counts: (number | string)[]; text: Translate }) {
  return (
    <ol role="list" style={list} data-testid="counting-permutation-ordered-slots">
      {counts.map((count, index) => (
        <li key={index} style={confirmed}>
          {text((index + 1) + '番目', '第' + (index + 1) + '位')}：{count}{text('候補', '种选择')}
        </li>
      ))}
    </ol>
  )
}

const formulae = [
  { left: '5', right: '3', id: 'permutation-five-three', counts: [5, 4, 3], result: '5×4×3＝60' },
  { left: '4', right: '1', id: 'permutation-one', counts: [4], result: '4' },
  { left: '7', right: '7', id: 'permutation-all', counts: [7, 6, 5, 4, 3, 2, 1], result: '7×6×5×4×3×2×1＝5040' },
  { left: '5', right: null, id: 'factorial-five', counts: [], result: '5×4×3×2×1＝120' },
  { left: 'n', right: '3', id: 'permutation-variable', counts: ['n', 'n−1', 'n−2'], result: 'n(n−1)(n−2)' },
]

function Formula({ index, resolved, text, revised }: FigureProps) {
  const formula = revised && index === 0 && !resolved('permutation-meaning')
    ? { ...formulae[0], left: 'n', right: 'r' } : formulae[index]
  if (!formula) return null
  const asked = resolved(formula.id)
  const counts = revised && index === 0 && !resolved('derive-1-permutation-five-three')
    ? [5, 4, '？'] : formula.counts
  const showSlots = index === 0 ? resolved('permutation-meaning') : asked
  if (revised && index === 0 && showSlots) {
    return <div className="counting-position-figure">
      <div className="counting-position-source" aria-label={text('初めの候補', '初始候选')}>
        {['A', 'B', 'C', 'D', 'E'].map(letter => <span key={letter}>{letter}</span>)}
      </div>
      <ol data-testid="counting-permutation-ordered-slots">
        {counts.map((count, i) => <li key={i}>
          {text((i + 1) + '番目', '第' + (i + 1) + '位')}
          <span className="counting-position-count">{showSlots && count !== '？'
            ? text('候補' + count + '個', count + '种选择') : '？'}</span>
        </li>)}
      </ol>
    </div>
  }
  const expression = formula.right === null
    ? text('5の階乗', '5的阶乘')
    : text('左の添字' + formula.left + '、P、右の添字' + formula.right,
      '左下标' + formula.left + '、P、右下标' + formula.right)

  return (
    <>
      <p style={{ ...row, fontSize: '1.3rem' }}>
        <span role="img" aria-label={expression} data-testid="counting-permutation-expression">
          <span aria-hidden="true">
            {formula.right === null ? '5!' : <><sub>{formula.left}</sub>P<sub>{formula.right}</sub></>}
          </span>
        </span>
      </p>
      {index === 0 && showSlots && <p style={row}>{text('候補は5個。順に埋める枠は3つ。', '有5个候选项，依次填入3个位置。')}</p>}
      {showSlots && formula.counts.length > 0 && <OrderedSlots counts={counts} text={text} />}
      {asked && <p style={row} data-testid="counting-permutation-formula-result">{formula.result}</p>}
    </>
  )
}

function NumberAndWord({ index, resolved, text }: FigureProps) {
  if (index === 0) {
    return (
      <>
        <p style={row}>{text('使える数字', '可用数字')}</p>
        <Tiles items={[1, 2, 3, 4, 5, 6, 7]} />
        {resolved('number-slots') && <OrderedSlots counts={[7, 6, 5, 4, 3]} text={text} />}
        {resolved('number-order-total') && <p style={row}>7×6×5×4×3＝2520{text('個', '个')}</p>}
      </>
    )
  }
  return (
    <>
      <p style={row}>{text('使う文字', '所用字母')}</p>
      <Tiles items={Array.from('triangle')} />
      {resolved('word-total') && <p style={row}>8!＝40320{text('通り', '种')}</p>}
    </>
  )
}

function RolesAndSeats({ index, resolved, text }: FigureProps) {
  if (index === 0) {
    return (
      <>
        <Tiles items={[text('議長', '主席'), text('副議長', '副主席'), text('書記', '书记')]} testId="counting-permutation-role-labels" />
        {resolved('role-order') && <p style={row}>{text('議長と副議長を交代すると、別の配置になる。', '互换主席和副主席，就得到另一种安排。')}</p>}
        {resolved('role-total') && <p style={row}>20×19×18＝6840{text('通り', '种')}</p>}
      </>
    )
  }
  return (
    <>
      <Tiles items={Array.from({ length: 8 }, (_, i) => text('席' + (i + 1), '座位' + (i + 1)))} testId="counting-permutation-numbered-seats" />
      {resolved('seat-unit') && <p style={row}>{text('決めた順に、一人ずつまだ空いている席を選ぶ。', '按固定的顺序，每人选择一个尚未有人坐的座位。')}</p>}
      {resolved('seat-total') && <p style={row}>8×7×6×5×4×3＝20160{text('通り', '种')}</p>}
    </>
  )
}

function CarSeats({ index, resolved, text }: FigureProps) {
  const restriction = index === 1
  const showVacancies = resolved(restriction ? 'driver-restricted' : 'driver-all')
  const showTotal = resolved(restriction ? 'driver-restricted-total' : 'driver-all')
  return (
    <>
      <Tiles items={[text('運転席', '驾驶座')]} />
      <p style={row}>{restriction ? text('免許を持つ人は3人。', '3人持有驾照。') : text('全員が免許を持つ。', '每个人都有驾照。')}</p>
      {showVacancies && (
        <div data-testid="counting-permutation-driver-vacancies">
          <p style={row}>{text('運転者以外の4人が座る席', '其他4人所坐的座位')}</p>
          <Tiles selected items={Array.from({ length: 4 }, (_, i) => text('空席' + (i + 1), '空座' + (i + 1)))} />
        </div>
      )}
      {showTotal && <p style={row}>{restriction ? '3×4!＝72' : '5×4!＝120'}{text('通り', '种')}</p>}
    </>
  )
}

const threePlaces = [['百の位', '百位'], ['十の位', '十位'], ['一の位', '个位']] as const
const sixPlaces = [['十万の位', '十万位'], ['万の位', '万位'], ['千の位', '千位'], ...threePlaces] as const

function DigitSlots({ count, text }: { count: 3 | 6; text: Translate }) {
  const places = count === 6 ? sixPlaces : threePlaces
  const slots: CSSProperties = {
    ...list,
    display: 'grid',
    gridTemplateColumns: 'repeat(' + count + ', minmax(0, 1fr))',
    gap: '.25rem',
  }
  return (
    <>
      <p style={row}>{text('使える数字', '可用数字')}</p>
      <Tiles items={count === 6 ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4]} />
      <ol role="list" style={slots} data-testid="counting-permutation-digit-slots">
        {places.map(([ja, zh]) => (
          <li key={ja} style={{ ...tile, display: 'grid', alignItems: 'center', padding: '.2rem .12rem', overflowWrap: 'anywhere' }}>
            {text(ja, zh)}
          </li>
        ))}
      </ol>
    </>
  )
}

const sixDigitBranches = [
  { ending: 0, leading: '1・2・3・4・5', product: '5!＝120' },
  { ending: 5, leading: '1・2・3・4', product: '4×4!＝96' },
]
const threeDigitEvenBranches = [
  { ending: 0, leading: '1・2・3・4', product: '4×3＝12' },
  { ending: 2, leading: '1・3・4', product: '3×3＝9' },
  { ending: 4, leading: '1・2・3', product: '3×3＝9' },
]

function EndingBranches({ sixDigits, showBreakdown, text }: { sixDigits: boolean; showBreakdown: boolean; text: Translate }) {
  const branches = sixDigits ? sixDigitBranches : threeDigitEvenBranches
  return (
    <>
      <ul role="list" data-testid="counting-permutation-ending-branches" style={list}>
        {branches.map(({ ending, leading, product }) => (
          <li key={ending} data-ending={ending} style={confirmed}>
            <strong>{text('一の位', '个位')} {ending}</strong>
            {showBreakdown && (
              <p style={row} data-testid="counting-permutation-branch-detail">
                {text('先頭の候補', '首位可选')}：{leading}<br />{product}{text('個', '个')}
              </p>
            )}
          </li>
        ))}
      </ul>
      {showBreakdown && (
        <p style={row} data-testid="counting-permutation-branch-breakdown">
          {sixDigits ? '120＋96＝216' : '12＋9＋9＝30'}{text('個', '个')}
        </p>
      )}
    </>
  )
}

const digitGroups = [
  { digits: '012', sum: 3, hasZero: true }, { digits: '024', sum: 6, hasZero: true },
  { digits: '123', sum: 6, hasZero: false }, { digits: '234', sum: 9, hasZero: false },
]

function ThreeDigitGroups({ resolved, text }: Pick<FigureProps, 'resolved' | 'text'>) {
  const showBreakdown = resolved('three-digit-multiples')
  return (
    <>
      {resolved('multiple-three-rule') && (
        <p style={row} data-testid="counting-permutation-digit-sum-rule">
          {text('各位の数字の和が3の倍数かを確かめる。', '检查各位数字的和是否为3的倍数。')}
        </p>
      )}
      {resolved('multiple-three-groups') && (
        <ul role="list" style={list} data-testid="counting-permutation-digit-groups">
          {digitGroups.map(({ digits, sum, hasZero }) => (
            <li key={digits} data-digit-group={digits} style={confirmed}>
              <strong>{Array.from(digits).join('、')}{text('の組', '这一组')}</strong>
              <p style={row}>和 {sum} ／ {hasZero ? text('0を含む', '含0') : text('0を含まない', '不含0')}</p>
              {showBreakdown && <p style={row} data-testid="counting-permutation-group-detail">{hasZero ? '3!−2!＝4' : '3!＝6'}{text('個', '个')}</p>}
            </li>
          ))}
        </ul>
      )}
      {showBreakdown && <p style={row} data-testid="counting-permutation-group-breakdown">4＋4＋6＋6＝20{text('個', '个')}</p>}
    </>
  )
}

function Digits({ sixDigits, index, resolved, text }: FigureProps & { sixDigits: boolean }) {
  const count = sixDigits ? 6 : 3
  let conditions: ReactNode
  if (sixDigits && index === 0) {
    conditions = (
      <>
        {resolved('leading-digit') && (
          <div data-testid="counting-permutation-leading-options">
            <p style={row}>{text('先頭に置ける数字', '首位可用数字')}</p>
            <Tiles selected items={[1, 2, 3, 4, 5]} />
          </div>
        )}
        {resolved('six-digit-total') && <p style={row}>5×5!＝600{text('個', '个')}</p>}
      </>
    )
  } else if (!sixDigits && index === 1) {
    conditions = <ThreeDigitGroups resolved={resolved} text={text} />
  } else if (resolved(sixDigits ? 'last-digit-five' : 'parity-last')) {
    conditions = <EndingBranches sixDigits={sixDigits} text={text} showBreakdown={resolved(sixDigits ? 'six-digit-multiples' : 'three-digit-evens')} />
  }

  return <><DigitSlots count={count} text={text} />{conditions}</>
}

export function CountingPermutationsFigure({ problemNo, subproblemIndex: index, resolved, language, revised }: Props) {
  const captionId = useId()
  const text: Translate = (ja, zh) => language === 'ja' ? ja : zh
  const props = { index, resolved, text }
  const figures: Record<number, [string, ReactNode]> = {
    36: [revised && index === 0
      ? resolved('permutation-meaning')
        ? text('順に選ぶときの各位置の候補', '依次选择时各位置的候选项')
        : text('順列を表す記号と左右の添字', '排列符号与左右下标')
      : text('順列と階乗の式', '排列与阶乘的式子'), <Formula {...props} revised={revised} />],
    37: [text('数字と文字', '数字与字母'), <NumberAndWord {...props} />],
    38: [text('役職と番号付きの席', '职务与编号座位'), <RolesAndSeats {...props} />],
    39: [text('運転者と座席', '驾驶员与座位'), <CarSeats {...props} />],
    40: [text('6桁の整数の枠', '六位整数的数位'), <Digits {...props} sixDigits />],
    41: [text('3桁の整数の枠', '三位整数的数位'), <Digits {...props} sixDigits={false} />],
  }
  const figure = figures[problemNo]
  if (!figure) return null

  return (
    <figure className="math-practice-figure" data-testid="counting-permutations-figure" aria-labelledby={captionId}>
      <figcaption className="math-practice-figure__title" id={captionId}>{figure[0]}</figcaption>
      {figure[1]}
    </figure>
  )
}
