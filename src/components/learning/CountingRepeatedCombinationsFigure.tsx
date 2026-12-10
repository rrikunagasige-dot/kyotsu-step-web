import { Fragment, type CSSProperties } from 'react'

type Props = {
  problemNo: number
  subproblemIndex: number
  resolved: (localBlankId: string) => boolean
  language: 'ja' | 'zh'
}

type Translate = (ja: string, zh: string) => string

const testId = 'counting-repeated-combinations-'

const groupStyle = {
  margin: '0.75rem 0 0',
  padding: '0.75rem',
  border: '1px solid currentColor',
  borderRadius: '0.65rem',
} satisfies CSSProperties

const rowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '0.25rem',
  marginTop: '0.35rem',
} satisfies CSSProperties

const tokenRowStyle = {
  ...rowStyle,
  flexWrap: 'nowrap',
  gap: 'clamp(0.125rem, 1vw, 0.35rem)',
  minHeight: '1.65rem',
} satisfies CSSProperties

const dotStyle = {
  display: 'inline-block',
  boxSizing: 'border-box',
  border: '2px solid currentColor',
  borderRadius: '50%',
  width: 'clamp(0.65rem, 3vw, 1rem)',
  aspectRatio: '1',
} satisfies CSSProperties

const dividerStyle = {
  display: 'inline-block',
  width: '0.125rem',
  height: '1.45rem',
  backgroundColor: 'currentColor',
} satisfies CSSProperties

const cardStyle = {
  border: '1px solid currentColor',
  borderRadius: '0.4rem',
  padding: '0.15rem 0.4rem',
} satisfies CSSProperties

const exampleStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 16rem), 1fr))',
  gap: '0.5rem',
} satisfies CSSProperties

function Dots({ count }: { count: number }) {
  return Array.from({ length: count }, (_, i) => <span key={i} data-token="dot" style={dotStyle} />)
}

function Values({ labels, counts, valueText, showDots = false }: {
  labels: readonly string[]
  counts: readonly number[]
  valueText: (count: number) => string
  showDots?: boolean
}) {
  return (
    <ul style={{ ...rowStyle, listStyle: 'none', padding: 0, marginBottom: 0 }}>
      {labels.map((label, i) => (
        <li key={label} data-compartment={i + 1} style={cardStyle}>
          {label} {valueText(counts[i])}
          {showDots && <div aria-hidden="true" style={rowStyle}><Dots count={counts[i]} /></div>}
        </li>
      ))}
    </ul>
  )
}

function Partition({ captions, labels, counts, valueText, tokensLabel, zeroExample }: {
  captions: string
  labels: readonly string[]
  counts: readonly number[]
  valueText: (count: number) => string
  tokensLabel: string
  zeroExample?: 'middle' | 'edge'
}) {
  return (
    <figure style={groupStyle} data-zero-example={zeroExample}>
      <figcaption>
        <strong>{captions}</strong>
        <div>{tokensLabel}</div>
      </figcaption>
      <div aria-hidden="true" style={tokenRowStyle}>
        {counts.map((count, i) => (
          <Fragment key={labels[i]}>
            {i > 0 && <span data-token="divider" style={dividerStyle} />}
            <Dots count={count} />
          </Fragment>
        ))}
      </div>
      <Values labels={labels} counts={counts} valueText={valueText} />
    </figure>
  )
}

function ReservedAndRemaining({ labels, count, fixedLabel, remainingLabel, valueText }: {
  labels: readonly string[]
  count: number
  fixedLabel: string
  remainingLabel: string
  valueText: (count: number) => string
}) {
  return (
    <div style={exampleStyle}>
      <figure style={groupStyle} data-reserved>
        <figcaption>{fixedLabel}</figcaption>
        <Values labels={labels} counts={[1, 1, 1]} valueText={valueText} showDots />
      </figure>
      <figure style={groupStyle} data-remaining>
        <figcaption>{remainingLabel}</figcaption>
        <div aria-hidden="true" style={tokenRowStyle}><Dots count={count} /></div>
      </figure>
    </div>
  )
}

function AppleFigure({ subproblemIndex, resolved, text }: Omit<Props, 'problemNo' | 'language'> & { text: Translate }) {
  const labels = ['A', 'B', 'C'].map((person) => text(person + 'さん', person + ' 同学'))
  const valueText = (count: number) => text(count + '個', count + '个')
  if (subproblemIndex === 1) {
    return resolved('apple-remaining') ? (
      <div data-testid={testId + 'apple-remaining'}>
        <ReservedAndRemaining labels={labels} count={2} valueText={valueText}
          fixedLabel={text('先に配るりんご', '先分的苹果')} remainingLabel={text('残りのりんごは2個', '剩下2个苹果')} />
      </div>
    ) : <div>{labels.join(' · ')}</div>
  }
  return (
    <>
      <div>{labels.join(' · ')}</div>
      {resolved('apple-separators') && (
        <p data-testid={testId + 'apple-separators'}>{text('仕切りは2本。', '需要2条隔线。')}</p>
      )}
      {resolved('zero-share-example') && (
        <div style={exampleStyle} data-testid={testId + 'zero-share-example'}>
          <Partition captions={text('中央の人が0個の例', '中间的人分到0个的例子')}
            labels={labels} counts={[1, 0, 4]} valueText={valueText} zeroExample="middle"
            tokensLabel={text('2本の仕切りの間にりんごがありません。', '两条隔线之间没有苹果。')} />
          <Partition captions={text('端の人が0個の例', '一端的人分到0个的例子')}
            labels={labels} counts={[0, 1, 4]} valueText={valueText} zeroExample="edge"
            tokensLabel={text('左端と最初の仕切りの間にりんごがありません。', '左端与第一条隔线之间没有苹果。')} />
        </div>
      )}
    </>
  )
}

function VotesFigure({ resolved, text }: Pick<Props, 'resolved'> & { text: Translate }) {
  const labels = ['A', 'B', 'C'].map((letter) => text('候補者' + letter, '候选人 ' + letter))
  const valueText = (count: number) => text(count + '票', count + '票')
  return (
    <>
      <div>{labels.join(' · ')}</div>
      {resolved('ballot-unit') && (
        <div data-testid={testId + 'ballot-unit'}>
          <p>{text('例えば、Aが3票、Bが2票、Cが3票。', '例如，A 得3票、B 得2票、C 得3票。')}</p>
          <Values labels={labels} counts={[3, 2, 3]} valueText={valueText} />
        </div>
      )}
      {resolved('vote-model') && (
        <div data-testid={testId + 'vote-model'}>
          <Partition captions={text('候補者別の得票の例', '各候选人的得票示例')} labels={labels}
            counts={[3, 2, 3]} valueText={valueText}
            tokensLabel={text('丸8個は8票、仕切り2本で候補者別の3区画。', '8个圆表示8票，2条隔线隔出3位候选人的区域。')} />
        </div>
      )}
    </>
  )
}

function IntegerFigure({ subproblemIndex, resolved, text }: Omit<Props, 'problemNo' | 'language'> & { text: Translate }) {
  const labels = ['x', 'y', 'z']
  const valueText = (count: number) => '= ' + count
  if (subproblemIndex === 0) {
    return (
      <>
        <p>x＋y＋z＝7</p>
        {resolved('nonnegative-model') && (
          <div data-testid={testId + 'nonnegative-model'}>
            <Partition captions={text('非負整数の組の例', '非负整数组合的例子')} labels={labels}
              counts={[1, 2, 4]} valueText={valueText}
              tokensLabel={text('丸7個を仕切り2本で三つの区画に分けます。', '用2条隔线把7个圆分到3个区域。')} />
          </div>
        )}
      </>
    )
  }
  return (
    <>
      <p>x＋y＋z＝9</p>
      {resolved('positive-transform') && (
        <div data-testid={testId + 'positive-transform'}>
          <ReservedAndRemaining labels={labels} count={6} valueText={() => text('に1', '先分1')}
            fixedLabel={text('各変数のために先に確保する数', '为每个变量预先保留的数')}
            remainingLabel={text('残りは6', '剩下6')} />
          <p>(x−1)＋(y−1)＋(z−1)＝9−(1＋1＋1)＝6</p>
          <p>{text('元の値が1なら、1を引いた残りは0。残りはいずれも非負です。', '如果原值为1，减去1后就是0。三个剩余值都非负。')}</p>
        </div>
      )}
    </>
  )
}

function DieFigure({ subproblemIndex, resolved, text }: Omit<Props, 'problemNo' | 'language'> & { text: Translate }) {
  const labels = [1, 2, 3, 4, 5, 6].map((value) => text('目' + value, '点数' + value))
  return (
    <>
      <p>{text('出た順 ', '实际掷出顺序 ')}{subproblemIndex === 0 ? 'a＜b＜c' : 'a≦b≦c'}</p>
      {subproblemIndex === 1 && resolved('repeated-die-case') && (
        <p data-testid={testId + 'repeated-die-case'}>
          {text('出た順の例 1→1→2。1回目は1、2回目も1、3回目は2。', '实际掷出顺序示例 1→1→2。第1次是1，第2次也是1，第3次是2。')}
        </p>
      )}
      {subproblemIndex === 1 && resolved('die-separators') && (
        <div data-testid={testId + 'die-separators'}>
          <Partition captions={text('同じ例の目ごとの出現数', '同一示例中各点数的出现次数')}
            labels={labels} counts={[2, 1, 0, 0, 0, 0]} valueText={(count) => text(count + '回', count + '次')}
            tokensLabel={text('丸3個は投げた3回、仕切り5本で目1〜6の6区画に分けます。', '3个圆表示掷了3次，5条隔线隔出点数1至6的6个区域。')} />
        </div>
      )}
    </>
  )
}

export function CountingRepeatedCombinationsFigure({ problemNo, subproblemIndex, resolved, language }: Props) {
  const text: Translate = (ja, zh) => language === 'ja' ? ja : zh
  const props = { subproblemIndex, resolved, text }
  const figures = {
    78: AppleFigure,
    79: VotesFigure,
    80: IntegerFigure,
    81: DieFigure,
  }
  const Figure = figures[problemNo as keyof typeof figures]
  if (!Figure) return null

  return (
    <div data-testid={testId + 'figure'} style={groupStyle}>
      <Figure {...props} />
    </div>
  )
}
